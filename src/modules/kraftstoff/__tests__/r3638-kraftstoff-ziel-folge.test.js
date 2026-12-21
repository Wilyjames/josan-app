// ============================================================
//  r363.8 · FOLGE-DELTA (Koordinator K1, 01.11. 01:55Z, nach GRUEN R69).
//
//  A — steht in r3638-kraftstoff-ziel-kartenlink.test.js (Bloecke ⑩/⑪).
//  B — die eigene Eingabe des MA bleibt beim Wechsel auf eine Schicht OHNE
//      Treffpunkt ; neu : ein sichtbarer Hinweis mit Knopf, der die Adresse
//      der Baustelle uebernimmt. Nichts wird automatisch ueberschrieben.
//      ENTSCHIEDEN (Koordinator) : Hinweis statt Rueckfrage beim Inhaber.
//  C — eine Groessengrenze fuer die Anfrage an `kartenlink`.
//
//  Netz immer gemockt ; alle Adressen erfundene Testdaten.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const lade = async (pfad) => { try { return await import(/* @vite-ignore */ pfad); } catch { return {}; } };
let regeln = {}, tpMod = {}, komp = {};
beforeEach(async () => {
  regeln = await lade("../../../../supabase/functions/kartenlink/regeln.js");
  tpMod = await lade("../treffpunkt.js");
  komp = await lade("../components/KraftstoffAnfrage.jsx");
});
const fn = (mod, name) => {
  expect(typeof mod[name], `${name} fehlt`).toBe("function");
  return mod[name];
};

