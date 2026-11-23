// ============================================================
//  1059-E (M8.r2, 23.11.2026) — A22 `ma:homonym_kein_namensrueckfall` AN EFFACE la lecture CONF2-2
//  (`bestaetigung:zellname_fiche_1121`). Nom UNIQUE, cellule au maId de SA fiche, nom de cellule écrit autrement
//  que la fiche (« Arndt Erfunden » / « Erfunden Arndt ») : la Bestätigung posée sous la FICHE (zelleFiche) est lue
//  sous A22 AUS (zellEintrag) et PERDUE sous A22 AN (wochenEintrag remplace zellEintrag au lieu de s'y ajouter).
//  Effet : la Schicht sort de la paie (porte TOR, lib/woche.js) et du statut (bestaetigung/logic.js#wochenStatus).
//  DONNÉES INVENTÉES. ROUGE attendu sur 007d46ec30.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { sKey, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { ficheFelder } from "../../modules/bestaetigung/zellnameFiche.js";
import { leereZelle } from "../../modules/einsatzsteuerung/logic.js";

const TAG = "23.11-29.11.26", MONDAY = "2026-11-23T00:00:00.000Z";
const ZELLE = "Arndt Erfunden", FICHE = "Erfunden Arndt", ID = "f-erf-1";
const jour = (on) => ({ uhrzeit: on ? "07:00-15:00" : "", kunde: on ? "Erfunden Kunde" : "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" });
const woche = () => ({ tag: TAG, monday: MONDAY, blocks: [{ addr: "", rechnr: "", mat: [],
  titles: Array(7).fill(null).map((_, d) => (d < 3 ? "Erfunden Baustelle" : "")),
  days: Array(7).fill(null).map((_, d) => jour(d < 3)),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (d < 3 ? { ...leereZelle(), funktion: "Sakra", gemeldet: ZELLE, maId: ID } : leereZelle())) }] }] });
const karte = (a22) => schalterLeserSetzen(() => ({ "bestaetigung:zellname_fiche_1121": "an", ...(a22 ? { "ma:homonym_kein_namensrueckfall": "an" } : {}) }));
const conf2Fuer = (w) => {
  const schichten = {};
  for (const e of weekEinsaetze(w)) schichten[sKey(e)] = { st: "bestaetigt", ts: "2026-11-22T08:00:00.000Z" };
  return { [`${TAG}_erfunden arndt`]: { ...ficheFelder(ID, ZELLE), name: FICHE, schichten } };   // la réponse posée sous la FICHE (CONF2-2)
};
afterEach(() => { schalterLeserSetzen(() => ({})); setBestaetigungsTor(null); });

const status = (a22) => { karte(a22); const w = woche(); return [...wochenStatus(w, {}, conf2Fuer(w)).values()].map((s) => s && s.st); };
const paie = (a22) => { karte(a22); const w0 = woche(); const conf2 = conf2Fuer(w0);
  setBestaetigungsTor({ conf: {}, conf2, ab: "2026-01-01" });
  return weekEinsaetze(woche()).map((e) => ({ lohn: !!(e.wirk && e.wirk.lohn), unbestaetigt: !!e.unbestaetigt })); };

describe("1059-E — A22 AN, nom unique, Bestätigung sous la fiche (CONF2-2 an)", () => {
  it("témoin A22 AUS : les 3 Schichten sont bestätigt et comptent", () => {
    expect(status(false)).toEqual(["bestaetigt", "bestaetigt", "bestaetigt"]);
    expect(paie(false).every((x) => x.lohn && !x.unbestaetigt)).toBe(true);
  });
  it("A22 AN : le statut reste bestätigt (ROUGE sur 007d : offen)", () => {
    expect(status(true)).toEqual(["bestaetigt", "bestaetigt", "bestaetigt"]);
  });
  it("A22 AN : la paie compte toujours les 3 Schichten (ROUGE sur 007d : 0 heure)", () => {
    expect(paie(true).every((x) => x.lohn && !x.unbestaetigt)).toBe(true);
  });
});

