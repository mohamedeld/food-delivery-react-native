import * as ImagePicker from "expo-image-picker";
import type { FieldValues, Path, UseFormSetValue } from "react-hook-form";

type PickImageArgs<T extends FieldValues> = {
  setValue: UseFormSetValue<T>;
  setPreviewUri: (uri: string) => void;
  imageFieldName?: Path<T>;
  filePrefix?: string;
};

export const pickImage = async <T extends FieldValues>({
  setValue,
  setPreviewUri,
  imageFieldName = "image" as Path<T>,
  filePrefix = "image",
}: PickImageArgs<T>) => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    quality: 0.8,
  });

  if (result.canceled) return;

  const asset = result.assets[0];
  setPreviewUri(asset.uri);

  setValue(
    imageFieldName,
    {
      uri: asset.uri,
      name: asset.fileName ?? `${filePrefix}-${Date.now()}.jpg`,
      type: asset.mimeType ?? "image/jpeg",
    } as never,
    { shouldValidate: true, shouldDirty: true },
  );
};