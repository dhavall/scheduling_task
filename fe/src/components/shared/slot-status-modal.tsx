import type { AdminSlot } from "@/lib/graphql/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SlotStatusModalProps = {
  isOpen: boolean;
  title: string;
  subtitle: string;
  slots: AdminSlot[];
  isLoading: boolean;
  hasError: boolean;
  onClose: () => void;
  onRetry: () => void;
};

export function SlotStatusModal({
  isOpen,
  title,
  subtitle,
  slots,
  isLoading,
  hasError,
  onClose,
  onRetry,
}: SlotStatusModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="Slot overview"
    >
      <Card className="flex w-full max-w-2xl flex-col">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-2">
            <CardTitle>{title}</CardTitle>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </CardHeader>
        <CardContent className="flex max-h-[70vh] flex-col">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading slots...</p>
          ) : null}

          {!isLoading && hasError ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                We could not load slot status for this availability window.
              </p>
              <Button type="button" variant="outline" onClick={onRetry}>
                Retry
              </Button>
            </div>
          ) : null}

          {!isLoading && !hasError ? (
            <ul className="flex-1 space-y-3 overflow-y-auto pr-1">
              {slots.map((slot) => (
                <li
                  key={`${slot.startTime}-${slot.endTime}`}
                  className="flex items-center justify-between rounded-lg border border-border bg-card p-3 text-sm"
                >
                  <span>
                    {slot.startTime} - {slot.endTime}
                  </span>
                  <span
                    className={
                      slot.status === "BOOKED"
                        ? "font-medium text-destructive"
                        : "font-medium text-emerald-600"
                    }
                  >
                    {slot.status === "BOOKED" ? "Booked" : "Available"}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
