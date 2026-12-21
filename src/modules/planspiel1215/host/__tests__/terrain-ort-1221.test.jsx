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
import { TerrainOrt, TERRAIN_ORT_CSS, TEXT, ECRANS_V2_SCHALTER, ecransV2An, ecransV2Laden, ecransV2Stand,
  VUE_REELLE_SCHALTER, vueReelleAn, vueReelleLaden, vueReelleStand, VueReelle, echtePersonen, echteSchichten,
  STATUS_SCHALTER, statusAn, bestaetigungenLesen, KV_TABELLE, KV_SCHLUESSEL } from "../TerrainOrt1221.jsx";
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
  it("aucun fichier du lot hors v2 n'importe la V2", () => {
    for (const f of ["terrainOrt1221.js", "pied1221/terrainOrt.js", "innenPied1221.js"]) expect(readFileSync(resolve(__dirname, "..", f), "utf8"), f).not.toMatch(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : la section est un hôte inscrit — aucun import statique, import() de SES cibles (⑥)
    const src = readFileSync(resolve(__dirname, "../TerrainOrt1221.jsx"), "utf8");
    expect(src).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    // + appStand.js, maEcht.js : autorisation du Chef 21.12, L9 §10.5 (la vue réelle, ⑦) ; + kern/appTor.js : L9b, le client déposé (⑧)
    expect([...src.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((x) => x[1]).sort()).toEqual(["anschluss/appStand.js", "ansicht/terrain/V2TerrainLeitung.jsx", "ansicht/terrain/V2TerrainMa.jsx", "ansicht/terrain/fiktiv.js", "ansicht/terrain/maEcht.js", "ansicht/terrain/maModell.js", "kern/appTor.js"]);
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

describe("⑥ écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  const jetzt = new Date("2026-12-21T09:00:00Z");
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", () => {
    expect(ECRANS_V2_SCHALTER).toBe("fix:planspiel_l9_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(ecransV2An(f)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === ECRANS_V2_SCHALTER)).toHaveLength(0);
  });
  it("AUS : aucun module V2 chargé, « nicht verfügbar » ; même HTML avant et après un chargement", async () => {
    const vor = ["an", "aus"].map((z) => renderToStaticMarkup(<TerrainOrt zustand={() => z} jetzt={jetzt} />));
    expect(ecransV2Stand()).toBeNull();
    expect(vor[0]).toContain(": nicht verfügbar");
    await ecransV2Laden();
    expect(["an", "aus"].map((z) => renderToStaticMarkup(<TerrainOrt zustand={() => z} jetzt={jetzt} />))).toEqual(vor);
  });
  it("AN : le jour (bureau) et le téléphone sur la COPIE, annoncé comme exemple ; la vue réelle « nicht gelesen » ; aucun ✓", async () => {
    await ecransV2Laden();
    SK.schalterLeserSetzen(() => ({ [ECRANS_V2_SCHALTER]: "an" }));
    const h = renderToStaticMarkup(<TerrainOrt zustand={() => "an"} jetzt={jetzt} />);
    expect(h).toContain('data-v2terrain="an"');
    expect(h).toContain('data-anker="v2.terrain.leitung"');
    expect(h).toContain('data-anker="v2.terrain.ma"');
    expect(h).toContain(TEXT.beispiel);
    expect(h).toContain('data-v2terrain-echt="nicht"');
    expect(h).toContain("Baustelle A");
    expect(h).toMatch(/Kopie/);
    expect(h).not.toContain("nicht verfügbar");
    expect(h).not.toMatch(/✓|✔/);
    const aus = renderToStaticMarkup(<TerrainOrt zustand={() => "aus"} jetzt={jetzt} />);   // écran Terrain AUS : rien monté, même sous la clé
    expect(aus).toContain(TEXT.aus);
    expect(aus).not.toContain("v2.terrain.");
  });
});

describe("⑦ la vue réelle par salarié (autorisation du Chef 21.12, L9 §10.5) — clé fix:planspiel_l9_vue_reelle_1221", () => {
  // DONNÉES INVENTÉES : une semaine (lundi 21.12.2026), deux personnes « (erfunden) », une absence accordée le 23.12.2026.
  const jetzt = new Date("2026-12-21T06:00:00Z");
  const W = { tag: "KW52-2026", monday: "2026-12-21", blocks: [{
    titles: ["Baustelle A (erfunden)", "Baustelle A (erfunden)", "Baustelle A (erfunden)", "Baustelle B (erfunden)", "", "", ""],
    days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "08:00-16:00" }, {}, {}, {}],
    pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map(() => ({ gemeldet: "Person A (erfunden)", maId: "ma-a" })) },
      { perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 3 ? { gemeldet: "Person B (erfunden)", maId: "ma-b" } : {})) }] }] };
  const ANTRAEGE = [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-a", von: "2026-12-23", bis: "2026-12-23" }];
  const STAND = { weeks: [W], antraege: ANTRAEGE };
  const AN = { [ECRANS_V2_SCHALTER]: "an", [VUE_REELLE_SCHALTER]: "an" };
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", () => {
    expect(VUE_REELLE_SCHALTER).toBe("fix:planspiel_l9_vue_reelle_1221");
    expect(vueReelleAn((k) => k === VUE_REELLE_SCHALTER)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(vueReelleAn(f)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === VUE_REELLE_SCHALTER)).toHaveLength(0);
  });
  it("AUS (écrans AN) : la phrase d'hier, rien chargé", async () => {
    await ecransV2Laden();
    SK.schalterLeserSetzen(() => ({ [ECRANS_V2_SCHALTER]: "an" }));
    const h = renderToStaticMarkup(<TerrainOrt zustand={() => "an"} jetzt={jetzt} stand={STAND} />);
    expect(h).toContain(`<p data-v2terrain-echt="nicht">${TEXT.echt}</p>`);
    expect(h).not.toContain("Person A");
    expect(vueReelleStand()).toBeNull();
  });
  it("AN, avant le chargement : « wird geladen » ; les personnes et leurs Schichten viennent du module neutre (sans paie)", async () => {
    SK.schalterLeserSetzen(() => AN);
    expect(renderToStaticMarkup(<TerrainOrt zustand={() => "an"} jetzt={jetzt} stand={STAND} />)).toContain('data-v2terrain-echt="laedt"');
    const k = await vueReelleLaden();
    expect(echtePersonen([W], jetzt, k).map((p) => p.maId)).toEqual(["ma-a", "ma-b"]);
    const s = echteSchichten(STAND, { name: "Person A (erfunden)", maId: "ma-a" }, jetzt, k);
    expect(s.map((x) => x.datum)).toEqual(["2026-12-21", "2026-12-22", "2026-12-24"]);   // le 23.12.2026 (absence accordée) est retiré
    expect(s.every((x) => x.status === "nicht gelesen")).toBe(true);
    expect(echteSchichten({ weeks: [W], antraege: null }, { name: "Person A (erfunden)", maId: "ma-a" }, jetzt, k)).toBeNull();
  });
  it("AN : la direction choisit ; SA vue téléphone réelle (« nicht gelesen » pour les confirmations), ses Schichten en TT.MM.JJJJ, aucun jour d'absence", async () => {
    await ecransV2Laden();
    const k = await vueReelleLaden();
    SK.schalterLeserSetzen(() => AN);
    const m = ecransV2Stand();
    const h = renderToStaticMarkup(<VueReelle m={m} k={k} stand={STAND} jetzt={jetzt} anfangsWahl="id:ma-a" />);
    expect(h).toContain(TEXT.echtWahl);
    expect(h).toContain("Person A (erfunden)");
    expect(h).toContain("Person B (erfunden)");
    expect(h).toContain('data-anker="v2.terrain.ma"');
    expect(h).toContain('data-zustand="nicht_gelesen"');
    expect(h).toContain("am 21.12.2026, 07:00-15:00 · Baustelle A (erfunden) · Bestätigung: nicht gelesen");
    expect(h).toContain("am 24.12.2026");
    expect(h).not.toContain("23.12.2026");
    expect(h).not.toMatch(/urlaub|Urlaub|krank|✓|✔|<select/);
    const ohneWahl = renderToStaticMarkup(<VueReelle m={m} k={k} stand={STAND} jetzt={jetzt} />);
    expect(ohneWahl).not.toContain('data-anker="v2.terrain.ma"');
  });
  it("AN : Anträge non lus → rien montré ; pas de Wochenplan → « nicht gelesen » ; personne → dit", async () => {
    await ecransV2Laden();
    const k = await vueReelleLaden();
    const m = ecransV2Stand();
    expect(renderToStaticMarkup(<VueReelle m={m} k={k} stand={{ weeks: [W], antraege: null }} jetzt={jetzt} anfangsWahl="id:ma-a" />)).toContain(TEXT.echtOhneAntraege);
    expect(renderToStaticMarkup(<VueReelle m={m} k={k} stand={{ weeks: [W], antraege: null }} jetzt={jetzt} anfangsWahl="id:ma-a" />)).not.toContain("21.12.2026");
    expect(renderToStaticMarkup(<VueReelle m={m} k={k} stand={null} jetzt={jetzt} />)).toContain(TEXT.echtOhnePlan);
    expect(renderToStaticMarkup(<VueReelle m={m} k={k} stand={{ weeks: [{ ...W, blocks: [] }], antraege: [] }} jetzt={jetzt} />)).toContain(TEXT.echtKeine);
  });
  it("les cibles : appStand.js et maEcht.js (V2_HOSTS), lib/schichtKern.js (neutre) — import() seulement, jamais statique", () => {
    const src = readFileSync(resolve(__dirname, "../TerrainOrt1221.jsx"), "utf8");
    expect([...src.matchAll(/\bimport\s*\(\s*["']([^"']+)["']/g)].map((x) => x[1])).toEqual(["../../v2/ansicht/terrain/V2TerrainLeitung.jsx", "../../v2/ansicht/terrain/V2TerrainMa.jsx",
      "../../v2/ansicht/terrain/maModell.js", "../../v2/ansicht/terrain/fiktiv.js", "../../v2/anschluss/appStand.js", "../../v2/ansicht/terrain/maEcht.js", "../../../lib/schichtKern.js", "../../v2/kern/appTor.js"]);
    expect([...src.matchAll(/^\s*import\s.*from\s*["']([^"']+)["']/gm)].map((x) => x[1]).filter((x) => x.includes("/v2/") || x.includes("schichtKern"))).toEqual([]);
  });
});

