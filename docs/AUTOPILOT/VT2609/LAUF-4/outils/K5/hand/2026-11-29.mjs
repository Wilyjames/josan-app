// 29.11 · les gestes à juger ont été écrits par l'agent Opus du jour avant la coupure (tag-2026-11-29/zusatz.json) ; repris tels quels.
import { readFileSync } from "node:fs";
export default ({ R }) => {
  const z = JSON.parse(readFileSync(new URL("../tag-2026-11-29/zusatz.json", import.meta.url), "utf8"));
  const DECKT = { "2026-11-29|gf|eskalation-lesen|absperrmaterial-B06#v3": ["ansicht:ueberwachung"], "2026-11-29|verwaltung|pruefungsschein-lesen|M10#v3": ["ansicht:dokumente"] };
  for (const g of z) R(DECKT[g.id] && !(g.deckt || []).length ? { ...g, deckt: DECKT[g.id] } : g);
};
