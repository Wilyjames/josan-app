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
//  Mode normal : exactement les écarts de BESOIN_C1 (un de plus ou de moins → rouge). DATENWAHL_STRENG=1 : le patch C1
//  appliqué → aucun écart.
//  Données INVENTÉES. Ce banc n'ouvre ni n'importe aucun fichier de paie.
// ============================================================
import process from "node:process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const lageWurf = { an: false };
vi.mock("../../modules/v2/anschluss/lageTor.js", async (orig) => {
  const m = await orig();
  return { ...m, v2LageFuerLeser: (...a) => { if (lageWurf.an) throw new Error("lecteur cassé (scène)"); return m.v2LageFuerLeser(...a); } };
});
vi.mock("../../modules/v2/anschluss/echt.js", async (orig) => {
  const m = await orig();
  return { ...m, echteVerdikte: (...a) => { if (lageWurf.an) throw new Error("lecteur cassé (scène)"); return m.echteVerdikte(...a); } };
});

const { datenWahl, V2_ECHTE_DATEN } = await import("../../modules/v2/anschluss/schalter.js");
const { V2Tafel } = await import("../../modules/v2/ansicht/tafel/V2Tafel.jsx");
const { useV2Verdikte } = await import("../../modules/v2/anschluss/EchtAnsicht.jsx");
const { kopieVerdikte } = await import("../../modules/v2/ansicht/lage/kopie.js");
const { alsProfil, rechteLeeren } = await import("../../modules/v2/anschluss/__tests__/_rechte.js");

const STRENG = process.env.DATENWAHL_STRENG === "1";
const AN = { [V2_ECHTE_DATEN]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); lageWurf.an = false; });

/** Les écarts de la tête c551ec33fe + correctif c2 : « cas » → patch C1. Mode STRENG : aucun. */
export const BESOIN_C1 = { "datenWahl · ohne Leser": "datenwahl-ohne-leser.patch" };
const KOPIE = "KOPIE-123";
const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "Baustelle A", "Baustelle B"];

function faelle() {
  const ecarts = [];
  karte(AN);
  const n = datenWahl({ fiktiv: () => KOPIE, echt: () => null });
  if (n.daten === KOPIE || n.echt !== false || !/nicht gelesen/.test(n.grund || "")) ecarts.push("datenWahl · null");
  const w = datenWahl({ fiktiv: () => KOPIE, echt: () => { throw new Error("weg"); } });
  if (w.daten === KOPIE || w.grund !== "Echte Daten nicht gelesen: weg") ecarts.push("datenWahl · wirft");
  const o = datenWahl({ fiktiv: () => KOPIE });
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
  it(STRENG ? "STRENG : aucun écart (patch C1 appliqué)" : "tête + correctif c2 : exactement les écarts de BESOIN_C1", () => {
    expect(faelle()).toEqual(STRENG ? [] : Object.keys(BESOIN_C1));
  });
  it("lecteur réel lisible : les données réelles, echt:true", () => {
    karte(AN);
    expect(datenWahl({ fiktiv: () => KOPIE, echt: () => "E" })).toEqual({ daten: "E", echt: true, grund: null });
  });
  it("V2Tafel, lecteur cassé : « nicht gelesen », aucun chiffre de la copie", () => {
    karte(AN); alsProfil("chefin"); lageWurf.an = true;
    const html = r(h(V2Tafel));
    expect(html).toMatch(/nicht gelesen/);
    for (const s of KOPIE_SPUR) expect(html, s).not.toContain(s);
  });
});
