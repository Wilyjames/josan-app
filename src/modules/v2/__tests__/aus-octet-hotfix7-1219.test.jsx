// ============================================================
//  HOTFIX7 · réserve C24 (19.12.2026) — « clé AUS = app identique à l'octet », écran par écran, pour les 6 écrans masqués
//  sous concept:v2_echte_daten_1217 AN : V2Steuerung (Ziele), V2Szenarien, V2Modi, ZielSuchen, PlaeneNebeneinander,
//  V2StadtSchicht. Clé echte_daten AUS (toutes les autres concept:v2_* AN, carte figée dans __fixtures__/…/karte.json),
//  date figée (2026-12-15 09:00 UTC) : renderToStaticMarkup == le rendu de la même vue sur la base prod 0cfa530676,
//  octet pour octet (fichiers __fixtures__/aus-octet-0cfa530676/<écran>.<TZ>.html, produits par CE fichier lancé sur
//  0cfa530676 avec AUS_OCTET_SCHREIBEN=<dossier>). Contre-épreuve : un octet changé dans un rendu → rouge (④).
//  TZ : UTC et Europe/Berlin (un rendu de référence par fuseau).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { V2Szenarien, V2Modi, ZielSuchen, PlaeneNebeneinander, V2Steuerung } from "../ansicht/zwilling/V2Zwilling.jsx";
import { V2StadtSchicht } from "../ansicht/stadt/V2StadtSchicht.jsx";

const DOSSIER = path.join(process.cwd(), "src/modules/v2/__tests__/__fixtures__/aus-octet-0cfa530676");
const KARTE = JSON.parse(fs.readFileSync(path.join(DOSSIER, "karte.json"), "utf8"));
const TZ = (process.env.TZ || "UTC").replace(/\//g, "_");
const SCHREIBEN = process.env.AUS_OCTET_SCHREIBEN || "";
const JETZT = new Date("2026-12-15T09:00:00Z");

const SCHIRME = [
  ["steuerung-ziele", () => h(V2Steuerung, { tabs: [["ziele", "Ziele"], ["vergleich", "Vergleich"]], zuTab: () => {} })],
  ["szenarien", () => h(V2Szenarien, { hier: true })],
  ["modi", () => h(V2Modi)],
  ["ziel-suchen", () => h(ZielSuchen)],
  ["plaene-nebeneinander", () => h(PlaeneNebeneinander)],
  ["stadt-schicht", () => h(V2StadtSchicht)],
];
const ausKarte = () => { const k = {}; for (const s of KARTE) k[s] = "an"; k["concept:v2_echte_daten_1217"] = "aus"; schalterLeserSetzen(() => k); };
const datei = (name) => path.join(SCHREIBEN || DOSSIER, `${name}.${TZ}.html`);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); try { globalThis.localStorage && globalThis.localStorage.clear(); } catch { /* sans stockage */ } });
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });

describe("① la carte figée", () => {
  it("echte_daten et les clés des 6 écrans en font partie", () => {
    for (const k of ["concept:v2_echte_daten_1217", "concept:v2_ecran_modi_1218", "concept:v2_ecran_szenarien_1218", "concept:v2_ecran_steuerung_1218", "concept:v2_ecran_stadt_1217", "concept:v2_zwilling_suite_1218"]) expect(KARTE).toContain(k);
  });
});

describe("② echte_daten AUS : chaque écran == base prod 0cfa530676, à l'octet", () => {
  it.each(SCHIRME)("%s", (name, el) => {
    ausKarte();
    const html = r(el());
    expect(html.length).toBeGreaterThan(0);
    if (SCHREIBEN) { fs.writeFileSync(datei(name), html); return; }
    const prod = fs.readFileSync(datei(name), "utf8");
    expect(prod.length).toBeGreaterThan(0);
    expect(html === prod).toBe(true);
    expect(Buffer.compare(Buffer.from(html, "utf8"), Buffer.from(prod, "utf8"))).toBe(0);
  });
});

describe("③ le rendu est stable (deux rendus, même octet) — sinon ② ne prouverait rien", () => {
  it.each(SCHIRME)("%s", (_, el) => { ausKarte(); expect(r(el())).toBe(r(el())); });
});

describe("④ contre-épreuve : un octet changé → la comparaison de ② est rouge", () => {
  it.skipIf(!!SCHREIBEN).each(SCHIRME)("%s", (name, el) => {
    ausKarte();
    const html = r(el());
    const prod = fs.readFileSync(datei(name), "utf8");
    const i = Math.floor(prod.length / 2);
    const faux = prod.slice(0, i) + String.fromCharCode(prod.charCodeAt(i) ^ 1) + prod.slice(i + 1);
    expect(faux.length).toBe(prod.length);
    expect(html === faux).toBe(false);
  });
});
