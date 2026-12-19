// ============================================================
//  FIX 1219 · fix:planspiel_draehte_katalog_1219 — le Regelkreis compte les Drähte sur le VRAI catalogue.
//  Relevé PLANSPIEL (COORD2 11:52Z : 167 décisions en prod) : draehteTeil construisait le catalogue avec q.schalter, qui ne contient
//  que les clés des Abläufe sous forme de booléens ; drahtKatalogFuer attend « an » → toutes les extensions (QE, T45, T15, T15bis,
//  LN Offenbach, NK-Verw, Res-PSA) vues éteintes, même AN en prod : une décision sur un de ces Drähte devient « verwaist » et ne
//  compte pas dans « entschieden ».
//   ① AUS (clé absente, « aus », « ein », « AN », true) : la sortie est celle d'hier, à l'octet, avec ou sans q.karte ;
//   ② AN, une extension allumée dans la carte (netz:draht_qe_1202) : son Draht décidé « ja » compte dans « entschieden », plus de verwaist,
//      le catalogue est celui de drahtKatalogFuer(carte) ;
//   ③ AN, carte sans extension : même catalogue et mêmes nombres qu'AUS ;
//   ④ aucune lecture de paie, aucun réseau : le Regelkreis reste pur.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesenRegelkreis, drahtKatalogFuer, FIX_DRAEHTE_KATALOG_SCHALTER as K } from "../regelkreis.js";
import { drahtKatalog, DRAHT_QE_SCHALTER, DRAHT_QE_1202 } from "../../../../lib/zwilling/drahtVorschlaege.js";

const HEUTE = "2026-12-19";
const BASIS = drahtKatalog(false, {});
const B0 = BASIS[0].id;
const QE = "S98";   // DRAHT_QE_1202 : le Draht du catalogue QE (clé netz:draht_qe_1202)
const ZEILEN = [{ draht_id: B0, entscheidung: "ja", stufe: 1, version: 1 }, { draht_id: QE, entscheidung: "ja", stufe: 1, version: 1 }];
const stand = (r) => r.eintraege.find((e) => e.id === "draht.stand");
const lauf = (karte) => lesenRegelkreis({ draehte: ZEILEN, schalter: {}, ...(karte === undefined ? {} : { karte }) }, { profil: "chefin", heute: HEUTE });

describe("FIX 1219 · fix:planspiel_draehte_katalog_1219", () => {
  it("le cas existe : S98 n'est pas dans le catalogue de base, il l'est avec la clé QE", () => {
    expect(BASIS.some((d) => d.id === QE)).toBe(false);
    expect(drahtKatalogFuer({ [DRAHT_QE_SCHALTER]: "an" }).some((d) => d.id === QE)).toBe(true);
  });

  it("① AUS : la sortie d'hier, à l'octet, quelle que soit la carte et toute valeur ≠ « an »", () => {
    const hier = JSON.stringify(lauf(undefined));
    for (const v of [undefined, "aus", "ein", "AN", true, ""]) {
      const karte = { [DRAHT_QE_SCHALTER]: "an", ...(v === undefined ? {} : { [K]: v }) };
      expect(JSON.stringify(lauf(karte)), String(v)).toBe(hier);
    }
    const z = stand(lauf(undefined)).zahlen;
    expect(z.entschieden).toBe(1);
    expect(z.verwaist).toBe(1);   // le défaut d'hier : la décision S98 est perdue
  });

  it("② AN + extension QE allumée : S98 compte, plus de verwaist, catalogue = drahtKatalogFuer(carte)", () => {
    const karte = { [DRAHT_QE_SCHALTER]: "an", [K]: "an" };
    const e = stand(lauf(karte));
    expect(e.gemessen).toBe(true);
    expect(e.zahlen.entschieden).toBe(2);
    expect(e.zahlen.verwaist).toBe(0);
    expect(e.zahlen.katalog).toBe(drahtKatalogFuer(karte).length);
    expect(e.zahlen.katalog).toBe(drahtKatalogFuer({}).length + DRAHT_QE_1202.length);   // les Drähte QE en plus du catalogue d'hier
    expect(e.wert).toBe(`2 entschieden · ${e.zahlen.katalog - 2} offen`);
  });

  it("③ AN, carte sans extension : mêmes nombres qu'AUS", () => {
    const an = stand(lauf({ [K]: "an" })), aus = stand(lauf(undefined));
    expect(an.zahlen).toEqual(aus.zahlen);
    expect(an.wert).toBe(aus.wert);
  });

  it("②b AN, lecture absente : « nicht gemessen », jamais 0", () => {
    const r = lesenRegelkreis({ schalter: {}, karte: { [K]: "an", [DRAHT_QE_SCHALTER]: "an" } }, { profil: "chefin", heute: HEUTE });
    expect(stand(r).gemessen).toBe(false);
    expect(stand(r).wert).toBe("nicht gemessen");
  });
});
