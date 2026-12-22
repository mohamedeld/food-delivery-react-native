import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import * as schema from '../db/schema';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { CreateCategoryDto } from './dto/create-category.dto';
import { eq } from 'drizzle-orm';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

@Injectable()
export class MenuService {
  constructor(@Inject('DB') private readonly db: NodePgDatabase) { }


  private async getRestaurantByOwner(ownerId: string) {
    const [restaurant] = await this.db.select().from(schema.restaurants).where(eq(schema.restaurants.ownerId, ownerId));
    if (!restaurant) {
      throw new NotFoundException('Create a restaurant first');
    }
    return restaurant;
  }
  async createCategory(ownerId: string, dto: CreateCategoryDto) {
    const [restuarant] = await this.db
      .select()
      .from(schema.restaurants)
      .where(eq(schema.restaurants.ownerId, ownerId));
    if (!restuarant) {
      throw new NotFoundException('Create a restaurant first');
    }
    const [category] = await this.db
      .insert(schema.menuCategories)
      .values({
        restaurantId: restuarant?.id,
        name: dto?.name,
      })
      .returning();

    return category;
  }

  async getCategories(resturantId: string) {
    return this.db
      .select()
      .from(schema.menuCategories)
      .where(eq(schema.menuCategories.restaurantId, resturantId));
  }
  async updateCategory(
    id: string,
    ownerId: string,
    dto: UpdateCategoryDto,
  ) {
    const restuarant = await this.getRestaurantByOwner(ownerId)

    const [category] = await this.db
      .select()
      .from(schema.menuCategories)
      .where(eq(schema.menuCategories.id, id));
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    if (category?.restaurantId !== restuarant?.id) {
      throw new ForbiddenException(
        'This category does not belong to your restaurant',
      );
    }
    const [updated] = await this.db
      .update(schema.menuCategories)
      .set({
        name: dto?.name,
      })
      .where(eq(schema.menuCategories.id, id))
      .returning();
    return updated;
  }

  async deleteCategory(id: string, ownerId: string) {
    const restaurant = await this.getRestaurantByOwner(ownerId)

    const [category] = await this.db
      .select()
      .from(schema.menuCategories)
      .where(eq(schema.menuCategories.id, id));
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    if (category?.restaurantId !== restaurant?.id) {
      throw new ForbiddenException(
        'This category does not belong to your restaurant',
      );
    }
    await this.db
      .delete(schema.menuCategories)
      .where(eq(schema.menuCategories.id, id));
    return {
      message: 'Category deleted',
    };
  }

  async createItem(ownerId: string, dto: CreateMenuItemDto) {
    const restaurant = await this.getRestaurantByOwner(ownerId)

    if (!restaurant) {
      throw new NotFoundException('Create a restaurant first');
    }
    const [item] = await this.db
      .insert(schema.menuItems)
      .values({
        restaurantId: restaurant?.id,
        categoryId: dto?.categoryId,
        name: dto?.name,
        description: dto?.description,
        price: dto?.price,
        imageUrl: dto?.imageUrl,
      })
      .returning();
    return item;
  }
  async getItemsByRestaurant(restaurantId: string) {
    return this.db
      .select()
      .from(schema.menuItems)
      .where(eq(schema.menuItems.restaurantId, restaurantId));
  }
  async updateItem(id: string, ownerId: string, dto: UpdateMenuItemDto) {
    const restaurant = await this.getRestaurantByOwner(ownerId)

    const [item] = await this.db
      .select()
      .from(schema.menuItems)
      .where(eq(schema.menuItems.id, id));
    if (!item) {
      throw new NotFoundException('Menu item not found');
    }
    if (item?.restaurantId !== restaurant?.id) {
      throw new ForbiddenException(
        'This item does not belong to your restaurant',
      );
    }
    const [updated] = await this.db
      .update(schema.menuItems)
      .set({
        ...dto,
        updatedAt: new Date(),
      })
      .where(eq(schema.menuItems.id, id))
      .returning();
    return updated;
  }
  async deleteItem(id: string, ownerId: string) {
    const restaurant = await this.getRestaurantByOwner(ownerId)

    const [item] = await this.db
      .select()
      .from(schema.menuItems)
      .where(eq(schema.menuItems.id, id));
    if (!item) {
      throw new NotFoundException('Menu item not found');
    }
    if (item?.restaurantId !== restaurant?.id) {
      throw new ForbiddenException(
        'This menu item does not belong to your restaurant',
      );
    }
    await this.db.delete(schema.menuItems).where(eq(schema.menuItems.id, id));
    return {
      message: 'Item deleted',
    };
  }
}
