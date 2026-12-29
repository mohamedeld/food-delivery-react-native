import { Order } from "@food-delivery/types";

export type OrderWithRestaurant = Order & {
  restaurant: { id: string; name: string } | null;
  items: { id: string }[];
};