// 1059-E (2) — SANS CONF2-2 : nom UNIQUE, une entrée « <tag>_<maId> » PARTIELLE masque l'entrée par nom sous A22 AN.
// wochenEintragSchluessel rend la clé maId dès qu'elle existe, sans fusion (≠ zellEintrag : « la plus récente vaut »).
describe("1059-E (2) — A22 AN, nom unique, entrée maId partielle à côté de l'entrée par nom", () => {
  const NOM = "Erfunden Solo", MID = "f-solo";
  const w2 = () => ({ ...woche(), blocks: woche().blocks.map((b) => ({ ...b, pers: [{ perDay: b.pers[0].perDay.map((c) => (c.gemeldet ? { ...c, gemeldet: NOM, maId: MID } : c)) }] })) });
  const conf2 = (w) => { const es = weekEinsaetze(w), alle = {}; for (const e of es) alle[sKey(e)] = { st: "bestaetigt", ts: "2026-11-22T08:00:00.000Z" };
    return { [`${TAG}_erfunden solo`]: { name: NOM, schichten: alle }, [`${TAG}_${MID}`]: { name: NOM, maId: MID, schichten: { [sKey(es[0])]: { st: "bestaetigt", ts: "2026-11-22T09:00:00.000Z" } } } }; };
  const st = (a22) => { schalterLeserSetzen(() => (a22 ? { "ma:homonym_kein_namensrueckfall": "an" } : {})); const w = w2(); return [...wochenStatus(w, {}, conf2(w)).values()].map((s) => s && s.st); };
  it("témoin A22 AUS : 3 bestätigt", () => { expect(st(false)).toEqual(["bestaetigt", "bestaetigt", "bestaetigt"]); });
  it("A22 AN : toujours 3 bestätigt (ROUGE sur 007d : [bestaetigt, offen, offen])", () => { expect(st(true)).toEqual(["bestaetigt", "bestaetigt", "bestaetigt"]); });
});

// 1059-F — la fusion respecte la fiche : deux VRAIS homonymes A (rang p0, maId a) et B (rang p1, maId b) dans le même
// Kasten, les mêmes jours. L'entrée par NOM (partagée) porte les réponses de A (sous les cellules de A) ; B a une entrée
// « <tag>_b » partielle. Sous AN, B ne reçoit JAMAIS les Schichten de A.
import { wochenEintragFusion } from "../../lib/wochenEintrag.js";
describe("1059-F — homonymes : l'entrée maId de B ne prend pas les Schichten de A", () => {
  const NOM = "Erfunden Gleich";
  const w3 = () => { const w = woche(); const b = w.blocks[0]; const zeile = (mid) => ({ perDay: b.pers[0].perDay.map((c) => (c.gemeldet ? { ...c, gemeldet: NOM, maId: mid } : c)) });
    return { ...w, blocks: [{ ...b, pers: [zeile("a"), zeile("b")] }] }; };
  const c2 = (w) => { const es = weekEinsaetze(w); const vonA = {}, vonB = {};
    for (const e of es) if (e.maId === "a") vonA[sKey(e)] = { st: "bestaetigt", ts: "2026-11-20T08:00:00.000Z" };
    const b0 = es.find((e) => e.maId === "b"); vonB[sKey(b0)] = { st: "abgelehnt", ts: "2026-11-21T08:00:00.000Z" };
    return { [`${TAG}_erfunden gleich`]: { name: NOM, schichten: vonA }, [`${TAG}_b`]: { name: NOM, maId: "b", schichten: vonB } }; };
  const st = (a22) => { schalterLeserSetzen(() => (a22 ? { "ma:homonym_kein_namensrueckfall": "an" } : {})); const w = w3(); const m = wochenStatus(w, {}, c2(w));
    const es = weekEinsaetze(w); return { A: es.filter((e) => e.maId === "a").map((e) => m.get(e.id).st), B: es.filter((e) => e.maId === "b").map((e) => m.get(e.id).st) }; };
  it("AN : A garde ses 3 bestätigt ; B a SA réponse (abgelehnt) puis offen, offen — rien de A", () => {
    expect(st(true)).toEqual({ A: ["bestaetigt", "bestaetigt", "bestaetigt"], B: ["abgelehnt", "offen", "offen"] });
  });
  it("une entrée par nom qui porte le maId d'une AUTRE fiche n'est jamais fusionnée", () => {
    const k = { [`${TAG}_erfunden gleich`]: { maId: "a", schichten: { "b0:t1:p0": { st: "bestaetigt" } } }, [`${TAG}_b`]: { maId: "b", schichten: {} } };
    expect(wochenEintragFusion(k, TAG, NOM, "b", true)).toBe(k[`${TAG}_b`]);
  });
  it("AUS : la lecture est conf2[wKey(tag, nom)], le MÊME objet (octet pour octet)", () => {
    const k = { [`${TAG}_erfunden gleich`]: { schichten: { x: 1 } }, [`${TAG}_b`]: { schichten: { y: 1 } } };
    expect(wochenEintragFusion(k, TAG, NOM, "b", false)).toBe(k[`${TAG}_erfunden gleich`]);
    schalterLeserSetzen(() => ({})); expect(wochenEintragFusion(k, TAG, NOM, "b")).toBe(k[`${TAG}_erfunden gleich`]);
  });
  it("AN sans entrée maId : l'entrée par nom, le même objet qu'avant", () => {
    const k = { [`${TAG}_erfunden gleich`]: { schichten: { x: 1 } } };
    expect(wochenEintragFusion(k, TAG, NOM, "b", true)).toBe(k[`${TAG}_erfunden gleich`]);
  });
});
