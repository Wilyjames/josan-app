// ============================================================
//  Z1 · REVUE D'INTÉGRATION AVANT LA POSE (13.12.2026) — DÉFAUT N° 1 : LE LEITSTAND COMPLET MONTRAIT DE FAUX ZÉROS.
//   Scène navigateur (app construite + PGlite, toutes les clés du jour) : avec zwilling:leitstand_voll_1213, la Lage
//   rend le Leitstand À LA PLACE de la Kette der Stunde — et son calcul (leitstand/kette.js) lisait encore le marqueur
//   global de Durchführung, posé à {} au démarrage : « Durchgeführt 0 h − 23 h », « Nachgewiesen 0 h ohne Verlust »,
//   « Freigegeben 0 h ohne Verlust », Engpass faux ; la file non lue y passait pour « in Ordnung ».
//   Correction sous la clé fautive fix:stundenkette_wahrheit_1213 (la vérité de la chaîne) :
//   ① AUS (wahrheit éteinte) : le défaut est toujours là, au chiffre près (témoin — rien n'a bougé sans la clé) ;
//   ② AN, rien encore constaté : Durchgeführt / Nachgewiesen / Freigegeben « nicht gemessen », jamais 0 h, jamais Engpass ;
//   ③ AN, constat partiel : seule une perte constatée est un Verlust ; le reste est « offen », dit à côté du chiffre prouvé ;
//   ④ la file non lue : aucune condition « in Ordnung » (vue d'hier et vue premium) ;
//   ⑤ la lecture : magasins lus explicitement, lecture tombée = null ; de l'Ist, un témoin « erfasst » seul (aucune heure) ;
//   ⑥ l'historique hebdomadaire n'écrit jamais une part encore offen.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as W from "./hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const LS = { "zwilling:stundenkette_1213": "an", "zwilling:leitstand_voll_1213": "an" };
const WAHR = { ...LS, "fix:stundenkette_wahrheit_1213": "an" };
const PREM = { ...WAHR, "zwilling:premium_ueberall_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});   // comme en prod : un état de Durchführung VIDE posé au démarrage
  return { ...(await import("../leitstand/Leitstand.jsx")), ...(await import("../leitstand/kette.js")), ...(await import("../leitstand/laden.js")) };
}
const [KW49, KW50] = W.wochen();
const daten = (wahr, lnState = W.lnState()) => ({ weeks: [KW49, KW50], lnState, istState: {}, projekte: [], soll: null, historie: { zeilen: [] }, stand: W.JETZT, wahr });
const ansicht = (M, d, faelle = W.faelle(), zeitraumStart = "vorwoche") =>
  r(h(M.LeitstandAnsicht, { daten: d, faelle, heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true, porten: { sollSetzen: async () => ({}), autonomieMelden: () => {} }, zeitraumStart }));
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const glied = (html, key) => text((html.split(`data-glied="${key}"`)[1] || "").split("</button>")[0]);
const VW = { bis: "2026-12-06" };   // la semaine close (KW 49) : jours échus seulement
const kette = (M, wahr, lnState = W.lnState()) => M.ketteVoll([KW49], { lnState, istState: {}, projekte: [], ...VW, stand: W.JETZT, wahr }).kette;

describe("① AUS (wahrheit éteinte) : le défaut de la scène, au chiffre près — témoin", () => {
  it("Durchgeführt 0 h avec tout perdu, Engpass Durchgeführt", async () => {
    const M = await lade(LS);
    const k0 = M.ketteVoll([KW49], { lnState: W.lnState(), istState: {}, projekte: [], ...VW, stand: W.JETZT }).kette;
    expect(k0.glieder[3].gemessen).toBe(true);
    expect(k0.glieder[3].wirksam).toBe(0);
    expect(k0.engpass).toBe(4);
    const html = ansicht(M, daten(null));
    expect(glied(html, "durchgefuehrt")).toMatch(/(^|\s)0 h/);
  });
});

describe("② AN, rien encore constaté : « nicht gemessen », jamais 0 h", () => {
  it("la chaîne : maillon 4 non mesuré, aucune perte inventée, Engpass jamais Durchgeführt", async () => {
    const M = await lade(WAHR);
    const k = kette(M, { durch: null, ist: null, anwesen: null }, null);   // ni constat, ni Ist, ni présence, ni LN lus
    expect(k.glieder[3].gemessen).toBe(false);
    expect(k.glieder.every((g) => !g.gemessen || g.nr === 1 || g.wirksam > 0)).toBe(true);
    expect(k.engpass).not.toBe(4);
    expect(k.glieder[5].gemessen).toBe(false);   // Freigegeben : aucun statut « ok » ⇒ pas mesuré (hier : 0 h ohne Verlust)
  });
  for (const [titel, karte] of [["vue d'hier", WAHR], ["vue premium", PREM]]) {
    it(`le rendu (${titel}) : ni « 0 h », ni « 0 h ohne Verlust »`, async () => {
      const M = await lade(karte);
      const html = ansicht(M, daten({ durch: null, ist: null, anwesen: null }, null));
      for (const key of ["durchgefuehrt", "freigegeben"]) {
        const t = glied(html, key);
        expect(t, key).toMatch(/nicht gemessen/);
        expect(t, key).not.toMatch(/(^|\s)0 h/);
      }
      expect(text(html)).not.toMatch(/(^|\s)0 h ohne Verlust/);
      expect(text(html)).not.toMatch(/undefined|NaN|null|\[object Object\]/);
    });
  }
});

