// AUDIT (export-cloture-retenues) — le DATEV de l'écran LOHN-GRUNDLAGE
// (src/legacy/App.jsx, LohnMonatView, view "lohnmonat", fichier
// `Josan_DATEV_Lohn-Grundlage_<mois>.csv`) n'écrit que 1000, 1001-1004 et les
// Zuschläge. Il OMET 1006 (Aufstockung 8 h), 1005 (VMA), 1007/1008/1009
// (AZK-Geld), 1012/1013 (Ausgleich) — alors que la colonne Brutto du même
// écran (`v.brutto` = berechneLohnMonat) les contient. La somme des lignes du
// fichier ≠ Brutto affiché ; aucune sentinelle (`meldeLohnDivergenz`) sur
// cette porte. (Le DATEV du module, logic.js#datevZeilen, les écrit.)
// ROUGE tant que le défaut existe.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { statusWirkung } from "../../../../lib/lohn.js";
import { lohnMonatEinheitlich } from "../../einheit.js";

const SRC = readFileSync("src/legacy/App.jsx", "utf8");
const start = SRC.indexOf("const datev=async()=>{", SRC.indexOf("function LohnMonatView("));
const body = SRC.slice(start, SRC.indexOf("DATEV-Export erstellt", start));

describe("AUDIT · DATEV Lohn-Grundlage = Brutto de l'écran", () => {
  it("la porte écrit les Lohnarten 1006 / 1007-1009 / 1012-1013 / 1005", () => {
    expect(start).toBeGreaterThan(0);
    const fehlt = [["MINDEST", /MINDEST_LOHNART|mindest/], ["AZK", /AZK_ABBAU_LOHNART|azkAbbauEuro/],
      ["AUSGLEICH", /AUSGLEICH_|ausgleich/], ["VMA", /VMA_LOHNART|\.vma\b/]].filter(([, re]) => !re.test(body)).map(([n]) => n);
    expect(fehlt).toEqual([]);   // ROUGE : ["MINDEST","AZK","AUSGLEICH","VMA"]
  });

  it("chiffré : Aufstockung 8 h (sd.mindestAusAb « aus »)", () => {
    const NAME = "P-AUDIT-GL";
    const sd = { mitarbeiter: [{ id: "g1", name: NAME, vertrag: "vollzeit_168", datevPersonalnr: "77" }], loehne: { g1: { std: 20 } },
      zuschlaege: { feiertage: [], regeln: [] }, mindestAusAb: "aus" };
    const d = new Date(2026, 9, 27);
    const e = { id: "x", name: NAME, date: d, monday: d, tag: 0, funktion: "100 SI", von: "07:00", bis: "11:00", net: 240,
      uhrzeit: "07:00-11:00", baustelle: "B", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), durchgefuehrt: true };
    const { karte } = lohnMonatEinheitlich({ einsaetze: [e], sd, konfig: { nurBestaetigt: false }, monat: "2026-10" });
    const v = Object.values(karte)[0];
    // les lignes que la boucle legacy écrit (App.jsx ~l.16559-16569), mot pour mot :
    let summe = v.grund;
    for (const k of Object.values(v.katJe || {})) if (k && k.summe > 0) summe += k.summe;
    for (const z of Object.values(v.zuschlaege || {})) summe += z.eur;
    expect(Math.round(summe * 100) / 100).toBe(v.brutto);   // ROUGE : 80,00 contre 160,00
  });
});
