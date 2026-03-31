import { createSchema } from "graphql-yoga";
import { authResolvers } from "../modules/auth/auth.resolver";
import { availabilityResolvers } from "../modules/availability/availability.resolver";
import { bookingLinkResolvers } from "../modules/booking-link/booking-link.resolver";
import { bookingResolvers } from "../modules/booking/booking.resolver";

const resolvers = {
  Query: {
    ...authResolvers.Query,
    ...availabilityResolvers.Query,
    ...bookingResolvers.Query,
  },
  Mutation: {
    ...authResolvers.Mutation,
    ...availabilityResolvers.Mutation,
    ...bookingLinkResolvers.Mutation,
    ...bookingResolvers.Mutation,
  },
};

export const schema = createSchema({
  typeDefs: /* GraphQL */ `
    type User {
      id: ID!
      name: String!
      email: String!
      createdAt: String!
      updatedAt: String!
    }

    type BookingLink {
      id: ID!
      slug: String!
      isActive: Boolean!
      createdAt: String!
      updatedAt: String!
    }

    type AvailabilityWindow {
      id: ID!
      date: String!
      startTime: String!
      endTime: String!
      createdAt: String!
      updatedAt: String!
    }

    enum AdminSlotStatus {
      AVAILABLE
      BOOKED
    }

    type AdminSlot {
      startTime: String!
      endTime: String!
      status: AdminSlotStatus!
    }

    type Slot {
      startTime: String!
      endTime: String!
    }

    type Booking {
      id: ID!
      date: String!
      startTime: String!
      endTime: String!
      bookedByName: String!
      bookedByEmail: String!
      status: String!
      createdAt: String!
    }

    type AuthPayload {
      user: User!
      token: String!
    }

    type PublicBookingPage {
      slug: String!
      hostName: String!
      availableDates: [String!]!
    }

    type DashboardOverview {
      user: User!
      bookingLink: BookingLink
      availabilityWindows: [AvailabilityWindow!]!
    }

    input SignUpInput {
      name: String!
      email: String!
      password: String!
    }

    input LoginInput {
      email: String!
      password: String!
    }

    input CreateAvailabilityInput {
      date: String!
      startTime: String!
      endTime: String!
    }

    input BookSlotInput {
      slug: String!
      date: String!
      startTime: String!
      bookedByName: String!
      bookedByEmail: String!
    }

    type Query {
      me: User!
      dashboardOverview: DashboardOverview!
      availabilityWindowSlots(availabilityWindowId: ID!): [AdminSlot!]!
      publicBookingPage(slug: String!): PublicBookingPage!
      availableSlots(slug: String!, date: String!): [Slot!]!
    }

    type Mutation {
      signUp(input: SignUpInput!): AuthPayload!
      login(input: LoginInput!): AuthPayload!
      createAvailability(input: CreateAvailabilityInput!): AvailabilityWindow!
      generateBookingLink: BookingLink!
      bookSlot(input: BookSlotInput!): Booking!
    }
  `,
  resolvers,
});