describe("③ AN, constat partiel : seule une perte constatée est un Verlust ; le reste est offen", () => {
  it("KW 49 relevée : Durchgeführt mesuré sans perte inventée ; Nachgewiesen garde l'offen à part", async () => {
    const M = await lade(WAHR);
    const e = W.erfasst();
    const k = kette(M, { durch: e.durch, ist: M.nurIstErfasst(e.ist), anwesen: e.anwesen });
    const g4 = k.glieder[3], g5 = k.glieder[4];
    expect(g4.gemessen).toBe(true);
    expect(g4.verlust).toBe(0);
    expect(g4.wirksam).toBe(k.glieder[2].wirksam);
    expect(g5.gemessen).toBe(true);
    expect(g5.offen).toBeGreaterThan(0);   // le LN de D (et le LN « abgelehnt ») peut encore arriver
    expect(g5.verlust).toBe(0);
    expect(g5.ist).toBe(Math.round((g5.wirksam - g5.offen) * 10) / 10);
  });
  it("le pied du maillon dit « kein Verlust · X h noch nicht erfasst » (ligne 44, rapport MESURE : même formule que la Kette der Stunde) et le chiffre est la part prouvée (vue d'hier et premium)", async () => {
    for (const karte of [WAHR, PREM]) {
      const M = await lade(karte);
      const e = W.erfasst();
      const html = ansicht(M, daten({ durch: e.durch, ist: M.nurIstErfasst(e.ist), anwesen: e.anwesen }));
      const t = glied(html, "nachgewiesen");
      expect(t).toMatch(/kein Verlust · [\d.,]+ h noch nicht erfasst/);
      expect(t).not.toMatch(/ohne Verlust/);
    }
  });
  it("une Schicht constatée « nicht durchgeführt » reste une perte (KW 50, chantier B mardi)", async () => {
    const M = await lade(WAHR);
    const e = W.erfasst();
    const k = M.ketteVoll([KW50], { lnState: W.lnState(), istState: {}, projekte: [], bis: "2026-12-11", stand: W.JETZT, wahr: { durch: e.durch, ist: M.nurIstErfasst(e.ist), anwesen: e.anwesen } }).kette;
    expect(k.glieder[3].verlust).toBe(16);   // 2 × 8 h
    expect(k.glieder[3].offen).toBeGreaterThan(0);
  });
});

describe("④ la file non lue : aucune condition « in Ordnung »", () => {
  for (const [titel, karte] of [["vue d'hier", WAHR], ["vue premium", PREM]]) {
    it(titel, async () => {
      const M = await lade(karte);
      const html = ansicht(M, daten({ durch: null, ist: null, anwesen: null }), null);
      expect(text(html)).not.toMatch(/in Ordnung/);
      expect(text(html)).toMatch(/nicht gemessen/);
    });
  }
  it("témoin AUS : sans la clé, une file null se lit comme hier (liste vide)", async () => {
    const M = await lade(LS);
    expect(ansicht(M, daten(null), null)).toBe(ansicht(M, daten(null), []));
  });
});

describe("⑤ la lecture", () => {
  const leser = (werte) => async (k) => (k in werte ? werte[k] : { wert: null, gefallen: true });
  it("magasins lus explicitement ; lecture tombée = null ; de l'Ist, le seul témoin « erfasst »", async () => {
    const M = await lade(WAHR);
    const w = await M.wahrLesenLeitstand({ stand: leser({ "state:ist": { wert: { a: { von: "06:00", bis: "14:30", pause: 30 }, b: { von: "06:00" } } } }) });
    expect(w.durch).toBeNull();
    expect(w.anwesen).toBeNull();
    expect(w.ist).toEqual({ a: { von: "erfasst", bis: "erfasst" } });
    expect(JSON.stringify(w)).not.toMatch(/06:00|14:30|pause/);
  });
  it("sans la clé, rien n'est lu (wahr = null)", async () => {
    const M = await lade(LS);
    vi.doMock("../../../lib/storage.js", () => ({ sGet: async () => null, sGetStand: async () => { throw new Error("ne doit pas être lu"); } }));
    const d = await M.leitstandLesen(W.HEUTE, { porten: { historieLesen: async () => ({ zeilen: [] }), fristenWirksam: async () => null } });
    expect(d.wahr).toBeNull();
    vi.doUnmock("../../../lib/storage.js");
  });
});

describe("⑥ l'historique n'écrit jamais une part encore offen", () => {
  it("Nachgewiesen avec de l'offen : null dans la ligne ; sans offen : la valeur", async () => {
    const M = await lade(WAHR);
    const e = W.erfasst();
    const k = kette(M, { durch: e.durch, ist: M.nurIstErfasst(e.ist), anwesen: e.anwesen });
    const z = M.wochenZeile("2026-11-30", k).glieder;
    expect(z[5]).toBeNull();
    expect(z[4]).toBe(k.glieder[3].wirksam);
  });
});
