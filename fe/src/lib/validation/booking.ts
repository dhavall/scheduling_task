import { z } from "zod";

export const bookingFormSchema = z.object({
  bookedByName: z.string().trim().min(2, "Your name is required"),
  bookedByEmail: z.string().trim().email("Enter a valid email"),
});

export type BookingFormValues = z.infer<typeof bookingFormSchema>;
