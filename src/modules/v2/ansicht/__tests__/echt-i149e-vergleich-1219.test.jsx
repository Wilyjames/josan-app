// ============================================================
//  V2 · I149e (C1 du bilan BILAN-GETESTET, 19.12.2026) — concept 4.1, 5.4, 5.5 joués sur les VRAIES données.
//  Clé concept:v2_echte_daten_1217 = « an » (lecteur pur lib/schalterKarte.js), avec la clé de chaque exigence AN.
//  Entrée réelle : anschluss/appStand.js `appStandMelden` (ce que le relais du Wochenplan dépose : weeks, sd, verf, qualis…),
//  puis les écrans V2 qui passent par anschluss/schalter.js `datenWahl` (AN → lecteur réel).
//  Pour chaque exigence : ① scène réelle (la vraie valeur à l'écran) ; ② source manquante (« nicht gelesen », 0 [data-v2-kopie]) ;
//  ③ contre-épreuve (Kopie forcée : sortie ≠ sortie réelle, la vraie valeur absente).
//  Données INVENTÉES (anschluss/__tests__/_echtWelt.js), une Baustelle renommée « Hafenbecken 7 » (site, aucune ville de
//  Mitarbeiter). Droits posés par akteurKarte + rechteSpeicher (pas _rechte.js : son rechteKatalog tire roles.js → paie).
//  Aucun module de paie chargé (contrôlé en fin de banc).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../../lib/rechteSpeicher.js";
import { VERLAUF_RECHT } from "../../anschluss/sicht.js";
import { V2_ECHTE_DATEN, v2EchteDatenAn, datenWahl } from "../../anschluss/schalter.js";
import { appStandMelden, appStand, _appStandLeeren } from "../../anschluss/appStand.js";
import { echterVergleich, echteVerdikte } from "../../anschluss/echt.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { V2_ECRAN_VERGLEICH, V2_ECRAN_WOCHENPLAN } from "../schalter.js";
import { V2_AUDIT_04_05 } from "../arbeitsstand.js";
import { V2_AUDIT_RESTE } from "../../auditreste/schalter.js";
import { V2_MODELL } from "../../modell/schalter.js";
import { SCHALTER as V2_AUSFUEHRUNG } from "../../ausfuehrung/index.js";
import { referenzVerdikte } from "../tranche172.js";
import { V2Vergleich } from "../V2Vergleich.jsx";
import { V2WochenplanBand } from "../V2WochenplanBand.jsx";
import { V2TerrainLeitung } from "../terrain/V2TerrainLeitung.jsx";
import { _ladephaseSetzen } from "../../../../lib/ladephase.js";

const geladen = () => { const m = globalThis.__vitest_worker__?.evaluatedModules?.fileToModulesMap; return m && typeof m.keys === "function" ? [...m.keys()].map(String) : []; };
afterAll(() => { const l = geladen(); expect(l.length).toBeGreaterThan(3); expect(l.filter((f) => /lohn|backendFlag|lib\/woche\.js/i.test(f))).toEqual([]); });

const ORT = "Hafenbecken 7";
/** Le stand « réel » : la semaine KW 51 du relais, la Baustelle Ost renommée (valeur absente de la copie fictive). */
const echt = () => { const s = echtStand(); s.weeks[0].blocks[2].titles = s.weeks[0].blocks[2].titles.map((t) => (t ? ORT : t)); return s; };
const karte = (k) => schalterLeserSetzen(() => k);
const KOPIE = (s) => (s.match(/data-v2-kopie/g) || []).length;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z"));   // mercredi 16.12. (Ost/Hafenbecken 7 : 6–14 Uhr)
  akteurLeserSetzen(() => ({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" }));
  setRechteZeilen([...new Set(Object.values(VERLAUF_RECHT).flat())].map((p) => ({ rolle: DROLE_ZU_ROLLE.einsatzleiter, permission: p })));
  _appStandLeeren();
});
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); vi.useRealTimers(); });
const melden = (s) => appStandMelden(s, { an: () => true });

