// ============================================================
//  L2 P-V2-TAFEL-BAHNHOF · 21.12.2026 (C3, ordre n°138) — banc de planspiel:v2_tafel_bahnhof_1221.
//   ① la clé : littérale, exactement « an » ; illisible = AUS ; une ligne dans v2/pilot/plan.js ; une fiche ;
//   ② AUS : la couche d'un intérieur de gare est rendue SANS pied (aucun prop `fuss`), le morceau n'est pas chargé ;
//      la couche avec fuss=null rend le même HTML qu'avant (octet) ;
//   ③ AN : gare 2…7 → la couche reçoit le pied de SA gare ; g1 (Projekte) et un autre lieu : rien ;
//   ④ la section : chaque partie (6.2, 6.3, 6.4, 6.6, 6.7, 4.2) présente, « eingeschaltet » / « ausgeschaltet » selon sa clé,
//      aucun ✓ ; gare 6 (paie-1) : « nur sichtbar », rien monté ; Verlauf non lu → « nicht gelesen » ; Verlauf lu → WirktAuf ;
//   ⑤ règles d'écran : pas de <select>, pas de px sauf 1px, tailles de police var(--fs-*).
//   ⑥ HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : clé fix:planspiel_l2_ecrans_v2_1221 AUS = la section de la
//      reprise à l'octet, aucun module V2 chargé ; AN = V2Tafel (§6.2/§6.3/§6.4/§6.7) et V2BelegStand/V2Nachweis (§4.2) montés.
//  DONNÉES INVENTÉES. Rien n'est lu au serveur, rien n'est écrit.
// ============================================================
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as SK from "../../../../lib/schalterKarte.js";
import { TAFEL_BAHNHOF_SCHALTER, tafelBahnhofAn, bahnhofNr, TEILE, NUR_SICHTBAR, teilZustand } from "../tafelBahnhof1221.js";
import { innenMotorBauen } from "../innenMotor.jsx";
import { InnenSchicht } from "../innenSchicht.jsx";
import { TafelBahnhof, NICHT_VERFUEGBAR, ECRANS_V2_SCHALTER, ecransV2An, ecransV2Laden, ecransV2Stand, ZusatzHinweis, datumTT, STAND_WAHL } from "../TafelBahnhof1221.jsx";
import { SCHLUESSEL } from "../../../v2/pilot/plan.js";
import { PIEDS, piedFuer } from "../innenPied1221.js";
import * as PIED from "../pied1221/tafelBahnhof.js";

const RACINE = resolve(__dirname, "../../../../..");
const MOTOR = "planspiel:innen_ansicht_1218";
const DOM = { "planspiel:innen_wochenplan_1218": "an", "planspiel:innen_berichte_1218": "an", "planspiel:innen_finanzen_1218": "an", "planspiel:innen_signale_1218": "an" };
afterEach(() => { SK.schalterLeserSetzen(null); });

