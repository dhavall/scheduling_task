export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthPayload = {
  user: AuthUser;
  token: string;
};

export type AvailabilityWindow = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
};

export type BookingLink = {
  id: string;
  slug: string;
  isActive: boolean;
};

export type PublicBookingPageData = {
  slug: string;
  hostName: string;
  availableDates: string[];
};

export type PublicSlot = {
  startTime: string;
  endTime: string;
};

export type BookingConfirmation = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  bookedByName: string;
  bookedByEmail: string;
};

export type DashboardOverview = {
  user: AuthUser;
  bookingLink: BookingLink | null;
  availabilityWindows: AvailabilityWindow[];
};

export type AdminSlotStatus = "AVAILABLE" | "BOOKED";

export type AdminSlot = {
  startTime: string;
  endTime: string;
  status: AdminSlotStatus;
};
