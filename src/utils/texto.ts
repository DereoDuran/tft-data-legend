/**
 * The text of an analysis as a plain Markdown file (TFT-62), so it reads as a normal note in any
 * Markdown editor, Obsidian included.
 *
 * The words of src/pages/analyses/<slug>.mdx live in src/analyses/<slug>/texto.md: plain Markdown
 * plus three marks.
 *
 *   {{key}}                a value from `export const chaves` in src/analyses/<slug>/chaves.ts
 *   <!-- grafico: id -->   on a line of its own, the component src/analyses/<slug>/graficos/<id>.astro
 *                          (a ChartBlock, the Stat cards, a table)
 *   > [!note] Label        a callout with one paragraph, drawn as the Note component with that label
 *
 * Any other HTML comment is a private note and stays out of the page. A key, an id or a callout the
 * page can't draw fails the build with the file, the line and the valid ones. The values go into the
 * text before the Markdown is rendered, with the processor Astro itself uses for Markdown, so
 * headings, links and typography come out as they did in MDX.
 *
 * AnalysisText.astro, in this folder, draws the result. Build time only.
 */
import { createSatteriMarkdownProcessor } from "@astrojs/markdown-satteri";

// An Astro component, as the glob imports below return it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Component = (...args: any[]) => any;

// The chart components are imported eagerly on purpose: as static imports their CSS stays in the
// same bundle as before. The rest loads only for the analysis being built.
const blockFiles = import.meta.glob<Component>("../analyses/*/graficos/*.astro", { import: "default", eager: true });
const textFiles = import.meta.glob<string>("../analyses/*/texto.md", { query: "?raw", import: "default" });
const keyFiles = import.meta.glob<Record<string, unknown>>("../analyses/*/chaves.ts", { import: "chaves" });
const chartFiles = import.meta.glob<Component>("../analyses/*/Charts.astro", { import: "default" });

export type Part =
  | { kind: "html"; html: string }
  | { kind: "grafico"; id: string; component: Component }
  | { kind: "note"; label: string; html: string };

export interface AnalysisText {
  /** The folder's Charts.astro, drawn before the text: its script draws into the ChartBlocks. */
  Charts?: Component;
  parts: Part[];
}

const COMMENT = /<!--([\s\S]*?)-->/g;
const BLOCK_MARK = /^\s*gr[aá]fico\s*:\s*(\S*)\s*$/i;
const KEY = /\{\{([^{}]*)\}\}/g;
const CALLOUT = /^>\s*\[!([^\]]*)\]/;
/** Where a callout was, after it is taken out of the HTML. */
const NOTE_MARK = /^texto-md-note:(\d+)$/;
/** A callout as the Markdown renders it: a blockquote with one paragraph whose first line is "[!note] Label". */
const NOTE_HTML = /<blockquote>\s*<p>\[!note\][ \t]*([^\n]*?)(?:\n([\s\S]*?))?<\/p>\s*<\/blockquote>/gi;

let processor: ReturnType<typeof createSatteriMarkdownProcessor> | undefined;

const list = (names: string[]) => (names.length ? [...names].sort().join(", ") : "none");
const isValue = (v: unknown) => typeof v === "string" || (typeof v === "number" && Number.isFinite(v));

