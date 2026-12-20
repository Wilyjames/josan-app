// ============================================================
//  V2 · LAGE · fix:v2_lage_drei_gesten_1220 (C3 ordre n°70, L3, 20.12.2026) — concept 2.2 (l.147-153) : la bannière des
//  heures à examiner porte « Offene Schichten » (voir les vacations), « Überfällige filtern » et « Stornos finden ».
//  Une Schicht annulée sort du besoin net et reste visible dans la réconciliation ; une Schicht travaillée sans confirmation
//  garde la chaîne des preuves, avec une anomalie explicite.
//  ① clé AN : les trois gestes et leurs compteurs ; la liste des Stornos et la réconciliation ; l'anomalie ; dates TT.MM.JJJJ ;
//     un Ausfall (autre libellé) n'apparaît JAMAIS (aucun motif) ; Schichten non lues : gestes inactifs, rien d'inventé ;
//  ② le moteur pur (offeneSchichten gesten, stornoSchichten, anomalieVon) : les chiffres du besoin net ne changent pas ;
//  ③ clé AUS (absente, « aus », « AN », « »)  : la référence = le même écran, clé ABSENTE, dans le même processus (aucun git,
//     aucun fichier) ; « aus », « AN », « », un lecteur qui lève et une clé qui lève lui sont égaux À L'OCTET ; preuve pure (AUS = même
//     objet ou même valeur) ; contre-épreuves : AN ≠ référence, un octet changé rougit. (COORD3 04:23Z, règle 03:02Z)
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kopieVerdikte, KOPIE_JETZT } from "../kopie.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";
import { offeneSchichten } from "../modell.js";
import { stornoSchichten, anomalieVon, istStorno, mitGesten } from "../dreiGesten1220.js";
import { stornoListeDazu, stornoKnopfDazu, anomalieDazu, ueberfaelligWort, schichtDatum, gestenOffen } from "../DreiGesten.jsx";

const K = "fix:v2_lage_drei_gesten_1220";
const AUS = [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "" }];
afterEach(() => schalterLeserSetzen(null));

const HEUTE = "2026-12-16";
const EINS = [
  { sid: "a", iso: "2026-12-14", stunden: 8, baustelle: "A", geplant: true, stufen: { 3: false }, e: {} },
  { sid: "b", iso: "2026-12-14", stunden: 8, baustelle: "B", geplant: true, stufen: { 3: true }, e: {} },
  { sid: "c", iso: "2026-12-15", stunden: 6, baustelle: "A", geplant: true, stufen: { 3: false, 5: false }, e: { durchgefuehrt: true } },
  { sid: "d", iso: "2026-12-17", stunden: 7.5, baustelle: "C", geplant: false, stufen: {}, e: { wirk: { zaehlt: false, label: "Storniert" } } },
  { sid: "x", iso: "2026-12-17", stunden: 8, baustelle: "D", geplant: false, stufen: {}, e: { wirk: { zaehlt: false, label: "Ausfall · Krankmeldung" } } },
  { sid: "f", iso: "2026-12-18", stunden: 4, baustelle: "B", geplant: true, stufen: { 3: false }, e: {} },
];
const echt = (o = {}) => ({ verdikte: [], kopie: false, jetzt: 29923200, bis: null, stand: "2026-12-18", kopf: null, quellen: { Wochenplan: "gelesen" }, ...o });
const kopie = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "2026-12-14", kopf: { datum: "2026-12-14" }, quellen: {} });
const bild = (karte, p) => { schalterLeserSetzen(() => karte); return r(h(LageVollAnsicht, { heute: HEUTE, kette: null, quelle: echt(), ...p })); };
const G = (eins) => mitGesten(offeneSchichten(eins, { heute: HEUTE }), eins, { an: true });
const teil = (karte, f) => { schalterLeserSetzen(() => karte); return r(h(Fragment, null, f())); };

