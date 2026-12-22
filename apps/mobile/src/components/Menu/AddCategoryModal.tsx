import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import {
  categorySchema,
  CategorySchema,
  RestaurantType,
} from "@food-delivery/types";

const AddCategoryModal = ({
  restaurant,
}: {
  restaurant: RestaurantType | null;
}) => {
  const queryClient = useQueryClient();

  const [showAddCategory, setShowAddCategory] = useState(false);

  const form = useForm<CategorySchema>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
    },
  });

  const { mutate: addCategory, isPending: addingCategory } = useMutation({
    mutationFn: (name: string) => api.post("/menu/categories", { name }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["categories", restaurant?.id],
      });
      setShowAddCategory(false);
    },
    onError: (e: { response?: { data?: { message?: string } } }) => {
      Alert.alert(
        "Error",
        e.response?.data?.message ?? "Could not create category",
      );
    },
  });

  const handleAddCategory: SubmitHandler<CategorySchema> = async (data) => {
    try {
      await addCategory(data?.name);
      form.reset();
      setShowAddCategory(false);
    } catch (error) {
      console.error("Failed to add category:", error);
    }
  };

  const handleClose = () => {
    form.reset();
    setShowAddCategory(false);
  };

  return (
    <View>
      <Pressable
        style={styles.addButton}
        onPress={() => {
          form.reset();
          setShowAddCategory(true);
        }}
      >
        <Text style={styles.addButtonText}>+ Add Category</Text>
      </Pressable>

      <Modal
        visible={showAddCategory}
        transparent
        animationType="slide"
        onRequestClose={handleClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>New Category</Text>

            <Controller
              control={form.control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Category name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  editable={!addingCategory}
                />
              )}
            />

            {form.formState.errors.name && (
              <Text style={styles.errorText}>
                {form.formState.errors.name.message}
              </Text>
            )}

            <Pressable
              style={styles.button}
              onPress={form.handleSubmit(handleAddCategory)}
              disabled={addingCategory}
            >
              {addingCategory ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Create</Text>
              )}
            </Pressable>

            <Pressable onPress={handleClose} disabled={addingCategory}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default AddCategoryModal;

const styles = StyleSheet.create({
  addButton: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    backgroundColor: "#FF6B35",
    borderRadius: 8,
    alignItems: "center",
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    gap: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#FF6B35",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelText: {
    textAlign: "center",
    color: "#666",
    fontSize: 15,
  },
  errorText: {
    color: "red",
    fontSize: 13,
  },
});
