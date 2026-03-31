import { graphqlRequest } from "@/lib/graphql/client";
import type { BookingConfirmation, PublicBookingPageData, PublicSlot } from "@/lib/graphql/types";
import type { BookingFormValues } from "@/lib/validation/booking";

type PublicBookingPageResponse = {
  publicBookingPage: PublicBookingPageData;
};

type AvailableSlotsResponse = {
  availableSlots: PublicSlot[];
};

type BookingResponse = {
  bookSlot: BookingConfirmation;
};

export async function loadPublicPage(slug: string) {
  const data = await graphqlRequest<PublicBookingPageResponse, { slug: string }>(
    `
      query PublicBookingPage($slug: String!) {
        publicBookingPage(slug: $slug) {
          slug
          hostName
          availableDates
        }
      }
    `,
    { slug },
  );

  return data.publicBookingPage;
}

export async function loadSlots(slug: string, date: string) {
  const data = await graphqlRequest<AvailableSlotsResponse, { slug: string; date: string }>(
    `
      query AvailableSlots($slug: String!, $date: String!) {
        availableSlots(slug: $slug, date: $date) {
          startTime
          endTime
        }
      }
    `,
    { slug, date },
  );

  return data.availableSlots;
}

export async function bookSlot(input: BookingFormValues & { slug: string; date: string; startTime: string }) {
  const data = await graphqlRequest<BookingResponse, { input: BookingFormValues & { slug: string; date: string; startTime: string } }>(
    `
      mutation BookSlot($input: BookSlotInput!) {
        bookSlot(input: $input) {
          id
          date
          startTime
          endTime
          bookedByName
          bookedByEmail
        }
      }
    `,
    { input },
  );

  return data.bookSlot;
}
