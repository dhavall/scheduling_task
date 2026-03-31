import { z } from "zod";
import { dateStringSchema, timeStringSchema } from "../../shared/validation/common";

export const bookSlotSchema = z.object({
  slug: z.string().trim().min(1),
  date: dateStringSchema,
  startTime: timeStringSchema,
  bookedByName: z.string().trim().min(2).max(80),
  bookedByEmail: z.string().trim().email(),
});

export type BookSlotInput = z.infer<typeof bookSlotSchema>;
