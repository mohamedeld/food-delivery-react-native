import { CreateRestaurantFormValues } from "@food-delivery/types";
import * as ImagePicker from "expo-image-picker";
import { UseFormSetValue } from "react-hook-form";

export const pickImage = async ({
  setValue,
  setPreviewUri,
}: {
  setValue: UseFormSetValue<CreateRestaurantFormValues>;
  setPreviewUri: (uri: string) => void;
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
  setPreviewUri(asset.uri);
  setValue(
    "image",
    {
      uri: asset.uri,
      name: asset.fileName ?? `restaurant-${Date.now()}.jpg`,
      type: asset.mimeType ?? "image/jpeg",
    },
    {
      shouldValidate: true,
      shouldDirty: true,
    },
  );
};
