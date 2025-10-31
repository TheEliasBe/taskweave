export function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function formatDayLabel(d: Date) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function getConsecutiveDays(start: Date, count: number) {
  return Array.from({ length: count }, (_, i) => addDays(start, i));
}
