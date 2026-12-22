import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";

type DeleteCategoryType = {
  restaurantId: string;
  categoryId: string;
};

const DeleteCategory = ({ restaurantId, categoryId }: DeleteCategoryType) => {
  const queryClient = useQueryClient();
  const { mutate: deleteCategory } = useMutation({
    mutationFn: (id: string) => api.delete(`/menu/categories/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["categories", restaurantId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["menu-items", restaurantId],
      });
    },
    onError: (e: { response?: { data?: { message?: string } } }) => {
      Alert.alert(
        "Error",
        e.response?.data?.message ?? "Could not delete category",
      );
    },
  });

  return (
    <Pressable
      onPress={() => {
        Alert.alert(
          "Delete category?",
          "All items in this category will also be deleted.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Delete",
              style: "destructive",
              onPress: () => {
                deleteCategory(categoryId);
              },
            },
          ],
        );
      }}
    >
      <Text style={styles.deleteText}>Delete</Text>
    </Pressable>
  );
};

export default DeleteCategory;

const styles = StyleSheet.create({
  deleteText: {
    color: "#EF4444",
    fontSize: 14,
  },
});
