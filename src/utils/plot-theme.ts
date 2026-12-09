/**
 * Plot theme for the site: every chart reads its colors and font from the
 * tokens in global.css, so a change there reaches every chart. Browser only.
 */
import * as Plot from "@observablehq/plot";

export type Theme = ReturnType<typeof theme>;

export function theme() {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(name).trim();
  return {
    text: token("--text-primary"),
    muted: token("--text-secondary"),
    grid: token("--grid"),
    axis: token("--axis"),
    /** What the charts sit on: the outline of dots and the halo of labels. */
    surface: token("--surface-page"),
    /** Tooltips, a step above the page. */
    raised: token("--surface-1"),
    font: token("--font-text"),
    series: [token("--series-1"), token("--series-2"), token("--series-3"), token("--series-4")],
    seriesMuted: token("--series-1-muted"),
    heat: [0, 1, 2, 3, 4, 5].map((i) => token(`--heat-${i}`)),
  };
}

/** Options every Plot.plot call starts from. */
export function base(t: Theme) {
  return {
    style: { color: t.text, fontFamily: t.font, fontSize: "12px", background: "transparent" },
  };
}

/** Tooltip look, for the `tip` option of a mark. */
export const tip = (t: Theme) => ({ fill: t.raised, stroke: t.axis });

export const gridY = (t: Theme, options: Plot.GridYOptions = {}) =>
  Plot.gridY({ stroke: t.grid, strokeOpacity: 1, ...options });

export const axisY = (t: Theme, options: Plot.AxisYOptions = {}) =>
  Plot.axisY({ color: t.muted, tickSize: 0, label: null, ...options });

export const axisX = (t: Theme, options: Plot.AxisXOptions = {}) =>
  Plot.axisX({ color: t.muted, tickSize: 0, label: null, ...options });

export const baselineY = (t: Theme) => Plot.ruleY([0], { stroke: t.axis });
export const baselineX = (t: Theme) => Plot.ruleX([0], { stroke: t.axis });

/**
 * Draws a chart into the element with this id at its current width, and again
 * when the width changes or the web fonts finish loading. A hidden chart keeps
 * its last drawing.
 */
export function mount(id: string, draw: (width: number, t: Theme) => Element) {
  const el = document.getElementById(id);
  if (!el) return;
  let last = 0;
  const render = (force = false) => {
    const width = Math.floor(el.clientWidth);
    if (width === 0 || (width === last && !force)) return;
    last = width;
    el.replaceChildren(draw(width, theme()));
  };
  new ResizeObserver(() => render()).observe(el);
  document.fonts?.ready.then(() => render(true));
}
