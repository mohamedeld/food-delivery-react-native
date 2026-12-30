import { DriverOrder } from "@/lib/types";
import { Pressable, StyleSheet, Text, View } from "react-native";

const STATUS_COLORS: Record<string, string> = {
  READY: "#06B6D4",
  PICKED_UP: "#FF6B35",
  DELIVERED: "#22C55E",
  CANCELLED: "#EF4444",
};
export default function DeliveryCard({
  order,
  onPress,
}: {
  order: DriverOrder;
  onPress?: () => void;
}) {
  const statusColor = STATUS_COLORS[order.status] ?? "#999";
  const date = new Date(order.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const isActive = order.status === "PICKED_UP";

  return (
    <Pressable
      style={[styles.card, isActive && styles.cardActive]}
      onPress={onPress}
      disabled={!isActive}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.restaurant}>{order.restaurant.name}</Text>
        <View
          style={[styles.statusBadge, { backgroundColor: statusColor + "20" }]}
        >
          <Text style={[styles.statusText, { color: statusColor }]}>
            {order.status}
          </Text>
        </View>
      </View>
      <Text style={styles.address} numberOfLines={1}>
        📍 {order.deliveryAddress}
      </Text>
      <View style={styles.cardFooter}>
        <Text style={styles.date}>{date}</Text>
        <Text style={styles.total}>
          ${Number(order.totalAmount).toFixed(2)}
        </Text>
      </View>
      {isActive && (
        <Text style={styles.tapHint}>Tap to open active delivery →</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#f9f9f9",
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  cardActive: {
    borderWidth: 2,
    borderColor: "#FF6B35",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  restaurant: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    flex: 1,
    marginRight: 8,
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
  address: {
    fontSize: 13,
    color: "#777",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  total: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },
  date: {
    fontSize: 12,
    color: "#aaa",
  },
  tapHint: {
    fontSize: 12,
    color: "#FF6B35",
    fontWeight: "600",
    marginTop: 4,
  },
});
