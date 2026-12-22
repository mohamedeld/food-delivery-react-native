import * as z from "zod";
export const loginSchema = z.object({
  email: z.email({ message: "Email is required" }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters",
  }),
});

export type LoginSchema = z.infer<typeof loginSchema>;

export const UserRole = {
  CUSTOMER: "CUSTOMER",
  RESTAURANT_OWNER: "RESTAURANT_OWNER",
  DRIVER: "DRIVER",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const registerSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required" }),
  lastName: z.string().min(1, { message: "Last name is required" }),
  email: z.email({ message: "Email is required" }),
  password: z.string().min(6, {
    message: "Password must be at least 6 characters",
  }),
  role: z.enum(UserRole, { message: "Role is required" }),
});

export type RegisterSchema = z.infer<typeof registerSchema>;

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: Date;
}

export interface HealthCheckResponse {
  status: string;
  timestamp: Date;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

export interface RestaurantType {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  address: string;
  cuisineType: string;
  isOpen: boolean;
  rating: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  createdAt: Date;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  restaurantId: string;
  name: string;
  description: string | null;
  price: string;
  imageUrl: string | null;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RestaurantWithMenu {
  restaurant: RestaurantType;
  categories: MenuCategory[];
  items: MenuItem[];
}

export const OrderStatus = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  PREPARING: "PREPARING",
  READY: "READY",
  PICKED_UP: "PICKED_UP",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export interface CartItem {
  id: string; // menuItem id
  name: string;
  price: string;
  imageUrl: string | null;
  restaurantId: string;
  restaurantName: string;
  quantity: number;
}

export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  driverId: string | null;
  status: OrderStatus;
  totalAmount: string;
  deliveryAddress: string;
  stripePaymentIntentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: string;
  unitPrice: string;
  createdAt: Date;
}

export const createRestaurantSchema = z.object({
  name: z.string().min(2, "Restaurant name must be at least 2 characters"),

  description: z.string().min(10, "Description must be at least 10 characters"),

  address: z.string().min(5, "Address must be at least 5 characters"),

  cuisineType: z.string().min(2, "Cuisine type is required"),

  image: z
    .object({
      uri: z.string(),
      name: z.string(),
      type: z.string(),
    })
    .nullable()
    .optional(),
});

export type CreateRestaurantFormValues = z.infer<typeof createRestaurantSchema>;

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  createdAt: Date;
}

export interface MenuItem {
  id: string;
  category: string;
  restaurantId: string;
  name: string;
  description: string | null;
  price: string;
  imageUrl: string | null;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
});

export type CategorySchema = z.infer<typeof categorySchema>;

export const addItemSchema = z.object({
  name: z.string().trim().min(1, "Item name is required"),
  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .refine((value) => Number.isFinite(Number(value)) && Number(value) > 0, {
      message: "Enter a valid price",
    }),
  image: z
    .object({
      uri: z.string(),
      name: z.string(),
      type: z.string(),
    })
    .nullable()
    .refine((value) => value !== null, "Please select an image"),
});

export type AddItemFormValues = z.input<typeof addItemSchema>;


export interface RestaurantWithMenu {
  restaurant: RestaurantType;
  categories: MenuCategory[];
  items: MenuItem[]
}