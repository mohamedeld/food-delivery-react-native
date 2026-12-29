import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useForm,
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";
import {
  CreateRestaurantFormValues,
  createRestaurantSchema,
} from "@food-delivery/types";
import { api } from "@/lib/axios";
import { Alert } from "react-native";
import { router } from "expo-router";
import { RestaurantType } from "@food-delivery/types";

type RestaurantImage = {
  uri: string;
  name: string;
  type: string;
};

type UseCreateRestaurantReturn = {
  form: UseFormReturn<CreateRestaurantFormValues>;
  onSubmit: SubmitHandler<CreateRestaurantFormValues>;
  isPending: boolean;
};

export const useCreateRestaurant = (): UseCreateRestaurantReturn => {
  const queryClient = useQueryClient();

  const form = useForm<CreateRestaurantFormValues>({
    resolver: zodResolver(createRestaurantSchema),
    defaultValues: {
      name: "",
      description: "",
      address: "",
      cuisineType: "",
      image: null,
    },
  });
  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (values: CreateRestaurantFormValues) => {
      const formData = new FormData();

      formData.append("name", values.name);
      formData.append("description", values.description);
      formData.append("address", values.address);
      formData.append("cuisineType", values.cuisineType);

      if (values.image) {
        formData.append("image", {
          uri: values.image.uri,
          name: values.image.name,
          type: values.image.type,
        } as any);
      }

      const response = await api.post("/restaurants/create", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return response.data as RestaurantType;
    },

    onSuccess: async (restaurant) => {
      queryClient.setQueryData(["my-restaurant"], restaurant);
      await queryClient.invalidateQueries({
        queryKey: ["my-restaurant"],
      });
      router.replace("/(owner)/(index)");
    },
    onError: (e: any) => {
      Alert.alert(
        "Error",
        e?.response?.data?.message ?? "Something went wrong",
      );
    },
  });

  const onSubmit: SubmitHandler<CreateRestaurantFormValues> = async (
    values,
  ) => {
    await mutateAsync(values);
  };

  return {
    form,
    onSubmit,
    isPending,
  };
};
