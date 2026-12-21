// ============================================================
//  C2-DATENWAHL-REPLI (I160b, compte 2, 19.12.2026) — RÈGLE C1 : clé concept:v2_echte_daten_1217 AN et lecteur réel qui
//  rend null, lève ou manque → JAMAIS la Kopie, « nicht gelesen ». Sur la tête c551ec33fe, HOTFIX7 (REPRISE 2f742e3f78) a
//  déjà changé `datenWahl` (anschluss/schalter.js) : null + la raison. Ce banc rejoue la règle sur les écrans qui passent
//  par datenWahl et nomme ce qui reste :
//   · V2Tafel (COMPTE2) plantait sur ce null (« Cannot read properties of null (reading 'verdikte') ») → correctif c2 ici ;
//   · datenWahl SANS lecteur réel (echt absent), clé AN → encore la Kopie → patch C1
//     docs/plan-1217/compte2/besoins/I160/datenwahl/datenwahl-ohne-leser.patch (BESOIN_C1 ci-dessous).
//  ① echte_daten AUS : la Kopie, le lecteur jamais appelé — à l'octet ; V2Tafel : même HTML qu'avant le correctif.
//  ② echte_daten AN : datenWahl null / qui lève → daten null, echt:false, « Echte Daten nicht gelesen… » ; lisible → réel.
//  ③ écrans, lecteur réel cassé : V2Tafel (v2LageFuerLeser lève) et useV2Verdikte (echteVerdikte lève) — aucune marque de la
//     Kopie, aucun plantage.
//  I164b (réancrage, 19.12) : le patch C1 datenwahl-ohne-leser est posé sur la tête (53715369ef). Mode normal ET
//  DATENWAHL_STRENG=1 : aucun écart (BESOIN_C1 vide). Contre-épreuve : la ligne d'AVANT le patch, rejouée ici sur la
//  fonction de la tête, rend exactement l'écart « datenWahl · ohne Leser » — si le détecteur ne le voit plus → rouge.
//  Données INVENTÉES. Ce banc n'ouvre ni n'importe aucun fichier de paie.
// ============================================================
import process from "node:process";
import { describe, it, expect, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const lageWurf = { an: false, aufrufe: 0 };
vi.mock("../../modules/v2/anschluss/lageTor.js", async (orig) => {
  const m = await orig();
  return { ...m, v2LageFuerLeser: (...a) => { lageWurf.aufrufe += 1; if (lageWurf.an) throw new Error("lecteur cassé (scène)"); return m.v2LageFuerLeser(...a); } };
});
vi.mock("../../modules/v2/anschluss/echt.js", async (orig) => {
  const m = await orig();
  return { ...m, echteVerdikte: (...a) => { if (lageWurf.an) throw new Error("lecteur cassé (scène)"); return m.echteVerdikte(...a); } };
});

const { datenWahl, V2_ECHTE_DATEN } = await import("../../modules/v2/anschluss/schalter.js");
const { V2Tafel } = await import("../../modules/v2/ansicht/tafel/V2Tafel.jsx");
const { useV2Verdikte } = await import("../../modules/v2/anschluss/EchtAnsicht.jsx");
const { kopieVerdikte } = await import("../../modules/v2/ansicht/lage/kopie.js");
// Règle C1 07:44Z : plus _rechte.js (son import rechteKatalog.js → roles.js atteint un module de paie) ; le profil et la
// table des droits du Verlauf sont posés directement, par les mêmes portes (akteurKarte, rechteSpeicher), comme constats-repli.
const { akteurLeserSetzen } = await import("../../lib/akteurKarte.js");
const { setRechteZeilen, DROLE_ZU_ROLLE } = await import("../../lib/rechteSpeicher.js");
const { VERLAUF_RECHT } = await import("../../modules/v2/anschluss/sicht.js");
const alsProfil = (drole) => {
  akteurLeserSetzen(() => ({ name: "", rolle: drole, drole }));
  setRechteZeilen([...new Set(Object.values(VERLAUF_RECHT).flat())].map((p) => ({ rolle: DROLE_ZU_ROLLE[drole], permission: p })));
};
const rechteLeeren = () => { akteurLeserSetzen(null); setRechteZeilen(null); };

const STRENG = process.env.DATENWAHL_STRENG === "1";   // gardé pour C1 : depuis le patch posé, même attente que le mode normal
const AN = { [V2_ECHTE_DATEN]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); lageWurf.an = false; });

