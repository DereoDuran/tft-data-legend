/**
 * Shared by the analysis pages (src/pages/analyses/) and their charts: number
 * and date formats in English, and the summary statistics the pages quote.
 * Safe to import in the browser: it reads no data file.
 */

const integer = new Intl.NumberFormat("en-US");

/** "142,381" */
export const count = (n: number) => integer.format(n);

/** "60%" from 0.6, with as many digits after the point as asked. */
export const pct = (share: number, digits = 0) => `${(share * 100).toFixed(digits)}%`;

/** "Dec 8, 2026" from "2026-12-08". */
export function longDate(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}

/** "Dec 3 to 7", or "Nov 30 to Dec 7" when the range crosses a month. */
export function dayRange(first: string, last: string): string {
  const short = (day: string) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  return `${short(first)} to ${sameMonth ? String(Number(last.slice(8))) : short(last)}`;
}

/** "Dec 9, 01:39 UTC" from an ISO time. */
export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC",
  }) + " UTC";
}

/** Ranks from 1; ties share the average of their ranks. */
function ranks(values: number[]): number[] {
  const order = values.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(values.length);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    for (let k = i; k <= j; k++) out[order[k][1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return out;
}

function pearson(x: number[], y: number[]): number {
  const mean = (v: number[]) => v.reduce((s, a) => s + a, 0) / v.length;
  const mx = mean(x);
  const my = mean(y);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < x.length; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
    syy += (y[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

/** Spearman's rank correlation: do the two lists put things in the same order? */
export const spearman = (x: number[], y: number[]) => pearson(ranks(x), ranks(y));

/**
 * Share of the spread in `values` that the mean of each group explains (the R² of a
 * one-way model). With groups = unit cost: how much of the gap between champions is cost.
 */
export function r2ByGroup(values: number[], groups: (string | number)[]): number {
  const sums = new Map<string | number, { sum: number; n: number }>();
  groups.forEach((g, i) => {
    const e = sums.get(g) ?? { sum: 0, n: 0 };
    e.sum += values[i];
    e.n += 1;
    sums.set(g, e);
  });
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  let within = 0;
  let total = 0;
  values.forEach((v, i) => {
    const e = sums.get(groups[i])!;
    within += (v - e.sum / e.n) ** 2;
    total += (v - mean) ** 2;
  });
  return 1 - within / total;
}
