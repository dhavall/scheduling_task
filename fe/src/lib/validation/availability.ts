import { z } from "zod";

export const availabilityFormSchema = z
  .object({
    date: z.string().min(1, "Date is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
  })
  .refine(values => values.endTime > values.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export type AvailabilityFormValues = z.infer<typeof availabilityFormSchema>;
