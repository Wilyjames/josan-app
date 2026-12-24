// Z4 · 24.12.2026 — lohn:ausfall_motive_1224. Inventé, heures à la main : du 4 au 8 janvier 2027, 5 jours ouvrables.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { normSd } from "../../../lib/lohn.js";
import { kategorienAusDaten } from "../nachweis.js";
import { berechneLohnMonat, csvMonat, datevZeilen } from "../logic.js";
import { motivStunden, motivSumme, motiveIn, tabelleMitMotiven } from "../ausfallMotiv1224.js";
import { urlaubUnbezahlt, ausfallMotiv } from "../../abwesenheit/regeln.js";

const ma = { id: "m", name: "Hanna Beispiel", vertrag: "vollzeit_168", eintritt: "2024-01-01" }, sd = normSd({ mitarbeiter: [ma], loehne: { m: { std: 15 } } });
const frei = (art, o = {}) => ({ id: art, typ: "urlaub", art, status: "genehmigt", name: ma.name, maId: "m", von: "2027-01-04", bis: "2027-01-08", ...o });
const kat = (antraege) => kategorienAusDaten({ ma, antraege, schulungen: [], monat: "2027-01", feiertage: [], einsaetze: [], sd }).filter((k) => k.kuerzel !== "Feiertag");
const monat = (antraege) => berechneLohnMonat({ einsaetze: [], sd, konfig: { nurBestaetigt: false }, monat: "2027-01", kategorienJeMa: new Map([[ma.name, kat(antraege)]]) });
const an = (x) => schalterLeserSetzen(() => (x ? { "lohn:ausfall_motive_1224": "an" } : {}));

describe("Kurzarbeit et Schlechtwetter : des heures, aucun euro", () => {
  beforeEach(() => an(true)); afterEach(() => schalterLeserSetzen(null));
  it("5 jours à 6 h Kurzarbeit = 30 h, 0 € ; sans heures dites : 8 h par jour", () => {
    const A = monat([frei("Kurzarbeit", { stundenProTag: 6 })]).rows[0]; expect(motivStunden(A, "kurzarbeit")).toBe(30); expect(A.brutto).toBe(0);
    expect(motivStunden(monat([frei("Schlechtwetter", { bis: "2027-01-05" })]).rows[0], "schlechtwetter")).toBe(16);
  });
  it("à part du congé : jamais payé, jamais « Urlaub »", () => { expect(["Kurzarbeit", "Schlechtwetter"].every((a) => urlaubUnbezahlt(frei(a)))).toBe(true); expect(ausfallMotiv(frei("Urlaub"))).toBe(null); expect(kat([frei("Kurzarbeit")]).some((k) => k.kuerzel === "Urlaub")).toBe(false); });
  it("DATEV : 1015 et 1016, des heures à 0 €", () => {
    const z = datevZeilen(monat([frei("Kurzarbeit", { stundenProTag: 6, bis: "2027-01-06" }), frei("Schlechtwetter", { von: "2027-01-07" })]), sd);
    expect((z.zeilen || z).filter((x) => x.lohnart === 1015 || x.lohnart === 1016).map((x) => [x.lohnart, x.stunden, x.betrag])).toEqual([[1015, 18, 0], [1016, 16, 0]]);
  });
  it("CSV : une colonne par motif présent ; sans motif, l'en-tête d'avant", () => { const k = (a) => csvMonat(monat(a), sd).split(/\r?\n/).find((l) => /Mitarbeiter;/.test(l)); expect(k([frei("Kurzarbeit")])).toContain("AbwesenheitBezahlt;KurzarbeitStunden;Brutto"); expect(k([frei("Urlaub")])).not.toMatch(/Kurzarbeit|Schlechtwetter/); });
  it("PDF et Excel : la colonne après « Abw. bez. », la somme en bas ; sans motif la même table", () => {
    const { rows } = monat([frei("Kurzarbeit", { stundenProTag: 6 })]), tab = { kopf: [1, 2, 3, 4, 5, 6, 7, 8, 9], zeilen: [[1, 2, 3, 4, 5, 6, 7, 8, 9]], summe: [1, 2, 3, 4, 5, 6, 7, 8, 9], breiten: [1, 1, 1, 1, 1, 1, 1, 1, 1] };
    const t = tabelleMitMotiven(tab, rows, { tt: (x) => x, meta: { breiten: 14 } }); expect(t.kopf[6]).toBe("Kurzarbeit (h)"); expect(t.zeilen[0][6]).toBe(30); expect(t.summe[6]).toBe(30); expect(t.breiten[6]).toBe(14); expect(tabelleMitMotiven(tab, [], { tt: (x) => x })).toBe(tab); expect(motivSumme(rows, "kurzarbeit")).toBe(30); expect(motiveIn(rows).map((m) => m.id)).toEqual(["kurzarbeit"]);
  });
  it("AUS : aucune heure, aucune colonne", () => { an(false); expect(kat([frei("Kurzarbeit")])).toEqual([]); });
});
