// AUDIT L-B3 — le module `datevGrundlage` rend TOUTES les lignes du Brutto de l'écran
// Lohn-Grundlage (1005, 1006, 1007-1009, 1012/1013 compris), et aucune retenue (2000/2001).
// MONDE INVENTÉ : « P-AUDIT-GL », 20 €/h.
import { describe, it, expect } from "vitest";
import { statusWirkung } from "../../../../lib/lohn.js";
import { lohnMonatEinheitlich } from "../../einheit.js";
import { datevGrundlageZeilen, datevGrundlageCsv } from "../../datevGrundlage.js";

const NAME = "P-AUDIT-GL";
const sd = { mitarbeiter: [{ id: "g1", name: NAME, vertrag: "vollzeit_168", datevPersonalnr: "77", steuerklasse: 1 }], loehne: { g1: { std: 20 } },
  zuschlaege: { feiertage: [], regeln: [] }, mindestAusAb: "aus" };
const schicht = (tag, von, bis, net) => { const d = new Date(2026, 9, tag);
  return { id: "x" + tag, name: NAME, date: d, monday: d, tag: (d.getDay() + 6) % 7, funktion: "100 SI", von, bis, net,
    uhrzeit: `${von}-${bis}`, baustelle: "B", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), durchgefuehrt: true }; };

describe("L-B3 · DATEV Lohn-Grundlage = Brutto (module)", () => {
  const { res, karte } = lohnMonatEinheitlich({ einsaetze: [schicht(27, "07:00", "11:00", 240), schicht(28, "06:00", "16:00", 540)],
    sd, konfig: { nurBestaetigt: false }, monat: "2026-10" });
  const v = Object.values(karte)[0];
  const zeilen = datevGrundlageZeilen(res, sd);
  it("Σ lignes brutes (hors 1005 VMA steuerfrei, comme le témoin) = Brutto de l'écran, au centime", () => {
    const summe = Math.round(zeilen.filter((z) => z.lohnart !== 1005).reduce((s, z) => s + z.betrag, 0) * 100) / 100;
    expect(v.brutto).toBeGreaterThan(Math.round(v.grund * 100) / 100);   // le cas porte bien une ligne au-delà du Grundlohn
    expect(summe).toBe(Math.round(v.brutto * 100) / 100);
  });
  it("l'Aufstockung 8 h (1006) et le VMA (1005) sortent ; aucune ligne 2000/2001", () => {
    const la = zeilen.map((z) => z.lohnart);
    expect(la).toContain(1006);
    expect(la).toContain(1005);
    expect(la.some((x) => x === 2000 || x === 2001)).toBe(false);
  });
  it("le CSV : en-tête d'avant, Dezimalkomma, une ligne par Lohnart", () => {
    const csv = datevGrundlageCsv(res, sd, { vermerk: "" });
    const lignes = csv.split(/\r?\n/).filter(Boolean);
    expect(lignes[0]).toMatch(/^Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag;/);
    expect(lignes.length).toBe(1 + zeilen.length);
    expect(lignes.find((l) => l.includes(";1006;"))).toMatch(/;77;|^77;/);
  });
});
