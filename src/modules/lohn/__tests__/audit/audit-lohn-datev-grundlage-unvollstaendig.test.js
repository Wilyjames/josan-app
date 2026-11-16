// AUDIT (export-cloture-retenues) — le DATEV de l'écran LOHN-GRUNDLAGE
// (src/legacy/App.jsx, LohnMonatView, view "lohnmonat", fichier
// `Josan_DATEV_Lohn-Grundlage_<mois>.csv`) n'écrit que 1000, 1001-1004 et les
// Zuschläge. Il OMET 1006 (Aufstockung 8 h), 1005 (VMA), 1007/1008/1009
// (AZK-Geld), 1012/1013 (Ausgleich) — alors que la colonne Brutto du même
// écran (`v.brutto` = berechneLohnMonat) les contient. La somme des lignes du
// fichier ≠ Brutto affiché ; aucune sentinelle (`meldeLohnDivergenz`) sur
// cette porte. (Le DATEV du module, logic.js#datevZeilen, les écrit.)
// ROUGE tant que le défaut existe.
// L-B3 (06.11.2026, B.paie) : corrigé par la voie que l'audit propose (« générer depuis le DATEV du module ») —
// la porte appelle `datevGrundlageCsv(einheit.res, …)`. Le banc juge cette porte et la somme de SES lignes ; la
// recopie mot pour mot de l'ancienne boucle (qui ne pouvait jamais verdir par cette voie) est remplacée.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { statusWirkung } from "../../../../lib/lohn.js";
import { lohnMonatEinheitlich } from "../../einheit.js";
import { datevGrundlageZeilen } from "../../datevGrundlage.js";

const SRC = readFileSync("src/legacy/App.jsx", "utf8");
const start = SRC.indexOf("const datev=async()=>{", SRC.indexOf("function LohnMonatView("));
const body = SRC.slice(start, SRC.indexOf("DATEV-Export erstellt", start));

describe("AUDIT · DATEV Lohn-Grundlage = Brutto de l'écran", () => {
  it("la porte écrit les lignes du DATEV du module (1005 / 1006 / 1007-1009 / 1012-1013 comprises)", () => {
    expect(start).toBeGreaterThan(0);
    expect(body).toMatch(/datevGrundlageCsv\(einheit\.res,sd,\{vermerk:vm\}\)/);
    expect(body).not.toMatch(/out\+=\[esc\(pnr\)/);   // plus aucune ligne recomposée à la main
  });

  it("chiffré : Aufstockung 8 h (sd.mindestAusAb « aus ») — Σ lignes brutes = Brutto", () => {
    const NAME = "P-AUDIT-GL";
    const sd = { mitarbeiter: [{ id: "g1", name: NAME, vertrag: "vollzeit_168", datevPersonalnr: "77" }], loehne: { g1: { std: 20 } },
      zuschlaege: { feiertage: [], regeln: [] }, mindestAusAb: "aus" };
    const d = new Date(2026, 9, 27);
    const e = { id: "x", name: NAME, date: d, monday: d, tag: 0, funktion: "100 SI", von: "07:00", bis: "11:00", net: 240,
      uhrzeit: "07:00-11:00", baustelle: "B", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), durchgefuehrt: true };
    const { res, karte } = lohnMonatEinheitlich({ einsaetze: [e], sd, konfig: { nurBestaetigt: false }, monat: "2026-10" });
    const v = Object.values(karte)[0];
    const z = datevGrundlageZeilen(res, sd);
    expect(z.some((x) => x.lohnart === 1006)).toBe(true);
    const summe = z.filter((x) => x.lohnart !== 1005).reduce((s, x) => Math.round((s + x.betrag) * 100) / 100, 0);
    expect(summe).toBe(v.brutto);   // 160,00
    expect(v.brutto).toBe(160);
  });
});
