// ============================================================
//  M10 · LOT T15 (04.12.2026) — LE BANC PUR du lien S103 (permis qui expire, fait du SERVEUR) et de la liste
//  « non porté ». DONNÉES INVENTÉES (ids « m* »). Aucun nom de personne.
//   ① AUS (clé absente, « aus », carte illisible) : le catalogue, les groupes D2 et le passage sont ceux d'hier —
//      le MÊME objet rendu (aucune copie), donc à l'octet ;
//   ② AN : S103 à la FIN du catalogue, le groupe « fuehrerschein » APRÈS ceux d'hier ; valide au noyau
//      (verdrahten : aucun constat sur S103) ; jamais deux fois le même id ;
//   ③ la chaîne : fait → ereignisseSammeln → netzLauf → « starten: fuehrerschein_kontrolle », niveau 1, seulement
//      après le « Ja » de la Leitung ; chaque ligne passe le contrôle d'écriture (zeileFehler) ;
//   ④ l'id S103 est LIBRE dans le catalogue d'hier (QE et T4+T5 compris) : une collision à l'intégration rougit ici ;
//   ⑤ la liste « non porté » dit vrai : chaque lien nommé existe au catalogue, avec la source `regel:` et
//      l'Ablauf écrits (si le catalogue bouge, la liste rougit) ; aucun n'est Kraftstoff, LN ou argent.
// ============================================================
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { netzLauf, ereignisseSammeln, zeileFehler, NETZ_EREIGNIS_GRUPPEN, netzEreignisGruppen } from "../../lib/zwilling/netzLauf.js";
import { drahtKatalog, DRAHT_VORSCHLAEGE, DRAHT_T45_SCHALTER } from "../../lib/zwilling/drahtVorschlaege.js";
import { verdrahten } from "../../lib/zwilling/verdrahtungKern.js";
import KERN from "../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";
import {
  DRAHT_T15_SCHALTER, DRAHT_T15_1204, NETZ_EREIGNIS_GRUPPE_T15, T15_FAKT, T15_NICHT_PORTIERT, T15_FEHLENDES_SIGNAL,
  t15Schalter, drahtKatalogT15, t15Gruppen, t15Draht, t15FristText,
} from "../../lib/zwilling/drahtT15.js";

const KEY = "fuhrpark:fuehrerschein_d2_1204";
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const T45_AN = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((k) => [k, true]));
const FAKTEN = [{ typ: T15_FAKT, objekt: "m1.20261220" }, { typ: T15_FAKT, objekt: "m2.20261120" }];
const lage = (extra = {}) => ({ heute: "2026-12-04", feiertage: [],
  funktionen: ["fuhrpark_uebergabe", "verwaltung", "einsatzleitung"].map((id, i) => ({ id, name: id, position: i + 1 })),
  aufgaben: [], ablaeufe: MODELLE.modelle, glocken: [], dossiers: [],
  entscheidungen: [{ draht_id: "S103", entscheidung: "ja", stufe: 1 }], ereignisse: FAKTEN, ...extra });

describe("T15 · ① AUS : hier, le même objet", () => {
  it("la clé : seul « an » (carte) ou true (lecteur) allume ; toute erreur = AUS", () => {
    expect(DRAHT_T15_SCHALTER).toEqual({ S103: KEY });
    for (const k of [undefined, null, {}, [], "an", { [KEY]: "aus" }, { [KEY]: true }, { [KEY]: "AN" }, () => "an", () => { throw new Error("x"); }]) {
      expect(t15Schalter(k)).toEqual({ [KEY]: false });
    }
    expect(t15Schalter({ [KEY]: "an" })).toEqual({ [KEY]: true });
    expect(t15Schalter((k) => k === KEY)).toEqual({ [KEY]: true });
  });
  it("catalogue et groupes : le MÊME objet qu'hier (aucune copie) ; passage du Netz identique", () => {
    for (const aus of [null, undefined, {}, t15Schalter({}), { [KEY]: false }, { [KEY]: "an" }]) {
      for (const basis of [DRAHT_VORSCHLAEGE, drahtKatalog(false), drahtKatalog(true), drahtKatalog(true, T45_AN)]) {
        expect(drahtKatalogT15(basis, aus)).toBe(basis);
      }
      for (const g of [NETZ_EREIGNIS_GRUPPEN, netzEreignisGruppen(true)]) expect(t15Gruppen(g, aus)).toBe(g);
      expect(t15Draht("S103", aus)).toBeUndefined();
    }
    const hier = netzLauf({ lage: lage(), register: KERN.register, vorschlaege: drahtKatalog(false) });
    const aus = netzLauf({ lage: lage(), register: KERN.register, vorschlaege: drahtKatalogT15(drahtKatalog(false), t15Schalter({})) });
    expect(md5(aus)).toBe(md5(hier));
    expect(aus.zeilen).toEqual([]);   // le fait seul, sans le lien, ne produit rien
    // le groupe non permis : ses faits ne sont même pas réunis
    expect(ereignisseSammeln([{ gruppe: NETZ_EREIGNIS_GRUPPE_T15, data: FAKTEN, error: false }], t15Gruppen(NETZ_EREIGNIS_GRUPPEN, t15Schalter({}))).ereignisse).toEqual([]);
  });
});