describe("⑧ L9b : les confirmations lues (décision du Chef 21.12) — clé fix:planspiel_l9b_status_1221", () => {
  // DONNÉES INVENTÉES : la semaine de ⑦ (lundi 21.12.2026) ; Person A (erfunden) a confirmé le 21.12.2026, rien le 22.12.2026.
  const jetzt = new Date("2026-12-21T05:00:00Z");
  const W = { tag: "KW52-2026", monday: "2026-12-21", blocks: [{
    titles: ["Baustelle A (erfunden)", "Baustelle A (erfunden)", "Baustelle A (erfunden)", "Baustelle B (erfunden)", "", "", ""],
    days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "08:00-16:00" }, {}, {}, {}],
    pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map(() => ({ gemeldet: "Person A (erfunden)", maId: "ma-a" })) }] }] };
  const STAND = { weeks: [W], antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-a", von: "2026-12-23", bis: "2026-12-23" }] };
  const BST = { conf: {}, conf2: { "KW52-2026_person a (erfunden)": { schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-12-20T10:00:00Z" } } } } };
  const AN = { [ECRANS_V2_SCHALTER]: "an", [VUE_REELLE_SCHALTER]: "an", [STATUS_SCHALTER]: "an" };
  const VOR = { [ECRANS_V2_SCHALTER]: "an", [VUE_REELLE_SCHALTER]: "an" };
  const fake = (antwort) => { const vu = []; const sb = { from: (t) => ({ select: (c) => ({ in: async (k, l) => { vu.push([t, c, k, l]); if (antwort instanceof Error) throw antwort; return antwort; } }) }) }; return { vu, sb }; };
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", () => {
    expect(STATUS_SCHALTER).toBe("fix:planspiel_l9b_status_1221");
    expect(statusAn((k) => k === STATUS_SCHALTER)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(statusAn(f)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === STATUS_SCHALTER)).toHaveLength(0);
  });
  it("AUS : la vue réelle d'avant, à l'octet (« Bestätigung: nicht gelesen »), aucune lecture", async () => {
    await ecransV2Laden();
    const k = await vueReelleLaden();
    const m = ecransV2Stand();
    SK.schalterLeserSetzen(() => VOR);
    const vu = [];
    const h = renderToStaticMarkup(<VueReelle m={m} k={k} stand={STAND} jetzt={jetzt} anfangsWahl="id:ma-a" lesen={() => { vu.push(1); return BST; }} />);
    expect(h).toBe(renderToStaticMarkup(<VueReelle m={m} k={k} stand={STAND} jetzt={jetzt} anfangsWahl="id:ma-a" />));
    expect(h).toContain(TEXT.bestaetigung);
    expect(h).not.toContain("data-v2terrain-status");
    expect(vu).toEqual([]);
  });
  it("AN, confirmations lues : SA vue téléphone réelle (« Bitte bestätige … »), chaque Schicht avec son statut, aucun jour d'absence", async () => {
    await ecransV2Laden();
    const k = await vueReelleLaden();
    const m = ecransV2Stand();
    SK.schalterLeserSetzen(() => AN);
    const h = renderToStaticMarkup(<VueReelle m={m} k={k} stand={STAND} jetzt={jetzt} anfangsWahl="id:ma-a" bst={BST} />);
    expect(h).toContain('data-v2terrain-status="gelesen"');
    expect(h).toContain('data-zustand="bereit"');
    expect(h).toContain("am 21.12.2026, 07:00-15:00 · Baustelle A (erfunden) · Bestätigung: bestätigt");
    expect(h).toContain("am 22.12.2026, 07:00-15:00 · Baustelle A (erfunden) · Bestätigung: offen");
    expect(h).toContain("Bitte bestätige deine Schicht");
    expect(h).not.toContain("23.12.2026");
    expect(h).not.toMatch(/urlaub|Urlaub|✓|✔|<select/);
  });
  it("AN, non lues (absentes, refusées) : « nicht gelesen », jamais un faux statut ; avant la lecture : « werden gelesen »", async () => {
    await ecransV2Laden();
    const k = await vueReelleLaden();
    const m = ecransV2Stand();
    SK.schalterLeserSetzen(() => AN);
    const h = renderToStaticMarkup(<VueReelle m={m} k={k} stand={STAND} jetzt={jetzt} anfangsWahl="id:ma-a" bst={null} />);
    expect(h).toContain('data-v2terrain-status="nicht"');
    expect(h).toContain('data-zustand="nicht_gelesen"');
    expect(h).toContain(TEXT.bestaetigung);
    expect(h).not.toContain("Bestätigung: bestätigt");
    expect(renderToStaticMarkup(<VueReelle m={m} k={k} stand={STAND} jetzt={jetzt} anfangsWahl="id:ma-a" lesen={async () => BST} />)).toContain(TEXT.statusLaedt);
    const s = echteSchichten(STAND, { name: "Person A (erfunden)", maId: "ma-a" }, jetzt, k, BST);
    expect(s.map((x) => [x.datum, x.status])).toEqual([["2026-12-21", "bestaetigt"], ["2026-12-22", "offen"], ["2026-12-24", "offen"]]);
  });
  it("le lecteur : app_state, key/value, les 2 clés seulement ; JSON texte ou objet ; une ligne manquante, une erreur, une panne → null", async () => {
    expect(KV_TABELLE).toBe("app_state");
    expect([...KV_SCHLUESSEL]).toEqual(["state:conf", "state:conf2"]);
    const ok = fake({ data: [{ key: "state:conf", value: "{}" }, { key: "state:conf2", value: BST.conf2 }], error: null });
    expect(await bestaetigungenLesen({ client: ok.sb })).toEqual({ conf: {}, conf2: BST.conf2 });
    expect(ok.vu).toEqual([["app_state", "key,value", "key", ["state:conf", "state:conf2"]]]);
    expect(await bestaetigungenLesen({ client: fake({ data: [{ key: "state:conf2", value: "{}" }], error: null }).sb })).toBeNull();
    expect(await bestaetigungenLesen({ client: fake({ data: null, error: { code: "42501" } }).sb })).toBeNull();
    expect(await bestaetigungenLesen({ client: fake({ data: [{ key: "state:conf", value: "kaputt" }, { key: "state:conf2", value: "{}" }], error: null }).sb })).toBeNull();
    expect(await bestaetigungenLesen({ client: fake(new Error("netz")).sb })).toBeNull();
    expect(await bestaetigungenLesen()).toBeNull();   // aucun client déposé (bancs) : « nicht gelesen »
  });
});
