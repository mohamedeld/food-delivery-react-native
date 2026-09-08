import { CreateRestaurantFormValues } from "@food-delivery/types";
import * as ImagePicker from "expo-image-picker";
import { UseFormSetValue } from "react-hook-form";

export const pickImage = async ({
  setValue,
}: {
  setValue: UseFormSetValue<CreateRestaurantFormValues>;
}) => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    quality: 0.8,
  });

  if (result.canceled) {
    return;
  }

  const asset = result.assets[0];

  setValue("image", {
    uri: asset.uri,
    name: asset.fileName ?? `restaurant-${Date.now()}.jpg`,
    type: asset.mimeType ?? "image/jpeg",
  });
};
