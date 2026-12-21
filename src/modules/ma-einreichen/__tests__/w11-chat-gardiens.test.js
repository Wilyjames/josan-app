// =============================================================================
//  W11 · 12.11.2026 (M2 pour M3) — GARDIENS de la feuille « Neue Nachricht ».
//  Le wagon W11 a prouvé que les trois défauts de l'audit n'existent pas
//  (RAPPORT-m3-css-chat-cls-1112.md §B.5–§B.7). Ces bancs, VERTS, gardent ce qui
//  le prouve, pour qu'une régression ne le fasse pas revenir :
//   ① le voile garde son jeton --c2-scrim (38 % clair, 72 % sombre) ;
//   ② l'en-tête collant .mx-sh-h a un fond OPAQUE (hérité de la feuille, dont le
//      fond est --flaeche, un hex plein dans les deux thèmes) ;
//   ③ la photo d'avatar .mx-cav-bild remplit sa pastille (object-fit:cover, 100 %),
//      la pastille coupe (overflow:hidden), et la feuille de style est injectée.
//  Lecture des sources seulement : aucun navigateur, aucun réseau. Chaque gardien
//  est aussi essayé sur une source MUTÉE : il doit la refuser (sinon il ne garde rien).
// =============================================================================
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";

const lire = (p) => readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8");
const HOTE = lire("modules/ma-einreichen/ma-c2-host.css");
const PALETTE = lire("styles/ma-app.js");
const STYLES = lire("styles.js");
const TOKENS = lire("styles/tokens.js");
const PREMIUM = lire("lib/komm12-ma-premium.css");
const PREMIUM_JS = lire("lib/komm12MaPremium.js");
const MAIN = lire("main.jsx");

/** Déclarations d'une règle dont le sélecteur est exactement `sel` (sans les commentaires). */
function regel(css, sel) {
  const ohne = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const i = ohne.indexOf(sel + "{");
  if (i < 0) return null;
  const a = i + sel.length + 1;
  return ohne.slice(a, ohne.indexOf("}", a));
}
const hat = (decl, prop, wert) => !!decl && decl.split(";").map((x) => x.trim()).includes(`${prop}:${wert}`);
const hexVoll = (v) => /^#[0-9a-fA-F]{6}$/.test(v);

// ① ---------------------------------------------------------------- le voile
function scrimGarde(css) {
  return hat(regel(css, ".maapp .ma-c2-hote"), "--c2-scrim", "38%")
    && hat(regel(css, "[data-theme=dark] .maapp .ma-c2-hote"), "--c2-scrim", "72%")
    && hat(regel(css, ".maapp .ma-c2-hote .mx-scrim"), "background", "color-mix(in srgb,var(--mx-nacht) var(--c2-scrim),transparent)");
}
// ② --------------------------------------------------- l'en-tête collant opaque
function flaecheOpak() {
  const hell = (TOKENS.match(/\bcard:"([^"]+)"/) || [])[1];
  const dunkel = [...STYLES.matchAll(/--flaeche:([^;]+);/g)].map((m) => m[1].trim()).filter((v) => !v.startsWith("${"));
  return { hell, dunkel, ok: hexVoll(hell || "") && dunkel.length > 0 && dunkel.every(hexVoll) && /--flaeche:\$\{C\.card\}/.test(STYLES) };
}
function kopfGarde(hote, palette) {
  const kopf = regel(hote, ".maapp .ma-c2-hote .mx-sh-b>.mx-sh-h");
  const blatt = regel(palette.replace(/\\n/g, "\n"), ".maapp .mx-sheet") || regel(palette, ".mx-sheet");
  return hat(kopf, "position", "sticky") && hat(kopf, "background", "inherit") && !!blatt && /background:var\(--flaeche\)/.test(blatt);
}
// ③ ------------------------------------------------------------ la photo
function bildGarde(css) {
  const bild = regel(css, ".maapp.maapp .mx-cav>.mx-cav-bild");
  const rond = regel(css, ".maapp.maapp .mx-cav:has(>.mx-cav-bild)");
  return hat(bild, "width", "100%") && hat(bild, "height", "100%") && hat(bild, "object-fit", "cover") && hat(rond, "overflow", "hidden");
}

describe("① le voile garde son jeton --c2-scrim", () => {
  it("38 % clair, 72 % sombre, et le voile le lit", () => { expect(scrimGarde(HOTE)).toBe(true); });
  it("le gardien refuse un voile sans jeton (mutation)", () => {
    expect(scrimGarde(HOTE.replace("{--c2-scrim:72%}", "{--c2-scrim:0%}"))).toBe(false);
    expect(scrimGarde(HOTE.replace("var(--c2-scrim)", "0%"))).toBe(false);
  });
});

describe("② l'en-tête collant .mx-sh-h a un fond opaque", () => {
  it("--flaeche est un hex plein en clair et en sombre", () => {
    const f = flaecheOpak();
    expect(f.hell).toBe("#FFFFFF");
    expect(f.ok).toBe(true);
  });
  it(".mx-sh-h collant hérite du fond de la feuille, qui est --flaeche", () => { expect(kopfGarde(HOTE, PALETTE)).toBe(true); });
  it("le gardien refuse un en-tête transparent (mutation)", () => {
    expect(kopfGarde(HOTE.replace("z-index:1;background:inherit;", "z-index:1;background:transparent;"), PALETTE)).toBe(false);
  });
});

describe("③ la photo d'avatar remplit sa pastille", () => {
  it("object-fit:cover, 100 % × 100 %, pastille overflow:hidden", () => { expect(bildGarde(PREMIUM)).toBe(true); });
  it("la feuille est injectée sans condition (main.jsx → komm12MaPremium.js → la feuille)", () => {
    expect(MAIN).toContain('import "./lib/komm12MaPremium.js";');
    expect(PREMIUM_JS).toContain('import css from "./komm12-ma-premium.css?inline";');
  });
  it("le gardien refuse une photo sans object-fit (mutation)", () => {
    expect(bildGarde(PREMIUM.replace("object-fit:cover;", ""))).toBe(false);
  });
});
