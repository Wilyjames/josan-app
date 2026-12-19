// ============================================================
//  C2-ECHT-13-19 (I158c) · §16.3 (contrats de données conceptuels) sur VRAIES données — le calcul commun v2Lage
//  (anschluss/lage.js) porte `vertrag` (anschluss/vertragEcht.js, clé concept:v2_vertraege_echt_1218) : les engagements
//  RÉELS de la semaine passent par le contrat « Engagement », les sources LUES par le contrat « Fait ».
//  Le LECTEUR est le vrai (lauf → echtLesen sur l'état déposé par le vrai relais appStandMelden) ; seul l'état de l'app est
//  simulé (anschluss/__tests__/_echtWelt.js, inventé). Aucun écran n'affiche `vertrag` aujourd'hui (constat rendu au parent).
//   ① echte_daten « an » (chaîne) : « Verträge 16.3: 0 von N Einsätzen vollständig · … Quellen vollständig », et le champ
//      qui manque vraiment (« frist » : l'échéance n'existe pas dans le Wochenplan) — rien d'inventé ;
//   ② source manquante (rien lu) : « Verträge 16.3: nicht gelesen » ;
//   ③ contre-épreuve : un calcul sur une copie figée (engagements complets inventés) → le juge ROUGIT ; clé AUS → pas de
//      `vertrag` du tout (app identique).
//  Rejoué en UTC et Europe/Berlin.
//  Clé des vraies données : concept:v2_echte_daten_1217 = "an" (une chaîne), posée par ce banc.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { v2Lage } from "../../modules/v2/anschluss/lage.js";
import { lageVertrag, V2_VERTRAEGE_ECHT } from "../../modules/v2/anschluss/vertragEcht.js";
import { appStand, appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { ECHTE_DATEN, echtPruefen } from "./_echt.js";

const HEUTE = "2026-12-16";
const AN = { [ECHTE_DATEN]: "an", [V2_VERTRAEGE_ECHT]: "an" };
beforeEach(() => { _appStandLeeren(); _laufLeeren(); schalterLeserSetzen(() => AN); });
afterEach(() => { _appStandLeeren(); _laufLeeren(); schalterLeserSetzen(null); });
const bild = (v) => ({ text: v && v.text ? v.text : "", kopie: 0 });

describe("§16.3 — echte_daten « an » : les contrats jugent les vraies lignes", () => {
  it("le relais réel accepte l'état ; v2Lage porte `vertrag` calculé sur la semaine lue", () => {
    expect(typeof AN[ECHTE_DATEN]).toBe("string");
    expect(appStandMelden(echtStand())).toBe(true);
    const v = v2Lage(appStand(), { heute: HEUTE }).vertrag;
    expect(v.engagement.geprueft).toBeGreaterThan(0);
    expect(v.fakt.geprueft).toBeGreaterThan(0);
    expect(echtPruefen(bild(v), { zeigt: [`Verträge 16.3: ${v.engagement.vollstaendig} von ${v.engagement.geprueft} Einsätzen vollständig`, `${v.fakt.vollstaendig} von ${v.fakt.geprueft} Quellen vollständig`], nie: ["nicht gelesen"] })).toEqual([]);
  });
  it("le manque réel est nommé (« frist » : pas d'échéance dans le Wochenplan), aucun champ inventé", () => {
    appStandMelden(echtStand());
    const v = v2Lage(appStand(), { heute: HEUTE }).vertrag;
    expect(v.engagement.vollstaendig).toBe(0);
    expect(v.engagement.fehlt.frist).toBe(v.engagement.geprueft);
    expect(JSON.stringify(v)).not.toMatch(/MA-0|Person |€/);
  });
});

describe("§16.3 — source manquante : « Verträge 16.3: nicht gelesen »", () => {
  it("rien lu (lauf sans a.welt) : le texte dit « nicht gelesen », aucun compte inventé", () => {
    for (const l of [null, {}, { a: null }, { a: { welt: null } }]) {
      const v = lageVertrag(l);
      expect(echtPruefen(bild(v), { leer: "Verträge 16.3: nicht gelesen" })).toEqual([]);
      expect(v.engagement).toBe(null);
    }
  });
  it("echte_daten absente : le relais refuse l'état, rien n'est lu", () => {
    schalterLeserSetzen(() => ({ [V2_VERTRAEGE_ECHT]: "an" }));
    expect(appStandMelden(echtStand())).toBe(false);
    expect(appStand()).toBe(null);
  });
});

describe("contre-épreuve — copie forcée → le juge rougit ; clé AUS → aucun `vertrag`", () => {
  it("une copie figée (engagements complets inventés) ne montre PAS le manque réel", () => {
    appStandMelden(echtStand());
    const echt = v2Lage(appStand(), { heute: HEUTE }).vertrag;
    const kopie = lageVertrag({ a: { welt: { engagements: [{ engagementId: "k1", baustelle: "Kopie", segment: { von: 1, bis: 2 }, posten: [{ funktion: "SIPO" }], frist: 3, projekt: "P" }] }, stand: [] } });
    const f = echtPruefen(bild(kopie), { zeigt: [echt.text] });
    expect(f).toEqual([`valeur réelle absente : « ${echt.text} »`]);
  });
  it("clé concept:v2_vertraege_echt_1218 AUS (absente, « AN », « true ») : v2Lage ne porte pas `vertrag`", () => {
    for (const w of [undefined, "AN", "true"]) {
      schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an", ...(w === undefined ? {} : { [V2_VERTRAEGE_ECHT]: w }) }));
      appStandMelden(echtStand());
      expect("vertrag" in v2Lage(appStand(), { heute: HEUTE })).toBe(false);
    }
  });
});
