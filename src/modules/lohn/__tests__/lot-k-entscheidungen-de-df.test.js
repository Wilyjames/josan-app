// ============================================================
//  LOT K (11.11.2026) — DEUX DÉCISIONS DU PROPRIÉTAIRE, PRÉPARÉES, NON TRANCHÉES.
//  Ce banc ne corrige rien : il FIXE le comportement d'aujourd'hui en chiffres,
//  pour que la décision se prenne sur un cas qu'on peut rejouer. Le jour où le
//  propriétaire tranche, la ligne « AUJOURD'HUI » change et ce banc le dira.
//
//  D-e — LES ABSENCES PAYÉES À VENIR DU MOIS EN COURS.
//   Monde : « P-K-DE », Vollzeit, 15,00 €/h ; 7 Schichten de 8 h du 01. au 09.10. ;
//   Urlaub genehmigt du 19. au 21.10. ; jour férié (maison) le jeudi 15.10. ; on est le 10.10.
//   AUJOURD'HUI : le Lohn-Monat d'octobre, lu le 10.10., ne compte aucune Schicht après
//   le 10 (borne du jour, AUD-D16-G5-010) MAIS compte déjà les 3 jours d'Urlaub (360,00 €)
//   et le jour férié (120,00 €) qui ne sont pas encore arrivés : Brutto 1 320,00 €.
//   OPTION A (garder) : 1 320,00 € le 10.10. — le mois « tel qu'il sera » pour les absences.
//   OPTION B (borner) : 840,00 € le 10.10. (les 56 h travaillées) ; +120,00 le 15., +360,00 du 19 au 21.
//   Dans les deux cas le mois fini (31.10.) fait 1 320,00 € : la décision ne change que ce
//   qu'on lit EN COURS de mois (écran, plafond d'une retenue, export tiré avant la fin).
//
//  D-f — L'ARRONDI DU BÜROLOHN : PAR SAISIE OU PAR LIGNE.
//   Monde : « P-K-BUERO », 15,55 €/h, 20 saisies validées de 0,33 h (6,60 h).
//   AUJOURD'HUI (par saisie : le cumul est arrondi au centime après CHAQUE saisie) : 102,60 €.
//   PAR LIGNE (règle du chantier, n°230 : euros exacts, UN arrondi) : 6,60 h × 15,55 € = 102,63 €.
//   Écart : 0,03 € sur ce mois ; le DATEV du Büro écrit « 6,60 h ; 102,60 € » (6,60 × 15,55 = 102,63).
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnMonatKonfig, lohnZaehltMarkiert } from "../lohnMonatQuelle.js";
import { lohnMonatRechner } from "../lohnMonatRezept.js";
import { bueroLohnMonat, bueroDatevZeilen } from "../buero.js";
import { normSd, ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import { BU, SD, schicht, zeile } from "./lot-k-welt.js";

describe("D-e — absences payées à venir du mois en cours (ÉTAT ACTUEL, décision du propriétaire)", () => {
  const DE = { id: "p-k-de", name: "P-K-DE", vertrag: "vollzeit_168" };
  const sd = normSd({ mitarbeiter: [DE], loehne: { [DE.id]: { std: 15 } }, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF, feiertage: [...ZUSCHLAG_DEF.feiertage, "2026-10-15"] }, vertragStunden: {} });
  const E = ["01", "02", "05", "06", "07", "08", "09"].map((t) => schicht(DE, `2026-10-${t}`));
  const antraege = [{ id: "de-u", typ: "urlaub", status: "genehmigt", name: DE.name, von: "2026-10-19", bis: "2026-10-21" }];
  const lohnMonatAm = (heute) => {
    const konfig = lohnMonatKonfig({ nurBestaetigt: false }, heute, null);
    const einsaetze = lohnZaehltMarkiert(E, konfig, null);   // comme l'écran : la borne du jour marque les Schichten à venir
    return zeile(lohnMonatRechner({ einsaetze, sd, konfig, statusMap: null, lager: { ist: {}, antraege, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: [], abschluesse: {} } })("2026-10"), DE);
  };
  it("le 10.10. : 56 h travaillées (840,00 €) + Urlaub du 19 au 21 (360,00 €) + férié du 15 (120,00 €) déjà au Brutto", () => {
    const A = lohnMonatAm("2026-10-10");
    expect([A.count, A.netMin / 60, A.grund]).toEqual([7, 56, 840]);
    expect(Object.fromEntries(Object.entries(A.katJe).map(([k, v]) => [k, [v.stunden, v.summe]]))).toEqual({ feiertag: [8, 120], urlaub: [24, 360] });
    expect((A.katTage || []).map((t) => t.datum).filter((d) => d > "2026-10-10").sort(), "ces journées sont APRÈS le jour de lecture").toEqual(["2026-10-15", "2026-10-19", "2026-10-20", "2026-10-21"]);
    expect(A.brutto, "option A (aujourd'hui)").toBe(1320);
    expect(A.brutto - A.katBetrag, "option B donnerait").toBe(840);
  });
  it("le mois fini fait le même Brutto dans les deux options : la décision ne porte que sur la lecture en cours de mois", () => {
    expect(lohnMonatAm("2026-10-31").brutto).toBe(1320);
    expect(lohnMonatAm(null).brutto).toBe(1320);
  });
});

describe("D-f — arrondi du Bürolohn, par saisie ou par ligne (ÉTAT ACTUEL, décision du propriétaire)", () => {
  const sd = normSd({ ...SD, loehne: { ...SD.loehne, [BU.id]: { std: 15.55 } } });
  const eintraege = Array.from({ length: 20 }, (_, i) => ({ id: "df-" + i, maId: BU.id, datum: `2026-11-${String(2 + i).padStart(2, "0")}`, stunden: 0.33, geprueft: true }));
  it("20 saisies de 0,33 h à 15,55 € : 102,60 € aujourd'hui (par saisie) ; 102,63 € par ligne ; écart 0,03 €", () => {
    const k = bueroLohnMonat(eintraege, sd, "2026-11", {})[BU.id];
    expect([k.stunden, k.betrag], "aujourd'hui").toEqual([6.6, 102.6]);
    const parLigne = Math.round(6.6 * 15.55 * 100) / 100;
    expect(parLigne, "règle du chantier (n°230)").toBe(102.63);
    expect(Math.round((parLigne - k.betrag) * 100)).toBe(3);
  });
  it("le DATEV du Büro écrit ces heures et ce montant : 6,60 h ; 102,60 €", () => {
    const z = bueroDatevZeilen(bueroLohnMonat(eintraege, sd, "2026-11", {}), sd, "2026-11").find((x) => x.lohnart === 1010);
    expect([z.stunden, z.betrag]).toEqual([6.6, 102.6]);
  });
  it("sur des saisies « rondes » les deux règles donnent le même montant (8 × 7,50 h à 20,00 € = 1 200,00 €)", () => {
    const sd20 = normSd({ ...SD, loehne: { ...SD.loehne, [BU.id]: { std: 20 } } });
    const e = Array.from({ length: 8 }, (_, i) => ({ id: "dg-" + i, maId: BU.id, datum: `2026-11-${String(2 + i).padStart(2, "0")}`, stunden: 7.5, geprueft: true }));
    expect(bueroLohnMonat(e, sd20, "2026-11", {})[BU.id].betrag).toBe(1200);
  });
});
