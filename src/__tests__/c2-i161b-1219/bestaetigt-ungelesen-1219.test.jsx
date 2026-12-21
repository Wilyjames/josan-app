// ============================================================
//  C2-I161b (compte 2, 19.12.2026) — le faux vert de la Lage : « 68,5 von 68,5 Std. bestätigt · 100 % » sur une vraie
//  semaine SANS aucune confirmation lue. Correctif : quote/quoteEcht.js (c2, clé fix:v2_bestaetigt_ungelesen_1219 AUS) +
//  patch C1 docs/plan-1217/compte2/besoins/I161b/01-lage-bestaetigt-ungelesen.patch (V2LageKopf.jsx, V2LageVoll.jsx).
//  I161B_STRENG=1 = le patch posé (arbre jetable) ; sinon le banc documente le constat sur l'écran tel qu'il est.
//  Scènes : AUS (clé absente → même objet, écran d'aujourd'hui), AN (aucune obligation de confirmation dans la semaine →
//  « Bestätigung nicht gelesen », jamais 100 %), contre-épreuves (porte de confirmation chargée → le chiffre reste ;
//  echte_daten absente → le correctif ne mord pas). Porte A61 remplie. Aucun fichier de paie ouvert (woche.js est exécuté
//  par la chaîne de la Lage, jamais lu par ce banc).
// ============================================================
import "../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { itMitPaie } from "../_kasten-ohne-paie/kasten.js";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as FAUL from "../../components/FaulerBildschirm.jsx";
import * as RECHTE from "../../lib/rechte.js";
import * as FIXSICHT from "../../lib/fixProfileSicht1216.js";
import * as TOR from "../../modules/v2/kern/appTor.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { alsProfil } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { V2LageVoll } from "../../modules/v2/ansicht/lage/V2LageVoll.jsx";
import { lageErgebnis, _lageErgebnisVergessen } from "../../modules/zwillingRegler/leitstandPremium/lageErgebnis.js";   // T4 (C1) : la Lage reçoit le RÉSULTAT par la prop `lage`, calculé comme par l'hôte Leitstand.jsx
import { V2LageKopf } from "../../modules/v2/ansicht/V2LageKopf.jsx";
import { ohneUngeleseneBestaetigung, kopfOhneUngeleseneBestaetigung, bestaetigungGelesen, V2_BESTAETIGT_UNGELESEN } from "../../modules/v2/ansicht/quote/quoteEcht.js";

const STRENG = process.env.I161B_STRENG !== "0";   // 19.12 (V2 r2-fix, fusion prod) : patch C1 I161b/01 POSÉ → strict par défaut ; I161B_STRENG=0 = ancien constat
if (typeof TOR.appTorTeil("faul") !== "function") TOR.appTorSetzen({ faul: FAUL.faul });
const ECHT = "concept:v2_echte_daten_1217";
const BASIS = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", [ECHT]: "an" };
const AN = { ...BASIS, [V2_BESTAETIGT_UNGELESEN]: "an" };
const FALSCH_GRUEN = /68,5 von 68,5 Std\. bestätigt · 100 %/;
const txt = (x) => x.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-19T09:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _appStandLeeren(); schalterLeserSetzen(null); _readFromFuerBank(null); });

function zeigen(k, { schirm = "voll" } = {}) {
  alsProfil("chefin"); _readFromFuerBank(k); schalterLeserSetzen(() => k);
  const s = echtStand();
  _appStandLeeren(); appStandMelden(s, { an: () => true });
  _lageErgebnisVergessen();
  const props = { lage: lageErgebnis({ weeks: s.weeks }, [], "2026-12-19"), heute: "2026-12-19", onGehZu: () => {} };   // T4 : comme l'hôte (Leitstand.jsx)
  const el = schirm === "voll" ? h(V2LageVoll, props) : h(V2LageKopf, props);
  const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, el));
  return { html, text: txt(html) };
}

