import { UserRole } from '@food-delivery/types';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { orders, users } from 'src/db/schema';
import { OrdersGateway } from 'src/gateway/order.gateway';

@Injectable()
export class DriverService {
  constructor(
    @Inject('DB') private readonly db: NodePgDatabase,
    private ordersGateway: OrdersGateway,
  ) {}
  async toggleOnline(driverId: string) {
    const [driver] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, driverId));
    if (!driver) throw new NotFoundException('Driver not found');
    const [updated] = await this.db
      .update(users)
      .set({
        isOnline: !driver?.isOnline,
      })
      .where(eq(users?.id, driverId))
      .returning();
    if (updated.isOnline) {
      await this.assignPendingReadyOrder(driverId);
    }
    return { isOnline: updated.isOnline };
  }
  async getDriverStatus(driverId: string) {
    const [driver] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, driverId));
    if (!driver) throw new NotFoundException('Driver not found');
    return { isOnline: driver.isOnline };
  }
  async assignDriver(orderId: string) {
    const [driver] = await this.db
      .select()
      .from(users)
      .where(and(eq(users.role, UserRole.DRIVER), eq(users.isOnline, true)));

    if (!driver) {
      console.log('No online drivers available for order:', orderId);
      return null; // order stays READY, no driverId
    }
    const [updatedOrder] = await this.db
      .update(orders)
      .set({
        driverId: driver?.id,
        updatedAt: new Date(),
      })
      .where(eq(orders?.id, orderId))
      .returning();
    this.ordersGateway.emitDriverAssigned(driver.id, updatedOrder);

    return updatedOrder;
  }
  async assignPendingReadyOrder(driverId: string) {
    const [order] = await this.db
      .select()
      .from(orders)
      .where(
        and(eq(orders.status, 'READY'), isNull(orders.driverId)),
      )
      .orderBy(desc(orders.createdAt))
      .limit(1);

    if (!order) return null;

    const [updatedOrder] = await this.db
      .update(orders)
      .set({ driverId, updatedAt: new Date() })
      .where(and(eq(orders.id, order.id), isNull(orders.driverId)))
      .returning();

    if (updatedOrder) {
      this.ordersGateway.emitDriverAssigned(driverId, updatedOrder);
    }
    return updatedOrder ?? null;
  }
  async getStatus(driverId: string) {
    const [driver] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, driverId));

    if (!driver) throw new NotFoundException('Driver not found');
    return { isOnline: driver.isOnline };
  }
  async declineOrder(orderId: string, driverId: string) {
    const [order] = await this.db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order) throw new NotFoundException('Order not found');
    if (order.driverId !== driverId) {
      throw new NotFoundException('Order not found');
    }

    // clear assignment
    await this.db
      .update(orders)
      .set({ driverId: null, updatedAt: new Date() })
      .where(eq(orders.id, orderId));

    // try to find another online driver
    await this.assignDriver(orderId);

    return { message: 'Order declined' };
  }
}
