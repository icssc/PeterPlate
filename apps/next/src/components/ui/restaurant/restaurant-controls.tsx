import type { Station } from "@api/index";
import { Chip } from "@mui/material";
import type { DishWithRating, Event } from "@peterplate/validators";
import { DiningHallStatus } from "@/components/ui/status";
import type { CalendarRange } from "@/components/ui/toolbar";
import { useShowSuitableDishesOnly } from "@/hooks/useShowSuitableDishesOnly";
import type { HallEnum, HallStatusEnum } from "@/utils/types";
import { DesktopTabs } from "./header/desktop-tabs";
import { MobileActions } from "./header/mobile-actions";
import { RestaurantFilters } from "./header/restaurant-filters";
import { RestaurantHeader } from "./header/restaurant-header";

interface RestaurantControlsProps {
  hall: HallEnum;
  isDesktop: boolean;
  derivedHallStatus: HallStatusEnum;
  periods: string[];
  availablePeriodTimes: Record<string, [Date, Date] | null> | undefined;
  // Date selection — owned by date-context, not the UI store
  selectedDate: Date | undefined;
  handleDateSelect: (date: Date | undefined) => void;
  calendarRange: CalendarRange | null;
  // Loading / data for conditional rendering
  isLoading: boolean;
  isError: boolean;
  dishes: DishWithRating[];
  stations: Station[];
  hallEvents: Event[];
}

export function RestaurantControls({
  hall,
  isDesktop,
  derivedHallStatus,
  periods,
  availablePeriodTimes,
  selectedDate,
  handleDateSelect,
  calendarRange,
  isLoading,
  isError,
  stations,
  hallEvents,
}: RestaurantControlsProps) {
  const { showSuitableDishesOnly, setShowSuitableDishesOnly } =
    useShowSuitableDishesOnly();

  return (
    // Sticky while scrolling
    <div
      id="restaurant-controls"
      className="sticky top-16 z-10 -mt-4 pt-4 pb-2 bg-background"
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-x-2 md:gap-y-2 md:gap-x-3 mb-2 flex-wrap">
        {/* Desktop title & status. Its large grow factor soaks up spare space
            so the filters keep their natural width on one line, but fill the
            column when they wrap below the title on narrower screens. */}
        {isDesktop && (
          <div className="flex items-center gap-2 grow-[999]">
            <RestaurantHeader isDesktop={isDesktop} hall={hall} />
            <DiningHallStatus status={derivedHallStatus} />
          </div>
        )}

        {/* Mobile summary row — the button expands the filters below */}
        {!isDesktop && (
          <div className="flex w-full gap-1 items-center justify-between">
            <RestaurantFilters
              isDesktop={isDesktop}
              periods={periods}
              availablePeriodTimes={availablePeriodTimes}
              selectedDate={selectedDate}
              handleDateSelect={handleDateSelect}
              calendarRange={calendarRange}
              stations={stations}
            />
            <MobileActions
              isDesktop={isDesktop}
              hallEvents={hallEvents}
              selectedDate={selectedDate}
              handleDateSelect={handleDateSelect}
              calendarRange={calendarRange}
            />
          </div>
        )}

        <div
          id="tour-filters-mobile"
          className="flex flex-col gap-3 w-full md:w-auto md:grow md:flex-row md:items-center md:justify-end"
        >
          {/* Shown even with mobile filters collapsed, since the setting persists */}
          {showSuitableDishesOnly && (
            <Chip
              label="Suitable dishes only"
              color="primary"
              variant="outlined"
              onDelete={() => setShowSuitableDishesOnly(false)}
              className="self-start ml-3 md:self-auto md:ml-0"
            />
          )}

          {/* Meal & date selectors */}
          {isDesktop && (
            <RestaurantFilters
              isDesktop={isDesktop}
              periods={periods}
              availablePeriodTimes={availablePeriodTimes}
              selectedDate={selectedDate}
              handleDateSelect={handleDateSelect}
              calendarRange={calendarRange}
              stations={stations}
            />
          )}
        </div>
      </div>

      {/* Station tabs (desktop only) */}
      <DesktopTabs
        isDesktop={isDesktop}
        isLoading={isLoading}
        isError={isError}
        stations={stations}
      />
    </div>
  );
}
