/**
 * The numbers of the Collab analysis, all read from data/collab-band.json.
 * Shared by the page (src/pages/analyses/collab-band.mdx) and its charts (Charts.astro),
 * so the text, the cards, the tables and the charts can't drift apart.
 * The file has the 55 champions in `rows` and the other tables in `tables`.
 * The champion is 1 for each board that has it; "avg placement" is the average placement of those boards.
 */
import data from "../../../data/collab-band.json";
import { count, dateTime, pct, spearman } from "../../utils/analysis";

export interface Row {
  id: string;
  champion: string;
  cost: number;
  bands: number;
  games_in_band: number;
  play_out: number;
  play_in: number;
  first_board_out: number;
  first_board_in: number;
  eighth_board_out: number;
  eighth_board_in: number;
  boards_out: number;
  boards_in: number;
  avg_placement_out: number;
  avg_placement_in: number;
  avg_placement_out_se: number;
  avg_placement_in_se: number;
  first_rate_out: number;
  first_rate_in: number;
  top4_rate_out: number;
  top4_rate_in: number;
  eighth_rate_out: number;
  eighth_rate_in: number;
  three_star_out: number;
  three_star_in: number;
  boards_uncertain: number;
  play_out_one_band: number;
  play_in_one_band: number;
  avg_placement_out_one_band: number;
  avg_placement_in_one_band: number;
  avg_placement_out_weighted: number;
  avg_placement_in_weighted: number;
  boards_in_weighted: number;
}

export interface Band {
  band: number;
  champions: string;
  ids: string;
  size: number;
  avg_cost: number;
  games: number;
  games_one_band: number;
  collab3_rate: number;
  collab5_rate: number;
  natural_fit: number;
  winner_collab3_rate: number;
  collab3_avg_placement: number;
  collab3_top4_rate: number;
  sona_rate: number;
  draw_share: number;
}

export interface Comparison {
  test: string;
  label: string;
  who: "boards" | "regulars";
  min_affinity: number;
  split: "all" | "after" | "split";
  obs_in: number;
  obs_out: number;
  players: number;
  games: number;
  champions: number;
  champions_worse: number;
  change: number;
  se: number;
  played_in: number;
  played_out: number;
}

interface RankGroup {
  group: string;
  label: string;
  min_tier: number;
  max_tier: number;
  games: number;
}

interface RankRow {
  group: string;
  id: string;
  champion: string;
  play_out: number;
  play_in: number;
  boards_out: number;
  boards_in: number;
  avg_placement_out: number;
  avg_placement_in: number;
}

export const source = data.source;
export const rows = data.rows as Row[];
export const bands = data.tables.bands.rows as Band[];
const rankGroups = data.tables.rank_groups.rows as RankGroup[];
const byRank = data.tables.by_rank.rows as RankRow[];
const facts = new Map(data.tables.facts.rows.map((f) => [f.name, f.value as number]));

/** One single number of the facts table; fails the build if the name is not there. */
export function fact(name: string): number {
  const value = facts.get(name);
  if (value === undefined) throw new Error(`${name} is not in the facts of data/collab-band.json`);
  return value;
}

