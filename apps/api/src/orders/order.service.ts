import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { CreateOrderDto } from './dto/create-order.dto';
import { menuItems, orderItems, orders, restaurants } from 'src/db/schema';
import { desc, eq, inArray, SQL } from 'drizzle-orm';
import { OrderStatus, UserRole } from '@food-delivery/types';
import { OrdersGateway } from 'src/gateway/order.gateway';
import { DriverService } from 'src/driver/driver.service';

@Injectable()
export class OrderService {
  constructor(
    @Inject('DB') private readonly db: NodePgDatabase,
    private gatewayService: OrdersGateway,
    private driverService: DriverService,
  ) {}

  async create(customerId: string, dto: CreateOrderDto) {
    const menuItemIds = dto?.items?.map((i) => i?.menuItemId);

    const menuItemsData = await this.db
      .select()
      .from(menuItems)
      .where(inArray(menuItems?.id, menuItemIds));
    if (menuItemsData?.length !== dto?.items?.length) {
      throw new BadRequestException('One or more menu items not found');
    }
    const allBelongToRestaurant = menuItemsData?.every(
      (item) => item?.restaurantId === dto?.restaurantId,
    );
    if (!allBelongToRestaurant) {
      throw new BadRequestException(
        'All items must belong to the same restaurant',
      );
    }
    const total = dto.items?.reduce((sum, orderItem) => {
      const menuItem = menuItemsData?.find(
        (m) => m?.id === orderItem?.menuItemId,
      );
      if (!menuItem) return sum;
      return sum + parseFloat(menuItem?.price) * parseInt(orderItem?.quantity);
    }, 0);
    const [order] = await this.db
      .insert(orders)
      .values({
        customerId,
        restaurantId: dto?.restaurantId,
        deliveryAddress: dto?.deliveryAddress,
        totalAmount: total?.toFixed(2),
        status: 'PENDING',
      })
      .returning();
    await this.db.insert(orderItems).values(
      dto.items.map((item) => {
        const menuItem = menuItemsData?.find((m) => m.id === item?.menuItemId);
        if (!menuItem) {
          throw new BadRequestException('Menu item not found');
        }
        return {
          orderId: order?.id,
          menuItemId: item?.menuItemId,
          quantity: item?.quantity,
          unitPrice: menuItem.price,
        };
      }),
    );
    return order;
  }
  async findByCustomer(customerId: string) {
    return this.findOrdersWithDetails(eq(orders.customerId, customerId));
  }

  async findByDriver(driverId: string) {
    return this.findOrdersWithDetails(eq(orders.driverId, driverId));
  }

  // routes to customer or driver query based on JWT role
  async findMyOrders(userId: string, role: string) {
    if (role === UserRole.DRIVER) {
      return this.findByDriver(userId);
    }
    return this.findByCustomer(userId);
  }

  async findById(id: string, user: { sub: string; role: string }) {
    const [order] = await this.db
      .select()
      .from(orders)
      .where(eq(orders?.id, id));
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    const canView =
      (user.role === UserRole.CUSTOMER && order.customerId === user.sub) ||
      (user.role === UserRole.RESTAURANT_OWNER &&
        (await this.isOwnerOfRestaurant(user.sub, order.restaurantId))) ||
      (user.role === UserRole.DRIVER && order.driverId === user.sub);

    if (!canView) throw new NotFoundException('Order not found');

    const items = await this.db
      .select()
      .from(orderItems)
      .where(eq(orderItems?.orderId, id));
    return { ...order, items };
  }

  private async isOwnerOfRestaurant(ownerId: string, restaurantId: string) {
    // one restaurant per owner — single query is enough
    const [restaurant] = await this.db
      .select()
      .from(restaurants)
      .where(eq(restaurants.ownerId, ownerId));

    return restaurant?.id === restaurantId;
  }

  async findByRestaurant(ownerId: string) {
    const [restaurant] = await this.db
      .select()
      .from(restaurants)
      .where(eq(restaurants?.ownerId, ownerId));
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    return this.findOrdersWithDetails(eq(orders.restaurantId, restaurant?.id));
  }

  private async enrichOrders(orderRows: (typeof orders.$inferSelect)[]) {
    if (orderRows.length === 0) return [];

    const restaurantIds = [
      ...new Set(orderRows.map((order) => order.restaurantId)),
    ];
    const orderIds = orderRows.map((order) => order.id);

    const restaurantRows = await this.db
      .select({ id: restaurants.id, name: restaurants.name })
      .from(restaurants)
      .where(inArray(restaurants.id, restaurantIds));

    const itemRows = await this.db
      .select({ id: orderItems.id, orderId: orderItems.orderId })
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    const restaurantMap = new Map(
      restaurantRows.map((restaurant) => [restaurant.id, restaurant]),
    );
    const itemsByOrder = new Map<string, { id: string }[]>();

    for (const item of itemRows) {
      const items = itemsByOrder.get(item.orderId) ?? [];
      items.push({ id: item.id });
      itemsByOrder.set(item.orderId, items);
    }

    return orderRows.map((order) => ({
      ...order,
      restaurant: restaurantMap.get(order.restaurantId) ?? null,
      items: itemsByOrder.get(order.id) ?? [],
    }));
  }
  private async findOrdersWithDetails(where: SQL) {
    const orderRows = await this.db
      .select()
      .from(orders)
      .where(where)
      .orderBy(desc(orders.createdAt));

    return this.enrichOrders(orderRows);
  }

  async updateStatus(
    orderId: string,
    newStatus: OrderStatus,
    user: { sub: string; role: string },
  ) {
    const [order] = await this.db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order) throw new NotFoundException('Order not found');

    this.validateTransition(order.status, newStatus, user.role);
    if (user.role === UserRole.RESTAURANT_OWNER) {
      const [restaurant] = await this.db
        .select()
        .from(restaurants)
        .where(eq(restaurants.ownerId, user.sub));

      if (!restaurant || restaurant.id !== order.restaurantId) {
        throw new ForbiddenException(
          'This order does not belong to your restaurant',
        );
      }
    }
    if (user.role === UserRole.DRIVER && order.driverId !== user.sub) {
      throw new ForbiddenException('This order is not assigned to you');
    }
    const [updated] = await this.db
      .update(orders)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();

    this.gatewayService.emitOrderUpdate(updated);
    if (newStatus === 'READY') {
      await this.driverService.assignDriver(orderId);
    }
    return updated;
  }

  private validateTransition(
    currentStatus: string,
    newStatus: string,
    role: string,
  ) {
    const ownerTransitions: Record<string, string[]> = {
      CONFIRMED: ['PREPARING', 'CANCELLED'],
      PREPARING: ['READY', 'CANCELLED'],
    };
    const driverTransitions: Record<string, string[]> = {
      READY: ['PICKED_UP'],
      PICKED_UP: ['DELIVERED'],
    };

    const allowed =
      role === UserRole.RESTAURANT_OWNER
        ? (ownerTransitions[currentStatus] ?? [])
        : role === UserRole.DRIVER
          ? (driverTransitions[currentStatus] ?? [])
          : [];

    if (!allowed.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }
}