/** Écarts restants sur la tête : aucun (patch C1 datenwahl-ohne-leser posé, 53715369ef). */
export const BESOIN_C1 = {};
/** Contre-épreuve : la ligne d'AVANT le patch (clé AN, `echt` absent → la Kopie), le reste = la fonction de la tête. */
const datenWahlVorPatch = (o = {}) => (typeof o.echt !== "function"
  ? { daten: typeof o.fiktiv === "function" ? o.fiktiv() : null, echt: false, grund: null }
  : datenWahl(o));
const KOPIE = "KOPIE-123";
const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "Baustelle A", "Baustelle B"];

function faelle(dw = datenWahl) {
  const ecarts = [];
  karte(AN);
  const n = dw({ fiktiv: () => KOPIE, echt: () => null });
  if (n.daten === KOPIE || n.echt !== false || !/nicht gelesen/.test(n.grund || "")) ecarts.push("datenWahl · null");
  const w = dw({ fiktiv: () => KOPIE, echt: () => { throw new Error("weg"); } });
  if (w.daten === KOPIE || w.grund !== "Echte Daten nicht gelesen: weg") ecarts.push("datenWahl · wirft");
  const o = dw({ fiktiv: () => KOPIE });
  if (o.daten === KOPIE || o.echt !== false) ecarts.push("datenWahl · ohne Leser");
  alsProfil("chefin");   // un profil qui a le droit « plan » : sans lui, le lecteur réel n'est même pas appelé
  lageWurf.an = true;
  let tafel = "";
  try { tafel = r(h(V2Tafel)); } catch (e) { tafel = `PLANTE ${e && e.message}`; }
  if (KOPIE_SPUR.some((s) => tafel.includes(s)) || tafel.startsWith("PLANTE") || !tafel) ecarts.push("V2Tafel · wirft");
  const kopieIds = new Set(kopieVerdikte().map((v) => v.id));
  let gesehen = null;
  function Hote() { gesehen = useV2Verdikte(() => kopieVerdikte()); return null; }
  try { r(h(Hote)); } catch (e) { gesehen = `PLANTE ${e && e.message}`; }
  if (typeof gesehen === "string" || (Array.isArray(gesehen) && gesehen.some((v) => kopieIds.has(v.id)))) ecarts.push("useV2Verdikte · wirft");
  lageWurf.an = false;
  return ecarts;
}

describe("① echte_daten AUS : la Kopie, le lecteur jamais appelé (à l'octet)", () => {
  it.each([[{}], [{ [V2_ECHTE_DATEN]: "aus" }], [{ [V2_ECHTE_DATEN]: "AN" }], [{ [V2_ECHTE_DATEN]: "true" }]])("carte %j", (k) => {
    karte(k);
    let n = 0;
    expect(datenWahl({ fiktiv: () => KOPIE, echt: () => { n += 1; return "echt"; } })).toEqual({ daten: KOPIE, echt: false, grund: null });
    expect(datenWahl({ fiktiv: () => KOPIE })).toEqual({ daten: KOPIE, echt: false, grund: null });
    expect(n).toBe(0);
  });
  it("V2Tafel, clé AUS : la Tafel de la copie (bandeau Kopie), non vide", () => {
    karte({});
    const html = r(h(V2Tafel));
    expect(html.length).toBeGreaterThan(0);
    expect(html).toContain("data-v2-kopie");
  });
});

describe("②③ echte_daten AN : jamais la Kopie", () => {
  it(STRENG ? "STRENG : aucun écart (patch C1 appliqué)" : "tête (patch C1 posé) : aucun écart", () => {
    expect(Object.keys(BESOIN_C1)).toEqual([]);
    expect(faelle()).toEqual([]);
  });
  it("contre-épreuve : la ligne d'avant le patch → exactement l'écart « datenWahl · ohne Leser »", () => {
    expect(faelle(datenWahlVorPatch)).toEqual(["datenWahl · ohne Leser"]);
  });
  it("lecteur réel lisible : les données réelles, echt:true", () => {
    karte(AN);
    expect(datenWahl({ fiktiv: () => KOPIE, echt: () => "E" })).toEqual({ daten: "E", echt: true, grund: null });
  });
  it("V2Tafel, lecteur cassé : « nicht gelesen », aucun chiffre de la copie", () => {
    karte(AN); alsProfil("chefin"); lageWurf.an = true; lageWurf.aufrufe = 0;
    const html = r(h(V2Tafel));
    expect(lageWurf.aufrufe, "le profil chefin appelle bien le lecteur réel").toBeGreaterThan(0);
    expect(html).toMatch(/nicht gelesen/);
    for (const s of KOPIE_SPUR) expect(html, s).not.toContain(s);
  });
});
