// ============================================================
//  11.11.2026 · REVUE (REV-DF-1111), SECOND TOUR — F04 ① : UN STATUT INCONNU
//  NE DÉRÈGLE PLUS LE TRI DE LA LISTE DE TRAVAIL.
//
//  `arbeitsliste` triait par `rang[a.status] - rang[b.status]` : un constat
//  dont `st` n'est pas l'un des trois connus (donnée abîmée, import ancien)
//  rendait `undefined - 0 = NaN`, et `sort` n'a plus d'ordre total : les
//  « offen » ne venaient plus d'abord, les jours se mélangeaient. Un statut
//  inconnu compte comme « offen » — c'est déjà ce que fait `bilanz`.
//  Mondes inventés, aucune personne réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { arbeitsliste, bilanz, dwKey, dsKey } from "../logic.js";

const montag = new Date(2026, 7, 3, 12, 0, 0);   // lundi 03.08.2026
const week = { tag: "03.08-09.08.26", monday: montag };
const jetzt = new Date(2026, 7, 20, 12, 0, 0);
const E = (name, tag, pi) => ({ name, tag, block: 0, pi, von: "07:00", bis: "15:00", status: "" });

describe("F04 ① · le tri de la liste de travail avec un statut inconnu", () => {
  it("les « offen » (et l'inconnu) d'abord, puis par jour, puis par nom — ordre stable", () => {
    const einsaetze = [E("Erfunden Dora", 3, 0), E("Erfunden Anton", 0, 1), E("Erfunden Berta", 1, 2),
      E("Erfunden Cem", 2, 3), E("Erfunden Emil", 4, 4)];
    const st = (e, s) => ({ [dwKey(week.tag, e.name)]: { schichten: { [dsKey(e)]: { st: s } } } });
    const state = { ...st(einsaetze[0], "kaputt"), ...st(einsaetze[1], "durchgefuehrt"),
      ...st(einsaetze[3], "nicht_durchgefuehrt") };
    const namen = arbeitsliste(week, state, jetzt, einsaetze).map((z) => z.name);
    // offen/inconnu : Berta (Di), Dora (Do), Emil (Fr) · nicht : Cem · durch : Anton
    expect(namen).toEqual(["Erfunden Berta", "Erfunden Dora", "Erfunden Emil", "Erfunden Cem", "Erfunden Anton"]);
    // la même liste, dans n'importe quel ordre d'entrée, donne le même ordre
    const umgekehrt = arbeitsliste(week, state, jetzt, [...einsaetze].reverse()).map((z) => z.name);
    expect(umgekehrt).toEqual(namen);
    expect(bilanz(arbeitsliste(week, state, jetzt, einsaetze)).offen).toBe(3);
  });
});

import { istDauerPruefung, IST_DAUER_NULL_DF, IST_UNPLAUSIBEL_LANG_DF } from "../logic.js";

describe("P012-2 / P092-2 · la plage Ist de la Präsenz-Kontrolle", () => {
  it("Beginn = Ende est refusé, quelle que soit l'écriture", () => {
    expect(istDauerPruefung("07:00", "07:00").fehler).toBe(IST_DAUER_NULL_DF);
    expect(istDauerPruefung("7:00", "07.00").fehler).toBe(IST_DAUER_NULL_DF);
  });
  it("plus de 14 h : on demande ; 14 h pile et une nuit normale : rien", () => {
    expect(istDauerPruefung("07:00", "21:01").rueckfrage).toBe(IST_UNPLAUSIBEL_LANG_DF);
    expect(istDauerPruefung("18:00", "09:00").rueckfrage).toBe(IST_UNPLAUSIBEL_LANG_DF);   // 15 h de nuit
    expect(istDauerPruefung("07:00", "21:00")).toEqual({ fehler: "", rueckfrage: "" });
    expect(istDauerPruefung("22:00", "06:00")).toEqual({ fehler: "", rueckfrage: "" });
  });
  it("une borne manquante ou illisible ne se juge pas", () => {
    expect(istDauerPruefung("07:00", "")).toEqual({ fehler: "", rueckfrage: "" });
    expect(istDauerPruefung("abc", "07:00")).toEqual({ fehler: "", rueckfrage: "" });
  });
});
