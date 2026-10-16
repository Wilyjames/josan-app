// ============================================================
//  BUGS-947 / L10 · S129-3 — UN CAS CLASSE « HINFAELLIG » LE RESTAIT POUR
//  TOUJOURS, MEME QUAND SA SCHICHT REVENAIT.
//
//  Le fait : `hinfaellig` ne se pose QUE par `gegenstandslos` — la Schicht
//  avait disparu, donc la question ne se posait plus. Quand la Schicht
//  revient et que le fait est `UNKLAR`, la regle « on ne touche a rien » le
//  laissait classe definitivement — contre le contrat de la fonction, qui
//  dit « recalcule DEPUIS LES FAITS », donc reversible.
//
//  ET LE PIEGE : `!gegenstandslos` n'est PAS « la Schicht est la ». Sans la
//  liste des Schichten actives, la fonction ne sait RIEN, et une ignorance
//  ne rouvre pas un classement (c'est ce que le banc u3-2 F7 garde). D'ou
//  `schichtLageDesFalls`, qui a trois reponses au lieu de deux. (Le nom porte
//  son module : `src/data/schichtTor.js` exporte deja un `schichtLage(ref)`
//  asynchrone, d'un tout autre sens — deux noms identiques auraient fait
//  recevoir une Promise a qui importerait le mauvais, toujours vraie et jamais
//  `=== "da"`.)
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  faelleAbgleichen, gegenstandslos, schichtLageDesFalls, FALL_STATUS, FALL_GRUND, fallFakt, FAKT,
} from "../../../modules/einsatzsteuerung/logic.js";

// Un cas d'une famille que ce module ne sait pas juger : son fait est UNKLAR.
const CAS = Object.freeze({
  schluessel: "fall:abwesenheit:baustelle beispiel:2026-06-02",
  art: "abwesenheit", status: FALL_STATUS.HINFAELLIG,
  baustelle: "Baustelle Beispiel", datum: "2026-06-02",
  ref: { schichtKey: "b0:5" },
});

describe("S129-3 · hinfaellig n'est pas un etat final", () => {
  it("le fait de ce cas est bien UNKLAR — c'est la situation du defaut", () => {
    expect(fallFakt(CAS, {})).toBe(FAKT.UNKLAR);
  });

  it("la Schicht revient dans la liste des actives : le cas rouvre, avec son motif", () => {
    const ktx = { aktiveSchichten: new Set(["b0:5"]) };
    expect(gegenstandslos(CAS, ktx)).toBe(false);
    expect(schichtLageDesFalls(CAS, ktx)).toBe("da");
    const { faelle, aenderungen } = faelleAbgleichen([CAS], ktx);
    expect(faelle[0].status).toBe(FALL_STATUS.OFFEN);
    expect(aenderungen).toEqual([{ schluessel: CAS.schluessel,
      von: FALL_STATUS.HINFAELLIG, nach: FALL_STATUS.OFFEN, grund: FALL_GRUND.WIEDER_DA }]);
  });

  it("la Schicht manque toujours : le cas reste classe", () => {
    const ktx = { aktiveSchichten: new Set(["b0:9"]) };
    expect(schichtLageDesFalls(CAS, ktx)).toBe("weg");
    const { faelle } = faelleAbgleichen([CAS], ktx);
    expect(faelle[0].status).toBe(FALL_STATUS.HINFAELLIG);
  });

  it("SANS la liste, on ne sait rien — et une ignorance ne rouvre rien", () => {
    for (const ktx of [{}, null, { aktiveSchichten: null }, { aktiveSchichten: "b0:5" }]) {
      expect(schichtLageDesFalls(CAS, ktx || {})).toBe("unbekannt");
      const { faelle, aenderungen } = faelleAbgleichen([CAS], ktx);
      expect(faelle[0].status).toBe(FALL_STATUS.HINFAELLIG);
      expect(aenderungen).toHaveLength(0);
    }
  });

  it("un cas sans reference de Schicht n'est jugeable d'aucun cote", () => {
    const sans = { ...CAS, ref: {} };
    expect(schichtLageDesFalls(sans, { aktiveSchichten: new Set(["b0:5"]) })).toBe("unbekannt");
    const { faelle } = faelleAbgleichen([sans], { aktiveSchichten: new Set(["b0:5"]) });
    expect(faelle[0].status).toBe(FALL_STATUS.HINFAELLIG);
  });

  it("les autres statuts ne bougent pas sur une Schicht revenue et un fait UNKLAR", () => {
    const ktx = { aktiveSchichten: new Set(["b0:5"]) };
    for (const st of [FALL_STATUS.OFFEN, FALL_STATUS.UEBERNOMMEN, FALL_STATUS.GELOEST]) {
      const { faelle, aenderungen } = faelleAbgleichen([{ ...CAS, status: st }], ktx);
      expect(faelle[0].status, st).toBe(st);
      expect(aenderungen, st).toHaveLength(0);
    }
  });

  it("`gegenstandslos` garde exactement son contrat d'avant", () => {
    expect(gegenstandslos(CAS, {})).toBe(false);
    expect(gegenstandslos({ ...CAS, ref: {} }, { aktiveSchichten: new Set() })).toBe(false);
    expect(gegenstandslos(CAS, { aktiveSchichten: [] })).toBe(true);
    expect(gegenstandslos(CAS, { aktiveSchichten: ["b0:5"] })).toBe(false);
  });
});
