import {
  format,
  isBefore,
  isSameDay,
  parse,
  parseISO,
  startOfDay,
} from "date-fns";
import { AppError } from "../errors/app-error";

export function parseDateString(value: string) {
  const parsed = parseISO(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new AppError("VALIDATION_ERROR", "Invalid date");
  }

  return parsed;
}

export function parseTimeString(value: string) {
  const parsed = parse(value, "HH:mm", new Date());

  if (Number.isNaN(parsed.getTime()) || format(parsed, "HH:mm") !== value) {
    throw new AppError("VALIDATION_ERROR", "Invalid time");
  }

  return parsed;
}

export function timeToMinutes(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function isPastDate(value: string) {
  return isBefore(startOfDay(parseDateString(value)), startOfDay(new Date()));
}

export function isFutureOrToday(value: string) {
  return !isPastDate(value);
}

export function isSlotInFuture(date: string, startTime: string) {
  const dateValue = parseDateString(date);
  const [hours, minutes] = startTime.split(":").map(Number);
  dateValue.setHours(hours, minutes, 0, 0);

  if (!isSameDay(dateValue, new Date())) {
    return dateValue > new Date();
  }

  return dateValue > new Date();
}
