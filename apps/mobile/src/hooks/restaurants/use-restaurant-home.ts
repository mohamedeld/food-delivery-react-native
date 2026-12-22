import { api } from "@/lib/axios";
import { RestaurantType } from "@food-delivery/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect } from "react";

export const useRestaurantHome = () => {
  const queryClient = useQueryClient();
  const { data: restaurant, isLoading } = useQuery({
    queryKey: ["my-restaurant"],
    queryFn: () =>
      api
        .get<RestaurantType | null>("/restaurants/mine")
        .then((res) => res?.data),
  });

  const { mutate: toggleOpen, isPending: toggling } = useMutation({
    mutationFn: () =>
      api.patch(`/restaurants/${restaurant?.id}`, {
        isOpen: !restaurant?.isOpen,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["my-restaurant"] }),
  });

  useEffect(() => {
    if (isLoading) {
      return;
    }
    if (!restaurant) {
      router.replace("/(owner)/(index)/create-restaurant");
    }
  }, [restaurant, isLoading]);

  return { restaurant, isLoading, toggleOpen, toggling };
};
