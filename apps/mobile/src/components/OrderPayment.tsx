import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import React, { useState } from "react";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { Order, OrderStatus } from "@food-delivery/types";
import { useStripe } from "@stripe/stripe-react-native";
import { api } from "@/lib/axios";

interface IOrderPayment {
  refetch: (options?: RefetchOptions | undefined) => Promise<
    QueryObserverResult<
      NoInfer<
        Order & {
          items: any[];
        }
      >,
      Error
    >
  >;
  orderId: string;
  orderStatus: OrderStatus;
  totalAmount: string;
}
const OrderPayment = ({
  refetch,
  orderId,
  orderStatus,
  totalAmount,
}: IOrderPayment) => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [paymentLoading, setPaymentLoading] = useState(false);
  async function handlePayment() {
    if (!orderId) return;
    setPaymentLoading(true);
    try {
      const res = await api.post<{ clientSecret: string }>("/payments/intent", {
        orderId: orderId,
      });
      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: "Food Delivery",
        paymentIntentClientSecret: res?.data?.clientSecret,
      });
      if (initError) {
        Alert.alert("Payment setup failed", initError?.message);
        return;
      }
      const { error: paymentError } = await presentPaymentSheet();
      if (paymentError) {
        Alert.alert("Payment failed", paymentError?.message);
        return;
      }
      let confirmed = false;
      for (let i = 0; i < 5; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const { data } = await refetch();
        if (data?.status === "CONFIRMED") {
          confirmed = true;
          break;
        }
      }

      if (confirmed) {
        Alert.alert("Payment confirmed!", "Your order is being prepared.");
      } else {
        Alert.alert(
          "Payment submitted",
          "Your payment is being processed. Check your order status shortly.",
        );
      }
    } catch (err: any) {
      Alert.alert(
        "Error",
        err?.response?.data?.message ?? "Something went wrong",
      );
    } finally {
      setPaymentLoading(false);
    }
  }
  return (
    <View>
      {orderStatus === "PENDING" && (
        <Pressable
          style={styles.payButton}
          onPress={() => {
            void handlePayment();
          }}
          disabled={paymentLoading}
        >
          {paymentLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payButtonText}>Pay ${totalAmount}</Text>
          )}
        </Pressable>
      )}
    </View>
  );
};

export default OrderPayment;

const styles = StyleSheet.create({
  payButton: {
    backgroundColor: "#FF6B35",
    borderRadius: 8,
    padding: 16,
    width: "100%",
    alignItems: "center",
    marginBottom: 12,
  },
  payButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
