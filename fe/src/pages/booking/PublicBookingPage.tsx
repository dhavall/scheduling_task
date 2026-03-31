import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";
import { PageShell } from "@/components/shared/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loadPublicPage, loadSlots, bookSlot } from "@/features/public-booking/api";
import { formatDateLabel, formatTimeLabel } from "@/lib/dates/slots";
import { getErrorMessage } from "@/lib/graphql/client";
import type { BookingConfirmation, PublicBookingPageData, PublicSlot } from "@/lib/graphql/types";
import { bookingFormSchema, type BookingFormValues } from "@/lib/validation/booking";
import { NotFoundPage } from "@/pages/not-found/NotFoundPage";

export function PublicBookingPage() {
  const { slug } = useParams();
  const [pageData, setPageData] = useState<PublicBookingPageData | null>(null);
  const [slots, setSlots] = useState<PublicSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  const bookingForm = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      bookedByName: "",
      bookedByEmail: "",
    },
  });

  useEffect(() => {
    let isActive = true;

    async function fetchPage() {
      if (!slug) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        const result = await loadPublicPage(slug);
        if (!isActive) {
          return;
        }

        setPageData(result);
        setSelectedDate(result.availableDates[0] ?? "");
        setNotFound(false);
      } catch {
        if (isActive) {
          setNotFound(true);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    void fetchPage();

    return () => {
      isActive = false;
    };
  }, [slug]);

  useEffect(() => {
    let isActive = true;

    async function fetchSlots() {
      if (!slug || !selectedDate) {
        setSlots([]);
        return;
      }

      try {
        const nextSlots = await loadSlots(slug, selectedDate);
        if (!isActive) {
          return;
        }

        setSlots(nextSlots);
        if (!nextSlots.some(slot => slot.startTime === selectedSlot)) {
          setSelectedSlot("");
        }
      } catch (error) {
        if (isActive) {
          toast.error(getErrorMessage(error));
          setSlots([]);
        }
      }
    }

    void fetchSlots();

    return () => {
      isActive = false;
    };
  }, [selectedDate, selectedSlot, slug]);

  const selectedSlotLabel = useMemo(() => {
    if (!selectedSlot) {
      return "";
    }

    return formatTimeLabel(selectedSlot);
  }, [selectedSlot]);

  const onBook = bookingForm.handleSubmit(async values => {
    if (!slug || !selectedDate || !selectedSlot) {
      toast.error("Please select a slot before booking");
      return;
    }

    try {
      const result = await bookSlot({
        slug,
        date: selectedDate,
        startTime: selectedSlot,
        ...values,
      });

      setConfirmation(result);
      toast.success("Booking confirmed");
      const nextSlots = await loadSlots(slug, selectedDate);
      setSlots(nextSlots);
      setSelectedSlot("");
      bookingForm.reset();
    } catch (error) {
      toast.error(getErrorMessage(error));
      const nextSlots = await loadSlots(slug, selectedDate);
      setSlots(nextSlots);
      setSelectedSlot("");
    }
  });

  if (notFound) {
    return <NotFoundPage />;
  }

  if (loading) {
    return (
      <PageShell title="Loading booking page" subtitle="Checking the booking link and preparing the available dates.">
        <Card className="max-w-xl">
          <CardContent className="pt-6 text-sm text-muted-foreground">Loading...</CardContent>
        </Card>
      </PageShell>
    );
  }

  if (!pageData) {
    return <NotFoundPage />;
  }

  return (
    <PageShell
      title={`Book time with ${pageData.hostName}`}
      subtitle="Choose a future date, pick one of the remaining 30-minute slots, and confirm your booking."
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Available dates</CardTitle>
            <CardDescription>Only future dates with at least one open slot are shown.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {pageData.availableDates.length === 0 ? (
              <p className="text-sm text-muted-foreground">There are no open booking dates right now.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {pageData.availableDates.map(date => (
                  <Button
                    key={date}
                    type="button"
                    variant={selectedDate === date ? "default" : "outline"}
                    onClick={() => {
                      setSelectedDate(date);
                      setConfirmation(null);
                    }}
                  >
                    {formatDateLabel(date)}
                  </Button>
                ))}
              </div>
            )}

            <div className="space-y-3">
              <h2 className="text-sm font-semibold">Available slots</h2>
              {selectedDate && slots.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {slots.map(slot => (
                    <Button
                      key={`${slot.startTime}-${slot.endTime}`}
                      type="button"
                      variant={selectedSlot === slot.startTime ? "default" : "outline"}
                      onClick={() => setSelectedSlot(slot.startTime)}
                    >
                      {formatTimeLabel(slot.startTime)}
                    </Button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {selectedDate ? "No slots are available for this date." : "Choose a date to see the remaining time slots."}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Confirm your booking</CardTitle>
            <CardDescription>
              {selectedSlotLabel ? `Selected slot: ${selectedSlotLabel}` : "Pick a slot, then enter your details to book it."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="space-y-4" onSubmit={onBook}>
              <div className="space-y-2">
                <Label htmlFor="booking-name">Your name</Label>
                <Input id="booking-name" {...bookingForm.register("bookedByName")} />
                {bookingForm.formState.errors.bookedByName ? (
                  <p className="text-sm font-medium text-destructive">{bookingForm.formState.errors.bookedByName.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="booking-email">Your email</Label>
                <Input id="booking-email" type="email" {...bookingForm.register("bookedByEmail")} />
                {bookingForm.formState.errors.bookedByEmail ? (
                  <p className="text-sm font-medium text-destructive">{bookingForm.formState.errors.bookedByEmail.message}</p>
                ) : null}
              </div>

              <Button className="w-full" type="submit" disabled={bookingForm.formState.isSubmitting}>
                {bookingForm.formState.isSubmitting ? "Booking..." : "Book"}
              </Button>
            </form>

            {confirmation ? (
              <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
                <p className="font-medium">Booking confirmed</p>
                <p className="mt-1 text-muted-foreground">
                  {confirmation.bookedByName} booked {confirmation.date} at {formatTimeLabel(confirmation.startTime)}.
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
