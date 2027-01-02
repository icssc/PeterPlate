import { BeachAccess, ExpandMore, MoreVert } from "@mui/icons-material";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  Chip,
  IconButton,
  Typography,
} from "@mui/material";
import type { Event } from "@peterplate/validators";
import { useRestaurantUIStore } from "@/context/useRestaurantUIStore";
import { isValidDate } from "@/utils/funcs";
import type { CalendarRange } from "../../toolbar";
import { MobileDatePicker } from "./mobile-date-picker";
import { RestaurantDrawerWrapper } from "./restaurant-drawer-wrapper";

interface MobileActionsProps {
  isDesktop: boolean;
  hallEvents: Event[];
  selectedDate: Date | undefined;
  handleDateSelect: (date: Date | undefined) => void;
  calendarRange: CalendarRange | null;
}

export function MobileActions({
  isDesktop,
  hallEvents,
  selectedDate,
  handleDateSelect,
  calendarRange,
}: MobileActionsProps) {
  const isFiltersExpanded = useRestaurantUIStore((s) => s.isFiltersExpanded);
  const setIsFiltersExpanded = useRestaurantUIStore(
    (s) => s.setIsFiltersExpanded,
  );

  const isScheduleDrawerOpen = useRestaurantUIStore(
    (s) => s.isScheduleDrawerOpen,
  );
  const setIsScheduleDrawerOpen = useRestaurantUIStore(
    (s) => s.setIsScheduleDrawerOpen,
  );

  return (
    <>
      <IconButton
        id="tour-expand-filters"
        onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
        aria-label={isFiltersExpanded ? "Hide filters" : "Show filters"}
        aria-expanded={isFiltersExpanded}
        size="small"
        className="!text-sky-700 dark:!text-white"
      >
        <MoreVert />
      </IconButton>
      <RestaurantDrawerWrapper
        open={isFiltersExpanded}
        onClose={() => setIsFiltersExpanded(false)}
        title="More"
        actionButtonText="Done"
        onClickActionButton={() => setIsFiltersExpanded(false)}
      >
        {/* Date Picker */}
        {calendarRange && (
          <MobileDatePicker
            isDesktop={isDesktop}
            selectedDate={selectedDate}
            handleDateSelect={handleDateSelect}
            calendarRange={calendarRange}
          />
        )}

        {/* Special schedules drawer */}
        <Button
          variant="outlined"
          className="!flex-[1.5] !h-8 font-normal text-sm pl-3 pr-2 py-2 !border-sky-700 dark:!border-blue-300 !text-black dark:!text-white hover:bg-sky-100 dark:hover:!bg-zinc-700 !flex-nowrap justify-between !items-center"
          type="button"
          onClick={() => setIsScheduleDrawerOpen(true)}
        >
          <span className="whitespace-nowrap overflow-hidden text-ellipsis">
            View Special Schedules
          </span>
          <BeachAccess className="text-sky-700 dark:text-blue-300" />
        </Button>
        <RestaurantDrawerWrapper
          open={isScheduleDrawerOpen}
          onClose={() => setIsScheduleDrawerOpen(false)}
          title="Special Schedules"
          actionButtonText="Done"
          onClickActionButton={() => setIsScheduleDrawerOpen(false)}
        >
          {hallEvents.length > 0 ? (
            hallEvents.map((event) => {
              // Use whichever date is known when the other is missing
              const start = new Date(
                isValidDate(event.start) ? event.start : event.end,
              );
              const end = new Date(
                isValidDate(event.end) ? event.end : event.start,
              );
              const now = new Date();
              const isActive = start && end && now >= start && now <= end;
              const dateRange =
                start && end
                  ? `${start.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} - ${end.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`
                  : "";
              return (
                <Accordion
                  key={`${event.title}-${String(event.start)}-${event.restaurantId}`}
                  disableGutters
                  elevation={0}
                  className="before:hidden border-b dark:border-blue-300/30 last:border-b-0 dark:bg-transparent"
                >
                  <AccordionSummary
                    expandIcon={
                      <ExpandMore className="text-sky-700 dark:text-blue-300" />
                    }
                    className="dark:!bg-transparent"
                  >
                    <div className="flex flex-col w-full pr-2 text-left">
                      <div className="flex justify-between items-center w-full">
                        <Typography
                          variant="subtitle1"
                          fontWeight={700}
                          color="primary"
                        >
                          {event.title}
                        </Typography>
                      </div>
                      <div>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          fontWeight={500}
                          className="dark:text-zinc-400"
                        >
                          {dateRange}
                        </Typography>
                        {isActive && (
                          <Chip
                            label="Active"
                            size="small"
                            color="primary"
                            className="h-5 text-[0.7rem] ml-2 bg-emerald-500 text-white"
                          />
                        )}
                      </div>
                    </div>
                  </AccordionSummary>
                  <AccordionDetails className="py-2 bg-primary-accent/20 rounded-lg">
                    <Typography variant="body1" color="text.primary">
                      {event.description ?? dateRange}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              );
            })
          ) : (
            <Typography variant="body2" color="text.secondary">
              No special schedules.
            </Typography>
          )}
        </RestaurantDrawerWrapper>
      </RestaurantDrawerWrapper>
    </>
  );
}
