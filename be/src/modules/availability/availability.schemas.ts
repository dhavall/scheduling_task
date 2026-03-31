import { z } from "zod";
import { dateStringSchema, timeStringSchema } from "../../shared/validation/common";

export const createAvailabilitySchema = z.object({
  date: dateStringSchema,
  startTime: timeStringSchema,
  endTime: timeStringSchema,
});

export type CreateAvailabilityInput = z.infer<typeof createAvailabilitySchema>;
