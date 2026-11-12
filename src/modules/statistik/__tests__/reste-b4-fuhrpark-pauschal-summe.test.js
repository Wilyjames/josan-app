// ============================================================
//  RESTE-NON-FAIT-1112 · B4 — PREUVE (M2.reste-partiel, 12.11.2026).
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md, ~l.3143), mot pour mot :
//    « Créer un coût commun Fuhrpark et le pauschaliser.
//      Vérifier mathématiquement :
//      somme des répartitions = coût original »
//  Le banc crée un coût commun du parc (sans chantier), le pauschalise par
//  chaque clé de répartition, sur des chantiers aux poids qui ne tombent pas
//  juste au centime, et exige que la somme des parts = le coût, au centime.
//  Même chose pour un coût d'un véhicule réparti par ses jours planifiés
//  (fuhrpark/kostenAnteil.js). Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";
import { fahrzeugKostenAnteilig } from "../../fuhrpark/kostenAnteil.js";

const ct = (x) => Math.round((+x || 0) * 100);
// trois chantiers : 1, 1 et 1 jours (100 € / 3 ne tombe pas juste), puis 1, 2, 4.
const tag = (id, b, d) => ({ id, baustelle: b, name: "MA-" + id, date: new Date(2026, 9, d), net: 480, wirk: { zaehlt: true } });
const GLEICH = [tag("e1", "B-01", 5), tag("e2", "B-02", 6), tag("e3", "B-03", 7)];
const UNGLEICH = [tag("u1", "B-01", 5), tag("u2", "B-02", 6), tag("u3", "B-02", 7),
  tag("u4", "B-03", 8), tag("u5", "B-03", 9), tag("u6", "B-03", 12), tag("u7", "B-03", 13)];
const erloesVon = (es) => Object.fromEntries(es.map((e, i) => [e.id, 100 + 37 * i]));

const lauf = (einsaetze, betrag, regel) => rentabilitaetJeBaustelle({
  einsaetze, lohnBy: {}, fuelBy: {}, erloes: erloesVon(einsaetze),
  kostenPositionen: [{ id: "fp-gemein", quelle: "fuhrpark_kosten", kategorie: "fuhrpark",
    bezeichnung: "Fuhrpark gemeinsam", betrag, datum: "2026-10-01", verteilungsregel: regel }],
  periode: "monat", ankerIso: "2026-10-15" });

describe("B4 — coût commun Fuhrpark pauschalisé : somme des répartitions = coût original", () => {
  for (const regel of ["pro_kopf_tag", "umsatzanteil", "pauschal_gleich"]) {
    for (const [nom, es] of [["1/1/1", GLEICH], ["1/2/4", UNGLEICH]]) {
      for (const betrag of [100, 1000.01, 0.02, 7777.77]) {
        it(`${regel} · jours ${nom} · ${betrag} €`, () => {
          const r = lauf(es, betrag, regel);
          const parts = r.zeilen.map((z) => ct(z.pauschalUmlage));
          expect(parts.every((p) => p >= 0)).toBe(true);
          expect(parts.reduce((a, b) => a + b, 0)).toBe(ct(betrag));
          expect(ct(r.pauschal.verteilt)).toBe(ct(betrag));
          // la répartition est réelle : au moins deux chantiers portent une part dès 1 €.
          if (betrag >= 1) expect(parts.filter((p) => p > 0).length).toBeGreaterThanOrEqual(2);
        });
      }
    }
  }
});

describe("B4 — coût d'un véhicule réparti par ses jours planifiés : somme = coût original", () => {
  const fahrzeuge = [{ id: "fz-1", kennzeichen: "XX-TEST-1" }];
  const mitarbeiter = [{ id: "m1", name: "MA-1" }];
  const einsaetze = [
    { id: "k1", name: "MA-1", baustelle: "B-01", date: "2026-10-05", auto: true },
    { id: "k2", name: "MA-1", baustelle: "B-02", date: "2026-10-06", auto: true },
    { id: "k3", name: "MA-1", baustelle: "B-03", date: "2026-10-07", auto: true },
  ];
  const zuordnungen = [{ fahrzeugId: "fz-1", mitarbeiterId: "m1", name: "MA-1", von: "2026-10-01", bis: "2026-10-31" }];
  for (const betrag of [100, 1000.01, 0.01, 333.33]) {
    it(`${betrag} € : Σ parts (chantiers + Umlage) = ${betrag} €`, () => {
      const kp = { id: "fk-1", quelle: "fuhrpark_kosten", fahrzeugId: "fz-1", betrag, datum: "2026-10-01", bezeichnung: "Leasing" };
      const out = fahrzeugKostenAnteilig([kp], { einsaetze, fahrzeuge, zuordnungen, mitarbeiter, anfragen: [] });
      expect(out.reduce((s, p) => s + ct(p.betrag), 0)).toBe(ct(betrag));
      // la répartition est réelle : les trois chantiers du Kasten portent une part dès 1 €.
      if (betrag >= 1) expect(out.filter((p) => p.baustelle && ct(p.betrag) > 0).map((p) => p.baustelle).sort()).toEqual(["B-01", "B-02", "B-03"]);
    });
  }
});
