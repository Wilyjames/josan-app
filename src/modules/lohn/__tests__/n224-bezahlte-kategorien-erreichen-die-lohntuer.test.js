// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  TEST 45 · DÉFAUT n°224 — LE STUNDENZETTEL PAYAIT, LA PORTE DE LA PAIE
//  NE VOYAIT RIEN.
//
//  Mesuré en production le 17.08.2026 (T14-MA-B, 2026-08, Std 18, Vollzeit,
//  build index-ByWO_mDG.js) : le Nachweis affiche Grundlohn 55,5 h =
//  999,00 € (Einsatz 7,5 + UP 8 + Krank 24 + Urlaub 16) pendant que le
//  Lohn-Monat — l'écran d'où partent CSV, DATEV, PDF, Excel — affiche
//  135,00 € (7,5 h), module ET legacy. 864,00 € payés sur le document
//  remis au Mitarbeiter n'atteignaient jamais le Steuerberater. Famille
//  (ii) : une valeur que personne ne lit — même forme que le n°143
//  (« payé par cet écran, jamais sorti par la porte »).
//
//  SOLL — n°63 (« tout doit remonter egalement dans les lohns »), n°104
//  (« le Nachweis/Lohn suit IMMÉDIATEMENT le réglage »), invariant MONEY.
//  La règle vit dans lib/lohn.js#kategorienLohn — UNE autorité, lue par le
//  Nachweis ET par berechneLohnMonat. Grundlohn NU, jamais de Zuschlag.
// ============================================================
import { describe, it, expect } from "vitest";
import { kategorienLohn } from "../../../lib/lohn.js";
import { kategorienAusDaten, nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, datevZeilen, csvMonat } from "../logic.js";

const SD = {
  mitarbeiter: [
    { id: "v1", name: "P-T45-VOLL", vertrag: "vollzeit_168" },
    { id: "t1", name: "P-T45-TEIL", vertrag: "teilzeit_80" },
    { id: "n1", name: "P-T45-NUR-URLAUB" },
  ],
  loehne: { v1: { std: 18 }, t1: { std: 18 }, n1: { std: 20 } },
};

describe("n224 UNIT — kategorienLohn : quand une catégorie se paie, et à quel taux", () => {
  it("n°64 : le Krank ne se paie qu'en Vollzeit — mais il reste documenté", () => {
    const kats = [{ kuerzel: "Krank", stunden: 8 }];
    const voll = kategorienLohn(SD, SD.mitarbeiter[0], kats);
    const teil = kategorienLohn(SD, SD.mitarbeiter[1], kats);
    expect(voll.betrag).toBe(144);                       // 8 h × 18 €
    expect(voll.je.krank).toMatchObject({ stunden: 8, bezahlt: true, satz: 18, summe: 144 });
    expect(teil.betrag).toBe(0);
    expect(teil.je.krank).toMatchObject({ stunden: 8, bezahlt: false, satz: 0, summe: 0 });
  });

  it("n°104 : la grille écrase le standard — dans les deux sens", () => {
    const kats = [{ kuerzel: "Krank", stunden: 8 }];
    const grilleAus = { ...SD, absenzRegeln: { vollzeit_168: { krank: false } } };
    const grilleAn = { ...SD, absenzRegeln: { teilzeit_80: { krank: true } } };
    expect(kategorienLohn(grilleAus, SD.mitarbeiter[0], kats).betrag).toBe(0);
    expect(kategorienLohn(grilleAn, SD.mitarbeiter[1], kats).betrag).toBe(144);
  });

  it("sans Grundlohn, une journée payée vaut 0 € — les heures restent nommées", () => {
    const ohneSatz = { ...SD, loehne: {} };
    const r = kategorienLohn(ohneSatz, SD.mitarbeiter[0], [{ kuerzel: "Urlaub", stunden: 8 }]);
    expect(r.betrag).toBe(0);
    expect(r.je.urlaub).toMatchObject({ stunden: 8, bezahlt: true, summe: 0 });
  });

  it("une écriture inconnue ne paie rien et ne casse rien", () => {
    expect(kategorienLohn(SD, SD.mitarbeiter[0], [{ kuerzel: "???", stunden: 8 }]).je).toEqual({});
  });
});

describe("n224 KETTE — la même somme aux deux bouts, et jusqu'à la porte DATEV", () => {
  // AMONT réel : un Antrag Urlaub genehmigt traverse le vrai pont.
  const kats = kategorienAusDaten({
    monat: "2026-08", ma: SD.mitarbeiter[2],
    antraege: [{ status: "genehmigt", name: "P-T45-NUR-URLAUB", typ: "urlaub", von: "2026-08-24", bis: "2026-08-25" }],
  });
  const res = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: "2026-08",
    kategorienJeMa: new Map([["P-T45-NUR-URLAUB", kats]]) });

  it("un Mitarbeiter SANS Einsatz mais avec Urlaub payé reçoit sa ligne (leçon n°143)", () => {
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0]).toMatchObject({ name: "P-T45-NUR-URLAUB",
      katStunden: 16, katBetrag: 320, brutto: 320 });   // 2 jours × 8 h × 20 €
    expect(res.summe.katBetrag).toBe(320);
  });

  it("le Stundenzettel et le Lohn-Monat racontent LE MÊME argent (moteur unique)", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-T45-NUR-URLAUB", sd: SD, einsaetze: [], kategorien: kats });
    expect(n.lohnkosten.grundlohn.summe).toBe(res.rows[0].katBetrag);
    expect(n.lohnkosten.kategorien.urlaub.summe).toBe(res.rows[0].katJe.urlaub.summe);
  });

  it("la porte du Steuerberater porte la ligne — Lohnart stable 1003 Urlaub", () => {
    const z = datevZeilen(res, SD).filter((x) => x.lohnart === 1003);
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ name: "P-T45-NUR-URLAUB", bezeichnung: "Urlaub", stunden: 16, betrag: 320 });
  });

  it("une catégorie NON payée ne sort pas par la porte de l'argent", () => {
    const krank = kategorienAusDaten({ monat: "2026-08", ma: SD.mitarbeiter[1],
      antraege: [{ status: "genehmigt", name: "P-T45-TEIL", typ: "krank", von: "2026-08-24", bis: "2026-08-24" }] });
    const r2 = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: "2026-08",
      kategorienJeMa: new Map([["P-T45-TEIL", krank]]) });
    expect(r2.rows[0].katBetrag).toBe(0);               // documenté, pas payé (n°64)
    expect(r2.rows[0].katJe.krank.stunden).toBe(8);
    expect(datevZeilen(r2, SD).filter((x) => x.lohnart === 1002)).toHaveLength(0);
  });

  it("le CSV du mois nomme la colonne et la Somme la porte", () => {
    const csv = csvMonat(res, SD);
    expect(csv).toContain("AbwesenheitBezahlt");
    expect(csv.split(/\r?\n/)[1]).toContain("320,00");
  });
});