const bauen = (karte) => {
  const wurzeln = [];
  const wurzelBauen = (el) => { const w = { el, render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; };
  const app = { baustellen: null, _innenQ: {}, _q: { leitstand: { historie: { zeilen: [] } } } };
  SK.schalterLeserSetzen(() => karte);
  const I = innenMotorBauen({ app, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen });
  return { app, I, wurzeln };
};
const warten = () => new Promise((r) => setTimeout(r, 50));
const letzteProps = (w) => w.render.mock.calls[w.render.mock.calls.length - 1][0].props;

describe("① la clé", () => {
  it("littérale ; AN seulement si la carte dit vrai ; illisible = AUS", () => {
    expect(TAFEL_BAHNHOF_SCHALTER).toBe("planspiel:v2_tafel_bahnhof_1221");
    expect(tafelBahnhofAn((k) => k === TAFEL_BAHNHOF_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(tafelBahnhofAn(an)).toBe(false);
  });
  it("une ligne dans v2/pilot/plan.js ; une fiche avec son retour", () => {
    expect(SCHLUESSEL.filter((s) => s.key === TAFEL_BAHNHOF_SCHALTER)).toHaveLength(1);
    const f = readFileSync(resolve(RACINE, "docs/schalter/planspiel-v2-tafel-bahnhof-1221.md"), "utf8");
    expect(f.split("\n").slice(0, 8).join("\n")).toContain(`read_from["${TAFEL_BAHNHOF_SCHALTER}"]`);
    expect(f).toMatch(/## Rückweg/);
  });
  it("les gares : g2…g7 ; g1 (Projekte), g8, un autre lieu : null", () => {
    expect([2, 3, 4, 5, 6, 7].map((n) => bahnhofNr(`g${n}`))).toEqual([2, 3, 4, 5, 6, 7]);
    for (const id of ["g1", "g8", "g", "ort.kanal", "bs.A", null, undefined, " g4 "]) expect(bahnhofNr(id)).toBe(id === " g4 " ? 4 : null);
  });
});

describe("①b le registre des pieds (host/innenPied1221.js)", () => {
  it("le pied des gares est dans le registre ; clé AUS : aucun pied ; AN : props de la gare", () => {
    expect(PIEDS).toContain(PIED);
    expect(piedFuer("g4", { an: () => false })).toBeNull();
    expect(piedFuer("g4", { an: (k) => k === TAFEL_BAHNHOF_SCHALTER })).toEqual({ pied: PIED, props: { nr: 4 } });
    expect(piedFuer("g1", { an: () => true, pieds: [PIED] })).toBeNull();
    expect(piedFuer("g4", { an: () => true, pieds: [{ passt: () => { throw new Error("x"); }, an: () => true, laden: async () => null }] })).toBeNull();
    expect(PIED.dazu({ _q: { leitstand: { historie: { zeilen: [] } } } })).toEqual({ historie: [] });
    expect(PIED.dazu({})).toEqual({ historie: null });
  });
});

describe("② AUS : le Planspiel d'hier", () => {
  it("l'intérieur d'une gare s'ouvre sans pied, et le reste sans pied après le chargement", async () => {
    const { I, wurzeln } = bauen({ [MOTOR]: "an", ...DOM });
    expect(I.oeffnen({}, "g4", {})).toBe(true);
    await warten();
    for (const c of wurzeln[0].render.mock.calls) expect(Object.prototype.hasOwnProperty.call(c[0].props, "fuss")).toBe(false);
  });
  it("la couche : fuss absent ou null → le même HTML", () => {
    const p = { start: "g4", lesen: async () => null, ansichtLaden: async () => null, zu: () => {} };
    const a = renderToStaticMarkup(<InnenSchicht {...p} />);
    expect(renderToStaticMarkup(<InnenSchicht {...p} fuss={null} />)).toBe(a);
    expect(renderToStaticMarkup(<InnenSchicht {...p} fuss={<p>x</p>} />)).toBe(a);   // tant que rien n'est lu : pas de pied
  });
});

describe("③ AN : le pied de SA gare", () => {
  it("gare 2…7 : la couche reçoit le pied (TafelBahnhof, nr de la gare, Verlauf lu)", async () => {
    for (const id of ["g2", "g3", "g4", "g5", "g6", "g7"]) {
      const { I, wurzeln, app } = bauen({ [MOTOR]: "an", ...DOM, [TAFEL_BAHNHOF_SCHALTER]: "an" });
      expect(I.oeffnen({}, id, {})).toBe(true);
      await warten();
      const f = letzteProps(wurzeln[0]).fuss;
      expect(f && f.type).toBe(TafelBahnhof);
      expect(f.props.nr).toBe(bahnhofNr(id));
      expect(f.props.historie).toBe(app._q.leitstand.historie.zeilen);
    }
  });
  it("Verlauf pas lu par le Planspiel → historie null", async () => {
    const { I, wurzeln, app } = bauen({ [MOTOR]: "an", ...DOM, [TAFEL_BAHNHOF_SCHALTER]: "an" });
    delete app._q.leitstand;
    I.oeffnen({}, "g4", {}); await warten();
    expect(letzteProps(wurzeln[0]).fuss.props.historie).toBeNull();
  });
  it("un autre lieu (ort.kanal) : aucun pied", async () => {
    const { I, wurzeln } = bauen({ [MOTOR]: "an", ...DOM, [TAFEL_BAHNHOF_SCHALTER]: "an" });
    expect(I.oeffnen({}, "ort.kanal", {})).toBe(true);
    await warten();
    for (const c of wurzeln[0].render.mock.calls) expect(Object.prototype.hasOwnProperty.call(c[0].props, "fuss")).toBe(false);
  });
});

describe("④ la section (clé des écrans V2 AUS : le contrat d'hier)", () => {
  const alleAn = (k) => k !== ECRANS_V2_SCHALTER;
  it("chaque partie présente, « eingeschaltet », sans ✓", () => {
    const h = renderToStaticMarkup(<TafelBahnhof nr={4} historie={[]} an={alleAn} />);
    for (const t of ["6.2", "6.3", "6.4", "6.6", "6.7", "4.2"]) expect(h).toContain(`data-teil="${t}" data-zustand="an"`);
    expect(h).toContain("Bahnhof 4 · Durchgeführt");
    expect(h).toContain('data-teil-block="6.2 6.3 6.4 6.7"');
    expect(h).toContain('data-teil-block="6.6"');
    expect(h).toContain('data-teil-block="4.2"');
    expect(h).not.toContain("Kennzahlen · Zähler und Nenner");   // REPRISE (V2_HOSTS gelé, n°146) : la Tafel V2 n'est plus montée
    expect(h).not.toMatch(/✓|✔/);
  });
  it("une clé AUS : sa ligne dit « ausgeschaltet, nicht gezeigt »", () => {
    const an = (k) => k !== "hotfix:wirkung_datum_1215" && k !== "concept:v2_beleg_stand_1220";
    const h = renderToStaticMarkup(<TafelBahnhof nr={5} historie={[]} an={an} />);
    expect(h).toContain('data-teil="6.6" data-zustand="aus"');
    expect(h).toContain('data-teil="4.2" data-zustand="aus"');
    expect(h).toContain("ausgeschaltet, nicht gezeigt");
    expect(teilZustand(TEILE.find((t) => t.teil === "6.6"), an)).toBe("aus");
  });
  it("§6.6 : Verlauf non lu → « nicht gelesen » ; lu (vide) → WirktAuf (angenommen)", () => {
    expect(renderToStaticMarkup(<TafelBahnhof nr={3} historie={null} an={alleAn} />)).toContain("Verlauf der Kette: nicht gelesen.");
    expect(renderToStaticMarkup(<TafelBahnhof nr={3} historie={[]} an={alleAn} />)).toMatch(/data-v2tafel-abgleich="angenommen"/);
  });
  it("REPRISE (V2_HOSTS gelé, n°146) : §6.2 / §6.3 / §6.4 / §6.7 et §4.2 → « nicht verfügbar » (BLOQUÉ), jamais un chiffre", () => {
    expect(NICHT_VERFUEGBAR).toBe("nicht verfügbar");
    const h = renderToStaticMarkup(<TafelBahnhof nr={4} historie={[]} an={alleAn} />);
    expect(h).toMatch(/data-teil-block="6\.2 6\.3 6\.4 6\.7" data-nicht-verfuegbar="">[^<]*: nicht verfügbar</);
    expect(h).toMatch(/data-teil-block="4\.2" data-nicht-verfuegbar="">[^<]*: nicht verfügbar</);
    const ohne42 = renderToStaticMarkup(<TafelBahnhof nr={4} historie={[]} an={(k) => k !== "concept:v2_beleg_stand_1220"} />);
    expect(ohne42).toMatch(/<p data-teil-block="4\.2">ausgeschaltet, nicht gezeigt<\/p>/);
  });
  it("gare 6 (paie-1) : « nur sichtbar », rien monté", () => {
    const h = renderToStaticMarkup(<TafelBahnhof nr={NUR_SICHTBAR} historie={[]} an={alleAn} />);
    expect(h).toContain('data-v2tafel="nur-sichtbar"');
    expect(h).toContain("nur sichtbar");
    expect(h).not.toContain("Kennzahlen · Zähler und Nenner");
    expect(h).not.toContain("data-teil=");
  });
});

describe("④b V2_HOSTS / R33", () => {
  it("les autres fichiers du lot n'importent pas la V2 ; l'hôte n'a AUCUN import statique de la V2", () => {
    for (const f of ["tafelBahnhof1221.js", "innenPied1221.js", "pied1221/tafelBahnhof.js"]) expect(readFileSync(resolve(__dirname, "..", f), "utf8"), f).not.toMatch(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    const src = readFileSync(resolve(__dirname, "../TafelBahnhof1221.jsx"), "utf8");
    expect(src).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
  });
  it("autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : l'hôte importe dynamiquement EXACTEMENT ses cibles inscrites", () => {
    const src = readFileSync(resolve(__dirname, "../TafelBahnhof1221.jsx"), "utf8");
    const ziele = [...src.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((x) => x[1]).sort();
    expect(ziele).toEqual(["anschluss/leserHook.js", "anschluss/schalter.js", "ansicht/ressourcen/V2BelegStand.jsx", "ansicht/ressourcen/V2Nachweis.jsx", "ansicht/tafel/V2Tafel.jsx", "zeit/anzeigeDatum.js"]);
  });
});

describe("⑥ écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  // la clé du plan 1222 ajoute à la gare sa propre partie chargée à part (optimum/Bahnhof.jsx, son banc : zwilling-1222) : hors de cette preuve
  const aus = (k) => k !== ECRANS_V2_SCHALTER && k !== "planspiel:plan_konzept_1222";
  const alleAn = () => true;
  it("la clé : littérale, fix:, exactement vrai ; illisible = AUS ; aucune ligne dans plan.js", () => {
    expect(ECRANS_V2_SCHALTER).toBe("fix:planspiel_l2_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(ecransV2An(an)).toBe(false);
    expect(ecransV2An()).toBe(false);
    expect(SCHLUESSEL.filter((s) => s.key === ECRANS_V2_SCHALTER)).toHaveLength(0);
  });
  it("AUS : aucun module V2 chargé, la section dit « nicht verfügbar » ; même HTML avant et après un chargement", async () => {
    const vor = [3, 4, 5].map((nr) => renderToStaticMarkup(<TafelBahnhof nr={nr} historie={[]} an={aus} />));
    expect(ecransV2Stand()).toBeNull();
    for (const h of vor) { expect(h).toContain(": nicht verfügbar"); expect(h).not.toContain("data-v2-laedt"); }
    await ecransV2Laden();
    expect([3, 4, 5].map((nr) => renderToStaticMarkup(<TafelBahnhof nr={nr} historie={[]} an={aus} />))).toEqual(vor);
  });
  it("AN : §6.2/§6.3/§6.4/§6.7 → V2Tafel montée (date TT.MM.JJJJ) ; §4.2 → V2BelegStand ; plus de « nicht verfügbar »", async () => {
    await ecransV2Laden();
    const h = renderToStaticMarkup(<TafelBahnhof nr={4} historie={[]} an={alleAn} />);
    expect(h).toMatch(/<div class="pli-v2block" data-teil-block="6\.2 6\.3 6\.4 6\.7"><div data-v2tafel-datum="">.*Kennzahlen · Zähler und Nenner/s);
    expect(h).toMatch(/<div class="pli-v2block" data-teil-block="4\.2">/);
    expect(h).not.toContain("nicht verfügbar");
    expect(h).not.toContain("data-v2-laedt");
    expect(h).not.toMatch(/✓|✔/);
    const ohneNachweis = renderToStaticMarkup(<TafelBahnhof nr={4} historie={[]} an={(k) => k !== "concept:v2_ressourcen_1219"} />);
    expect(ohneNachweis).toContain("Nachweis der Machbarkeit: ausgeschaltet, nicht gezeigt.");
    const ohne42 = renderToStaticMarkup(<TafelBahnhof nr={4} historie={[]} an={(k) => k !== "concept:v2_beleg_stand_1220"} />);
    expect(ohne42).toMatch(/<p data-teil-block="4\.2">ausgeschaltet, nicht gezeigt<\/p>/);
  });
  it("AN, gare 6 (paie-1) : « nur sichtbar », rien monté", async () => {
    await ecransV2Laden();
    const h = renderToStaticMarkup(<TafelBahnhof nr={NUR_SICHTBAR} historie={[]} an={alleAn} />);
    expect(h).toContain('data-v2tafel="nur-sichtbar"');
    expect(h).not.toContain("Kennzahlen · Zähler und Nenner");
  });
  it("§6.2 / §6.3 / §6.7 sans leur bloc : la section dit « nicht gelesen »", async () => {
    const m = await ecransV2Laden();
    const z = { "6.2": "an", "6.3": "an", "6.7": "an" };
    const kopie = renderToStaticMarkup(<ZusatzHinweis z={z} m={m} leser={{ darf: { plan: true } }} echt={false} />);
    for (const t of ["6.2", "6.3", "6.7"]) expect(kopie).toContain(`data-v2tafel-hinweis="${t}"`);
    expect(kopie).toContain("Nur mit echten Daten");
    const ohnePlan = renderToStaticMarkup(<ZusatzHinweis z={z} m={m} leser={{ darf: {} }} echt />);
    expect(ohnePlan).toContain("Gewinn je Maßnahme: nicht gelesen. Dein Recht „Plan“ ist nicht gelesen.");
    expect(ohnePlan).not.toContain('data-v2tafel-hinweis="6.7"');
    expect(renderToStaticMarkup(<ZusatzHinweis z={z} m={m} leser={{ darf: { plan: true } }} echt />)).toBe("");
  });
  it("date « Stand » : ISO → TT.MM.JJJJ ; déjà TT.MM.JJJJ : inchangé ; sans racine : rien", async () => {
    await ecransV2Laden();
    const knoten = (texte) => { const el = { childNodes: texte.map((v) => ({ nodeType: 3, nodeValue: v })) }; return { querySelectorAll: (sel) => (sel === STAND_WAHL ? [el] : []) }; };
    const w = knoten(["Stand", ": ", "2026-12-21", " · ", "Umfang"]);
    expect(datumTT(w)).toBe(1);
    expect(w.querySelectorAll(STAND_WAHL)[0].childNodes.map((t) => t.nodeValue).join("")).toBe("Stand: 21.12.2026 · Umfang");
    expect(datumTT(knoten(["Stand: 21.12.2026"]))).toBe(0);
    expect(datumTT(null)).toBe(0);
  });
});

describe("⑤ règles d'écran", () => {
  it("pas de lookbehind", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    const src = ["tafelBahnhof1221.js", "TafelBahnhof1221.jsx"].map((f) => readFileSync(resolve(__dirname, "..", f), "utf8")).join("\n");
    expect(src).not.toMatch(/\(\?<[=!]/);
  });
});
