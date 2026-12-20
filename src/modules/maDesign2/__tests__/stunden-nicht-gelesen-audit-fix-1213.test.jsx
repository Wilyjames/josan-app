// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 (audit A HAUT) — Stunden : quand state:antraege ou
//  state:buero n'a pas pu être lu, Resturlaub, Genommen, Gutschrift et
//  Stundenkonto disent « Nicht gelesen » au lieu d'une fausse valeur.
//  Affichage seul : lu (ou pas encore lu), l'écran est octet pour octet le même.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stunden } from "../stunden/Stunden.jsx";
import { kontoWelt, WELT_NAME } from "./_kontoErklaerungWelt.js";

const JETZT = new Date("2026-11-25T10:00:00+01:00");
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterAll(() => { vi.useRealTimers(); });
const rendern = (props) => { const w = kontoWelt(JETZT, {}); return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(Stunden, { data: w.data, name: WELT_NAME, befund: w.befund, onUrlaub: () => {}, ...props }))); };

describe("Z1 audit-fix 13.12 — Stunden « Nicht gelesen »", () => {
  it("lu : aucune mention « Nicht gelesen », le Saldo est un chiffre", () => {
    const html = rendern({});
    expect(html).not.toContain("Nicht gelesen");
    expect(html).toMatch(/mx-q-saldo[^>]*>[+−]\d/);
    expect(rendern({ lesungAnfang: { antraege: false, buero: false } })).toBe(html);
  });
  it("Anträge non lus : Saldo, Resturlaub, Genommen, Gutschrift → « Nicht gelesen »", () => {
    const html = rendern({ lesungAnfang: { antraege: true } });
    expect(html).toMatch(/mx-q-saldo[^>]*>Nicht gelesen</);
    expect(html).toMatch(/data-testid="stundenkonto-gutschrift">Nicht gelesen</);
    expect((html.match(/Nicht gelesen/g) || []).length).toBeGreaterThanOrEqual(5);
  });
  it("Büro non lu : idem", () => {
    expect(rendern({ lesungAnfang: { buero: true } })).toMatch(/mx-q-saldo[^>]*>Nicht gelesen</);
  });
  it("source : sGetStand, plus de catch muet sur state:antraege / state:buero", () => {
    const src = fs.readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/sGetStand\("state:antraege", \[\]\)[^\n]*setUFehlt/);
    expect(src).toMatch(/sGetStand\("state:buero", \[\]\)[^\n]*setUFehlt/);
    expect(src).not.toMatch(/sGet\("state:(antraege|buero)", \[\]\)\.then\(\(l\) => \{ if \(ok\) set(AntraegeU|BueroU)[^\n]*\.catch\(\(\) => \{\}\)/);
  });
});
