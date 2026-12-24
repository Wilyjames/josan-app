// ============================================================
//  C2-VERGLEICH-NG (I164c, compte 2, 19.12.2026) — constat I158f (R3, propriétaire V2 = C1) : le Vergleich réel écrit
//  « Alle Schichten bereit. », « 0 Std. », « 0 von 0 » quand AUCUNE Schicht n'est lue (echte_daten + sans_kopie AN, relais
//  vide). Correctif : clé c2 neuve fix:v2_vergleich_nicht_gelesen_1219 (AUS) + relecture pure vergleichng/texte.js ; le
//  branchement est dans anschluss/echt.js (code C1, zone interdite) → patch
//  docs/plan-1217/compte2/besoins/I164c/vergleich/01-echt-vergleich-nicht-gelesen.patch (BESOIN_C1 ci-dessous).
//  Mode normal (tête sans le patch) : exactement les écarts de BESOIN_C1. VERGLEICH_NG_STRENG=1 (patch posé) : aucun écart.
//  19.12 (K-ROUGES-GARDE) : gold-aus.json = la tête de l'essai, recalé sur la prod : 97862c5632 (Vergleich vide : « Keine Schicht gelesen. » / « nicht gelesen », echt.js) ; 1a81538f91 (R2 R-2, echt.js:164 : « Fahrzeug: nicht geprüft (Fahrzeuge nicht gelesen) » au lieu de « 0 von 5 Schichten geprüft ») ; c88bbb7330 (CSS span.v2e-id) ; 80c181a24f (CSS .v2e style).
//  24.12 : gold-aus accordé sur un seul mot, l'assistant se nomme Wily (« Wily bucht und teilt nie selbst ein. », vide et plein) ; le reste à l'octet.
//  Dans les deux modes : clé AUS = l'instantané de la tête (gold-aus.json, pris AVANT le patch), à l'octet ; semaine lue =
//  les vrais chiffres (le correctif ne masque rien) ; la relecture pure ; aucune paie chargée.
//  Données INVENTÉES (_echtWelt.js). Droits posés par akteurKarte/rechteSpeicher (règle C1 07:44Z : pas de _rechte.js).
// ============================================================
import process from "node:process";
import { writeFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { VERLAUF_RECHT } from "../../modules/v2/anschluss/sicht.js";
import { V2Vergleich } from "../../modules/v2/ansicht/V2Vergleich.jsx";
import { echterVergleich, _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { V2_VERGLEICH_NG, vergleichNgAn } from "../../modules/v2/vergleichng/schalter.js";
import { vergleichOhneSchicht, varianteOhneSchicht } from "../../modules/v2/vergleichng/texte.js";
import { htmlText } from "../c2-echt-rouges-1219/_echt.js";
import GOLD from "./gold-aus.json";

const geladen = () => { const m = globalThis.__vitest_worker__?.evaluatedModules?.fileToModulesMap; return m && typeof m.keys === "function" ? [...m.keys()].map(String) : []; };
afterAll(() => { const l = geladen(); expect(l.length).toBeGreaterThan(3); expect(l.filter((f) => /lohn|lib\/woche\.js/i.test(f))).toEqual([]); });

const STRENG = process.env.VERGLEICH_NG_STRENG === "1";
const FIX = V2_VERGLEICH_NG;
const BASIS = { "concept:v2_echte_daten_1217": "an", "fix:v2_sans_kopie_1219": "an", "concept:v2_ecran_vergleich_1217": "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const AN = () => karte({ ...BASIS, [FIX]: "an" });
/** Les écarts de la tête sans le patch C1. Mode STRENG : aucun. */
// 19.12 (K-ROUGES-GARDE) : la prod R2 (97862c5632) a corrigé la donnée (« Keine Schicht gelesen. », « nicht gelesen ») ; reste l'écart du texte « Wochenplan nicht gelesen. » dans le HTML, que seul le patch pose.
export const BESOIN_C1 = { "V2Vergleich · ohne Schicht": "01-echt-vergleich-nicht-gelesen.patch" };
const FALSCH = ["Alle Schichten bereit.", "0 Std.", "0 von 0"];

const istFalsch = (p) => FALSCH.some((f) => [p.grund, p.stunden, p.teams, p.posten].includes(f));
const vg = (stand) => { _laufLeeren(); const x = echterVergleich(stand, { heute: "2026-12-16" }); return { ...x, varianten: x.varianten.map(({ verdikte, ...p }) => ({ ...p, n: verdikte.length })) }; };
const bild = () => { _laufLeeren(); return r(h(V2Vergleich)); };
const leer = () => { _appStandLeeren(); return { vg: vg({}), html: bild() }; };
const voll = () => { _appStandLeeren(); expect(appStandMelden(echtStand())).toBe(true); return { vg: vg(echtStand()), html: bild() }; };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));
  akteurLeserSetzen(() => ({ name: "", rolle: "chefin", drole: "chefin" }));
  setRechteZeilen([...new Set(Object.values(VERLAUF_RECHT).flat())].map((p) => ({ rolle: DROLE_ZU_ROLLE.chefin, permission: p })));
  _appStandLeeren(); _laufLeeren(); AN();
});
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); _laufLeeren(); vi.useRealTimers(); });

function faelle() {
  AN();
  const e = [];
  const { vg: v, html } = leer();
  if (v.varianten.some(istFalsch)) e.push("Vergleich · ohne Schicht");
  const t = htmlText(html);
  if (FALSCH.some((f) => t.includes(f)) || !t.includes("Wochenplan nicht gelesen.")) e.push("V2Vergleich · ohne Schicht");
  return e;
}