// ------------------------------------------------------------
describe("concept 4.1 · Évolution entre les deux revues — Vergleich sur les vraies données (concept:v2_echte_daten_1217 + concept:v2_ecran_vergleich_1217, v2_ausfuehrung_1216, v2_modell_1218)", () => {
  const K = { [V2_ECHTE_DATEN]: "an", [V2_ECRAN_VERGLEICH]: "an", [V2_AUSFUEHRUNG]: "an", [V2_MODELL]: "an" };
  it("clé : seulement « an » allume le lecteur réel", () => {
    karte({}); expect(v2EchteDatenAn()).toBe(false);
    karte(K); expect(v2EchteDatenAn()).toBe(true);
  });
  it("réel : l'écran montre P0/P1 calculés sur la semaine déposée par le relais, aucun bandeau Kopie", () => {
    karte(K); melden(echt());
    const vg = echterVergleich(appStand(), { heute: "2026-12-16" });
    const html = r(h(V2Vergleich));
    expect(html).toContain('data-echt=""');
    expect(html).toContain("Vergleich · echte Woche");
    for (const v of vg.varianten) { expect(html).toContain(v.name); expect(html).toContain(v.stunden); expect(html).toContain(v.posten); }
    expect(KOPIE(html)).toBe(0);
  });
  it("source manquante : rien déposé → « nicht gelesen », 0 [data-v2-kopie], aucune valeur réelle", () => {
    karte(K);
    const vg = echterVergleich(echt(), { heute: "2026-12-16" });
    const html = r(h(V2Vergleich));
    expect(html).toContain("Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.");
    expect(KOPIE(html)).toBe(0);
    expect(html).not.toContain(vg.varianten[0].stunden);
  });
  it("contre-épreuve : Kopie forcée (clé AUS, même stand déposé) → autre sortie, la vraie valeur n'y est pas", () => {
    karte(K); melden(echt());
    const real = r(h(V2Vergleich));
    const vg = echterVergleich(appStand(), { heute: "2026-12-16" });
    karte({ ...K, [V2_ECHTE_DATEN]: "aus" });
    const kopie = r(h(V2Vergleich));
    expect(kopie).not.toBe(real);
    expect(KOPIE(kopie)).toBe(1);
    expect(kopie).not.toContain("Vergleich · echte Woche");
    expect(kopie).not.toContain(vg.varianten[0].stunden);
    expect(kopie).not.toContain(vg.varianten[0].posten);
  });
});

