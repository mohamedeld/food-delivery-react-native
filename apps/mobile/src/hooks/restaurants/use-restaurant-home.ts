import { api } from "@/lib/axios";
import { Order, RestaurantType } from "@food-delivery/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect } from "react";

export const useRestaurantHome = () => {
  const queryClient = useQueryClient();
  const {
    data: restaurant,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["my-restaurant"],
    queryFn: () =>
      api
        .get<RestaurantType | null>("/restaurants/mine")
        .then((res) => res?.data),
  });

  const {
    data: orders = [],
    refetch,
    isRefetching,
  } = useQuery<Order[]>({
    queryKey: ["restaurant-orders"],
    queryFn: () => api.get<Order[]>("/orders/restaurant").then((r) => r.data),
    enabled: !!restaurant,
    // refetchInterval:10000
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
    if (restaurant === null) {
      router.replace("/(owner)/(index)/create-restaurant");
    }
  }, [restaurant, isLoading]);

  return {
    restaurant,
    isLoading,
    isError,
    error,
    toggleOpen,
    toggling,
    orders,
    isRefetching,
    refetch,
  };
};