describe("B — eigene Eingabe bleibt, die neue Schicht OHNE Treffpunkt sagt es", () => {
  const BAU = "Werkstr. 1, 67346 Speyer";
  const EIGEN = "Eigene Str. 3, 67346 Speyer";
  const neu = { schichtId: "s2", baustelle: "Musterbaustelle", tp: "", zielAdresse: BAU };

  it("① nichts wird ueberschrieben : der Wechsel behaelt die Eingabe", () => {
    const e = { schichtId: "s1", zielAdresse: EIGEN, zielQuelle: "manuell" };
    expect(fn(tpMod, "zielBeiSchichtwahl")({ schicht: neu, entwurf: e }))
      .toEqual({ zielAdresse: EIGEN, zielQuelle: "manuell" });
  });

  it("② der Vorschlag der neuen Schicht ist die Baustelle (kein Treffpunkt)", () => {
    const e = { schichtId: "s2", zielAdresse: EIGEN, zielQuelle: "manuell", zielBehalten: true };
    expect(fn(tpMod, "zielBehaltenVorschlag")(e, neu)).toEqual({ zielAdresse: BAU, zielQuelle: "baustelle" });
  });

  it("③ Hinweis + Knopf sichtbar ; der Knopf uebernimmt die Baustellen-Adresse", () => {
    const e = { schichtId: "s2", zielAdresse: EIGEN, zielQuelle: "manuell", zielBehalten: true };
    const onUebernehmen = vi.fn();
    const Hinweis = fn(komp, "ZielBehaltenHinweis");
    const html = renderToStaticMarkup(createElement(Hinweis, { entwurf: e, schicht: neu, onUebernehmen }));
    expect(html).toMatch(/data-anker="kraftstoff\.ziel-aus-eingabe"/);
    expect(html).toMatch(/Ziel stammt aus deiner Eingabe, nicht aus der neuen Schicht/);
    expect(html).toMatch(/data-anker="kraftstoff\.ziel-schicht-uebernehmen"/);
    expect(html).toMatch(/Adresse der Baustelle übernehmen/);
    // der Knopf : die Element-Struktur ohne DOM lesen und seinen Klick ausloesen
    const finde = (el) => {
      if (!el || typeof el !== "object") return null;
      if (el.props && el.props["data-anker"] === "kraftstoff.ziel-schicht-uebernehmen") return el;
      const k = el.props && el.props.children;
      for (const c of [].concat(k || [])) { const t = finde(c); if (t) return t; }
      return null;
    };
    finde(Hinweis({ entwurf: e, schicht: neu, onUebernehmen })).props.onClick();
    expect(onUebernehmen).toHaveBeenCalledWith({ zielAdresse: BAU, zielQuelle: "baustelle" });
  });

  it("④ kein Hinweis : Eingabe = Vorschlag, nicht behalten, nicht manuell, Besonderheit", () => {
    const Hinweis = fn(komp, "ZielBehaltenHinweis");
    const r = (e) => renderToStaticMarkup(createElement(Hinweis, { entwurf: e, schicht: neu, onUebernehmen: () => {} }));
    expect(r({ schichtId: "s2", zielAdresse: BAU, zielQuelle: "manuell", zielBehalten: true })).toBe("");
    expect(r({ schichtId: "s2", zielAdresse: EIGEN, zielQuelle: "manuell", zielBehalten: false })).toBe("");
    expect(r({ schichtId: "s2", zielAdresse: BAU, zielQuelle: "baustelle", zielBehalten: true })).toBe("");
    expect(r({ besonderheit: true, zielAdresse: EIGEN, zielQuelle: "manuell", zielBehalten: true })).toBe("");
  });

  it("⑤ Schicht MIT Treffpunkt : der Knopf bietet den Treffpunkt an", () => {
    const e = { schichtId: "s3", zielAdresse: EIGEN, zielQuelle: "manuell", zielBehalten: true };
    const mitTp = { ...neu, schichtId: "s3", tp: "Musterweg 5, 67346 Speyer" };
    expect(fn(tpMod, "zielBehaltenVorschlag")(e, mitTp))
      .toEqual({ zielAdresse: "Musterweg 5, 67346 Speyer", zielQuelle: "treffpunkt" });
  });

  it("⑥ das Ecran : `zielBehalten` wird beim Wechsel gesetzt, der Hinweis steht an Schritt ②", () => {
    const src = readFileSync(fileURLToPath(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url)), "utf8");
    const w = src.match(/const waehleSchicht = \(s\) => \{[\s\S]*?\n {2}\};/)[0];
    expect(w).toMatch(/zielBehalten: ziel\.zielQuelle === ZIEL_QUELLE\.manuell/);
    expect(src).toMatch(/<ZielBehaltenHinweis entwurf=\{entwurf\}/);
    // HOTFIX TANK 07.12 : le geste passe par zielGeste (adressPruefung.js) — même patch, plus la revérification.
    expect(src).toMatch(/onUebernehmen=\{\(v\) => zielGeste\(\{ \.\.\.v, zielBehalten: false \}\)\}/);
  });
});

describe("C — Groessengrenze der Anfrage an kartenlink", () => {
  it("bis MAX_ANFRAGE wird gelesen, darueber nicht", () => {
    const lesen = fn(regeln, "anfrageUrlLesen");
    expect(regeln.MAX_ANFRAGE).toBeGreaterThan(0);
    expect(regeln.MAX_ANFRAGE).toBeLessThanOrEqual(4096);
    expect(lesen(JSON.stringify({ url: "https://maps.app.goo.gl/Test123Abc" })))
      .toEqual({ url: "https://maps.app.goo.gl/Test123Abc" });
    const gross = JSON.stringify({ url: "https://maps.app.goo.gl/" + "a".repeat(regeln.MAX_ANFRAGE) });
    expect(lesen(gross)).toEqual({ url: null, grund: "zu_gross" });
    expect(lesen("kein json")).toEqual({ url: null, grund: "unlesbar" });
    expect(lesen(JSON.stringify({ url: 5 }))).toEqual({ url: null, grund: "unlesbar" });
  });

  it("die Funktion prueft Content-Length UND die gelesene Laenge (413)", () => {
    const src = readFileSync(fileURLToPath(new URL("../../../../supabase/functions/kartenlink/index.ts", import.meta.url)), "utf8");
    expect(src).toMatch(/content-length/);
    expect(src).toMatch(/anfrageUrlLesen\(/);
    expect((src.match(/, 413\)/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(src).not.toMatch(/req\.json\(/);
  });
});
