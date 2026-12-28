import { Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";
import { OrderWithRestaurant } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "#F59E0B",
  CONFIRMED: "#3B82F6",
  PREPARING: "#8B5CF6",
  READY: "#06B6D4",
  PICKED_UP: "#FF6B35",
  DELIVERED: "#22C55E",
  CANCELLED: "#EF4444",
};

const OrderCard = ({
  order,
  onPress,
}: {
  order: OrderWithRestaurant;
  onPress: () => void;
}) => {
  const statusColor = STATUS_COLORS[order.status] ?? "#999";

  const date = new Date(order.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const restaurantName = order.restaurant?.name ?? "Unknown Restaurant";
  const itemsCount = order.items?.length ?? 0;

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.cardHeader}>
        <Text style={styles.restaurantName}>{restaurantName}</Text>

        <View
          style={[styles.statusBadge, { backgroundColor: statusColor + "20" }]}
        >
          <Text style={[styles.statusText, { color: statusColor }]}>
            {order.status}
          </Text>
        </View>
      </View>

      <Text style={styles.date}>{date}</Text>

      <View style={styles.cardFooter}>
        <Text style={styles.items}>
          {itemsCount} item{itemsCount !== 1 ? "s" : ""}
        </Text>

        <Text style={styles.total}>
          ${Number(order.totalAmount).toFixed(2)}
        </Text>
      </View>
    </Pressable>
  );
};

export default OrderCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#f9f9f9",
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  date: {
    fontSize: 13,
    color: "#999",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  items: {
    fontSize: 13,
    color: "#777",
  },
  total: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },
});
