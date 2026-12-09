import coverage from "../../data/coverage.json";

export type Row = { day: string; platform: string; matches: number };
export type Day = { day: string; matches: number; partial: boolean };
export type Platform = { platform: string; matches: number };

export const rows = coverage.rows as Row[];
export const generatedAt = coverage.generated_at;
export const sampling = coverage.source.sampling;

/** The UTC day the export ran is still being collected. */
const partialDay = generatedAt.slice(0, 10);

export const byDay: Day[] = [...group(rows, (r) => r.day)]
  .map(([day, matches]) => ({ day, matches, partial: day === partialDay }))
  .sort((a, b) => a.day.localeCompare(b.day));

export const byPlatform: Platform[] = [...group(rows, (r) => r.platform)]
  .map(([platform, matches]) => ({ platform, matches }))
  .sort((a, b) => b.matches - a.matches);

export const total = rows.reduce((s, r) => s + r.matches, 0);

function group(data: Row[], key: (r: Row) => string): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of data) out.set(key(r), (out.get(key(r)) ?? 0) + r.matches);
  return out;
}

export const count = new Intl.NumberFormat("en-US");
export const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

export function shortDate(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/** "Dec 1 to 8", or "Nov 30 to Dec 8" when the range crosses a month. */
export function dayRange(first: string, last: string): string {
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  return `${shortDate(first)} to ${sameMonth ? String(Number(last.slice(8))) : shortDate(last)}`;
}

export function shortDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC",
  }) + " UTC";
}

/** "15:11 UTC" */
export function shortTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC",
  }) + " UTC";
}
