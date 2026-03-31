import { addMinutes, format } from "date-fns";
import { parseTimeString, timeToMinutes } from "../../shared/utils/date-time";

export type GeneratedSlot = {
  startTime: string;
  endTime: string;
};

export function generateSlots(startTime: string, endTime: string): GeneratedSlot[] {
  if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
    return [];
  }

  const start = parseTimeString(startTime);
  const end = parseTimeString(endTime);
  const slots: GeneratedSlot[] = [];

  let cursor = start;

  while (addMinutes(cursor, 30) <= end) {
    const next = addMinutes(cursor, 30);
    slots.push({
      startTime: format(cursor, "HH:mm"),
      endTime: format(next, "HH:mm"),
    });
    cursor = next;
  }

  return slots;
}