describe("① clé AN : trois gestes, Stornos, anomalie", () => {
  it("la bannière : Offene Schichten · Überfällige filtern · 2 · Stornos finden · 1", () => {
    const html = bild({ [K]: "an" }, { einsaetze: EINS });
    expect(html).toContain('data-geste="v2l-offen"');
    expect(html).toMatch(/data-geste="v2l-ueberfaellig"[^>]*>Überfällige filtern · 2<\/button>/);
    expect(html).toMatch(/data-geste="v2l-stornos"[^>]*>Stornos finden · 1<\/button>/);
    expect(html).not.toContain("Krankmeldung");
  });
  it("Schichten non lues : les gestes inactifs, aucun compteur inventé", () => {
    const html = bild({ [K]: "an" }, { einsaetze: null });
    expect(html).toMatch(/aria-pressed="false" data-geste="v2l-stornos" disabled=""[^>]*>Stornos finden<\/button>/);
    expect(html).toMatch(/>Überfällige filtern<\/button>/);
  });
  it("la liste des Stornos : date TT.MM.JJJJ, hors du besoin net, réconciliation avec le plan d'origine ; aucun Ausfall", () => {
    const offen = G(EINS);
    const html = teil({ [K]: "an" }, () => stornoListeDazu({ offen, liste69: "storniert" }));
    expect(html).toContain('<p class="v2e-leise" data-v2l-abgleich="">Plan ursprünglich: 33,5 Std. · storniert: 7,5 Std. · Nettobedarf: 26 Std.</p>');
    expect(html).toContain("<li><span>17.12.2026 · Baustelle C</span><span>7,5 Std. · <b>storniert</b> · nicht im Nettobedarf ab 17.12.2026 · Zeitpunkt der Stornierung nicht gelesen</span></li>");
    expect(html).not.toMatch(/Baustelle D|Ausfall|Krank|\d{4}-\d{2}-\d{2}/);
    expect(teil({ [K]: "an" }, () => stornoListeDazu({ offen, liste69: "alle" }))).toBe("");
    expect(teil({ [K]: "an" }, () => stornoListeDazu({ offen: G(EINS.filter((x) => x.sid !== "d")), liste69: "storniert" })))
      .toContain('<p class="v2l-leer">Keine stornierte Schicht.</p>');
  });
  it("l'anomalie : la Schicht travaillée sans confirmation reste dans la chaîne, avec la chaîne des preuves", () => {
    const offen = G(EINS);
    const c = offen.offen.find((s) => s.id === "c");
    expect(c).toMatchObject({ anomalie: true, kette: "Bestätigung: fehlt · Durchführung: gemeldet · Nachweis: nicht belegt", ueberfaellig: true });
    expect(teil({ [K]: "an" }, () => anomalieDazu(c))).toBe(' · <b data-v2l-anomalie="">Anomalie: gearbeitet ohne vorherige Bestätigung</b> · Bestätigung: fehlt · Durchführung: gemeldet · Nachweis: nicht belegt');
    expect(teil({ [K]: "an" }, () => anomalieDazu(offen.offen.find((s) => s.id === "a")))).toBe("");
  });
  it("dates des listes : TT.MM.JJJJ (AN) ; brutes (AUS)", () => {
    schalterLeserSetzen(() => ({ [K]: "an" })); expect(schichtDatum("2026-12-14")).toBe("14.12.2026"); expect(ueberfaelligWort()).toBe("Überfällige filtern");
    schalterLeserSetzen(() => ({})); expect(schichtDatum("2026-12-14")).toBe("2026-12-14"); expect(ueberfaelligWort()).toBe("Überfällige");
  });
  it("AUS : aucune aide ne rend quoi que ce soit", () => {
    const offen = G(EINS);
    for (const karte of AUS) {
      expect(teil(karte, () => stornoListeDazu({ offen, liste69: "storniert" }))).toBe("");
      expect(teil(karte, () => stornoKnopfDazu({ offen, liste69: null, setListe69: () => {} }))).toBe("");
      expect(teil(karte, () => anomalieDazu(offen.offen.find((s) => s.id === "c")))).toBe("");
    }
  });
});

