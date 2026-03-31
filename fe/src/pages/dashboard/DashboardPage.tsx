import { useEffect, useMemo, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { PageShell } from "@/components/shared/page-shell";
import { SlotStatusModal } from "@/components/shared/slot-status-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/use-auth";
import { createAvailability } from "@/features/availability/api";
import { generateBookingLink } from "@/features/booking-link/api";
import { loadAvailabilityWindowSlots, loadDashboardOverview } from "@/features/dashboard/api";
import { getErrorMessage, isUnauthorizedError } from "@/lib/graphql/client";
import type { AdminSlot, AvailabilityWindow, DashboardOverview } from "@/lib/graphql/types";
import { availabilityFormSchema, type AvailabilityFormValues } from "@/lib/validation/availability";

export function DashboardPage() {
  const navigate = useNavigate();
  const { auth, logout } = useAuth();
  const authToken = auth?.token ?? null;
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [isLoadingOverview, setIsLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState(false);
  const [selectedWindow, setSelectedWindow] = useState<AvailabilityWindow | null>(null);
  const [slotStatus, setSlotStatus] = useState<AdminSlot[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState(false);
  const [hasCopiedBookingUrl, setHasCopiedBookingUrl] = useState(false);
  const hasHandledUnauthorizedRef = useRef(false);
  const copyResetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const form = useForm<AvailabilityFormValues>({
    resolver: zodResolver(availabilityFormSchema),
    defaultValues: {
      date: "",
      startTime: "",
      endTime: "",
    },
  });

  useEffect(() => {
    if (!authToken) {
      navigate("/login", { replace: true });
    }
  }, [authToken, navigate]);

  useEffect(() => {
    return () => {
      if (copyResetTimeoutRef.current) {
        clearTimeout(copyResetTimeoutRef.current);
      }
    };
  }, []);

  const handleUnauthorized = () => {
    if (hasHandledUnauthorizedRef.current) {
      return;
    }

    hasHandledUnauthorizedRef.current = true;
    logout();
    toast.error("Your session expired. Please log in again.");
    navigate("/login", { replace: true });
  };

  const refreshOverview = async () => {
    if (!authToken) {
      return;
    }

    setIsLoadingOverview(true);
    setOverviewError(false);

    try {
      const nextOverview = await loadDashboardOverview();
      setOverview(nextOverview);
      hasHandledUnauthorizedRef.current = false;
    } catch (error) {
      if (isUnauthorizedError(error)) {
        setOverview(null);
        handleUnauthorized();
        return;
      }

      setOverviewError(true);
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoadingOverview(false);
    }
  };

  useEffect(() => {
    if (authToken) {
      void refreshOverview();
    }
  }, [authToken]);

  const onSaveAvailability = form.handleSubmit(async values => {
    try {
      await createAvailability(values);
      await refreshOverview();
      toast.success("Availability saved");
      form.reset();
    } catch (error) {
      if (isUnauthorizedError(error)) {
        handleUnauthorized();
        return;
      }

      toast.error(getErrorMessage(error));
    }
  });

  const handleGenerateLink = async () => {
    try {
      await generateBookingLink();
      await refreshOverview();
      toast.success("Booking link ready");
    } catch (error) {
      if (isUnauthorizedError(error)) {
        handleUnauthorized();
        return;
      }

      toast.error(getErrorMessage(error));
    }
  };

  const loadSlotsForWindow = async (window: AvailabilityWindow) => {
    setSelectedWindow(window);
    setIsLoadingSlots(true);
    setSlotError(false);

    try {
      const nextSlots = await loadAvailabilityWindowSlots(window.id);
      setSlotStatus(nextSlots);
    } catch (error) {
      if (isUnauthorizedError(error)) {
        setSelectedWindow(null);
        setSlotStatus([]);
        setSlotError(false);
        handleUnauthorized();
        return;
      }

      setSlotError(true);
      setSlotStatus([]);
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const bookingUrl = useMemo(() => {
    if (!overview?.bookingLink) {
      return "";
    }

    return `${window.location.origin}/book/${overview.bookingLink.slug}`;
  }, [overview?.bookingLink]);

  const handleCopyBookingLink = async () => {
    if (!bookingUrl) {
      return;
    }

    try {
      await navigator.clipboard.writeText(bookingUrl);
      setHasCopiedBookingUrl(true);
      toast.success("Booking link copied");

      if (copyResetTimeoutRef.current) {
        clearTimeout(copyResetTimeoutRef.current);
      }

      copyResetTimeoutRef.current = setTimeout(() => {
        setHasCopiedBookingUrl(false);
      }, 1500);
    } catch {
      toast.error("Could not copy booking link");
    }
  };

  if (!auth) {
    return null;
  }

  return (
    <PageShell
      title={`Welcome, ${auth.user.name}`}
      subtitle="Save one-off availability windows, then generate a public booking page that automatically hides reserved slots."
      actions={
        <Button
          variant="outline"
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
        >
          Logout
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Add availability</CardTitle>
            <CardDescription>Select a date, then choose the start and end time for that date.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4 md:grid-cols-3" onSubmit={onSaveAvailability}>
              <div className="space-y-2">
                <Label htmlFor="availability-date">Date</Label>
                <Input id="availability-date" type="date" {...form.register("date")} />
                {form.formState.errors.date ? (
                  <p className="text-sm font-medium text-destructive">{form.formState.errors.date.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="availability-start">Start time</Label>
                <Input id="availability-start" type="time" {...form.register("startTime")} />
                {form.formState.errors.startTime ? (
                  <p className="text-sm font-medium text-destructive">{form.formState.errors.startTime.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="availability-end">End time</Label>
                <Input id="availability-end" type="time" {...form.register("endTime")} />
                {form.formState.errors.endTime ? (
                  <p className="text-sm font-medium text-destructive">{form.formState.errors.endTime.message}</p>
                ) : null}
              </div>

              <div className="md:col-span-3">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Saving..." : "Save availability"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Booking link</CardTitle>
            <CardDescription>Generate a stable public link that visitors can use to book an open slot.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleGenerateLink}>Generate link</Button>
            {bookingUrl ? (
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">Public booking URL</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => void handleCopyBookingLink()}>
                    {hasCopiedBookingUrl ? "Copied" : "Copy link"}
                  </Button>
                </div>
                <code className="break-all text-sm">{bookingUrl}</code>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No link generated yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Saved availability</CardTitle>
          <CardDescription>These windows are loaded from the backend and stay visible after refresh.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingOverview ? (
            <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
          ) : overviewError ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">We could not load your saved availability.</p>
              <Button type="button" variant="outline" onClick={() => void refreshOverview()}>
                Retry
              </Button>
            </div>
          ) : !overview || overview.availabilityWindows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No availability has been saved yet.</p>
          ) : (
            <ul className="space-y-3">
              {overview.availabilityWindows.map(item => (
                <li key={item.id} className="rounded-lg border border-border bg-card p-4 text-sm">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <span className="font-medium">{item.date}</span>
                      <span className="ml-2 text-muted-foreground">
                        {item.startTime} to {item.endTime}
                      </span>
                    </div>
                    <Button type="button" variant="outline" onClick={() => void loadSlotsForWindow(item)}>
                      See slots
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <SlotStatusModal
        isOpen={selectedWindow !== null}
        title="Slot overview"
        subtitle={selectedWindow ? `${selectedWindow.date} · ${selectedWindow.startTime} to ${selectedWindow.endTime}` : ""}
        slots={slotStatus}
        isLoading={isLoadingSlots}
        hasError={slotError}
        onClose={() => {
          setSelectedWindow(null);
          setSlotStatus([]);
          setSlotError(false);
        }}
        onRetry={() => {
          if (selectedWindow) {
            void loadSlotsForWindow(selectedWindow);
          }
        }}
      />
    </PageShell>
  );
}