// ------------------------------------------------------------------ formats
/** "1.74×" */
export const times = (v: number, digits = 2) => `${v.toFixed(digits)}×`;
/** "+0.12" or "−0.03", with a real minus sign; "0.00" when it rounds to zero. */
export function signed(v: number, digits = 2): string {
  const text = Math.abs(v).toFixed(digits);
  return Number(text) === 0 ? text : `${v < 0 ? "−" : "+"}${text}`;
}
/** Percentage points with a sign: "−2.4 points". */
export const points = (v: number, digits = 1) => `${signed(v * 100, digits)} points`;
/** A p-value: "0.77", or "0.003" when it is under 0.01. */
export const pValue = (p: number) => (p < 0.01 ? p.toFixed(3) : p.toFixed(2));
/** A correlation with a real minus sign: "−0.87". */
export const corr = (v: number) => `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}`;
/** "A, B, C, D, E" as "A, B, C, D and E". */
export function names(list: string): string {
  const parts = list.split(", ");
  return parts.length < 2 ? list : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

const sum = (v: number[]) => v.reduce((s, a) => s + a, 0);
const mean = (v: number[]) => sum(v) / v.length;
function median(v: number[]): number {
  const s = [...v].sort((a, b) => a - b);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
const weighted = <T>(items: T[], value: (x: T) => number, weight: (x: T) => number) =>
  sum(items.map((x) => value(x) * weight(x))) / sum(items.map(weight));

// ------------------------------------------------------------------ the 55 champions
const Z = 1.96; // 95% interval of the change in avg placement

export interface Champ extends Row {
  /** How much more often it's on a board in the band: play_in / play_out. */
  ratio: number;
  /** Avg placement in the band minus out of it (up = worse). */
  change: number;
  changeSe: number;
  low: number;
  high: number;
  firstRatio: number;
  eighthRatio: number;
  /** Play rate in the band minus out of it, in share of boards. */
  gain: number;
}

export const champs: Champ[] = rows.map((r) => {
  const change = r.avg_placement_in - r.avg_placement_out;
  const changeSe = Math.sqrt(r.avg_placement_in_se ** 2 + r.avg_placement_out_se ** 2);
  return {
    ...r,
    ratio: r.play_in / r.play_out,
    change,
    changeSe,
    low: change - Z * changeSe,
    high: change + Z * changeSe,
    firstRatio: r.first_board_in / r.first_board_out,
    eighthRatio: r.eighth_board_in / r.eighth_board_out,
    gain: r.play_in - r.play_out,
  };
});

const byName = new Map(champs.map((c) => [c.champion, c]));

/** One champion; fails the build if the name is not in the data. */
export function champ(name: string): Champ {
  const c = byName.get(name);
  if (!c) throw new Error(`${name} is not in data/collab-band.json`);
  return c;
}

/** "all 55" when every champion counts, otherwise "52 of the 55". */
export const allOr = (n: number) => (n === champs.length ? `all ${n}` : `${n} of the ${champs.length}`);

export const byRatio = [...champs].sort((a, b) => b.ratio - a.ratio);
export const mostBump = byRatio[0];
export const leastBump = byRatio[byRatio.length - 1];
export const playedMore = champs.filter((c) => c.ratio > 1).length;
export const rhoBumpPlay = spearman(champs.map((c) => c.ratio), champs.map((c) => c.play_out));
/** The same bump in points of play rate: the champions played more anyway gain more. */
const byGain = [...champs].sort((a, b) => a.gain - b.gain);
export const leastGain = byGain[0];
export const mostGain = byGain[byGain.length - 1];
export const medianGain = median(champs.map((c) => c.gain));
export const rhoGainPlay = spearman(champs.map((c) => c.gain), champs.map((c) => c.play_out));
/** Cost against the bump and against the change in avg placement. */
export const rhoCostRatio = spearman(champs.map((c) => c.cost), champs.map((c) => c.ratio));
export const rhoCostChange = spearman(champs.map((c) => c.cost), champs.map((c) => c.change));

export const worse = champs.filter((c) => c.change > 0).length;
/** Worse with the whole 95% interval above zero, the same interval the chart draws. */
export const worseClear = champs.filter((c) => c.low > 0).length;
/** Better with the whole 95% interval below zero. */
export const betterClear = champs.filter((c) => c.high < 0).length;

export const firstUp = champs.filter((c) => c.firstRatio > 1).length;
export const eighthUp = champs.filter((c) => c.eighthRatio > 1).length;

/** Changes over all champions, each weighted by its boards in the band. */
const byBoardsIn = (value: (c: Champ) => number) => weighted(champs, value, (c) => c.boards_in);
export const pooledChange = byBoardsIn((c) => c.change);
export const pooledTop4 = byBoardsIn((c) => c.top4_rate_in - c.top4_rate_out);
export const pooledEighth = byBoardsIn((c) => c.eighth_rate_in - c.eighth_rate_out);

// ------------------------------------------------------------------ in and out of the band: boards and regulars
/** "Dec 5, 12:00 UTC": games before it give the regulars, games after it the placement (the check over time). */
export const splitTime = dateTime(data.source.split.time);
export const minGames = fact("regulars_min_games");
/** Short names for the table (the text says what each cut is): "Regulars, 30%+", "Boards with it, later games". */
const comparisonName = (c: Comparison) =>
  c.who === "boards"
    ? `Boards with it${c.split === "after" ? ", later games" : ""}`
    : c.split === "split" ? "Regulars by earlier games" : `Regulars, ${pct(c.min_affinity)}+`;
export const comparisons = (data.tables.comparisons.rows as Comparison[]).map((c) => ({
  ...c,
  name: comparisonName(c),
  low: c.change - Z * c.se,
  high: c.change + Z * c.se,
}));
/** One comparison by its code; fails the build if it is not in the data. */
function comparison(test: string) {
  const c = comparisons.find((x) => x.test === test);
  if (!c) throw new Error(`${test} is not in the comparisons of data/collab-band.json`);
  return c;
}
export const cmpBoards = comparison("boards");
export const cmpRegulars = comparison("regulars");
export const cmpStrict = comparison("regulars_strict");
export const cmpBoardsAfter = comparison("boards_after");
export const cmpSplit = comparison("regulars_split");
/** What the regulars would show if the band made the champion itself as much worse as its boards get:
 *  the change of the boards, on the share of the regulars' boards that have it. */
export const regularsIfChampionWorse = cmpRegulars.played_in * cmpBoards.change;

// The same, two other ways: only games where one band fits, and every board with uncertain ones weighted.
const oneBand = champs.map((c) => ({
  ratio: c.play_in_one_band / c.play_out_one_band,
  change: c.avg_placement_in_one_band - c.avg_placement_out_one_band,
}));
export const oneBandMin = Math.min(...oneBand.map((o) => o.ratio));
export const oneBandMax = Math.max(...oneBand.map((o) => o.ratio));
export const oneBandWorse = oneBand.filter((o) => o.change > 0).length;
export const weightedWorse = champs.filter((c) => c.avg_placement_in_weighted > c.avg_placement_out_weighted).length;
export const weightedPooled = weighted(
  champs, (c) => c.avg_placement_in_weighted - c.avg_placement_out_weighted, (c) => c.boards_in_weighted,
);

// ------------------------------------------------------------------ by lobby rank
export const rankSummary = rankGroups.map((g) => {
  const inGroup = byRank
    .filter((r) => r.group === g.group)
    .map((r) => ({ ...r, ratio: r.play_in / r.play_out, change: r.avg_placement_in - r.avg_placement_out }));
  return {
    ...g,
    champions: inGroup.length,
    playedMore: inGroup.filter((r) => r.ratio > 1).length,
    medianRatio: median(inGroup.map((r) => r.ratio)),
    worse: inGroup.filter((r) => r.change > 0).length,
    pooled: weighted(inGroup, (r) => r.change, (r) => r.boards_in),
  };
});
export const rankTop = rankSummary[rankSummary.length - 1];
export const rankBottom = rankSummary[0];
export const rankShareTop = rankTop.games / source.matches;
export const rankMinPlayedMore = Math.min(...rankSummary.map((g) => g.playedMore));
export const rankMinWorse = Math.min(...rankSummary.map((g) => g.worse));

// ------------------------------------------------------------------ the 40 bands
export const byBuilt = [...bands].sort((a, b) => b.collab3_rate - a.collab3_rate);
export const mostBuilt = byBuilt[0];
export const leastBuilt = byBuilt[byBuilt.length - 1];
export const meanNatural = mean(bands.map((b) => b.natural_fit));
export const meanBuilt = mean(bands.map((b) => b.collab3_rate));
const natural = bands.map((b) => b.natural_fit);
export const rhoNaturalBuilt = spearman(natural, bands.map((b) => b.collab3_rate));
export const rhoNaturalWinner = spearman(natural, bands.map((b) => b.winner_collab3_rate));
export const rhoCostBuilt = spearman(bands.map((b) => b.avg_cost), bands.map((b) => b.collab3_rate));
export const rhoSonaBuilt = spearman(bands.map((b) => b.sona_rate), bands.map((b) => b.collab3_rate));
export const sonaLow = Math.min(...bands.map((b) => b.sona_rate));
export const sonaHigh = Math.max(...bands.map((b) => b.sona_rate));
export const drawLow = Math.min(...bands.map((b) => b.draw_share));
export const drawHigh = Math.max(...bands.map((b) => b.draw_share));
/** Do the estimated band shares follow how easy each band is to tell apart? */
export const rhoDrawOneBand = spearman(bands.map((b) => b.draw_share), bands.map((b) => b.games_one_band / b.games));
/** "5 or 6": the band sizes. */
export const bandSizes = [...new Set(bands.map((b) => b.size))].sort((a, b) => a - b).join(" or ");

// ------------------------------------------------------------------ finding the band
const gamesSeen = fact("games_one_band") + fact("games_more_bands") + fact("games_no_band");
export const oneShare = fact("games_one_band") / gamesSeen;
export const moreShare = fact("games_more_bands") / gamesSeen;

/** How check 3 ended for games that switch to another band, in words. */
export const switchWords =
  fact("deleted_board_other_band") === 0
    ? "never switches to another band"
    : `switches to another band in ${pct(fact("deleted_board_other_band"), 1)}`;

// ------------------------------------------------------------------ tables
/** Unit cost groups of the dot colors: heat 3, 4 and 5 of the brand, as in the post image. */
export const costBands = [
  { label: "1 or 2", min: 1, max: 2, color: "--heat-3" },
  { label: "3 or 4", min: 3, max: 4, color: "--heat-4" },
  { label: "5", min: 5, max: 5, color: "--heat-5" },
];
export const costBand = (cost: number) => costBands.find((b) => cost >= b.min && cost <= b.max)!;
export const costLegend = costBands.map((b) => ({ label: `${b.label} cost`, color: b.color }));

/** Table view of the main chart, biggest bump first. */
export const champColumns = [
  { key: "champion", label: "Champion" },
  { key: "cost", label: "Cost", num: true },
  { key: "bands", label: "Bands", num: true },
  { key: "play_out", label: "Played, out", num: true, format: (v: number) => pct(v, 1) },
  { key: "play_in", label: "Played, in", num: true, format: (v: number) => pct(v, 1) },
  { key: "ratio", label: "Bump", num: true, format: (v: number) => times(v) },
  { key: "avg_placement_out", label: "Avg place, out", num: true, format: (v: number) => v.toFixed(2) },
  { key: "avg_placement_in", label: "Avg place, in", num: true, format: (v: number) => v.toFixed(2) },
  { key: "change", label: "Change", num: true, format: (v: number) => signed(v) },
  { key: "low", label: "95% interval", num: true, format: (_: number, c: Champ) => `${signed(c.low)} to ${signed(c.high)}` },
  { key: "boards_in", label: "Boards in", num: true, format: count },
  { key: "firstRatio", label: "On 1st board", num: true, format: (v: number) => times(v) },
  { key: "eighthRatio", label: "On 8th board", num: true, format: (v: number) => times(v) },
];

/** Table view of the bands chart, most built first. */
export const bandColumns = [
  { key: "band", label: "Band", num: true },
  { key: "champions", label: "Champions" },
  { key: "avg_cost", label: "Avg cost", num: true, format: (v: number) => v.toFixed(1) },
  { key: "games", label: "Games", num: true, format: (v: number) => count(Math.round(v)) },
  { key: "natural_fit", label: "Natural fit", num: true, format: (v: number) => pct(v, 2) },
  { key: "collab3_rate", label: "3+ Collab", num: true, format: (v: number) => pct(v, 1) },
  { key: "winner_collab3_rate", label: "Winner 3+", num: true, format: (v: number) => pct(v, 1) },
  { key: "collab3_avg_placement", label: "Avg place 3+", num: true, format: (v: number) => v.toFixed(2) },
  { key: "sona_rate", label: "Sona", num: true, format: (v: number) => pct(v, 1) },
];

/** Boards and regulars, in and out of the band. */
export const comparisonColumns = [
  { key: "name", label: "Who" },
  { key: "obs_in", label: "Boards in", num: true, format: count },
  { key: "obs_out", label: "Boards out", num: true, format: count },
  { key: "played_out", label: "Has it, out", num: true, format: (v: number) => pct(v) },
  { key: "played_in", label: "Has it, in", num: true, format: (v: number) => pct(v) },
  { key: "change", label: "Change", num: true, format: (v: number) => signed(v, 3) },
  { key: "low", label: "95% interval", num: true, format: (_: number, c: { low: number; high: number }) => `${signed(c.low, 3)} to ${signed(c.high, 3)}` },
];

export const rankColumns = [
  { key: "label", label: "Lobby rank" },
  { key: "games", label: "Games", num: true, format: count },
  { key: "playedMore", label: "Played more", num: true, format: (v: number) => `${v} of ${champs.length}` },
  { key: "medianRatio", label: "Median bump", num: true, format: (v: number) => times(v) },
  { key: "worse", label: "Placing worse", num: true, format: (v: number) => `${v} of ${champs.length}` },
  { key: "pooled", label: "Pooled change", num: true, format: (v: number) => signed(v) },
];