describe("② moteur pur", () => {
  it("gesten ne change ni le besoin net, ni les ouverts, ni les dus : seulement des champs en plus", () => {
    const alt = offeneSchichten(EINS, { heute: HEUTE });
    const neu = G(EINS);
    expect(neu.ueberfaellig).toBe(alt.ueberfaellig);
    expect(neu.faellig).toBe(alt.faellig);
    expect(neu.gesamt).toBe(alt.gesamt);
    expect(neu.offen.map(({ anomalie, kette, ...s }) => s)).toEqual(alt.offen);
    expect(neu.storniert.map((s) => s.id)).toEqual(["d"]);
    expect(Object.keys(alt)).toEqual(["gelesen", "offen", "ueberfaellig", "faellig", "gesamt"]);
  });
  it("non lues (einsaetze absent) : rien d'inventé, même avec gesten", () => {
    const o = offeneSchichten(null, { heute: HEUTE });
    expect(mitGesten(o, null, { an: true })).toBe(o);
    expect(o).toEqual({ gelesen: false, offen: [], ueberfaellig: 0, faellig: null, gesamt: null });
    const o2 = offeneSchichten(EINS, { heute: HEUTE });
    for (const an of [false, undefined, "an"]) expect(mitGesten(o2, EINS, { an })).toBe(o2);   // AUS : le MÊME objet
  });
  it("istStorno : seul « Storniert », et seulement hors du plan net", () => {
    expect(istStorno(EINS[3])).toBe(true);
    expect(istStorno(EINS[4])).toBe(false);
    expect(istStorno({ ...EINS[3], geplant: true })).toBe(false);
    expect(stornoSchichten([], 10).abgleich).toEqual({ ursprung: "10 Std.", storniert: "0 Std.", netto: "10 Std." });
    expect(anomalieVon({ e: { durchgefuehrt: true }, stufen: { 3: true } })).toEqual({ anomalie: false });
  });
});


/** Les variantes AUS de la clé, comparées à la référence = la même carte SANS la clé (même processus, aucun fichier, aucun git). */
const varianten = (ctx) => [
  ["« aus »", () => ({ ...ctx, [K]: "aus" })], ["« AN »", () => ({ ...ctx, [K]: "AN" })], ["« »", () => ({ ...ctx, [K]: "" })],
  ["lecteur qui lève", () => { throw new Error("carte illisible"); }],
  ["clé qui lève", () => new Proxy({ ...ctx }, { get: (t, k) => { if (k === K) throw new Error("clé illisible"); return t[k]; } })],
];
const rendu = (leser, p) => { schalterLeserSetzen(leser); return r(h(LageVollAnsicht, p)); };

describe("③ clé AUS = la référence clé ABSENTE, à l'octet (même processus)", () => {
  it("« aus », « AN », « », lecteur qui lève, clé qui lève = la référence (clé ABSENTE), à l'octet, sur chaque scène", () => {
    const SZENEN = [];
    for (const startModus of ["prognose", "festgestellt", "simulation"]) for (const einsaetze of [EINS, null, []]) for (const quelle of [echt(), kopie()])
      SZENEN.push({ quelle, kette: null, einsaetze, heute: HEUTE, startModus });
    let n = 0;
    for (const ctx of [{}]) for (const p of SZENEN) {
      const ref = rendu(() => ({ ...ctx }), p);
      for (const [name, leser] of varianten(ctx)) { expect(rendu(leser, p), `${name} · ${JSON.stringify(ctx)} · ${p.startModus}`).toBe(ref); n += 1; }
    }
    expect(n).toBe(90);
  });
  it("pur : AUS → gestenOffen rend le MÊME objet ; les aides rendent la valeur d'avant", () => {
    const o = offeneSchichten(EINS, { heute: HEUTE });
    for (const [, leser] of [["absente", () => ({})], ...varianten({})]) {
      schalterLeserSetzen(leser);
      expect(gestenOffen(o, EINS)).toBe(o);
      expect(ueberfaelligWort()).toBe("Überfällige");
      expect(schichtDatum("2026-12-14")).toBe("2026-12-14");
    }
  });
  it("contre-épreuves : clé AN change le rendu ; un octet changé dans la référence rougit", () => {
    const p = { quelle: echt(), kette: null, einsaetze: EINS, heute: HEUTE };
    const ref = rendu(() => ({}), p);
    expect(ref).not.toMatch(/v2l-stornos|Überfällige filtern|data-v2l-anomalie/);
    expect(rendu(() => ({ [K]: "an" }), p)).not.toBe(ref);
    expect(rendu(() => ({ [K]: "aus" }), p)).not.toBe(ref.replace(/>([^<])/, ">#"));
  });
});
