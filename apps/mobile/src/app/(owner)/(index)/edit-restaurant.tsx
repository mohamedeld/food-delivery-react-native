import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { Controller } from "react-hook-form";
import { useLocalSearchParams, router } from "expo-router";

import { useUpdateRestaurant } from "@/hooks/restaurants/use-update-restaurant";
import { useRestaurantHome } from "@/hooks/restaurants/use-restaurant-home";
import { pickImage } from "@/lib/pick-image";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UpdateRestaurantScreen() {
  const { restaurant, isLoading } = useRestaurantHome();

  const {
    form: { control, handleSubmit, setValue, reset },
    onSubmit,
    isPending,
  } = useUpdateRestaurant(restaurant?.id ?? "");

  const [previewUri, setPreviewUri] = useState<string | null>(null);

  /**
   * Populate form when restaurant data is loaded.
   */
  useEffect(() => {
    if (!restaurant) {
      return;
    }

    reset({
      name: restaurant.name ?? "",
      description: restaurant.description ?? "",
      address: restaurant.address ?? "",
      cuisineType: restaurant.cuisineType ?? "",
      image: null,
    });

    if (restaurant.imageUrl) {
      setPreviewUri(restaurant.imageUrl);
    }
  }, [restaurant, reset]);

  if (isLoading) {
    return (
      <ScrollView contentContainerStyle={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </ScrollView>
    );
  }

  if (!restaurant) {
    return (
      <ScrollView contentContainerStyle={styles.loadingContainer}>
        <Text>Restaurant not found</Text>
      </ScrollView>
    );
  }

  return (
    <SafeAreaView>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        <Text style={styles.title}>Update your restaurant</Text>

        {/* Image */}
        <Pressable
          style={styles.imagePicker}
          onPress={() =>
            pickImage({
              setValue,
              setPreviewUri,
            })
          }
        >
          {previewUri ? (
            <Image
              source={{
                uri: previewUri,
              }}
              style={styles.image}
            />
          ) : (
            <Text style={styles.imagePickerText}>
              Tap to upload restaurant image
            </Text>
          )}
        </Pressable>

        {/* Name */}
        <Controller
          control={control}
          name="name"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <Text style={styles.label}>Restaurant name</Text>

              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Restaurant name"
                style={styles.input}
              />

              {fieldState.error && (
                <Text style={styles.error}>{fieldState.error.message}</Text>
              )}
            </>
          )}
        />

        {/* Description */}
        <Controller
          control={control}
          name="description"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <Text style={styles.label}>Description</Text>

              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Description"
                style={[styles.input, styles.textArea]}
                multiline
                textAlignVertical="top"
              />

              {fieldState.error && (
                <Text style={styles.error}>{fieldState.error.message}</Text>
              )}
            </>
          )}
        />

        {/* Address */}
        <Controller
          control={control}
          name="address"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <Text style={styles.label}>Address</Text>

              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Address"
                style={styles.input}
              />

              {fieldState.error && (
                <Text style={styles.error}>{fieldState.error.message}</Text>
              )}
            </>
          )}
        />

        {/* Cuisine Type */}
        <Controller
          control={control}
          name="cuisineType"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <Text style={styles.label}>Cuisine type</Text>

              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Cuisine type"
                style={styles.input}
              />

              {fieldState.error && (
                <Text style={styles.error}>{fieldState.error.message}</Text>
              )}
            </>
          )}
        />

        {/* Submit */}
        <Pressable
          style={[styles.button, isPending && styles.buttonDisabled]}
          disabled={isPending}
          onPress={handleSubmit(onSubmit)}
        >
          {isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Update Restaurant</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: "#fff",
  },

  loadingContainer: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  backButton: {
    marginBottom: 16,
  },

  backButtonText: {
    fontSize: 16,
    color: "#555",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 24,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },

  imagePicker: {
    height: 180,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  imagePickerText: {
    color: "#999",
    fontSize: 14,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    marginBottom: 6,
    fontSize: 16,
  },

  textArea: {
    minHeight: 120,
  },

  error: {
    color: "red",
    fontSize: 13,
    marginBottom: 12,
  },

  button: {
    backgroundColor: "#FF6B35",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 20,
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
