import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { pickImage } from "@/lib/pick-image";
import { AddItemFormValues, addItemSchema } from "@food-delivery/types";
import { api } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type AddItemModelType = {
  categoryId: string;
  restaurantId: string;
};
const AddItemModal = ({ categoryId, restaurantId }: AddItemModelType) => {
  const queryClient = useQueryClient();
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [showAddItem, setShowAddItem] = useState(false);
  const form = useForm<AddItemFormValues>({
    resolver: zodResolver(addItemSchema),
    defaultValues: {
      name: "",
      price: "",
      image: null,
    },
  });
  const handleClose = () => {
    setShowAddItem(false);
    form.reset();
    setPreviewUri(null);
  };

  const { mutateAsync: addItem, isPending: addingItem } = useMutation({
    mutationFn: (data: AddItemFormValues) =>
      api.post("/menu/items", {
        categoryId: categoryId,
        name: data?.name,
        price: data?.price,
        imageUrl: data?.image?.uri ?? null,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["menu-items", restaurantId],
      });

      setShowAddItem(false);
    },
    onError: (e: { response?: { data?: { message?: string } } }) => {
      Alert.alert(
        "Error",
        e.response?.data?.message ?? "Could not create menu item",
      );
    },
  });

  const handleAddItem: SubmitHandler<AddItemFormValues> = async (data) => {
    try {
      if (!categoryId) return;
      await addItem(data);
      form.reset();
      setPreviewUri(null);
      handleClose();
    } catch (error) {
      console.error("Failed to create item:", error);
    }
  };

  return (
    <View>
      <Pressable
        style={styles.addItemButton}
        onPress={() => {
          setShowAddItem(true);
        }}
      >
        <Text style={styles.addItemText}>+ Add Item</Text>
      </Pressable>

      <Modal
        visible={showAddItem}
        transparent
        animationType="slide"
        onRequestClose={handleClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>New Item</Text>

            {/* Image picker */}
            <Pressable
              style={styles.imagePicker}
              onPress={() =>
                pickImage({
                  setValue: form.setValue,
                  setPreviewUri,
                })
              }
              disabled={addingItem}
            >
              {previewUri ? (
                <Image source={{ uri: previewUri }} style={styles.itemImage} />
              ) : (
                <Text style={styles.imagePickerText}>
                  Tap to add item image
                </Text>
              )}
            </Pressable>

            {form.formState.errors.image && (
              <Text style={styles.errorText}>
                {form.formState.errors.image.message}
              </Text>
            )}

            {/* Item name */}
            <Controller
              control={form.control}
              name="name"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Item name"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    editable={!addingItem}
                  />

                  {fieldState.error && (
                    <Text style={styles.errorText}>
                      {fieldState.error.message}
                    </Text>
                  )}
                </>
              )}
            />

            {/* Item price */}
            <Controller
              control={form.control}
              name="price"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Price e.g. 8.99"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="decimal-pad"
                    editable={!addingItem}
                  />

                  {fieldState.error && (
                    <Text style={styles.errorText}>
                      {fieldState.error.message}
                    </Text>
                  )}
                </>
              )}
            />

            {/* Submit */}
            <Pressable
              style={styles.button}
              onPress={form.handleSubmit(handleAddItem)}
              disabled={addingItem}
            >
              {addingItem ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Create</Text>
              )}
            </Pressable>

            <Pressable onPress={handleClose} disabled={addingItem}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default AddItemModal;

const styles = StyleSheet.create({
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
  imagePicker: {
    height: 120,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  itemImage: {
    width: "100%",
    height: "100%",
  },
  imagePickerText: {
    color: "#999",
    fontSize: 13,
  },
  addItemButton: {
    marginTop: 10,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FF6B35",
    borderStyle: "dashed",
    alignItems: "center",
  },
  addItemText: {
    color: "#FF6B35",
    fontSize: 14,
  },
});