// ------------------------------------------------------------
describe("concept 5.4 · Identité et continuité — la même Kennung dans le Wochenplan réel et les cartes terrain (concept:v2_echte_daten_1217 + concept:v2_audit_04_05_1219)", () => {
  const K = { [V2_ECHTE_DATEN]: "an", [V2_ECRAN_WOCHENPLAN]: "an", [V2_AUDIT_04_05]: "an", "concept:v2_ecran_terrain_1217": "an" };
  it("réel : chaque verdict lu porte la même id dans le Wochenplan ; la carte du jour (Hafenbecken 7) la même id et la même Kennung", () => {
    karte(K); melden(echt());
    const v = echteVerdikte(appStand(), { heute: "2026-12-16" });
    expect(v).toHaveLength(5);
    const wp = r(h(V2WochenplanBand));
    for (const x of v) expect(wp).toContain(`data-verdikt-id="${x.id}"`);
    expect(wp).toContain(ORT);
    const heute = v.find((x) => x.baustelle === ORT);
    const t = r(h(V2TerrainLeitung));
    expect(t).toContain(`data-verdikt-karte="${heute.id}"`);
    expect(t).toContain(heute.kurz);
    expect(KOPIE(wp) + KOPIE(t)).toBe(0);
  });
  it("continuité : renommer la Baustelle ne change pas l'identité (mêmes id avant et après)", () => {
    expect(echteVerdikte(echt()).map((x) => x.id)).toEqual(echteVerdikte(echtStand()).map((x) => x.id));
  });
  it("source manquante : Wochenplan réel sans semaine → « nicht gelesen », aucune id, 0 [data-v2-kopie]", () => {
    karte(K);
    const wp = r(h(V2WochenplanBand));
    expect(wp).toContain("nicht gelesen");
    expect(wp).not.toContain("data-verdikt-id=");
    expect(KOPIE(wp)).toBe(0);
  });
  it("contre-épreuve : Kopie forcée → aucune des id réelles, sortie différente", () => {
    karte(K); melden(echt());
    const real = r(h(V2WochenplanBand));
    karte({ ...K, [V2_ECHTE_DATEN]: "aus" });
    const kopie = r(h(V2WochenplanBand));
    expect(kopie).not.toBe(real);
    for (const x of echteVerdikte(echt())) expect(kopie).not.toContain(x.id);
    expect(kopie).not.toContain(ORT);
    // datenWahl : la copie fictive n'a aucune id réelle
    const w = datenWahl({ fiktiv: referenzVerdikte, echt: () => echteVerdikte(echt()) });
    expect(w.echt).toBe(false);
    expect(w.daten.map((x) => x.id).filter((id) => echteVerdikte(echt()).some((y) => y.id === id))).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("concept 5.5 · Trois états de travail — « Real festgestellt » sur les cartes terrain réelles (concept:v2_echte_daten_1217 + concept:v2_audit_04_05_1219, v2_audit_reste_1219)", () => {
  const K = { [V2_ECHTE_DATEN]: "an", [V2_ECRAN_WOCHENPLAN]: "an", [V2_AUDIT_04_05]: "an", [V2_AUDIT_RESTE]: "an", "concept:v2_ecran_terrain_1217": "an" };
  it("réel : la carte du jour lue (Hafenbecken 7) avec la marque « real », jamais « kopie »", () => {
    karte(K); melden(echt());
    const t = r(h(V2TerrainLeitung));
    expect(t).toContain('data-v2-arbeitsstand="real"');
    expect(t).toContain("Aus dem echten Plan");
    expect(t).toContain(ORT);
    expect(t).not.toContain('data-v2-arbeitsstand="kopie"');
    expect(KOPIE(t)).toBe(0);
  });
  it("source manquante : le Wochenplan réel dit « nicht gelesen », 0 [data-v2-kopie]", () => {
    karte(K);
    const wp = r(h(V2WochenplanBand));
    expect(wp).toContain("Noch kein Wochenplan geöffnet");
    expect(wp).toContain("nicht gelesen");
    expect(KOPIE(wp)).toBe(0);
  });
  it("CONSTAT I159 — CORRIGÉ I164 (fix:v2_constats_repli_1219 AN) : cartes terrain sans source → « Wochenplan: nicht gelesen », jamais « Real festgestellt » ni « kein Einsatz »", () => {
    karte({ ...K, "fix:v2_constats_repli_1219": "an" });
    _ladephaseSetzen(Date.now()); expect(r(h(V2TerrainLeitung))).toContain("Wochenplan: wird geladen …");   // 23.12. : au démarrage la première lecture court encore
    _ladephaseSetzen(0); const t = r(h(V2TerrainLeitung));      // démarrage passé : c'est vraiment « nicht gelesen »
    expect(KOPIE(t)).toBe(0);                                   // pas de repli Kopie…
    expect(t).not.toContain('data-v2-arbeitsstand="real"');     // …ni de faux réel
    expect(t).not.toMatch(/Real festgestellt|Aus dem echten Plan/);
    expect(t).not.toContain("Heute ist kein Einsatz mit Pflichtteam geplant.");
    expect(t).toContain('data-v2-arbeitsstand="nicht_gelesen"');
    expect(t).toContain("Wochenplan: nicht gelesen");
  });
  it("CONSTAT I159 — contre-épreuve I164 : clé fix:v2_constats_repli_1219 AUS → le constat d'origine revient (la clé seule fait la différence)", () => {
    karte(K);
    const t = r(h(V2TerrainLeitung));
    expect(KOPIE(t)).toBe(0);
    expect(t).toContain('data-v2-arbeitsstand="real"');
    expect(t).toContain("Heute ist kein Einsatz mit Pflichtteam geplant.");
    expect(t).not.toContain("nicht gelesen");
  });
  it("contre-épreuve : Kopie forcée → marque « kopie », bandeau Kopie, la Baustelle réelle absente", () => {
    karte(K); melden(echt());
    const real = r(h(V2TerrainLeitung));
    karte({ ...K, [V2_ECHTE_DATEN]: "aus" });
    const kopie = r(h(V2TerrainLeitung));
    expect(kopie).not.toBe(real);
    expect(kopie).toContain('data-v2-arbeitsstand="kopie"');
    expect(kopie).not.toContain('data-v2-arbeitsstand="real"');
    expect(KOPIE(kopie)).toBe(1);
    expect(kopie).not.toContain(ORT);
  });
});
