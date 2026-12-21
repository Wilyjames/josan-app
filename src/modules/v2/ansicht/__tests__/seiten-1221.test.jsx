// ============================================================
//  css:v2_<pages>_1221 (C2-CSS-PAGES-V2, compte 2, 21.12.2026) — banc pur des paquets de seiten1221.js.
//  « Avant » calculé AU RUNTIME : Teile.jsx rechargé avec seiten1221.js remplacé par une identité (seitenDazu → ""),
//  c.-à-d. V2Stil tel qu'il était sans ce lot, sur la même carte.
//  ① AUS (absente, « aus », « AN », true, "", « ein », carte illisible) pour CHAQUE clé de paquet : V2Stil et l'écran Dossier
//     rendus == avant, à l'octet (données réelles AN et AUS).
//  ② AN : avant + CSS du paquet à la fin, une fois ; chaque règle dans la portée du paquet (section .v2e d'une page du paquet),
//     jamais la Lage ni Mein Zwilling ; 0 px hors 1px ; tailles par var(--fs-*) seulement ; aucun lookbehind.
//  ③ contre-épreuve : AN ≠ avant ; un seitenDazu qui rend un seul espace AUS est vu ; une règle hors portée est vue.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2Stil } from "../Teile.jsx";
import { V2Dossier } from "../V2Dossier.jsx";
import { PAKETE, regelnFuer, seitenDazu } from "../seiten1221.js";

const ECHT = "concept:v2_echte_daten_1217";
const DOSSIER = "concept:v2_ecran_dossier_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); vi.doUnmock("../seiten1221.js"); vi.resetModules(); });

async function vorher(ersatz = () => "") {
  vi.resetModules();
  vi.doMock("../seiten1221.js", async (orig) => ({ ...(await orig()), seitenDazu: ersatz }));
  const { V2Stil: alt } = await import("../Teile.jsx");
  const { V2Dossier: altDossier } = await import("../V2Dossier.jsx");
  const { schalterLeserSetzen: setzen } = await import("../../../../lib/schalterKarte.js");
  return { alt, altDossier, setzen };
}

/** Une règle est dans la portée si chaque sélecteur commence par la section .v2e du paquet. */
function inPortee(regel, anker) {
  const kopf = `.v2e:is(${anker.map((a) => `[data-anker^="${a}"]`).join(",")})`;
  const innen = regel.startsWith("@container") ? regel.slice(regel.indexOf("{") + 1, -1) : regel;
  const teile = innen.split("}").filter(Boolean).map((x) => x.slice(0, x.indexOf("{")));
  return teile.every((sel) => sel.split(/,(?![^(]*\))/).every((s) => s.trim().startsWith(kopf)));
}

describe("① AUS : à l'octet (avant calculé au runtime)", () => {
  for (const p of PAKETE) for (const [n, wert] of [["absente", undefined], ["aus", "aus"], ["AN", "AN"], ["true", true], ["vide", ""], ["ein", "ein"]]) {
    for (const echt of [false, true]) {
      it(`${p.schluessel} · ${n} · echte_daten ${echt ? "AN" : "AUS"}`, async () => {
        const k = { [DOSSIER]: "an", ...(echt ? { [ECHT]: "an" } : {}), ...(wert === undefined ? {} : { [p.schluessel]: wert }) };
        karte(k);
        expect(seitenDazu()).toBe("");
        const stil = r(h(V2Stil)), dossier = echt ? "" : r(h(V2Dossier, { zu: () => {} }));
        const { alt, altDossier, setzen } = await vorher();
        setzen(() => k);
        expect(stil).toBe(r(h(alt)));
        if (!echt) { expect(dossier.length).toBeGreaterThan(500); expect(dossier).toBe(r(h(altDossier, { zu: () => {} }))); }
      });
    }
  }
  it("carte illisible → AUS", () => { schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(seitenDazu()).toBe(""); });
});

describe("② AN", () => {
  for (const p of PAKETE) {
    it(`${p.schluessel} : avant + CSS du paquet à la fin, une fois`, async () => {
      const k = { [p.schluessel]: "an", [DOSSIER]: "an" };
      karte(k);
      const css = regelnFuer(p.anker, p.zusatz).join("");
      expect(seitenDazu()).toBe(css);
      const jetzt = r(h(V2Stil));
      const { alt, setzen } = await vorher();
      setzen(() => k);
      const alt0 = r(h(alt));
      const ohneStil = (s) => s.replace(/^<style>/, "").replace(/<\/style>$/, "");
      expect(ohneStil(jetzt)).toBe(ohneStil(alt0) + css);   // contenu de <style> : non échappé
    });
    it(`${p.schluessel} : portée, jetons, unités`, () => {
      const regeln = regelnFuer(p.anker, p.zusatz);
      expect(regeln.length).toBeGreaterThanOrEqual(10);
      for (const x of regeln) {
        expect(inPortee(x, p.anker), x).toBe(true);
        expect(x, x).not.toMatch(/(?:^|[^\d.])(?:[02-9]|\d{2,}|1\.\d+)px/);
        expect(x).not.toMatch(/\(\?<[=!]/);
        expect(x).not.toMatch(/lage|v2mz|mein_zwilling/i);
        for (const m of x.matchAll(/font-size:([^;}]+)/g)) expect(m[1], x).toMatch(/^var\(--fs-[a-z0-9]+\)$/);
      }
    });
  }
  it("les paquets ne se recouvrent pas (un début d'ancre par paquet)", () => {
    const alle = PAKETE.flatMap((p) => p.anker);
    expect(new Set(alle).size).toBe(alle.length);
    for (const p of PAKETE) { expect(p.schluessel).toMatch(/^css:v2_[a-z_]+_1221$/); expect(p.seiten.length).toBeGreaterThanOrEqual(3); expect(p.seiten.length).toBeLessThanOrEqual(4); }
  });
});

describe("③ contre-épreuves", () => {
  it("AN ≠ avant", async () => {
    const k = { [PAKETE[0].schluessel]: "an" }; karte(k);
    const jetzt = r(h(V2Stil)); const { alt, setzen } = await vorher(); setzen(() => k);
    expect(jetzt).not.toBe(r(h(alt)));
  });
  it("un seitenDazu qui rend un espace AUS est vu", async () => {
    karte({}); const { alt, setzen } = await vorher(() => " "); setzen(() => ({}));
    expect(r(h(V2Stil))).not.toBe(r(h(alt)));
  });
  it("une règle hors portée est vue", () => {
    expect(inPortee(".v2e .v2e-karte{color:red}", PAKETE[0].anker)).toBe(false);
    expect(inPortee(regelnFuer(PAKETE[0].anker)[0], PAKETE[0].anker)).toBe(true);
  });
});
