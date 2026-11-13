// T28 (reste, M3.css37b, 13.11) — App.jsx : 23 états vides dont la source est SÛRE portent `schalterQuelle`.
// AUS (read_from["ui:fehlerzustand"] absent) : Empty rend comme avant (banc FAUTE T28-2 ①).
// Banc de source (App.jsx ne s'importe pas seul) : rouge sans le patch, vert avec.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const L = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const W = "plan:week:*";
const FAELLE = [
  [W, "Kein Material erfasst.\")}</Empty>}</Sec>;})()}"],
  [W, "Keine Doppelschichten."],
  [W, "Kein Auto-Einsatz."],
  [W, "{!Object.keys(agg.perFn).length&&<Empty"],
  [W, "{!Object.keys(agg.perB).length&&<Empty"],
  [W, "Keine Status gesetzt."],
  [W, "tt(\"Keine Treffer.\"):tt(\"Noch keine Einsätze.\")"],
  [W, "{!rows.length&&<Empty schalterQuelle=\"plan:week:*\">{tt(\"Keine Einsätze in dieser Woche.\")}"],
  [W, "Diese Woche hat keine Baustellen."],
  [W, "!schichten.length&&<Empty"],
  [W, "In diesem Monat keine Einsätze für"],
  [W, "Keine Einsätze im Zeitraum."],
  ["state:antraege", "Keine Einträge.\")}</Empty>}"],
  ["state:ln", "Noch keine LN erfasst."],
  ["state:finanzen", "Noch keine Pauschalen"],
  ["state:finanzen", "Noch keine Ausgaben erfasst."],
  ["state:qualis", "Noch keine Nachweise für diese Person."],
  ["state:qualis", "Noch keine Nachweise hinterlegt."],
  ["state:showroom", "Noch keine Beiträge"],
  ["state:dispomsgs", "Noch keine privaten Nachrichten."],
];
// Hors lot (épingles k3-fin-telefon ① et S34 « Keine Einsätze in diesem Monat ») : 16835 et 17494 restent <Empty> nus.
describe("T28 (reste) · App.jsx : les états vides à source sûre suivent ui:fehlerzustand", () => {
  it.each(FAELLE)("① %s ← %s", (k, t) => {
    const z = L.filter((l) => l.includes(t));
    expect(z.length, t).toBe(1);
    expect(z[0]).toContain(`<Empty schalterQuelle="${k}">`);
  });
  it("② « Keine Einsätze. » de LohnMonatView et les 2 de MaStunden portent la semaine", () => {
    const n = L.filter((l) => /<Empty schalterQuelle="plan:week:\*">\{tt\("(Keine Einsätze\.|Noch keine Einsätze\.)"\)\}<\/Empty>/.test(l)).length;
    expect(n).toBe(4);   // Bilanz (T28-2) + LohnMonatView + MaStunden ×2
  });
  it("③ « passt zur Suche » reste un vide sans source (filtre local, pas une lecture)", () => {
    expect(L.find((l) => l.includes("Keine Baustelle passt zur Suche."))).toContain("<Empty>{tt(\"Keine Baustelle passt zur Suche.\")}");
  });
  it("④ le fichier garde son nombre de lignes", () => { expect(L.length).toBe(22521); });
});
