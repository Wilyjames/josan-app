// ============================================================
//  L9 P-V2-TERRAIN-ORT · 21.12.2026 (C3, ordre n°138) — banc de planspiel:v2_terrain_ort_1221.
//   ① la clé : littérale, exactement « an » ; une ligne dans v2/pilot/plan.js ; une fiche avec son retour ; le pied au registre ;
//   ② AUS : l'intérieur de « Der Mitarbeiter macht die Stunde » s'ouvre sans pied ;
//   ③ AN : prof.mitarbeiter reçoit le pied ; un autre lieu : rien ;
//   ④ la section : clé de l'écran Terrain AUS → « ausgeschaltet », rien monté ; AN → REPRISE (V2_HOSTS gelé) : les deux blocs « nicht verfügbar »
//      (bandeau « Kopie », « Baustelle A / B »), la vue réelle « nicht gelesen » ; aucun nom, aucun ✓ ;
//   ⑤ règles d'écran.
//  DONNÉES INVENTÉES. Rien n'est lu au serveur, rien n'est écrit.
// ============================================================
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as SK from "../../../../lib/schalterKarte.js";
import { TERRAIN_ORT_SCHALTER, terrainOrtAn, TERRAIN_ORT, ECRAN_TERRAIN, ecranTerrainZustand } from "../terrainOrt1221.js";
import { innenMotorBauen } from "../innenMotor.jsx";
import { TerrainOrt, TERRAIN_ORT_CSS, TEXT } from "../TerrainOrt1221.jsx";
import { SCHLUESSEL } from "../../../v2/pilot/plan.js";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/terrainOrt.js";

const RACINE = resolve(__dirname, "../../../../..");
const MOTOR = "planspiel:innen_ansicht_1218";
const DOM = { "planspiel:innen_profile_1218": "an", "planspiel:innen_signale_1218": "an" };
afterEach(() => { SK.schalterLeserSetzen(null); });

