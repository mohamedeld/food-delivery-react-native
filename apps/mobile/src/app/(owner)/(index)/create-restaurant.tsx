import React, { useState } from "react";
import {
  StyleSheet,
  TextInput,
  Button,
  Text,
  Pressable,
  Image,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Controller } from "react-hook-form";
import { useCreateRestaurant } from "@/hooks/restaurants/use-create-restaurant";
import { pickImage } from "@/lib/pick-image";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CreateRestaurantScreen() {
  const {
    form: { control, handleSubmit, setValue, watch },
    onSubmit,
    isPending,
  } = useCreateRestaurant();
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const image = watch("image");
  return (
    <SafeAreaView style={styles.containerSafeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Create your restaurant</Text>
        <Pressable
          style={styles.imagePicker}
          onPress={() => pickImage({ setValue, setPreviewUri })}
        >
          {previewUri ? (
            <Image source={{ uri: previewUri }} style={styles.image} />
          ) : (
            <Text style={styles.imagePickerText}>
              "Tap to upload restaurant image"
            </Text>
          )}
        </Pressable>
        <Controller
          control={control}
          name="name"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Restaurant name"
                style={styles.input}
              />

              {fieldState.error && <Text>{fieldState.error.message}</Text>}
            </>
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Description"
                style={styles.input}
                multiline
              />

              {fieldState.error && <Text>{fieldState.error.message}</Text>}
            </>
          )}
        />

        <Controller
          control={control}
          name="address"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChange}
                placeholder="Address"
              />

              {fieldState.error && <Text>{fieldState.error.message}</Text>}
            </>
          )}
        />

        <Controller
          control={control}
          name="cuisineType"
          render={({ field: { value, onChange }, fieldState }) => (
            <>
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Cuisine type"
                style={styles.input}
              />

              {fieldState.error && <Text>{fieldState.error.message}</Text>}
            </>
          )}
        />

        <Pressable
          style={styles.button}
          disabled={isPending}
          onPress={handleSubmit(onSubmit)}
        >
          {isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Create Restaurant</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  containerSafeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: { flexGrow: 1, padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 24 },
  imagePicker: {
    height: 180,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  imagePickerText: { color: "#999", fontSize: 14 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#FF6B35",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
