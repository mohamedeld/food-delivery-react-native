import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { restaurants } from 'src/db/schema';
import { and, eq, ilike, or } from 'drizzle-orm';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Injectable()
export class RestaurantsService {
  constructor(@Inject('DB') private readonly db: NodePgDatabase) { }

  async create(ownerId: string, dto: CreateRestaurantDto, imageUrl?: string) {
    const [existing] = await this.db
      .select()
      .from(restaurants)
      .where(eq(restaurants.ownerId, ownerId));
    if (existing) {
      throw new ForbiddenException('You already have a restaurant');
    }
    const [restaurant] = await this.db
      .insert(restaurants)
      .values({
        ownerId,
        name: dto?.name,
        description: dto?.description,
        imageUrl,
        address: dto?.address,
        cuisineType: dto?.cuisineType,
      })
      .returning();

    return restaurant;
  }
  async findMe(ownerId: string) {
    const [restuarant] = await this.db
      .select()
      .from(restaurants)
      .where(eq(restaurants.ownerId, ownerId));
    if (!restuarant) {
      throw new NotFoundException('Restaurant not found');
    }
    return restuarant;
  }
  async findById(id: string) {
    const [restuarant] = await this.db
      .select()
      .from(restaurants)
      .where(eq(restaurants.id, id));
    if (!restuarant) {
      throw new NotFoundException('Restaurant not found');
    }
    return restuarant;
  }
  async findAll(search?: string) {
    if (search) {
      return await this.db.select().from(restaurants).where(
        and(
          eq(restaurants.isOpen, true),
          or(
            ilike(restaurants.name, `%${search}%`),
            ilike(restaurants.cuisineType, `%${search}%`)
          )
        )
      )
    }
    return await this.db.select().from(restaurants).where(
      eq(
        restaurants.isOpen, true
      )
    );
  }
  async updateRestaurant(
    id: string,
    ownerId: string,
    dto: UpdateRestaurantDto,
    imageUrl?: string,
  ) {
    const [restaurant] = await this.db
      .select()
      .from(restaurants)
      .where(eq(restaurants?.id, id));
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    if (restaurant?.ownerId !== ownerId) {
      throw new ForbiddenException('you do not own this restaurant');
    }
    const [updated] = await this.db
      .update(restaurants)
      .set({
        ...dto,
        imageUrl,
        updatedAt: new Date(),
      })
      .where(eq(restaurants?.id, id))
      .returning();
    return updated;
  }
  async deleteRestaurant(id: string, ownerId: string) {
    const [restaurant] = await this.db
      .select()
      .from(restaurants)
      .where(eq(restaurants.id, id));

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (restaurant.ownerId !== ownerId) {
      throw new ForbiddenException(
        'You are not allowed to delete this restaurant',
      );
    }

    const [deletedRestaurant] = await this.db
      .delete(restaurants)
      .where(eq(restaurants.id, id))
      .returning();

    return deletedRestaurant;
  }
}
