// ============================================================
//  TEST 45 · DÉFAUT n°223 — LE FEIERTAG N'AVAIT AUCUN ÉCRIVAIN.
//
//  Mesuré en production le 17.08.2026 (T14-MA-B, 2026-08, build
//  index-ByWO_mDG.js) : 2026-08-11 posé dans la liste 🎌 FEIERTAGE (10
//  dates), Vertrag Vollzeit, grille n°104 Feiertag cochée, Std 18 — et le
//  Nachweis ne bouge pas : pas de ligne 11.08, damier FEIERTAG « — »,
//  Grundlohn inchangé (55,5 h / 999,00 €). La liste ne nourrissait que le
//  ZUSCHLAG des heures travaillées un férié ; le férié CHÔMÉ ne devenait
//  jamais une journée. Famille (iii) : un déclencheur manquant.
//
//  ⚠ RETRACTÉ CÔTÉ CHANTIER PAR LE n°272 (19.08.2026, Wortlaut 152).
//  Le constat du n°223 — « rien ne faisait du férié une journée » — reste
//  vrai, et sa place (le pont `kategorienAusDaten`) reste la bonne. Mais la
//  journée qu'il écrivait était FAUSSE : le propriétaire a tranché que le férié ne se
//  paie qu'au travail RÉELLEMENT FAIT au chantier, le Büro gardant sa règle
//  propre. Ce banc encodait la règle inverse ; il est RETOURNÉ ici, et la
//  règle complète (les trois cas et leurs deux discriminants) est prouvée par
//  `n272-der-feiertag-bezahlte-einen-tag-den-niemand-arbeitete.test.js`.
//
//  SOLL — Wortlaut 152, qui PRIME sur le défaut « Feiertag payé pour tous »
//  de la grille n°104 ; gabarit Vorlage_Nachweis (damier
//  Krank/Urlaub/Feiertag/UP, ligne « Feiertag — heures × Grundlohn NU »),
//  n°98. Priorité du jour, INCHANGÉE et toujours due : EFZG §4(2) — malade un
//  férié, la paie suit le férié ; BUrlG §3(2) — un férié pendant les congés
//  n'est pas un jour d'Urlaub. Le férié TRAVAILLÉ (Einsatz comptant) ne reçoit
//  PAS de journée en plus : ses heures réelles + FZ le paient déjà (n°111).
// ============================================================
import { describe, it, expect } from "vitest";
import { kategorienAusDaten, einsatzTageVon, einTagEineKategorie, KATEGORIE_VORRANG, nachweisMonat } from "../nachweis.js";

const MA = { id: "ma1", name: "P-T45-MA" };
/** Le côté Büro de ce Mitarbeiter, tel que les sources l'établissent. */
const BUERO_TAG = { maId: MA.id, datum: "2026-08-03", stunden: 6, geprueft: true };

describe("n223 UNIT — l'écrivain est au bon endroit, mais il n'écrit plus au chantier", () => {
  it("RETRACTÉ (n°272) : un férié chômé au chantier ne devient AUCUNE journée", () => {
    const out = kategorienAusDaten({ monat: "2026-08", ma: MA, feiertage: ["2026-08-11"] });
    expect(out).toEqual([]);
  });

  it("le pont écrit toujours — mais côté BÜRO : la journée existe et se marque", () => {
    const out = kategorienAusDaten({ monat: "2026-08", ma: MA,
      feiertage: ["2026-08-11"], buero: [BUERO_TAG] });
    expect(out).toContainEqual({ datum: "2026-08-11", kuerzel: "Feiertag", stunden: 8, buero: true });
  });

  it("week-end et hors mois : aucune journée (15.08=Sa, 16.08=So, 25.12 ailleurs)", () => {
    const out = kategorienAusDaten({ monat: "2026-08", ma: MA, buero: [BUERO_TAG],
      feiertage: ["2026-08-15", "2026-08-16", "2026-12-25"] });
    expect(out.filter((k) => k.kuerzel === "Feiertag")).toEqual([]);
  });

  it("un férié TRAVAILLÉ ne double pas la paie : pas de journée en plus", () => {
    const einsaetze = [{ name: MA.name, date: new Date("2026-08-11T00:00:00"), wirk: { zaehlt: true } }];
    const out = kategorienAusDaten({ monat: "2026-08", ma: MA, feiertage: ["2026-08-11"],
      buero: [BUERO_TAG], einsaetze });
    expect(out.filter((k) => k.kuerzel === "Feiertag")).toEqual([]);
  });

  it("un Einsatz qui ne compte pas (storniert) ne vaut pas « travaillé »", () => {
    const einsaetze = [{ name: MA.name, date: new Date("2026-08-11T00:00:00"), wirk: { zaehlt: false } }];
    const out = kategorienAusDaten({ monat: "2026-08", ma: MA, feiertage: ["2026-08-11"],
      buero: [BUERO_TAG], einsaetze });
    expect(out.filter((k) => k.kuerzel === "Feiertag").map((k) => k.datum)).toEqual(["2026-08-11"]);
  });

  it("einsatzTageVon ne compte que CE Mitarbeiter, CE mois, ce qui compte", () => {
    const tage = einsatzTageVon([
      { name: MA.name, date: new Date("2026-08-11T00:00:00"), wirk: { zaehlt: true } },
      { name: "quelqu'un d'autre", date: new Date("2026-08-12T00:00:00"), wirk: { zaehlt: true } },
      { name: MA.name, date: new Date("2026-07-13T00:00:00"), wirk: { zaehlt: true } },
    ], MA.name, "2026-08");
    expect([...tage]).toEqual(["2026-08-11"]);
  });
});