/** The text of the analysis in src/analyses/<slug>/, or undefined when the folder has no texto.md. */
export async function analysisText(slug: string): Promise<AnalysisText | undefined> {
  const dir = `../analyses/${slug}`;
  const loadText = textFiles[`${dir}/texto.md`];
  if (!loadText) return undefined;

  const file = `src/analyses/${slug}/texto.md`;
  const source = (await loadText()).replace(/\r\n?/g, "\n");
  const keys = (await keyFiles[`${dir}/chaves.ts`]?.()) ?? {};
  const prefix = `${dir}/graficos/`;
  const blocks = new Map(
    Object.entries(blockFiles)
      .filter(([path]) => path.startsWith(prefix))
      .map(([path, component]) => [path.slice(prefix.length, -".astro".length), component]),
  );

  // ------------------------------------------------------------------ check every mark first
  const problems: { line: number; text: string }[] = [];
  const problemAt = (line: number, text: string) => problems.push({ line, text: `${file}, line ${line}: ${text}` });
  const lineOf = (index: number) => source.slice(0, index).split("\n").length;
  const validKeys = () => `Valid keys, in src/analyses/${slug}/chaves.ts: ${list(Object.keys(keys))}.`;
  const validIds = () => `Valid ids, the files in src/analyses/${slug}/graficos/: ${list([...blocks.keys()])}.`;

  for (const m of source.matchAll(KEY)) {
    const name = m[1].trim();
    const line = lineOf(m.index ?? 0);
    if (!Object.hasOwn(keys, name)) problemAt(line, `unknown key {{${name}}}. ${validKeys()}`);
    else if (!isValue(keys[name])) problemAt(line, `the key {{${name}}} has no value (${String(keys[name])}).`);
  }

  for (const m of source.matchAll(COMMENT)) {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    const line = lineOf(start);
    const mark = BLOCK_MARK.exec(m[1]);
    if (mark) {
      const lineStart = source.lastIndexOf("\n", start - 1) + 1;
      const lineEnd = source.includes("\n", end) ? source.indexOf("\n", end) : source.length;
      if (source.slice(lineStart, start).trim() || source.slice(end, lineEnd).trim())
        problemAt(line, `${m[0]} has to be on a line of its own.`);
      if (!blocks.has(mark[1])) problemAt(line, `unknown chart id "${mark[1]}" in ${m[0]}. ${validIds()}`);
    } else {
      // A private note, unless it looks like a mistyped mark, as in <!-- grafco: band-chart -->.
      const typo = /^\s*[^\s:]+\s*:\s*(\S+)\s*$/.exec(m[1]);
      if (typo && blocks.has(typo[1])) problemAt(line, `${m[0]} isn't a mark. Did you mean <!-- grafico: ${typo[1]} -->?`);
    }
  }

  let notes = 0;
  const lines = source.split("\n");
  lines.forEach((line, i) => {
    const callout = CALLOUT.exec(line);
    if (!callout) return;
    if (callout[1].trim().toLowerCase() !== "note") {
      problemAt(i + 1, `unknown callout [!${callout[1]}]. The page only draws > [!note] Label, as a Note.`);
      return;
    }
    notes++;
    for (let j = i + 1; j < lines.length && lines[j].startsWith(">"); j++) {
      if (/^>\s*$/.test(lines[j])) {
        problemAt(j + 1, "a > [!note] callout takes a single paragraph, with no empty > line inside it.");
        break;
      }
    }
  });

  if (problems.length) {
    const count = problems.length === 1 ? "a problem" : `${problems.length} problems`;
    const report = problems.sort((a, b) => a.line - b.line).map((p) => p.text);
    throw new Error(`The text of the analysis "${slug}" has ${count}:\n${report.join("\n")}`);
  }

  // ------------------------------------------------------------------ values in, Markdown out
  const text = source.replace(KEY, (_, name: string) => String(keys[name.trim()]));
  processor ??= createSatteriMarkdownProcessor({});
  const { code } = await (await processor).render(text, {});

  const noteParts: { label: string; html: string }[] = [];
  const html = code.replace(NOTE_HTML, (_, label: string, body?: string) => {
    noteParts.push({ label: label.trim(), html: (body ?? "").trim() });
    return `<!--texto-md-note:${noteParts.length - 1}-->`;
  });
  if (noteParts.length !== notes) throw new Error(`${file}: found ${notes} > [!note] callouts but could read ${noteParts.length}.`);

  // Split at the marks. Any other comment is a private note and leaves nothing on the page.
  const parts: Part[] = [];
  const pushHtml = (chunk: string) => {
    const clean = chunk.replace(COMMENT, "");
    if (clean.trim()) parts.push({ kind: "html", html: clean });
  };
  let last = 0;
  for (const m of html.matchAll(COMMENT)) {
    const note = NOTE_MARK.exec(m[1]);
    const mark = BLOCK_MARK.exec(m[1]);
    if (!note && !mark) continue;
    pushHtml(html.slice(last, m.index));
    last = (m.index ?? 0) + m[0].length;
    if (note) parts.push({ kind: "note", ...noteParts[Number(note[1])] });
    else if (mark) parts.push({ kind: "grafico", id: mark[1], component: blocks.get(mark[1])! });
  }
  pushHtml(html.slice(last));

  return { Charts: await chartFiles[`${dir}/Charts.astro`]?.(), parts };
}
