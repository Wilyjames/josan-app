// ============================================================
//  12.11.2026 · km-kopfzahl (Team, /showroom) — la pastille du total des non-lus, à côté du chevron.
//
//  Relevé chef-preuves (sombre, chefin, base c502) : texte blanc sur l'or de --badge, 2,04:1 à 1280 et à 375.
//  En clair, le même blanc sur l'or plus foncé ne tient que 3,57:1. Sa voisine .badge a déjà été réglée par
//  KOMM-10 (kommRahmen.css) : en clair l'or descend vers la nuit sous le blanc, en sombre le texte prend
//  l'encre nuit. Le remède reprend ce motif à l'identique, pour .km-kopfzahl hors .urg (la variante rouge
//  est déjà réglée en sombre par KOMM-10, son fond n'est pas l'or).
//
//  Ce banc lit les jetons dans la feuille complète (src/styles.js) et les règles de kommRahmen.css, rejoue
//  la cascade de .km-kopfzahl par thème, et calcule le contraste WCAG. Rouge sur la base, vert sur la tête.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { css as FEUILLE } from "../../../styles.js";

const RAHMEN = readFileSync(new URL("../komm/kommRahmen.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
// l'écran seulement : les blocs @media print (papier blanc dans les deux thèmes) ne comptent pas
function ohneDruck(s) {
  let out = "", i = 0;
  for (;;) {
    const a = s.indexOf("@media print", i);
    if (a < 0) return out + s.slice(i);
    out += s.slice(i, a);
    let j = s.indexOf("{", a) + 1, tiefe = 1;
    while (tiefe && j < s.length) { if (s[j] === "{") tiefe++; else if (s[j] === "}") tiefe--; j++; }
    i = j;
  }
}
const ALLES = ohneDruck(FEUILLE.replace(/\/\*[\s\S]*?\*\//g, ""));

// jetons : la dernière déclaration qui vaut pour le thème gagne (ordre de la feuille)
function jeton(name, dunkel) {
  let w = null;
  for (const m of ALLES.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sels = m[1].split(",").map((s) => s.trim());
    const gilt = sels.some((s) => s === ":root" || (dunkel && s === "[data-theme=dark]"));
    if (!gilt) continue;
    const d = new RegExp("(?:^|;)\\s*" + name + "\\s*:\\s*([^;]+)").exec(m[2]);
    if (d) w = d[1].trim();
  }
  return w;
}
const TEAM = { "--tm-nacht": "#1B2537", "--tm-auf-nacht": "#FFFFFF" };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mix = (a, b, p) => a.map((v, i) => v * p + b[i] * (1 - p));
function farbe(expr, dunkel) {
  expr = expr.trim();
  if (/^#[0-9a-f]{6}$/i.test(expr)) return hex(expr);
  const v = /^var\((--[\w-]+)\)$/.exec(expr);
  if (v) {
    if (v[1] === "--badge") return mix(farbe(jeton("--akzent", dunkel), dunkel), farbe(jeton("--st-warn", dunkel), dunkel), 0.55);
    if (TEAM[v[1]]) return hex(TEAM[v[1]]);
    if (v[1] === "--crit") return farbe(jeton("--st-gefahr", dunkel), dunkel);
    return farbe(jeton(v[1], dunkel), dunkel);
  }
  const m = /^color-mix\(in srgb,(.+) (\d+)%,(.+)\)$/.exec(expr);
  if (m) return mix(farbe(m[1], dunkel), farbe(m[3], dunkel), Number(m[2]) / 100);
  throw new Error("couleur non lue : " + expr);
}
const L = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const [r, g, b] = c.map(f); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const kontrast = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// la cascade de .km-kopfzahl (hors .urg) dans kommRahmen.css : les règles qui la visent, par spécificité croissante puis ordre
function paar(dunkel) {
  let bg = null, fg = null, best = { bg: -1, fg: -1 };
  for (const m of RAHMEN.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const sel of m[1].split(",").map((s) => s.trim())) {
      if (!/\.km-kopfzahl(?!\.urg)/.test(sel) || /#chead/.test(sel) || /\.km-kopfzahl\.urg/.test(sel)) continue;
      if (/^html:not\(\[data-theme=dark\]\)/.test(sel) && dunkel) continue;
      if (/^\[data-theme=dark\]/.test(sel) && !dunkel) continue;
      if (sel.startsWith("[data-theme=dark]") === false && sel.startsWith("html:not") === false && !sel.startsWith("#komm-maquette")) continue;
      const spez = (sel.match(/#/g) || []).length * 100 + (sel.match(/\.|\[|:not|:is/g) || []).length;
      const b = /(?:^|;)\s*background\s*:\s*([^;]+)/.exec(m[2]), c = /(?:^|;)\s*color\s*:\s*([^;]+)/.exec(m[2]);
      if (b && spez >= best.bg) { bg = b[1]; best.bg = spez; }
      if (c && spez >= best.fg) { fg = c[1]; best.fg = spez; }
    }
  }
  return { bg, fg, k: kontrast(farbe(bg, dunkel), farbe(fg, dunkel)) };
}

describe("km-kopfzahl /showroom · le total des non-lus se lit (≥ 4,5:1) dans les deux thèmes", () => {
  it("① les jetons lus sont ceux du relevé (le banc mesure ce que mesure le navigateur : 2,04 en sombre sur la base)", () => {
    expect(jeton("--akzent", true)).toBe("#D4BC85");
    expect(jeton("--akzent", false)).toBe("#C9A44C");
  });
  it("② sombre : contraste ≥ 4,5", () => {
    const p = paar(true);
    expect(p.k, `${p.fg} sur ${p.bg} = ${p.k.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
  });
  it("③ clair : contraste ≥ 4,5", () => {
    const p = paar(false);
    expect(p.k, `${p.fg} sur ${p.bg} = ${p.k.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
  });
  it("④ même motif que .badge (KOMM-10) : jetons seulement, aucune couleur en dur, .urg intact", () => {
    const zeilen = RAHMEN.split("\n").filter((z) => /\.km-kopfzahl:not\(\.urg\)/.test(z));
    expect(zeilen.length).toBe(2);
    for (const z of zeilen) expect(z.replace(/var\([^)]*\)/g, "")).not.toMatch(/#[0-9a-f]{3,8}\b|\bwhite\b|rgba?\(/i);
    expect(RAHMEN).toMatch(/:is\(\.badge\.urg,\.rail \.rb \.c\[data-r\],\.event \.cal b,\.km-kopfzahl\.urg\)\{background:color-mix\(in srgb,var\(--crit\) 45%,var\(--tm-nacht\)\)\}/);
  });
});
