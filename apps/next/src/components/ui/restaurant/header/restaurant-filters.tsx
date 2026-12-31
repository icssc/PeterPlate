"use client";

import {
  ArrowDropDownRounded,
  GridView,
  Menu as MenuIcon,
} from "@mui/icons-material";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { useTheme } from "next-themes";
import type { CalendarRange } from "@/components/ui/toolbar";
import { useRestaurantUIStore } from "@/context/useRestaurantUIStore";
import { formatOpenCloseTime, toTitleCase } from "@/utils/funcs";

interface RestaurantFiltersProps {
  isDesktop: boolean;
  periods: string[];
  availablePeriodTimes: Record<string, [Date, Date] | null> | undefined;
  // Date selection is owned by date-context, not the UI store
  selectedDate: Date | undefined;
  handleDateSelect: (date: Date | undefined) => void;
  calendarRange: CalendarRange | null;
}

export function RestaurantFilters({
  isDesktop,
  periods,
  availablePeriodTimes,
  selectedDate,
  handleDateSelect,
  calendarRange,
}: RestaurantFiltersProps) {
  const { resolvedTheme } = useTheme();

  const selectedPeriod = useRestaurantUIStore((s) => s.selectedPeriod);
  const setSelectedPeriod = useRestaurantUIStore((s) => s.setSelectedPeriod);
  const isDatePickerOpen = useRestaurantUIStore((s) => s.isDatePickerOpen);
  const setIsDatePickerOpen = useRestaurantUIStore(
    (s) => s.setIsDatePickerOpen,
  );
  const isCompactView = useRestaurantUIStore((s) => s.isCompactView);
  const setIsCompactView = useRestaurantUIStore((s) => s.setIsCompactView);

  return (
    // On desktop, items keep their natural widths on one line, and wrap and
    // grow to fill the column when the sidebar leaves too little room.
    <div
      className={
        isDesktop
          ? "flex flex-wrap grow gap-2"
          : "grid grid-cols-2 gap-3 w-full"
      }
    >
      <div id="tour-meal-select" className={isDesktop ? "w-52 grow" : "w-full"}>
        <FormControl fullWidth size="small" variant="outlined">
          <InputLabel
            id="meal-select-label"
            className="!text-sky-700 dark:!text-blue-300 [&.Mui-focused]:!text-sky-700 dark:[&.Mui-focused]:!text-blue-300"
          >
            Meal
          </InputLabel>
          <Select
            labelId="meal-select-label"
            value={selectedPeriod}
            label="Meal"
            onChange={(e) => setSelectedPeriod(e.target.value)}
            IconComponent={ArrowDropDownRounded}
            className="bg-white  dark:bg-surface-scroll [&_fieldset]:!border-sky-700 dark:[&_fieldset]:!border-blue-300  [&_.Mui-focused_fieldset]:!border-sky-700 dark:[&_.Mui-focused_fieldset]:!border-blue-300 [&_.MuiSvgIcon-root]:!text-sky-700 dark:[&_.MuiSvgIcon-root]:!text-blue-300"
            MenuProps={{
              anchorOrigin: {
                vertical: "bottom",
                horizontal: "left",
              },
              transformOrigin: {
                vertical: "top",
                horizontal: "left",
              },
              disableScrollLock: true,
              PaperProps: {
                style: {
                  minWidth: "280px",
                  backgroundImage: "none",
                  backgroundColor:
                    resolvedTheme === "dark"
                      ? "var(--surface-elevated)"
                      : undefined,
                  border: "1px solid",
                  borderColor:
                    resolvedTheme === "dark"
                      ? "var(--primary-accent-light)"
                      : "#0369a1",
                },
              },
            }}
            renderValue={(selected) => {
              if (!selected) {
                return <em>Select Meal</em>;
              }
              return toTitleCase(selected);
            }}
          >
            {periods.length === 0 ? (
              <MenuItem value="" disabled>
                Select Meal
              </MenuItem>
            ) : (
              periods.map((time) => {
                const mealTimeKey = time.toLowerCase();
                const periodTimes = availablePeriodTimes?.[time];
                const hasTimes = periodTimes && periodTimes.length >= 2;
                const timeString = hasTimes
                  ? formatOpenCloseTime(periodTimes[0], periodTimes[1])
                  : "Closed";

                return (
                  <MenuItem
                    key={time}
                    value={mealTimeKey}
                    className="!flex !justify-between !items-center !gap-4 [&.Mui-selected]:!bg-sky-700 [&.Mui-selected]:!text-white [&:hover]:!bg-sky-50 [&.Mui-selected:hover]:!bg-sky-800 dark:[&.Mui-selected]:!bg-blue-300 dark:[&.Mui-selected]:!text-gray-900 dark:[&:hover]:!bg-[var(--surface-tinted)] dark:[&.Mui-selected:hover]:!bg-blue-400"
                  >
                    <span>{toTitleCase(time)}</span>
                    <Typography
                      variant="caption"
                      className="text-gray-500 [.Mui-selected_&]:!text-white dark:text-zinc-400 dark:[.Mui-selected_&]:!text-gray-900"
                    >
                      {timeString}
                    </Typography>
                  </MenuItem>
                );
              })
            )}
          </Select>
        </FormControl>
      </div>

      {calendarRange && (
        <div
          id="tour-date-picker"
          className={isDesktop ? "w-[240px] grow" : "w-full"}
        >
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label="Select date"
              value={selectedDate || null}
              format={isDesktop ? "MM/dd/yyyy (EEE)" : undefined}
              onChange={(newValue) => handleDateSelect(newValue || undefined)}
              minDate={calendarRange.earliest}
              maxDate={calendarRange.latest}
              open={isDatePickerOpen}
              onOpen={() => setIsDatePickerOpen(true)}
              onClose={() => setIsDatePickerOpen(false)}
              slotProps={{
                day: {
                  sx: {
                    "&.Mui-disabled": {
                      color: "text.disabled",
                      opacity: 0.5,
                    },
                  },
                },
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
                    "bg-white dark:bg-surface-scroll [&_fieldset]:!border-sky-700 dark:[&_fieldset]:!border-blue-300 [&:hover_fieldset]:!border-sky-700 dark:[&:hover_fieldset]:!border-blue-300 [&_.Mui-focused_fieldset]:!border-sky-700 dark:[&_.Mui-focused_fieldset]:!border-blue-300 [&_.MuiSvgIcon-root]:!text-sky-700 dark:[&_.MuiSvgIcon-root]:!text-blue-300 !cursor-pointer",
                },
                openPickerIcon: {
                  className: "!text-sky-700 dark:!text-blue-300",
                },
                dialog: {
                  disableScrollLock: true,
                },
                popper: {
                  placement: "bottom-end",
                  className:
                    "[&_.MuiPaper-root]:mt-1 [&_.MuiPaper-root]:!border [&_.MuiPaper-root]:!border-sky-700 dark:[&_.MuiPaper-root]:!bg-[var(--surface-elevated)] dark:[&_.MuiPaper-root]:!border-blue-300 dark:[&_.MuiPaper-root]:![background-image:none]",
                  modifiers: [
                    {
                      name: "flip",
                      enabled: true,
                      options: {
                        altBoundary: true,
                        rootBoundary: "document",
                        padding: 8,
                      },
                    },
                    {
                      name: "preventOverflow",
                      enabled: true,
                      options: {
                        altAxis: true,
                        altBoundary: true,
                        tether: true,
                        rootBoundary: "document",
                        padding: 8,
                      },
                    },
                  ],
                },
              }}
            />
          </LocalizationProvider>
        </div>
      )}

      {/* Card / compact view toggles (desktop only; mobile has its own) */}
      {isDesktop && (
        <div id="tour-view-toggle-desktop" className="flex shrink-0 gap-2">
          <Button
            variant="outlined"
            size="small"
            type="button"
            onClick={() => setIsCompactView(false)}
            className={`!min-w-0 !w-10 !h-10 !p-0 !border-sky-700 dark:!border-blue-300 !normal-case ${!isCompactView ? "!bg-sky-700 !text-white hover:!bg-sky-700 dark:!bg-blue-300 dark:!text-gray-900" : "!bg-white !text-sky-700 hover:!bg-sky-50 dark:!bg-transparent dark:!text-white"}`}
          >
            <MenuIcon className="h-5 w-5" />
          </Button>
          <Button
            variant="outlined"
            size="small"
            type="button"
            onClick={() => setIsCompactView(true)}
            className={`!min-w-0 !w-10 !h-10 !p-0 !border-sky-700 dark:!border-blue-300 !normal-case ${isCompactView ? "!bg-sky-700 !text-white hover:!bg-sky-700 dark:!bg-blue-300 dark:!text-gray-900" : "!bg-white !text-sky-700 hover:!bg-sky-50 dark:!bg-transparent dark:!text-white"}`}
          >
            <GridView className="h-5 w-5" />
          </Button>
        </div>
      )}
    </div>
  );
}