describe("clé fix:v2_vergleich_nicht_gelesen_1219 — AUS par défaut, les deux clés nécessaires", () => {
  it("absente, « aus », « AN », « true » → éteinte ; sans echte_daten → éteinte ; les deux « an » → allumée", () => {
    for (const v of [undefined, "aus", "AN", "true", 1]) { karte({ ...BASIS, [FIX]: v }); expect(vergleichNgAn()).toBe(false); }
    karte({ [FIX]: "an" }); expect(vergleichNgAn()).toBe(false);
    AN(); expect(vergleichNgAn()).toBe(true);
  });
});

describe("relecture pure (vergleichng/texte.js)", () => {
  const p = { id: "P0", zustand: "bereit", grund: "Alle Schichten bereit.", stunden: "0 Std.", gefordert: "0 Std.", teams: "0 von 0", posten: "0 von 0", verdikte: [] };
  it("Wochenplan non lu → « Wochenplan nicht gelesen. », chiffres « nicht gelesen », zu_bestaetigen", () => {
    expect(varianteOhneSchicht(p, false)).toEqual({ ...p, zustand: "zu_bestaetigen", grund: "Wochenplan nicht gelesen.", stunden: "nicht gelesen", gefordert: "nicht gelesen", teams: "nicht gelesen", posten: "nicht gelesen" });
  });
  it("Wochenplan lu, aucune Schicht → « Keine Schicht gelesen. » ; des Schichten → le même objet", () => {
    expect(varianteOhneSchicht(p, true).grund).toBe("Keine Schicht gelesen.");
    const q = { ...p, verdikte: [{}] };
    expect(varianteOhneSchicht(q, true)).toBe(q);
    const ganz = { fehlend: [], varianten: [q] };
    expect(vergleichOhneSchicht(ganz)).toBe(ganz);
    expect(vergleichOhneSchicht(null)).toBe(null);
  });
});

describe("echte_daten + sans_kopie AN, Schichten non lues : jamais « Alle Schichten bereit. »", () => {
  it(STRENG ? "STRENG : aucun écart (patch C1 appliqué)" : "tête sans le patch : exactement les écarts de BESOIN_C1", () => {
    expect(faelle()).toEqual(STRENG ? [] : Object.keys(BESOIN_C1));
  });
  it(STRENG ? "patch posé : P0 et P1 « zu bestätigen · Wochenplan nicht gelesen. », aucun 0" : "tête (prod R2 97862c5632) : « Keine Schicht gelesen. » et « nicht gelesen », jamais « Alle Schichten bereit. », « 0 Std. », « 0 von 0 »", () => {
    const { vg: v, html } = leer();
    if (!STRENG) {
      for (const p of v.varianten) expect([p.grund, p.stunden, p.teams, p.posten]).toEqual(["Keine Schicht gelesen.", "nicht gelesen", "nicht gelesen", "nicht gelesen"]);
      expect(htmlText(html)).toContain("Keine Schicht gelesen.");
      for (const f of FALSCH) expect(htmlText(html), f).not.toContain(f);
      return;
    }
    for (const p of v.varianten) expect([p.zustand, p.grund, p.stunden, p.teams, p.posten]).toEqual(["zu_bestaetigen", "Wochenplan nicht gelesen.", "nicht gelesen", "nicht gelesen", "nicht gelesen"]);
    const t = htmlText(html);
    for (const f of FALSCH) expect(t, f).not.toContain(f);
  });
  it("contre-épreuve : semaine lue → les vrais chiffres (81 Std., 5 von 5), identiques clé AN et AUS", () => {
    const an = voll();
    expect(htmlText(an.html)).toContain("81 Std.");
    expect(an.vg.varianten[0].teams).toBe("5 von 5");
    karte(BASIS);
    expect(JSON.stringify(voll())).toBe(JSON.stringify(an));
  });
  it("contre-épreuve du juge : la sortie fautive de la tête (gold-aus) est bien détectée", () => {
    // 19.12 : le gold décrit désormais la tête corrigée (R2) ; la sortie FAUTIVE d'hier (instantané d'origine, valeurs littérales) doit rester détectée par le même juge.
    const fautiv = { grund: "Alle Schichten bereit.", stunden: "0 Std.", teams: "0 von 0", posten: "0 von 0" };
    expect(istFalsch(fautiv)).toBe(true);
    expect(FALSCH).toEqual(["Alle Schichten bereit.", "0 Std.", "0 von 0"]);   // 19.12 (A5) : la liste du juge, en valeurs LITTÉRALES — retirer une valeur de FALSCH rougit ce banc
    for (const f of ["Alle Schichten bereit.", "0 Std.", "0 von 0"]) {   // chacune seule, indépendante de FALSCH : le juge doit la voir dans grund, stunden, teams ET posten
      for (const feld of ["grund", "stunden", "teams", "posten"]) expect(istFalsch({ grund: "", stunden: "", teams: "", posten: "", [feld]: f }), `${feld}=${f}`).toBe(true);
      expect(FALSCH.includes(f), f).toBe(true);
    }
    expect(GOLD.leer.vg.varianten.some(istFalsch)).toBe(false);
    expect(htmlText(GOLD.leer.html)).toContain("Keine Schicht gelesen.");
  });
});

describe("clé AUS = la tête, à l'octet (instantané pris sans le patch)", () => {
  it.each([[{}], [{ [FIX]: "aus" }], [{ [FIX]: "AN" }], [{ [FIX]: "true" }]])("carte %j : Vergleich vide et plein, données et HTML", (k) => {
    karte({ ...BASIS, ...k });
    const jetzt = { leer: leer(), voll: voll() };
    if (process.env.VERGLEICH_NG_GOLD === "1") writeFileSync(new URL("./gold-aus.json", import.meta.url), `${JSON.stringify(jetzt, null, 1)}\n`);
    expect(JSON.stringify(jetzt)).toBe(JSON.stringify(GOLD));
  });
});