describe("T15 · ② AN : un lien, à la fin, valide", () => {
  const an = t15Schalter({ [KEY]: "an" });
  it("S103 à la fin du catalogue ; « fuehrerschein » après les groupes d'hier ; jamais un doublon", () => {
    const k = drahtKatalogT15(drahtKatalog(true, T45_AN), an);
    expect(k.slice(0, -1)).toEqual(drahtKatalog(true, T45_AN));
    expect(k.at(-1)).toEqual({ id: "S103", von: "ereignis:fuehrerschein:laeuft_ab", nach: "fuehrerschein_kontrolle", wirkung: "startet", wenn: DRAHT_T15_1204[0].wenn });
    expect(Object.isFrozen(k)).toBe(true);
    expect(drahtKatalogT15(k, an)).toBe(k);   // déjà là : le même objet
    expect(t15Gruppen(NETZ_EREIGNIS_GRUPPEN, an)).toEqual([...NETZ_EREIGNIS_GRUPPEN, "fuehrerschein"]);
    expect(t15Gruppen(netzEreignisGruppen(true), an)).toEqual([...NETZ_EREIGNIS_GRUPPEN, "material", "fuehrerschein"]);
    const g = t15Gruppen(NETZ_EREIGNIS_GRUPPEN, an); expect(t15Gruppen(g, an)).toBe(g);
    expect(t15Draht("S103", an)).toBe(DRAHT_T15_1204[0]);
    expect(t15Draht("S100", an)).toBeUndefined();
  });
  it("forme du serveur : id, type du fait, groupe ; aucune marque de paie ni d'argent ; aucun lookbehind", () => {
    expect(DRAHT_T15_1204.map((d) => d.id)).toEqual(["S103"]);
    expect(/^[A-Z][0-9]{2,3}$/.test("S103")).toBe(true);
    expect(/^[a-z][a-z0-9_]{0,30}:[a-z][a-z0-9_]{0,40}$/.test(T15_FAKT)).toBe(true);
    expect(T15_FAKT.startsWith(`${NETZ_EREIGNIS_GRUPPE_T15}:`)).toBe(true);
    expect(DRAHT_T15_1204[0].von).toBe(`ereignis:${T15_FAKT}`);
    expect(DRAHT_T15_1204[0].schutz).toBeUndefined();
    expect(T15_FEHLENDES_SIGNAL.geliefert).toEqual({ migration: "20261204201300", schalter: KEY });
  });
  it("le noyau (verdrahten) accepte S103 : aucun constat ne le nomme ; l'Ablauf visé existe en prod (48 modèles)", () => {
    expect(MODELLE.modelle.some((m) => m.id === "fuehrerschein_kontrolle" && !m.archiviert)).toBe(true);
    const l = lage();
    const v = verdrahten({ funktionen: l.funktionen, aufgaben: [], ablaeufe: l.ablaeufe, draehte: drahtKatalogT15(drahtKatalog(false), an), stichtag: l.heute, register: KERN.register });
    expect((v.befunde || []).filter((b) => b.draht === "S103")).toEqual([]);
  });
});

