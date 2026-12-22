import { useRestaurantHome } from "@/hooks/restaurants/use-restaurant-home";
import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const OwnerHomeScreen = () => {
  const { restaurant, isLoading, toggleOpen, toggling } = useRestaurantHome();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.topSection}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {restaurant?.name}
          </Text>

          <Pressable
            style={[
              styles.toggleButton,
              restaurant?.isOpen ? styles?.open : styles?.closed,
            ]}
            onPress={() => toggleOpen()}
          >
            {toggling ? (
              <ActivityIndicator size="large" color="#FF6B35" />
            ) : (
              <Text style={styles.toggleText}>
                {restaurant?.isOpen
                  ? "Open tab to close"
                  : "Closed tab to open"}
              </Text>
            )}
          </Pressable>
        </View>
        <Pressable
          style={styles.editButton}
          onPress={() => router.push("/(owner)/(index)/edit-restaurant")}
        >
          <Text style={styles.editButtonText}>Edit Restaurant</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default OwnerHomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  topSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  name: {
    flex: 1,
    flexShrink: 1,
    fontSize: 20,
    fontWeight: "700",
  },
  toggleButton: {
    flexShrink: 0,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: "center",
  },
  open: {
    backgroundColor: "#22C55E",
  },
  closed: {
    backgroundColor: "#EF4444",
  },
  toggleText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },
  editButton: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    width: "100%",
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#333",
  },
  list: {
    flex: 1,
    width: "100%",
  },
  listContent: {
    paddingHorizontal: 16,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 48,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
    color: "#333",
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
  orderCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 16,
    marginBottom: 12,
    gap: 6,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: {
    fontSize: 15,
    fontWeight: "700",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  orderTotal: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FF6B35",
  },
  orderAddress: {
    fontSize: 13,
    color: "#666",
  },
  actionButton: {
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});
