"use client";

import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { useRestaurantUIStore } from "@/context/useRestaurantUIStore";
import type { CalendarRange } from "../../toolbar";
import { RestaurantDrawerWrapper } from "./restaurant-drawer-wrapper";

interface CalendarDatePickerProps {
  isDesktop: boolean;
  selectedDate: Date | undefined;
  handleDateSelect: (date: Date | undefined) => void;
  calendarRange: CalendarRange;
}

export function MobileDatePicker({
  isDesktop,
  selectedDate,
  handleDateSelect,
  calendarRange,
}: CalendarDatePickerProps) {
  const isDatePickerOpen = useRestaurantUIStore((s) => s.isDatePickerOpen);
  const setIsDatePickerOpen = useRestaurantUIStore(
    (s) => s.setIsDatePickerOpen,
  );

  return (
    <div
      id="tour-date-picker"
      className={isDesktop ? "w-[240px] grow" : "w-full"}
    >
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <DatePicker
          label="Select date"
          value={selectedDate || null}
          format={isDesktop ? "MM/dd/yyyy (EEE)" : "MM/dd/yyyy (EEEE)"}
          onChange={(newValue) => handleDateSelect(newValue || undefined)}
          minDate={calendarRange.earliest}
          maxDate={calendarRange.latest}
          open={false}
          onOpen={() => setIsDatePickerOpen(true)}
          onClose={() => setIsDatePickerOpen(false)}
          slots={{
            popper: () => {},
          }}
          slotProps={{
            textField: {
              size: "small",
              fullWidth: true,
              onClick: () => setIsDatePickerOpen(true),
              InputLabelProps: {
                className: "!text-sky-700 dark:!text-blue-300",
              },
              inputProps: {
                readOnly: true,
                className: "!cursor-pointer",
              },
              className:
                "[&_.MuiPickersSectionList-root]:!text-sm bg-white dark:!bg-transparent dark:bg-surface-scroll [&_fieldset]:!border-sky-700 dark:[&_fieldset]:!border-blue-300 [&:hover_fieldset]:!border-sky-700 dark:[&:hover_fieldset]:!border-blue-300 [&_.Mui-focused_fieldset]:!border-sky-700 dark:[&_.Mui-focused_fieldset]:!border-blue-300 [&_.MuiSvgIcon-root]:!text-sky-700 dark:[&_.MuiSvgIcon-root]:!text-blue-300 !cursor-pointer",
            },
            openPickerIcon: {
              className: "!text-sky-700 dark:!text-blue-300",
            },
            dialog: {
              disableScrollLock: true,
            },
          }}
        />
        <RestaurantDrawerWrapper
          open={isDatePickerOpen}
          onClose={() => setIsDatePickerOpen(false)}
          title=""
          actionButtonText="Jump"
          onClickActionButton={() => setIsDatePickerOpen(false)}
          className="[&_#innerWrapper]:p-0 [&_#innerWrapper]:m-0"
        >
          <DateCalendar
            value={selectedDate}
            onChange={(newValue) => {
              handleDateSelect(newValue || undefined);
            }}
            className="p-0"
            slotProps={{
              calendarHeader: {
                className:
                  "[&_.MuiPickersCalendarHeader-label]:!text-sky-700 dark:[&_.MuiPickersCalendarHeader-label]:!text-blue-300 [&_.MuiPickersCalendarHeader-label]:!text-xl [&_.MuiPickersCalendarHeader-label]:font-bold",
              },
            }}
            minDate={calendarRange.earliest}
            maxDate={calendarRange.latest}
          />
        </RestaurantDrawerWrapper>
      </LocalizationProvider>
    </div>
  );
}
