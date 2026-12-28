import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { CreateOrderDto } from './dto/create-order.dto';
import { menuItems, orderItems, orders, restaurants } from 'src/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { UserRole } from '@food-delivery/types';

@Injectable()
export class OrderService {
  constructor(@Inject('DB') private readonly db: NodePgDatabase) {}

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
    return this.db
      .select()
      .from(orders)
      .where(eq(orders?.customerId, customerId));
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
}
