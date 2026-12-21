// ============================================================
//  LN-ZUKUNFT (12.11.2026) — BLOQUANT TERRAIN n°1 de M1. Sur un chantier long, la
//  feuille de prestations était impossible : src/lib/lnw.js:455 (lnwZeile, entrée
//  `ausfall_${e.id}`) fabriquait des Pflichtangaben pour des Schichten FUTURES, et
//  « In der App senden » restait fermé.
//  Décision M1 : une Schicht future (date > aujourd'hui, jour de Berlin) n'est JAMAIS
//  une Pflichtangabe manquante. Les Ausfallschichten PASSÉES restent comptées
//  (Wortlaut 237 : le LN couvre tout le Leistungszeitraum).
//   Z1  25 jeudis « Ausfallschicht » du 16.07 au 31.12.2026, heute = 2026-11-12 :
//       zuErgaenzen (ausfall_) ne porte que les jeudis ≤ 12.11 ;
//   Z2  toutes les Ausfall passées tranchées : plus AUCUNE Pflichtangabe, la feuille
//       n'est plus bloquée (lnwVorbereiten, comme le planFolger) ;
//   Z3  sans `heute` : le jour de Berlin (défaut) — une Schicht de l'an prochain ne
//       bloque pas, une de l'an dernier bloque.
// ============================================================
import { describe, it, expect } from "vitest";
import { lnwZeilen, lnwVorbereiten } from "../../lib/lnw.js";
import { normKunde, LNW_INFRAGO, AUSFALL_NACH_STATUS } from "../../lib/kunden.js";

const KUNDE = normKunde({ name: "Alpha Schiene AG", lnwTyp: LNW_INFRAGO, vorlageVersion: "SiLei (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS });
const KOPF = { auftraggeber: "Alpha Schiene AG", baustelle: "P-Langer Bau", massnahme: "P-Massnahme", anr: "A-1", pnr: "P-1", sap: "1", ort: "Musterstadt" };
const HEUTE = "2026-11-12";
const iso = (d) => d.toISOString().slice(0, 10);
function donnerstage() {
  const out = [];
  for (let t = Date.UTC(2026, 6, 16); t <= Date.UTC(2026, 11, 31); t += 7 * 86400000) out.push(iso(new Date(t)));
  return out;
}
const schicht = (datum, status) => ({ id: `s-${datum}`, datum, name: "P-Lang Muster", funktion: "100 SI", zweitfunktion: "",
  von: "07:00", bis: "15:30", status, sid: `sid-${datum}` });
const ausfallFelder = (offen) => (offen || []).filter((o) => String(o.feld).startsWith("ausfall_")).map((o) => o.feld.slice("ausfall_s-".length)).sort();

describe("Z1 · 25 jeudis Ausfallschicht, heute = 12.11", () => {
  it("zuErgaenzen ne porte que les jeudis ≤ 12.11", () => {
    const tage = donnerstage();
    expect(tage.length).toBe(25);
    const { offen } = lnwZeilen(tage.map((d) => schicht(d, "Ausfallschicht")), { kunde: KUNDE, heute: HEUTE });
    const erwartet = tage.filter((d) => d <= HEUTE);
    expect(erwartet.length).toBeGreaterThan(0);
    expect(ausfallFelder(offen)).toEqual(erwartet);
  });
});

describe("Z2 · toutes les Ausfall passées tranchées : plus aucune Pflichtangabe", () => {
  it("lnwVorbereiten : la feuille n'est plus bloquée", () => {
    const tage = donnerstage();
    const einsaetze = tage.map((d) => schicht(d, d <= HEUTE ? "Ausfallschicht bezahlt" : "Ausfallschicht"));
    const { offen, blockiert } = lnwZeilen(einsaetze, { kunde: KUNDE, heute: HEUTE });
    expect(ausfallFelder(offen)).toEqual([]);
    expect((offen || []).filter((o) => o.pflicht)).toEqual([]);
    expect(blockiert).toBe(false);
    const r = lnwVorbereiten({ kunde: KUNDE, einsaetze, kopf: KOPF, heute: HEUTE });
    expect(r.refus || null).toBeNull();
    for (const v of r.vorbereitungen) {
      const e = v.entwurf || {};
      const offenE = e.zuErgaenzen || e.offen || [];
      expect(ausfallFelder(offenE), `période ${JSON.stringify(v.periode)}`).toEqual([]);
    }
  });
});

describe("Z3 · sans `heute` : le jour de Berlin", () => {
  it("l'an prochain ne bloque pas, l'an dernier bloque", () => {
    const { offen } = lnwZeilen([schicht("2099-01-01", "Ausfallschicht"), schicht("2020-01-02", "Ausfallschicht")], { kunde: KUNDE });
    expect(ausfallFelder(offen)).toEqual(["2020-01-02"]);
  });
});
