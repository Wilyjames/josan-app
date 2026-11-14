// ============================================================
//  A22 · deux homonymes, deux clés de semaine (part client).
//  ROUGE AVANT : sans la clé par maId, « Mo_Anna Schmidt » est partagée par les
//  deux Anna Schmidt, et la réponse de l'une est lue comme celle de l'autre.
//  Décision M4 du 14.11 13:10Z. Interrupteur ma:homonym_kein_namensrueckfall, AUS.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
const B = await import("../../../data/backendFlag.js");
const { wKey } = await import("../logic.js");
const { wKeyNeu, wKeysLesen, eintragLesen, wKeySuchen, wKeyFuerEintrag, maIdAusFaellige, nameFuerEintrag, A22_SCHALTER } = await import("../homonymSchluessel.js");

const TAG = "12.10-18.10.26";
const NOM = "Anna Schmidt";
const A = "ma-0001", B2 = "ma-0002";
const an = () => B._readFromFuerBank({ [A22_SCHALTER]: "an" });
const aus = () => B._readFromFuerBank({});

beforeEach(() => { aus(); });
afterEach(() => { B._readFromFuerBank(null); });

describe("A22 · clé de semaine par maId", () => {
  it("AUS : rien ne change, les deux homonymes gardent la clé par le nom", () => {
    expect(wKeyNeu(TAG, NOM, A)).toBe(wKey(TAG, NOM));
    expect(wKeyNeu(TAG, NOM, B2)).toBe(wKey(TAG, NOM));
    expect(wKeysLesen(TAG, NOM, A)).toEqual([wKey(TAG, NOM)]);
  });
  it("AN : deux homonymes écrivent deux clés DIFFÉRENTES", () => {
    an();
    const kA = wKeyNeu(TAG, NOM, A), kB = wKeyNeu(TAG, NOM, B2);
    expect(kA).toBe(`${TAG}_${A}`);
    expect(kB).toBe(`${TAG}_${B2}`);
    expect(kA).not.toBe(kB);
  });
  it("AN sans maId : on retombe sur le nom, jamais sur rien", () => {
    an();
    expect(wKeyNeu(TAG, NOM, null)).toBe(wKey(TAG, NOM));
    expect(wKeyNeu(TAG, NOM, "")).toBe(wKey(TAG, NOM));
    expect(wKeyNeu(TAG, NOM, "  ")).toBe(wKey(TAG, NOM));
  });
  it("AN : la lecture essaie le maId, puis l'ancien format", () => {
    an();
    expect(wKeysLesen(TAG, NOM, A)).toEqual([`${TAG}_${A}`, wKey(TAG, NOM)]);
  });
  it("AN : une entrée écrite AVANT l'allumage reste lisible (aucune donnée à migrer)", () => {
    an();
    const karte = { [wKey(TAG, NOM)]: { etat: "ancien" } };
    expect(eintragLesen(karte, TAG, NOM, A)).toEqual({ etat: "ancien" });
  });
  it("AN : la clé par maId gagne sur l'ancienne quand les deux existent", () => {
    an();
    const karte = { [wKey(TAG, NOM)]: { etat: "ancien" }, [`${TAG}_${A}`]: { etat: "a" } };
    expect(eintragLesen(karte, TAG, NOM, A)).toEqual({ etat: "a" });
    expect(eintragLesen(karte, TAG, NOM, B2)).toEqual({ etat: "ancien" });
  });
  it("AN : LE CAS DE LA FAUTE — la réponse d'une homonyme n'est plus lue pour l'autre", () => {
    an();
    const karte = {};
    karte[wKeyNeu(TAG, NOM, A)] = { etat: "bestaetigt" };
    expect(eintragLesen(karte, TAG, NOM, B2)).toBeUndefined();
    aus();
    // Et sous AUS, c'est bien la faute d'aujourd'hui qui se reproduit :
    const karteAus = {}; karteAus[wKeyNeu(TAG, NOM, A)] = { etat: "bestaetigt" };
    expect(eintragLesen(karteAus, TAG, NOM, B2)).toEqual({ etat: "bestaetigt" });
  });
  it("carte absente ou vide : undefined, sans jeter", () => {
    expect(eintragLesen(null, TAG, NOM, A)).toBeUndefined();
    expect(eintragLesen({}, TAG, NOM, A)).toBeUndefined();
  });
  it("AN : une entrée DÉJÀ écrite garde sa clé — on ne la dédouble jamais", () => {
    an();
    const karte = { [wKey(TAG, NOM)]: { etat: "ancien" } };
    expect(wKeyFuerEintrag(karte, TAG, NOM, A)).toBe(wKey(TAG, NOM));
    expect(wKeyFuerEintrag({}, TAG, NOM, A)).toBe(`${TAG}_${A}`);
  });
  it("AN : une porte SANS maId retrouve l'entrée écrite sous la clé par maId, par le nom inscrit dedans", () => {
    an();
    const k = wKeyNeu(TAG, NOM, A);
    const karte = { [k]: { ...nameFuerEintrag(k, TAG, NOM), etat: "a" } };
    expect(karte[k].name).toBe(NOM);          // le nom est bien inscrit dans l'entrée
    expect(wKeySuchen(karte, TAG, NOM, null)).toBe(k);   // zuruecknehmen, rueck, erinnern
  });
  it("AUS : aucun nom n'est inscrit, et rien n'est balayé", () => {
    const k = wKeyNeu(TAG, NOM, A);
    expect(nameFuerEintrag(k, TAG, NOM)).toEqual({});
    expect(wKeySuchen({ "autre_jour_x": { name: NOM } }, TAG, NOM, null)).toBeNull();
  });
  it("le maId vient du PREMIER fällig qui en porte un, pas du premier tout court", () => {
    expect(maIdAusFaellige([{ schichtKey: "b0:t0:p0" }, { maId: A }])).toBe(A);
    expect(maIdAusFaellige([])).toBeNull();
    expect(maIdAusFaellige(null)).toBeNull();
  });
});
