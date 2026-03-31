import { graphqlRequest } from "@/lib/graphql/client";
import type { AdminSlot, DashboardOverview } from "@/lib/graphql/types";

type DashboardOverviewResponse = {
  dashboardOverview: DashboardOverview;
};

type AvailabilityWindowSlotsResponse = {
  availabilityWindowSlots: AdminSlot[];
};

export async function loadDashboardOverview() {
  const data = await graphqlRequest<DashboardOverviewResponse>(
    `
      query DashboardOverview {
        dashboardOverview {
          user {
            id
            name
            email
          }
          bookingLink {
            id
            slug
            isActive
          }
          availabilityWindows {
            id
            date
            startTime
            endTime
          }
        }
      }
    `,
  );

  return data.dashboardOverview;
}

export async function loadAvailabilityWindowSlots(availabilityWindowId: string) {
  const data = await graphqlRequest<AvailabilityWindowSlotsResponse, { availabilityWindowId: string }>(
    `
      query AvailabilityWindowSlots($availabilityWindowId: ID!) {
        availabilityWindowSlots(availabilityWindowId: $availabilityWindowId) {
          startTime
          endTime
          status
        }
      }
    `,
    { availabilityWindowId },
  );

  return data.availabilityWindowSlots;
}
