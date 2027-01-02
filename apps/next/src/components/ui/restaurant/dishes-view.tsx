import type { AppRouter, FormattedRestaurantInfo, Station } from "@api/index";
import { Typography } from "@mui/material";
import type { TRPCClientErrorLike } from "@trpc/client";
import { useMemo } from "react";
import DishesInfo from "@/components/ui/dishes-info";
import { useRestaurantUIStore } from "@/context/useRestaurantUIStore";
import { useUserStore } from "@/context/useUserStore";
import { useShowSuitableDishesOnly } from "@/hooks/useShowSuitableDishesOnly";
import { getDietaryConflicts } from "@/utils/dietary";
import { toTitleCase } from "@/utils/funcs";
import { trpc } from "@/utils/trpc";

interface DishesViewProps {
  stations: Station[];
  isLoading: boolean;
  isError: boolean;
  error: TRPCClientErrorLike<AppRouter> | null;
  hallData: FormattedRestaurantInfo | undefined;
}

export function DishesView({
  stations,
  isLoading,
  isError,
  error,
  hallData,
}: DishesViewProps) {
  const isCompactView = useRestaurantUIStore((s) => s.isCompactView);
  const { showSuitableDishesOnly } = useShowSuitableDishesOnly();

  const errorMessage =
    error?.message ??
    (!isLoading && !hallData ? "Data not available for this hall." : undefined);

  const userId = useUserStore((s) => s.userId);
  const { data: preferences } = trpc.preference.getDietaryPreferences.useQuery({
    userId: userId ?? "",
  });
  const { data: allergies } = trpc.allergy.getAllergies.useQuery({
    userId: userId ?? "",
  });

  // Pre-compute filtered dishes for every station so there's no
  // recomputing getDietaryConflicts for every dish on each render.
  const filteredDishesMap = useMemo(() => {
    return new Map(
      stations.map((station) => [
        station.name,
        showSuitableDishesOnly && allergies && preferences
          ? station.dishes.filter(
              (dish) =>
                getDietaryConflicts(
                  dish.dietRestriction,
                  preferences,
                  allergies,
                ).length === 0,
            )
          : station.dishes,
      ]),
    );
  }, [stations, showSuitableDishesOnly, preferences, allergies]);

  return (
    <div className="w-full">
      {
        // Renders ALL stations
        stations.map((station) => (
          <div
            key={station.name}
            id={station.name.toLowerCase()}
            className="[&_#food-scroll]:h-auto [&_#food-scroll]:overflow-y-visible mb-8 scroll-mt-4"
          >
            <div className="mb-4 md:my-4">
              <Typography
                variant="h5"
                fontWeight={600}
                color="text.primary"
                className="text-xl md:text-3xl md:font-bold w-full bg-primary-accent/20 pl-4 py-2 rounded-xl text-sky-700 dark:bg-[#46566a] dark:text-blue-300 dark:md:text-white"
              >
                {toTitleCase(station.name)}
              </Typography>
            </div>
            <DishesInfo
              dishes={filteredDishesMap.get(station.name) ?? station.dishes}
              isLoading={isLoading}
              isError={isError || (!isLoading && !hallData)}
              errorMessage={errorMessage}
              isCompactView={isCompactView}
              restaurant={hallData?.name ?? "brandywine"}
            />
          </div>
        ))
      }
    </div>
  );
}
