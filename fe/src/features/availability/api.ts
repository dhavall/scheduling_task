import { graphqlRequest } from "@/lib/graphql/client";
import type { AvailabilityWindow } from "@/lib/graphql/types";
import type { AvailabilityFormValues } from "@/lib/validation/availability";

type AvailabilityResponse = {
  createAvailability: AvailabilityWindow;
};

export async function createAvailability(input: AvailabilityFormValues) {
  const data = await graphqlRequest<AvailabilityResponse, { input: AvailabilityFormValues }>(
    `
      mutation CreateAvailability($input: CreateAvailabilityInput!) {
        createAvailability(input: $input) {
          id
          date
          startTime
          endTime
        }
      }
    `,
    { input },
  );

  return data.createAvailability;
}
