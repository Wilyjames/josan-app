// m1/ba-04-chantier-1111 (11.11.2026) — FAUTE (MINEURE) de M2.audit-lohn (docs/AUDIT-1111/lohn.md:108, m2/audit-lohn-1111) :
//  dokumentation/buecher/lohn.js:63-64 — `bueroVon` acceptait une écriture de bureau par le NOM même quand les deux
//  côtés portent un identifiant DIFFÉRENT : un homonyme (autre maId) prêtait ses heures Büro à cette personne.
//  Même faute dans `freigabeVon` (la Freigabe d'un homonyme valait pour lui). Attendu : quand les deux identifiants
//  existent, eux seuls décident ; le nom ne reste que le repli d'une ligne SANS identifiant (BUGS-947 S112-8 tenu).
//  Données inventées.
import { describe, it, expect } from "vitest";
import { lohnbuch } from "../buecher/lohn.js";

const spanne = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const zeile = (maId) => ({ name: "Max Muster (erfunden)", mitarbeiterId: maId, brutto: 0, rows: [] });
const bau = (welt) => lohnbuch({ monate: { "2026-11": { rows: [zeile("ma-1")] } }, freigaben: {}, klaerung: [], abschluss: {}, bueroAbschluss: {}, verlauf: [], mitarbeiter: [], ...welt },
  { spanne, jetzt: new Date("2026-11-20T12:00:00Z") }).buch;
const kz = (b, l) => (b.kennzahlen.find((k) => k.label === l) || {}).wert;

describe("L1 · le Lohnbuch ne prête pas les heures ni la Freigabe d'un homonyme", () => {
  it("Büro d'un homonyme (autre maId) → 0 h chez cette personne", () => {
    expect(kz(bau({ buero: [{ datum: "2026-11-05", maId: "ma-2", maName: "Max Muster (erfunden)", stunden: 8 }] }), "Büro-Stunden")).toBe("0 h");
  });
  it("témoin : son propre Büro (même maId) compte", () => {
    expect(kz(bau({ buero: [{ datum: "2026-11-05", maId: "ma-1", maName: "Max Muster (erfunden)", stunden: 8 }] }), "Büro-Stunden")).toBe("8 h");
  });
  it("témoin : une écriture SANS identifiant se rattache encore par le nom", () => {
    expect(kz(bau({ buero: [{ datum: "2026-11-05", maId: null, maName: "Max Muster (erfunden)", stunden: 4 }] }), "Büro-Stunden")).toBe("4 h");
  });
  it("Freigabe d'un homonyme (autre mitarbeiterId) → pas « freigegeben » pour cette personne", () => {
    const fr = { "2026-11|ma-2": { monat: "2026-11", name: "Max Muster (erfunden)", mitarbeiterId: "ma-2", status: "freigegeben" } };
    const mit = kz(bau({ buero: [], freigaben: fr }), "Freigaben");
    const ohne = kz(bau({ buero: [] }), "Freigaben");
    expect(mit).toBe(ohne);
  });
});
