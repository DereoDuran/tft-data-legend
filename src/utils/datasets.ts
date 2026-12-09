/**
 * The aggregates in data/, by name: dataset("final-duel") is data/final-duel.json.
 * Every file follows the same contract (name, description, generated_at, source,
 * columns, rows) and says how its sample was made in source.sampling.
 * Build time only: importing this in a browser script would ship every file.
 */

export interface Dataset<Row = Record<string, unknown>> {
  name: string;
  description: string;
  generated_at: string;
  source: { sampling: string } & Record<string, unknown>;
  columns: { name: string; description: string }[];
  rows: Row[];
}

const files = import.meta.glob<Dataset>("../../data/*.json", { eager: true, import: "default" });

export function dataset(name: string): Dataset {
  const file = files[`../../data/${name}.json`];
  if (!file) throw new Error(`data/${name}.json not found`);
  return file;
}
