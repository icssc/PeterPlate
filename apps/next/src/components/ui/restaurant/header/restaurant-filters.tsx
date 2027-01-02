"use client";

import type { Station } from "@api/index";
import {
  ArrowDropDownRounded,
  GridView,
  Menu as MenuIcon,
  LocalDining as StationIcon,
} from "@mui/icons-material";
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { useTheme } from "next-themes";
import { useState } from "react";
import type { CalendarRange } from "@/components/ui/toolbar";
import { useRestaurantUIStore } from "@/context/useRestaurantUIStore";
import {
  formatOpenCloseTime,
  scrollToStation,
  toTitleCase,
} from "@/utils/funcs";
import { cn } from "@/utils/tw";
import { RestaurantDrawerWrapper } from "./restaurant-drawer-wrapper";

interface RestaurantFiltersProps {
  isDesktop: boolean;
  periods: string[];
  availablePeriodTimes: Record<string, [Date, Date] | null> | undefined;
  // Date selection is owned by date-context, not the UI store
  selectedDate: Date | undefined;
  handleDateSelect: (date: Date | undefined) => void;
  calendarRange: CalendarRange | null;
  stations: Station[];
}

export function RestaurantFilters({
  isDesktop,
  periods,
  availablePeriodTimes,
  selectedDate,
  handleDateSelect,
  calendarRange,
  stations,
}: RestaurantFiltersProps) {
  const { resolvedTheme } = useTheme();

  const selectedPeriod = useRestaurantUIStore((s) => s.selectedPeriod);
  const setSelectedPeriod = useRestaurantUIStore((s) => s.setSelectedPeriod);
  const [isPeriodDrawerOpen, setIsPeriodDrawerOpen] = useState(false);

  const isDatePickerOpen = useRestaurantUIStore((s) => s.isDatePickerOpen);
  const setIsDatePickerOpen = useRestaurantUIStore(
    (s) => s.setIsDatePickerOpen,
  );
  const isCompactView = useRestaurantUIStore((s) => s.isCompactView);
  const setIsCompactView = useRestaurantUIStore((s) => s.setIsCompactView);

  // Station Drawer states
  const isMenuDrawerOpen = useRestaurantUIStore((s) => s.isMenuDrawerOpen);
  const setIsMenuDrawerOpen = useRestaurantUIStore(
    (s) => s.setIsMenuDrawerOpen,
  );
  const selectedStation = useRestaurantUIStore((s) => s.selectedStation);
  const setSelectedStation = useRestaurantUIStore((s) => s.setSelectedStation);

  return (
    // On desktop, items keep their natural widths on one line, and wrap and
    // grow to fill the column when the sidebar leaves too little room.
    <div
      className={
        isDesktop
          ? "flex flex-wrap grow gap-2"
          : "flex justify-between gap-5 w-full justify-end"
      }
    >
      <div
        id="tour-meal-select"
        className={isDesktop ? "w-52 grow" : "flex w-full gap-2"}
      >
        {/* Meal menu: Dropdown on desktop */}
        <FormControl fullWidth={isDesktop} size="small" variant="outlined">
          {isDesktop ? (
            <>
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
                className="bg-white dark:bg-surface-scroll [&_fieldset]:!border-sky-700 dark:[&_fieldset]:!border-blue-300  [&_.Mui-focused_fieldset]:!border-sky-700 dark:[&_.Mui-focused_fieldset]:!border-blue-300 [&_.MuiSvgIcon-root]:!text-sky-700 dark:[&_.MuiSvgIcon-root]:!text-blue-300"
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
            </>
          ) : (
            <>
              {/* Meal menu: Dropdown on mobile */}
              <InputLabel
                id="meal-select-label"
                className={cn(
                  "top-0 !text-sky-700 dark:!text-blue-300 [&.Mui-focused]:!text-sky-700 dark:[&.Mui-focused]:!text-blue-300",
                  !selectedPeriod && "!top-1/2 -translate-y-1/2 left-3 text-sm",
                )}
                shrink={selectedPeriod !== ""}
              >
                Meal
              </InputLabel>
              <OutlinedInput
                label="Meal"
                value={selectedPeriod ? toTitleCase(selectedPeriod) : ""}
                className="w-24 flex text-sm justify-between [&_input]:text-left [&_input]:overflow-hidden [&_input]:text-ellipsis pr-2 bg-white dark:bg-surface-scroll [&_fieldset]:!border-sky-700 dark:[&_fieldset]:!border-blue-300  [&_.Mui-focused_fieldset]:!border-sky-700 dark:[&_.Mui-focused_fieldset]:!border-blue-300 [&_.MuiSvgIcon-root]:!text-sky-700 dark:[&_.MuiSvgIcon-root]:!text-blue-300"
                type="button"
                onClick={() => setIsPeriodDrawerOpen(true)}
                endAdornment={
                  <ArrowDropDownRounded className="size-6 !text-sky-700 dark:!text-blue-300" />
                }
                notched={Boolean(selectedPeriod)}
              />
              <RestaurantDrawerWrapper
                open={isPeriodDrawerOpen}
                onClose={() => setIsPeriodDrawerOpen(false)}
                title="Meal"
                actionButtonText="Jump"
                onClickActionButton={() => {
                  setIsPeriodDrawerOpen(false);
                }}
                select
              >
                {periods.length === 0 ? (
                  <MenuItem value="" disabled>
                    Select Meal
                  </MenuItem>
                ) : (
                  periods.map((time) => {
                    const isSelected = selectedPeriod === time.toLowerCase();
                    const mealTimeKey = time.toLowerCase();
                    const periodTimes = availablePeriodTimes?.[time];
                    const hasTimes = periodTimes && periodTimes.length >= 2;
                    const timeString = hasTimes
                      ? formatOpenCloseTime(periodTimes[0], periodTimes[1])
                      : "Closed";

                    return (
                      <button
                        type="button"
                        key={time}
                        value={mealTimeKey}
                        className={cn(
                          "flex justify-between text-left px-3 py-2 text-base font-medium rounded-md transition-colors",
                          isSelected
                            ? "bg-sky-700/20 text-sky-700 outline outline-solid outline-blue-300 dark:bg-blue-300/20 dark:text-blue-300"
                            : "text-neutral-800 hover:bg-slate-100 dark:text-white dark:hover:bg-[var(--surface-tinted)]",
                        )}
                        onClick={() => {
                          setSelectedPeriod(time);
                        }}
                      >
                        <span>{toTitleCase(time)}</span>
                        <Typography
                          variant="body1"
                          className={cn(
                            "text-gray-500 dark:text-zinc-400",
                            isSelected && "text-sky-700 dark:text-blue-300",
                          )}
                        >
                          {timeString}
                        </Typography>
                      </button>
                    );
                  })
                )}
              </RestaurantDrawerWrapper>
            </>
          )}
        </FormControl>
        {/* Station menu drawer */}
        {!isDesktop && (
          <>
            <Button
              variant="outlined"
              className="w-fit px-3 text-sm font-normal !border-sky-700 dark:!border-blue-300 !text-black dark:!text-white hover:bg-sky-100 dark:hover:!bg-zinc-700 !flex-nowrap !items-center gap-1"
              type="button"
              onClick={() => setIsMenuDrawerOpen(true)}
            >
              Station <StationIcon className="size-4 ml-1" />
            </Button>
            <RestaurantDrawerWrapper
              open={isMenuDrawerOpen}
              onClose={() => setIsMenuDrawerOpen(false)}
              title="Station"
              actionButtonText="Jump"
              onClickActionButton={() => {
                scrollToStation(selectedStation);
                setIsMenuDrawerOpen(false);
              }}
              select
            >
              {stations.map((station) => {
                const isSelected =
                  selectedStation === station.name.toLowerCase();
                return (
                  <button
                    type="button"
                    key={station.name}
                    className={cn(
                      "text-left px-3 py-2 text-base font-medium rounded-md transition-colors",
                      isSelected
                        ? "bg-sky-700/20 text-sky-700 outline outline-solid outline-sky-700 dark:outline-blue-300 dark:bg-blue-300/20 dark:text-blue-300"
                        : "text-neutral-800 hover:bg-slate-100 dark:text-white dark:hover:bg-[var(--surface-tinted)]",
                    )}
                    onClick={() => {
                      const val = station.name.toLowerCase();
                      setSelectedStation(val);
                    }}
                  >
                    {toTitleCase(station.name)}
                  </button>
                );
              })}
            </RestaurantDrawerWrapper>
          </>
        )}
      </div>

      {calendarRange && isDesktop && (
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

      {/* Card / compact view toggles */}
      {isDesktop ? (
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
      ) : (
        <ToggleButtonGroup
          value={isCompactView ? "compact" : "card"}
          exclusive
          onChange={(_event, newValue) => {
            if (newValue !== null) {
              setIsCompactView(newValue === "compact");
            }
          }}
          size="small"
        >
          <ToggleButton
            value="card"
            className="!border-sky-700 dark:!border-blue-300 !px-2 !min-w-0 aria-pressed:!bg-sky-700 dark:aria-pressed:!bg-blue-300 aria-pressed:!text-white dark:aria-pressed:!text-gray-900 !bg-white dark:!bg-transparent !text-sky-700 dark:!text-blue-300"
          >
            <MenuIcon className="size-5" />
          </ToggleButton>
          <ToggleButton
            value="compact"
            className="!border-sky-700 dark:!border-blue-300 !px-2 !min-w-0 aria-pressed:!bg-sky-700 dark:aria-pressed:!bg-blue-300 aria-pressed:!text-white dark:aria-pressed:!text-gray-900 !bg-white dark:!bg-transparent !text-sky-700 dark:!text-blue-300"
          >
            <GridView className="size-5" />
          </ToggleButton>
        </ToggleButtonGroup>
      )}
    </div>
  );
}
