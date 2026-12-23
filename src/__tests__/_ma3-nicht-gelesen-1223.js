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

/** MA-3 lot 10 — la Lage en panne : paires [neu, alt] par fichier, mot pour mot ; un texte sans ces ajouts reste tel quel. */
export const MA3_ZEILEN = {
  "Lage.jsx": [
    [" import { zahlOderStrich, zahlenUngewiss, nichtAllesGeladen, QUELLE, LUECKE_TEXT } from \"../../../lib/planUngelesen.js\";", ""],
    ["nichtAllesGeladen(QUELLE.plan) ? \"Der Wochenplan ist gerade nicht geladen.\" : ", ""],
    ["&& zahlenUngewiss() ? <p className=\"sx-leer\" data-anker=\"lage.heute-zuerst.luecke\">{tt(LUECKE_TEXT)}</p> : !a && !warnungen.length ", ""],
    ["l\">{zahlOderStrich(offen)", "l\">{offen"],
    ["zahlenUngewiss() ? <p className=\"sx-leer\" data-anker=\"start.aufgaben.luecke\">{tt(LUECKE_TEXT)}</p> : ", ""],
    ["p\">{zahlOderStrich(offen)", "p\">{offen"],
  ],
  "KetteResteKarte.jsx": [
    ["leerSatz, oderLuecke } from \"../../../lib/planUngelesen.js\"; import { ", ""],
    ["eerSatz(lw(\"Noch kein Glied gegen ein Soll gemessen.\")", "w(\"Noch kein Glied gegen ein Soll gemessen.\""],
    ["oderLuecke(lw(\"Kein Soll aus dem Vertrag gelesen — das erste Glied zählt mit dem Wochenplan.\")", "lw(\"Kein Soll aus dem Vertrag gelesen — das erste Glied zählt mit dem Wochenplan.\""],
    ["leerSatz(\"Für diesen Zeitraum ist hier noch nichts erfasst.\")", "\"Für diesen Zeitraum ist hier noch nichts erfasst.\""],
  ],
  "DatencenterView.jsx": [
    [" import { zahlOderStrich } from \"../../../lib/planUngelesen.js\";", ""],
    ["OderStrich(zahl)", ""],
  ],
};
export const vorMa3Zeilen = (pfad, s) => (MA3_ZEILEN[pfad.split("/").pop()] || []).reduce((t, [neu, alt]) => (t.split(neu).length === 2 ? t.replace(neu, () => alt) : t), s);
