import { Close as CloseIcon } from "@mui/icons-material";
import { Button, Drawer, IconButton, Typography } from "@mui/material";

interface RestaurantDrawerWrapperProps {
  children: React.ReactNode;
  open: boolean;
  onClose: () => void;
  title: string;
  actionButtonText: string;
  onClickActionButton: () => void;
  select?: boolean;
  className?: string;
}

export function RestaurantDrawerWrapper({
  children,
  open,
  onClose,
  title,
  actionButtonText,
  onClickActionButton,
  select = false,
  className,
}: RestaurantDrawerWrapperProps) {
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={() => onClose()}
      slotProps={{
        paper: {
          className: `p-0 overflow-hidden rounded-t-[16px] h-auto max-h-[80vh] flex flex-col min-h-0 bg-white dark:bg-[var(--surface-elevated)] dark:border-t dark:border-blue-300/30 ${className}`,
          sx: { backgroundImage: "none" },
        },
      }}
    >
      <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-neutral-300 dark:bg-neutral-600" />
      <div className={`px-6 flex items-center justify-end pt-4`}>
        <IconButton
          onClick={() => onClose()}
          size="small"
          className="!text-gray-500 dark:!text-zinc-400"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </div>
      <div
        id="innerWrapper"
        className={`flex flex-col pb-4 overflow-y-auto ${select ? "gap-2 px-3" : "gap-3 px-6"}`}
      >
        <Typography
          variant="h1"
          fontWeight={700}
          color="primary"
          className={`text-2xl ${select && "pl-3"}`}
        >
          {title}
        </Typography>
        {children}
      </div>
      <div className={`px-6 pb-7 pt-6 border-t`}>
        <Button
          variant="contained"
          className="w-full px-6 py-2 text-base font-normal rounded-lg !border-sky-700 dark:!border-blue-300 dark:!text-black hover:bg-sky-100 dark:hover:!bg-zinc-700 !flex-nowrap !items-center gap-2"
          type="button"
          onClick={() => onClickActionButton()}
        >
          {actionButtonText}
        </Button>
      </div>
    </Drawer>
  );
}
