import { graphqlRequest } from "@/lib/graphql/client";
import type { BookingLink } from "@/lib/graphql/types";

type BookingLinkResponse = {
  generateBookingLink: BookingLink;
};

export async function generateBookingLink() {
  const data = await graphqlRequest<BookingLinkResponse>(
    `
      mutation GenerateBookingLink {
        generateBookingLink {
          id
          slug
          isActive
        }
      }
    `,
  );

  return data.generateBookingLink;
}