describe("n223 — la place du férié dans la priorité (EFZG §4(2) / BUrlG §3(2))", () => {
  it("Feiertag pendant l'Urlaub : le férié garde le jour, l'évincé est nommé", () => {
    const out = einTagEineKategorie([
      { datum: "2026-08-11", kuerzel: "Urlaub", stunden: 8 },
      { datum: "2026-08-11", kuerzel: "Feiertag", stunden: 8 },
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].kuerzel).toBe("Feiertag");
    expect(out[0].verdraengt).toBe("Urlaub");
  });

  it("malade un férié : la paie suit le férié (EFZG), le Krank est nommé", () => {
    const out = einTagEineKategorie([
      { datum: "2026-08-11", kuerzel: "Krank", stunden: 8 },
      { datum: "2026-08-11", kuerzel: "Feiertag", stunden: 8 },
    ]);
    expect(out[0].kuerzel).toBe("Feiertag");
    expect(out[0].verdraengt).toBe("Krank");
  });

  it("Büro validé bat le férié — un fait constaté prime sur le calendrier", () => {
    const out = einTagEineKategorie([
      { datum: "2026-08-11", kuerzel: "Feiertag", stunden: 8 },
      { datum: "2026-08-11", kuerzel: "Büro", stunden: 6 },
    ]);
    expect(out[0].kuerzel).toBe("Büro");
    expect(out[0].verdraengt).toBe("Feiertag");
  });

  it("l'ordre exporté se relit d'un bloc", () => {
    expect(KATEGORIE_VORRANG).toEqual(["Büro", "Feiertag", "Krank", "UP", "Urlaub"]);
  });
});

describe("n223 KETTE — des vraies sources jusqu'au vrai document", () => {
  const sd = { mitarbeiter: [{ ...MA }], loehne: { ma1: { std: 18 } } };

  it("amont Antrag/Schulung/liste 🎌 → pont → aval nachweisMonat : damier, ligne, argent", () => {
    // AMONT : les trois vraies sources traversent le même pont que l'écran.
    // La liste 🎌 y est TOUJOURS — et c'est bien le pont qui décide de ne rien
    // en faire côté chantier (n°272) : la source n'a pas été retirée, la règle
    // a changé. Un banc qui supprimerait la date ne prouverait plus rien.
    const kats = kategorienAusDaten({
      monat: "2026-08", ma: MA,
      antraege: [{ status: "genehmigt", name: MA.name, typ: "urlaub", von: "2026-08-24", bis: "2026-08-25" }],
      schulungen: [{ mitarbeiterId: MA.id, von: "2026-08-12", bis: "2026-08-12" }],
      feiertage: ["2026-08-11"],
    });
    expect(kats.map((k) => `${k.datum}:${k.kuerzel}`)).toEqual([
      "2026-08-12:UP", "2026-08-24:Urlaub", "2026-08-25:Urlaub",
    ]);
    // AVAL : le VRAI générateur du Stundenzettel ne compte ni ne paie le férié.
    const n = nachweisMonat({ monat: "2026-08", name: MA.name, sd, einsaetze: [], kategorien: kats });
    expect(n.zaehler.kategorien.feiertag || 0).toBe(0);
    expect(n.lohnkosten.kategorien.feiertag).toBeUndefined();
    // 3 journées payées (UP + 2 Urlaub) × 8 h × 18 € — et pas la 4ᵉ du n°223.
    // B-05 (K1E-16, 31.10.2026) : août 2026 est avant le Stichtag UP (01.11.2026) — ancienne règle, UP payée et créditée.
    expect(n.lohnkosten.grundlohn.summe).toBe(3 * 8 * 18);
    expect(n.kontrollen.keinZusatzAufKategorien).toBe(true);
  });
});
