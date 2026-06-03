import { format, subDays, startOfWeek, addDays, parseISO, isValid } from "date-fns";

export function todayKey(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatDisplayDate(date = new Date()): string {
  return format(date, "EEEE, MMM d");
}

export function formatShortDate(dateStr: string): string {
  const d = parseISO(dateStr);
  return isValid(d) ? format(d, "MMM d") : dateStr;
}

export function lastNDays(n: number): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    keys.push(format(subDays(new Date(), i), "yyyy-MM-dd"));
  }
  return keys;
}

export function weekDayLabels(): { day: string; dateKey: string }[] {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(start, i);
    return { day: format(d, "EEEEE"), dateKey: format(d, "yyyy-MM-dd") };
  });
}

export function greetingName(name: string): string {
  const hour = new Date().getHours();
  const period =
    hour < 12 ? "good morning" : hour < 17 ? "good afternoon" : "good evening";
  return `${period}, ${name.toLowerCase()}`;
}
