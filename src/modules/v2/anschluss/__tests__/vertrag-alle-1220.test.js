// ============================================================
//  V2 · LOT 10 (compte 3, 20.12.2026) — §16.3 pour TOUS les objets (clé concept:v2_vertrag_alle_1220, AUS).
//  AUS : `lageVertrag` et `v2Lage` rendent l'objet d'hier, à l'octet ; `vertragMarke` rend null.
//  AN : relation, créneau, scénario, décision/opération, mesure (et engagement, fait) passent par leur contrat ; un objet sans
//  un champ indispensable est marqué « unvollständig » avec ses champs manquants. Jamais un nom, un identifiant de personne
//  ni un montant. À jouer en UTC ET en Europe/Berlin. Données inventées (_echtWelt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand, PERSONEN } from "./_echtWelt.js";
import { _laufLeeren, lauf } from "../echt.js";
import { v2Lage } from "../lage.js";
import { V2_VERTRAEGE_ECHT, lageVertrag, zuteilungAlsRelation, artikelAlsSlot, lageVertragAlle } from "../vertragEcht.js";
import { V2_VERTRAG_ALLE, vertragAlleAn, vertragMarke, felderAusFehlern, MARKE, vertragPruefen, slotBelegung } from "../audit16.js";

const HEUTE = "2026-12-15";
const G5 = { [V2_VERTRAEGE_ECHT]: "an" };
const ALLE = { [V2_VERTRAEGE_ECHT]: "an", [V2_VERTRAG_ALLE]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
beforeEach(() => { _laufLeeren(); karte({}); });
afterEach(() => schalterLeserSetzen(null));

const SZENARIO_VOLL = { id: "S1", autor: "Disposition", basis: { Wochenplan: "v1" }, ablauf: "2026-12-31", aenderungen: [], annahmen: [], eltern: null };
const OPERATION_VOLL = { id: "O1", entscheidungId: "D1", verantwortlich: "Disposition", freigabe: "ja", version: "1", anfrageSchluessel: "k1", status: "offen", antwort: null, wiederaufnahme: null };
const MESSUNG_VOLL = { population: "Woche 51", referenzzeit: "2026-12-14", ergebnis: "gemessen", fehlend: [], konkurrierend: [], wirtschaftReferenz: "nicht gemessen" };

describe("LOT 10 · clé", () => {
  it("concept:v2_vertrag_alle_1220, AUS par défaut ; fiche présente ; une ligne dans plan.js", () => {
    expect(V2_VERTRAG_ALLE).toBe("concept:v2_vertrag_alle_1220");
    expect(vertragAlleAn()).toBe(false);
    karte({ [V2_VERTRAG_ALLE]: "an" });
    expect(vertragAlleAn()).toBe(true);
    expect(fs.existsSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-vertrag-alle-1220.md"))).toBe(true);
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/v2/pilot/plan.js"), "utf8");
    expect(src.split("\n").filter((z) => z.includes('"concept:v2_vertrag_alle_1220"')).length).toBe(1);
  });
});

describe("LOT 10 · AUS = octet", () => {
  it("v2Lage (G5 AN, clé AUS) : l'objet d'hier, et `vertrag` sans `alle`", () => {
    karte(G5);
    const s = echtStand();
    const aus = v2Lage(s, { heute: HEUTE });
    expect(aus.vertrag).not.toHaveProperty("alle");
    expect(Object.keys(aus.vertrag)).toEqual(["engagement", "fakt", "text"]);
    karte(ALLE); _laufLeeren();
    const an = v2Lage(s, { heute: HEUTE });
    const { alle: _weg, ...vertragOhne } = an.vertrag;   // eslint-disable-line no-unused-vars
    expect({ ...an, vertrag: vertragOhne }).toEqual(aus);
    expect(JSON.stringify({ ...an, vertrag: vertragOhne })).toBe(JSON.stringify(aus));
  });
  it("lageVertrag AUS ignore `objekte` : même objet avec ou sans", () => {
    const l = lauf(echtStand(), { heute: HEUTE });
    const ohne = lageVertrag(l);
    const mit = lageVertrag(l, { szenarien: [{}], operationen: [{}], messungen: [{}] });
    expect(mit).toEqual(ohne);
    expect(JSON.stringify(mit)).toBe(JSON.stringify(ohne));
  });
  it("vertragMarke AUS → null ; vertragPruefen et slotBelegung inchangés par la clé", () => {
    expect(vertragMarke("relation", {})).toBe(null);
    const slot = { id: "s", kapazitaet: 1, ort: "L", reservierung: "x", segment: { von: 0, bis: 60 } };
    const res = [{ menge: 1, segment: { von: 0, bis: 30 } }, { menge: 1, segment: { von: 10, bis: 40 } }];
    const vor = [vertragPruefen("relation", {}), vertragPruefen("slot", slot), slotBelegung(slot, res)];
    karte({ [V2_VERTRAG_ALLE]: "an" });
    expect([vertragPruefen("relation", {}), vertragPruefen("slot", slot), slotBelegung(slot, res)]).toEqual(vor);
  });
});

describe("LOT 10 · AN : « unvollständig »", () => {
  it("un objet sans champ indispensable est « unvollständig », avec le champ manquant ; complet → « vollständig »", () => {
    karte({ [V2_VERTRAG_ALLE]: "an" });
    expect(vertragMarke("szenario", SZENARIO_VOLL)).toEqual({ status: MARKE.voll, fehlt: [] });
    expect(vertragMarke("operation", OPERATION_VOLL)).toEqual({ status: "vollständig", fehlt: [] });
    expect(vertragMarke("messung", MESSUNG_VOLL)).toEqual({ status: "vollständig", fehlt: [] });
    const { autor: _a, ...szOhneAutor } = SZENARIO_VOLL;   // eslint-disable-line no-unused-vars
    expect(vertragMarke("szenario", szOhneAutor)).toEqual({ status: "unvollständig", fehlt: ["autor"] });
    const { anfrageSchluessel: _k, ...opOhne } = OPERATION_VOLL;   // eslint-disable-line no-unused-vars
    expect(vertragMarke("operation", opOhne)).toEqual({ status: "unvollständig", fehlt: ["anfrageschluessel"] });
    const { fehlend: _f, ...mOhne } = MESSUNG_VOLL;   // eslint-disable-line no-unused-vars
    expect(vertragMarke("messung", mOhne)).toEqual({ status: "unvollständig", fehlt: ["fehlend"] });
    expect(vertragMarke("relation", { von: "a", nach: "b", art: "pflicht", quelle: "q", version: "1", beginn: 0, ende: 10, multiplizitaet: "1", beleg: "x" }))
      .toEqual({ status: "vollständig", fehlt: [] });
    expect(vertragMarke("slot", { id: "s", kapazitaet: 2, ort: "Lager", reservierung: "frei", segment: { von: 0, bis: 60 } }))
      .toEqual({ status: "unvollständig", fehlt: ["nachlauf"] });
  });
  it("felderAusFehlern : un champ par erreur, triés, sans doublon", () => {
    expect(felderAusFehlern(["Relation: art fehlt", "Relation: art unbekannt", "Relation: beginn/ende ungültig", "Engagement: Volumen fehlt", "Slot: kapazitaet ≥ 0 nötig"]))
      .toEqual(["art", "beginn", "kapazitaet", "volumen"]);
    expect(felderAusFehlern([])).toEqual([]);
  });
  it("adaptateurs : seuls les champs portés par l'app (rien d'inventé)", () => {
    expect(zuteilungAlsRelation({ ressourceId: "e01", engagementId: "E1", segment: { von: 600, bis: 1080 }, rolle: "SIPO" }, { version: "v9" }))
      .toEqual({ von: "e01", nach: "E1", art: null, quelle: "Wochenplan", version: "v9", beginn: 600, ende: 1080 });
    expect(artikelAlsSlot({ id: "A1", bestand: 4 }, [{ artikelId: "A1", menge: 1, segment: { von: 100, bis: 200 } }, { artikelId: "A2", menge: 1, segment: { von: 0, bis: 50 } }, { artikelId: "A1", menge: 2, segment: { von: 150, bis: 400 } }]))
      .toEqual({ id: "A1", kapazitaet: 4, ort: null, reservierung: "reserviert", segment: { von: 100, bis: 400 } });
    expect(artikelAlsSlot({ id: "A3", bestand: null }, []))
      .toEqual({ id: "A3", kapazitaet: null, ort: null, reservierung: "frei", segment: null });
  });
  it("v2Lage AN : `alle` porte les sept ensembles ; relation = affectations de la semaine ; non tenu → « nicht gelesen »", () => {
    karte(ALLE);
    const s = echtStand();
    const lage = v2Lage(s, { heute: HEUTE });
    const l = lauf(s, { heute: HEUTE });
    const v = lage.vertrag.alle;
    expect(Object.keys(v)).toEqual(["engagement", "fakt", "relation", "slot", "szenario", "operation", "messung", "text"]);
    expect(v.engagement.geprueft).toBe(lage.vertrag.engagement.geprueft);
    expect(v.engagement.vollstaendig).toBe(lage.vertrag.engagement.vollstaendig);
    expect(v.fakt.geprueft).toBe(lage.vertrag.fakt.geprueft);
    const zut = l.a.eingabe.zuteilungen.filter((z) => l.woche.has(z.engagementId));
    expect(zut.length).toBeGreaterThan(0);
    expect(v.relation.geprueft).toBe(zut.length);
    // le Wochenplan ne porte ni type, ni multiplicité, ni preuve : chaque affectation est « unvollständig » (constat)
    expect(v.relation.vollstaendig).toBe(0);
    expect(v.relation.fehlt).toEqual({ art: zut.length, beleg: zut.length, multiplizitaet: zut.length });
    expect(v.relation.unvollstaendig.length + v.relation.mehr).toBe(zut.length);
    expect(v.relation.unvollstaendig[0]).toEqual({ nr: 1, status: "unvollständig", fehlt: ["art", "beleg", "multiplizitaet"] });
    expect([v.slot, v.szenario, v.operation, v.messung]).toEqual([null, null, null, null]);
    expect(v.text).toMatch(/^Verträge 16\.3 \(alle\): Einsätze \d+ von \d+ vollständig · Quellen \d+ von \d+ vollständig · Zuordnungen 0 von \d+ vollständig · Material-Slots nicht gelesen · Szenarien nicht gelesen · Entscheidungen nicht gelesen · Messungen nicht gelesen$/);
  });
  it("lageVertragAlle : objets en mémoire passés → contrôlés ; le complet et l'incomplet sont distingués", () => {
    karte(ALLE);
    const l = lauf(echtStand(), { heute: HEUTE });
    const { autor: _a, ...szOhneAutor } = SZENARIO_VOLL;   // eslint-disable-line no-unused-vars
    const v = lageVertrag(l, { szenarien: [SZENARIO_VOLL, szOhneAutor], operationen: [OPERATION_VOLL], messungen: [] }).alle;
    expect(v.szenario).toEqual({ geprueft: 2, vollstaendig: 1, fehlt: { autor: 1 }, unvollstaendig: [{ nr: 2, status: "unvollständig", fehlt: ["autor"] }], mehr: 0 });
    expect(v.operation).toEqual({ geprueft: 1, vollstaendig: 1, fehlt: {}, unvollstaendig: [], mehr: 0 });
    expect(v.messung).toEqual({ geprueft: 0, vollstaendig: 0, fehlt: {}, unvollstaendig: [], mehr: 0 });
  });
  it("créneaux du matériel : chaque article passe par le contrat Slot", () => {
    const l = { a: { eingabe: { zuteilungen: [] }, basis: { versionen: {} }, welt: { material: {
      artikel: [{ id: "A1", bestand: 3 }, { id: "A2", bestand: null }],
      reservierungen: [{ artikelId: "A1", menge: 1, segment: { von: 0, bis: 60 } }] } } }, woche: new Set() };
    const v = lageVertragAlle(l);
    expect(v.slot).toEqual({ geprueft: 2, vollstaendig: 0, fehlt: { kapazitaet: 1, nachlauf: 2, ort: 2, segment: 1 },
      unvollstaendig: [{ nr: 1, status: "unvollständig", fehlt: ["nachlauf", "ort"] }, { nr: 2, status: "unvollständig", fehlt: ["kapazitaet", "nachlauf", "ort", "segment"] }], mehr: 0 });
    expect(v.relation).toEqual({ geprueft: 0, vollstaendig: 0, fehlt: {}, unvollstaendig: [], mehr: 0 });
  });
  it("au-delà de 50 objets incomplets : 50 marques, le reste compté", () => {
    const v = lageVertragAlle({ a: null }, { szenarien: Array.from({ length: 53 }, () => ({})) });
    expect(v.szenario.unvollstaendig.length).toBe(50);
    expect(v.szenario.mehr).toBe(3);
    expect(v.szenario.geprueft).toBe(53);
  });
  it("AN : aucun nom ni identifiant de personne, aucun montant dans `alle`", () => {
    karte(ALLE);
    const j = JSON.stringify(v2Lage(echtStand(), { heute: HEUTE }).vertrag.alle);
    for (const [name, id] of PERSONEN) { expect(j).not.toContain(name); expect(j).not.toContain(`"${id}"`); }
    expect(j).not.toMatch(/€|EUR|betrag|kosten|Person /i);
  });
  it("rien de lu → pas de `alle` (« nicht gelesen » d'hier, inchangé)", () => {
    karte(ALLE);
    expect(lageVertrag(null)).toEqual({ engagement: null, fakt: null, text: "Verträge 16.3: nicht gelesen" });
  });
});