const bauen = (karte) => {
  const wurzeln = [];
  const wurzelBauen = (el) => { const w = { el, render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; };
  const app = { baustellen: null, _innenQ: {}, _profil: "chefin" };
  SK.schalterLeserSetzen(() => karte);
  const I = innenMotorBauen({ app, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen });
  return { app, I, wurzeln };
};
const warten = () => new Promise((r) => setTimeout(r, 50));
const letzteProps = (w) => w.render.mock.calls[w.render.mock.calls.length - 1][0].props;
const ohneFuss = (w) => w.render.mock.calls.every((c) => !Object.prototype.hasOwnProperty.call(c[0].props, "fuss"));

describe("① la clé", () => {
  it("littérale ; AN seulement si la carte dit vrai ; illisible = AUS", () => {
    expect(TERRAIN_ORT_SCHALTER).toBe("planspiel:v2_terrain_ort_1221");
    expect(terrainOrtAn((k) => k === TERRAIN_ORT_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(terrainOrtAn(an)).toBe(false);
  });
  it("une ligne dans v2/pilot/plan.js ; une fiche avec son retour", () => {
    expect(SCHLUESSEL.filter((s) => s.key === TERRAIN_ORT_SCHALTER)).toHaveLength(1);
    const f = readFileSync(resolve(RACINE, "docs/schalter/planspiel-v2-terrain-ort-1221.md"), "utf8");
    expect(f.split("\n").slice(0, 8).join("\n")).toContain(`read_from["${TERRAIN_ORT_SCHALTER}"]`);
    expect(f).toMatch(/## Rückweg/);
  });
  it("le pied est au registre ; il ne va qu'à prof.mitarbeiter", () => {
    expect(PIEDS).toContain(PIED);
    expect(PIED.passt(TERRAIN_ORT)).toEqual({ ort: "prof.mitarbeiter" });
    for (const id of ["prof.chefin", "ort.kanal", "g4", null]) expect(PIED.passt(id)).toBeNull();
    expect(piedFuer(TERRAIN_ORT, { an: () => false })).toBeNull();
    expect(piedFuer(TERRAIN_ORT, { an: (k) => k === TERRAIN_ORT_SCHALTER })).toEqual({ pied: PIED, props: { ort: "prof.mitarbeiter" } });
  });
});

describe("② AUS : le Planspiel d'hier", () => {
  it("le lieu s'ouvre sans pied, même après le chargement", async () => {
    const { I, wurzeln } = bauen({ [MOTOR]: "an", ...DOM });
    expect(I.oeffnen({}, TERRAIN_ORT, {})).toBe(true);
    await warten();
    expect(ohneFuss(wurzeln[0])).toBe(true);
  });
});

describe("③ AN : le pied du lieu", () => {
  it("prof.mitarbeiter : la couche reçoit TerrainOrt", async () => {
    const { I, wurzeln } = bauen({ [MOTOR]: "an", ...DOM, [TERRAIN_ORT_SCHALTER]: "an" });
    expect(I.oeffnen({}, TERRAIN_ORT, {})).toBe(true);
    await warten();
    const f = letzteProps(wurzeln[0]).fuss;
    expect(f && f.type).toBe(TerrainOrt);
    expect(f.props).toMatchObject({ ort: "prof.mitarbeiter" });
  });
  it("un autre lieu (ort.kanal) : aucun pied", async () => {
    const { I, wurzeln } = bauen({ [MOTOR]: "an", ...DOM, [TERRAIN_ORT_SCHALTER]: "an" });
    expect(I.oeffnen({}, "ort.kanal", {})).toBe(true);
    await warten();
    expect(ohneFuss(wurzeln[0])).toBe(true);
  });
});

describe("④ la section", () => {
  const jetzt = new Date("2026-12-21T09:00:00Z");
  it("écran Terrain AUS : « ausgeschaltet », rien monté", () => {
    const h = renderToStaticMarkup(<TerrainOrt zustand={() => "aus"} jetzt={jetzt} />);
    expect(h).toContain('data-v2terrain="aus"');
    expect(h).toContain(TEXT.aus);
    expect(h).not.toContain("v2.terrain.");
  });
  it("REPRISE (V2_HOSTS gelé, n°146) — AN : les deux blocs « nicht verfügbar » (BLOQUÉ) ; la vue réelle « nicht gelesen » ; aucun ✓", () => {
    const h = renderToStaticMarkup(<TerrainOrt zustand={() => "an"} jetzt={jetzt} />);
    expect(h).toContain('data-v2terrain="an"');
    expect(h).toMatch(/data-teil-block="10\.5-heute" data-nicht-verfuegbar="">[^<]*: nicht verfügbar</);
    expect(h).toMatch(/data-teil-block="10\.5-telefon" data-nicht-verfuegbar="">[^<]*: nicht verfügbar</);
    expect(h).not.toContain("v2.terrain.");
    expect(h).toContain('data-v2terrain-echt="nicht"');
    expect(h).not.toMatch(/✓|✔/);
  });
  // K-PS-HOTES L9 (21.12, accord du Chef : TerrainOrt1221.jsx inscrit dans V2_HOSTS) — entrée exacte remplacée, plus étroite :
  //  les autres fichiers du lot n'importent toujours pas la V2 ; la section : import() seulement, exactement ses quatre cibles.
  it("hors la section, aucun fichier du lot n'importe la V2 ; la section : import() seulement, exactement ses cibles", () => {
    for (const f of ["terrainOrt1221.js", "pied1221/terrainOrt.js", "innenPied1221.js"]) expect(readFileSync(resolve(__dirname, "..", f), "utf8"), f).not.toMatch(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    const h = readFileSync(resolve(__dirname, "..", "TerrainOrt1221.jsx"), "utf8");
    expect(h).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    expect([...h.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((m) => m[1]).sort()).toEqual(["ansicht/terrain/V2TerrainLeitung.jsx", "ansicht/terrain/V2TerrainMa.jsx", "ansicht/terrain/fiktiv.js", "ansicht/terrain/maModell.js"]);
  });
  it("la clé de l'écran Terrain : exactement « an »", () => {
    expect(ECRAN_TERRAIN).toBe("concept:v2_ecran_terrain_1217");
    expect(ecranTerrainZustand((k) => k === ECRAN_TERRAIN)).toBe("an");
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(ecranTerrainZustand(f)).toBe("aus");
  });
});

describe("⑤ règles d'écran", () => {
  it("pas de liste déroulante, px seulement 1px, polices var(--fs-*), pas de lookbehind", () => {
    const src = ["terrainOrt1221.js", "TerrainOrt1221.jsx", "pied1221/terrainOrt.js"].map((f) => readFileSync(resolve(__dirname, "..", f), "utf8")).join("\n");
    expect(src).not.toMatch(/<select/);
    expect(TERRAIN_ORT_CSS.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
    for (const m of TERRAIN_ORT_CSS.match(/font-size:[^;}]+/g) || []) expect(m).toMatch(/var\(--fs-/);
    expect(src).not.toMatch(/\(\?<[=!]/);
  });
});

// ============================================================
//  ⑥ K-PS-HOTES L9 (21.12, accord du Chef) — clé fix:l9_ecrans_v2_1221.
//   AUS : la section d'avant à l'octet (« nicht verfügbar ») ; AN : V2TerrainLeitung et TerrainMaKarte (copie inventée) montés.
//  DONNÉES INVENTÉES : la copie de l'écran (maFiktiv) ; aucun serveur, aucune écriture.
// ============================================================
describe("⑥ K-PS-HOTES L9 : fix:l9_ecrans_v2_1221", () => {
  const ganz = async (el) => { const { prerender } = await import("react-dom/static"); const { prelude } = await prerender(el); return (await new Response(prelude).text()).split("<!-- -->").join(""); };
  const V = () => import("../TerrainOrt1221.jsx");
  const JETZT = new Date(2026, 11, 21, 9, 30);
  it("la clé : littérale, exactement « an », illisible = AUS ; pas de ligne dans plan.js", async () => {
    const { ECRANS_V2_SCHALTER, ecransV2An } = await V();
    expect(ECRANS_V2_SCHALTER).toBe("fix:l9_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    expect(ecransV2An(() => false)).toBe(false);
    expect(ecransV2An(() => { throw new Error("x"); })).toBe(false);
    expect(SCHLUESSEL.map((x) => x.key)).not.toContain(ECRANS_V2_SCHALTER);
  });
  it("AUS : même HTML qu'avec la clé ≠ « an » ; écran Terrain AUS + clé AN : « ausgeschaltet », rien monté", async () => {
    SK.schalterLeserSetzen(() => ({}));
    const a = renderToStaticMarkup(<TerrainOrt zustand={() => "an"} jetzt={JETZT} />);
    SK.schalterLeserSetzen(() => ({ "fix:l9_ecrans_v2_1221": "on" }));
    expect(renderToStaticMarkup(<TerrainOrt zustand={() => "an"} jetzt={JETZT} />)).toBe(a);
    expect(a.split("nicht verfügbar").length - 1).toBe(2);
    SK.schalterLeserSetzen(() => ({ "fix:l9_ecrans_v2_1221": "an" }));
    const zu = await ganz(<TerrainOrt zustand={() => "aus"} jetzt={JETZT} />);
    expect(zu).toContain(TEXT.aus); expect(zu).not.toContain("data-v2echt");
  });
  it("AN : les deux blocs §10.5 montés tels quels ; vue réelle d'un salarié « nicht gelesen » ; « nicht verfügbar » absent", async () => {
    const { ecransV2Laden } = await V();
    SK.schalterLeserSetzen(() => ({ "fix:l9_ecrans_v2_1221": "an" }));
    const h = await ganz(<TerrainOrt zustand={() => "an"} jetzt={JETZT} />);
    expect(h).not.toContain("nicht verfügbar");
    expect(h).toContain('data-teil-block="10.5-heute" data-v2echt=""');
    expect(h).toContain('data-teil-block="10.5-telefon" data-v2echt=""');
    expect(h).toContain(TEXT.beispiel);
    expect(h).toContain('data-v2terrain-echt="nicht"');
    const m = await ecransV2Laden();
    expect(h).toContain(await ganz(<m.V2TerrainLeitung />));
    const sicht = m.maSicht({ schichten: m.maFiktiv("2026-12-21"), online: true, jetztMs: JETZT.getTime() });
    expect(h).toContain(await ganz(<m.TerrainMaKarte sicht={sicht} kopie />));
    expect(h).not.toMatch(/✓|✔/);
  });
});