describe("T15 · ③ la chaîne : un fait, une proposition, niveau 1, après le « Ja »", () => {
  const an = t15Schalter({ [KEY]: "an" });
  const sammeln = () => ereignisseSammeln([{ gruppe: NETZ_EREIGNIS_GRUPPE_T15, data: [...FAKTEN, { typ: "fuhrpark:tuev_faellig", objekt: "x.20261210" }, { typ: T15_FAKT, objekt: "mit leer" }], error: false }], t15Gruppen(NETZ_EREIGNIS_GRUPPEN, an));
  it("ereignisseSammeln : les faits du groupe passent ; un type d'un autre groupe et un objet illisible sont écartés", () => {
    const s = sammeln();
    expect(s.ereignisse).toEqual(FAKTEN);
    expect(s.zaehler).toEqual({ gruppen: 1, aus: 0, fehlt: 0, verworfen: 2 });
    // « nicht gelesen » n'est jamais « en ordre » : la réponse non-tableau compte « fehlt », 0 fait
    expect(ereignisseSammeln([{ gruppe: NETZ_EREIGNIS_GRUPPE_T15, data: { nicht_gelesen: true }, error: false }], t15Gruppen(NETZ_EREIGNIS_GRUPPEN, an))).toEqual({ ereignisse: [], zaehler: { gruppen: 0, aus: 0, fehlt: 1, verworfen: 0 } });
  });
  it("netzLauf : deux lignes S103 « starten », niveau 1 ; sans « Ja » : rien ; « Nein » : rien", () => {
    const k = drahtKatalogT15(drahtKatalog(false), an);
    const r = netzLauf({ lage: lage({ ereignisse: sammeln().ereignisse }), register: KERN.register, vorschlaege: k });
    expect(r.zeilen.map((z) => [z.draht_id, z.tun, z.ablauf_id, z.stufe])).toEqual([["S103", "starten", "fuehrerschein_kontrolle", 1], ["S103", "starten", "fuehrerschein_kontrolle", 1]]);
    expect(r.zeilen.map(zeileFehler)).toEqual([null, null]);
    expect(r.zeilen.every((z) => z.stufe <= 1)).toBe(true);
    expect(netzLauf({ lage: lage({ entscheidungen: [] }), register: KERN.register, vorschlaege: k }).zeilen).toEqual([]);
    expect(netzLauf({ lage: lage({ entscheidungen: [{ draht_id: "S103", entscheidung: "nein", stufe: 1 }] }), register: KERN.register, vorschlaege: k }).zeilen).toEqual([]);
  });
  it("le texte du fait : l'id d'app et le jour, jamais un nom", () => {
    expect(t15FristText(T15_FAKT, "m1.20261220")).toEqual({ anlass: "Mitarbeiter m1", ereignis: "Führerschein gültig bis 20.12.2026" });
    for (const [t, o] of [[T15_FAKT, "m1"], [T15_FAKT, "m1.20261320"], ["fuhrpark:adac_faellig", "m1.20261220"], [T15_FAKT, null]]) expect(t15FristText(t, o)).toBeNull();
  });
});

describe("T15 · ④ l'id S103 est libre", () => {
  it("aucun lien du catalogue d'hier (QE et T4+T5 allumés) ne porte S103 ni la source du fait", () => {
    const alle = drahtKatalog(true, T45_AN);
    expect(alle.filter((d) => d.id === "S103")).toEqual([]);
    expect(alle.filter((d) => d.von === DRAHT_T15_1204[0].von)).toEqual([]);
    expect(new Set(alle.map((d) => d.id)).size).toBe(alle.length);
  });
});

describe("T15 · ⑤ la liste « non porté » dit vrai", () => {
  const alle = new Map(drahtKatalog(true, T45_AN).map((d) => [d.id, d]));
  it("les onze liens du trou T15 : chacun existe, source `regel:` et Ablauf comme écrits", () => {
    expect(T15_NICHT_PORTIERT.map((x) => x.id)).toEqual(["S14", "S15", "S16", "S22", "S26", "S27", "S54", "S57", "S70", "S80", "S90"]);
    for (const x of T15_NICHT_PORTIERT) {
      const d = alle.get(x.id);
      expect(d, x.id).toBeTruthy();
      expect([x.id, d.von, d.nach]).toEqual([x.id, x.von, x.nach]);
      expect(d.von.startsWith("regel:"), x.id).toBe(true);
      expect(["plan", "doublon", "juge", "jumeau"].includes(x.grund), x.id).toBe(true);
      expect(typeof x.warum === "string" && x.warum.length > 20, x.id).toBe(true);
    }
  });
  it("un seul a un jumeau serveur livré ici (S54 → S103) ; aucun ne touche Kraftstoff, LN, paie ou argent", () => {
    expect(T15_NICHT_PORTIERT.filter((x) => x.zwilling).map((x) => [x.id, x.zwilling])).toEqual([["S54", "S103"]]);
    for (const x of T15_NICHT_PORTIERT) {
      const d = alle.get(x.id);
      expect((d.schutz || []).filter((s) => s === "paie" || s === "geld"), x.id).toEqual([]);
      expect(/kraftstoff|tank|lohn|ln_|rechnung/.test(d.nach), x.id).toBe(false);
    }
  });
});
