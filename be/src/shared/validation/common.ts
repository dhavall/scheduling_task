import { z } from "zod";

export const dateStringSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD");
export const timeStringSchema = z.string().regex(/^\d{2}:\d{2}$/, "Time must use HH:mm");
