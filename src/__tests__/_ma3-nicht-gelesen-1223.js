// MA-3 · 23.12.2026 — trois écrans surveillés mot pour mot disent « nicht gelesen » au lieu de 0 quand le plan n'a pas pu être lu.
// Chaque ajout est nommé ici ; les bancs le retirent avant de comparer. Plan lu : l'écran d'hier.
export const MA3_LN = [[" import { keineWocheText } from \"../../../lib/planUngelesen.js\";", ""], ["{tt(keineWocheText())}", "{tt(\"Keine Woche vorhanden.\")}"]];
export const MA3_STAMM = [
  { neu: "import { planWochenFehlen } from \"../../lib/planUngelesen.js\"; ", alt: "", anzahl: 1 },
  { neu: "{!data.weeks.length&&planWochenFehlen([])?tt(\"Wochen nicht gelesen\"):<>{data.weeks.length} {tt(\"Wochen\")} {tt(\"insgesamt\")}</>}:",
    alt: "{data.weeks.length} {tt(\"Wochen\")} {tt(\"insgesamt\")}:", anzahl: 1 },
];
export const MA3_TAFEL = ["import { nichtAllesGeladen, QUELLE } from \"../../../../lib/planUngelesen.js\"; ", "!verdikte.length && nichtAllesGeladen(QUELLE.plan) ? \"Einsätze dieser Woche nicht gelesen\" : "];
/** La vue LN d'hier ; un texte qui ne porte aucun des ajouts (révision d'avant) reste tel quel. */
export function vorMa3Ln(s) {
  const n = MA3_LN.map(([neu]) => s.split(neu).length - 1);
  if (n.every((x) => x === 0)) return s;
  if (n.some((x) => x !== 1)) throw new Error("NON PROUVÉ : MA-3, vue LN : " + n.join("/"));
  return MA3_LN.reduce((t, [neu, alt]) => t.replace(neu, () => alt), s);
}
/** Une ligne de tafelWelt.js sans l'ajout. */
export const vorMa3Tafel = (z) => MA3_TAFEL.reduce((t, x) => t.replace(x, () => ""), z);