describe("I161b · le maillon 3 « Bestätigt » sans source lue", () => {
  it("porte A61 : faul est une fonction, rechte et fixProfileSicht chargés ; écran monté non vide", () => {
    expect(typeof FAUL.faul).toBe("function"); expect(typeof TOR.appTorTeil("faul")).toBe("function");
    expect(Object.keys(RECHTE).length).toBeGreaterThan(0); expect(Object.keys(FIXSICHT).length).toBeGreaterThan(0);
    expect(zeigen(BASIS).text.length).toBeGreaterThan(200);
  });
  it("PUR · AUS (clé absente, « aus », « AN », echte_daten absente) → le MÊME objet r et le même k", () => {
    const r = { kette: { glieder: [{ nr: 2, gemessen: true, wirksam: 10 }, { nr: 3, gemessen: true, wirksam: 10 }] }, einsaetze: [{ e: {} }] };
    for (const k of [BASIS, { ...BASIS, [V2_BESTAETIGT_UNGELESEN]: "aus" }, { ...BASIS, [V2_BESTAETIGT_UNGELESEN]: "AN" }, { [V2_BESTAETIGT_UNGELESEN]: "an" }]) {
      schalterLeserSetzen(() => k);
      expect(ohneUngeleseneBestaetigung(r)).toBe(r);
    }
    const kopf = { satz: "x", quote: "100 %" };
    expect(kopfOhneUngeleseneBestaetigung(kopf, r.kette)).toBe(kopf);
  });
  it("PUR · AN : porte de confirmation non chargée → maillon 3 « nicht gelesen », Einsätze non lus ; porte chargée (résultat déposé) → même objet", () => {
    schalterLeserSetzen(() => AN);
    const r = { kette: { glieder: [{ nr: 2, gemessen: true, wirksam: 10 }, { nr: 3, gemessen: true, wirksam: 10 }] }, einsaetze: [{ e: {} }] };
    const o = ohneUngeleseneBestaetigung(r);
    expect(o.kette.glieder[1]).toMatchObject({ nr: 3, gemessen: false, wirksam: null, ungelesen: true });
    expect(o.kette.glieder[0]).toBe(r.kette.glieder[0]);
    expect(o.einsaetze).toBe(null);
    expect(kopfOhneUngeleseneBestaetigung({ satz: "x", quote: "100 %" }, o.kette)).toMatchObject({ satz: "Bestätigung nicht gelesen", quote: "nicht gelesen" });
    expect(bestaetigungGelesen()).toBe(false);
    TOR.appTorSetzen({ bestaetigungsTorGeladen: true });   // l'app a chargé la porte de confirmation (patch C1, repository.js:163)
    try { expect(bestaetigungGelesen()).toBe(true); expect(ohneUngeleseneBestaetigung(r)).toBe(r); }
    finally { TOR.appTorSetzen({ bestaetigungsTorGeladen: null }); }
  });
  itMitPaie(`ÉCRAN AUS (clé absente) : la Lage d'aujourd'hui, ${STRENG ? "patch posé" : "sans patch"} — le faux vert « 68,5 von 68,5 Std. bestätigt · 100 % »`, () => {
    for (const schirm of ["voll", "kopf"]) expect(zeigen(BASIS, { schirm }).text, schirm).toMatch(FALSCH_GRUEN);
  });
  itMitPaie(`ÉCRAN AN ${STRENG ? "(patch I161b/01 posé) : « Bestätigung nicht gelesen », jamais 100 %" : "(sans patch : BESOIN C1 I161b/01, le faux vert reste)"}`, () => {
    for (const schirm of ["voll", "kopf"]) {
      const { text, html } = zeigen(AN, { schirm });
      expect(html.includes("data-v2-kopie"), schirm).toBe(false);
      if (STRENG) {
        expect(text, schirm).not.toMatch(FALSCH_GRUEN);
        expect(text, schirm).not.toMatch(/bestätigt · 100 %/);
        expect(text, schirm).toMatch(/Bestätigung nicht gelesen/);
        expect(text, schirm).toMatch(/Geplant und Bestätigt · nicht gelesen|nicht gelesen/);
      } else expect(text, `${schirm} : le constat a changé — retirer le BESOIN C1 I161b/01`).toMatch(FALSCH_GRUEN);
    }
  });
  itMitPaie("CONTRE-ÉPREUVE · echte_daten absente : le correctif ne mord pas (même texte qu'AUS)", () => {
    const k = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", [V2_BESTAETIGT_UNGELESEN]: "an" };
    expect(zeigen(k).text).toMatch(FALSCH_GRUEN);
  });
  itMitPaie("CONTRE-ÉPREUVE · porte de confirmation déclarée chargée : le chiffre de la chaîne est rendu tel quel (le correctif ne masque rien)", () => {
    TOR.appTorSetzen({ bestaetigungsTorGeladen: true });
    try { for (const schirm of ["voll", "kopf"]) expect(zeigen(AN, { schirm }).text, schirm).toMatch(FALSCH_GRUEN); }
    finally { TOR.appTorSetzen({ bestaetigungsTorGeladen: null }); }
  });
});
