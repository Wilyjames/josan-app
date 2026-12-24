// ============================================================
//  M8.css-desktop · nuit 21.11.2026 — LE COMPTEUR « 0 / n gemessen » DU BANDEAU PLAN / IST.
//
//  Mesuré à l'écran (vite local, Administrator, 1280 × 800, thème clair) : sur une
//  semaine sans aucune mesure, le compteur s'écrit en or plein #B0893C sur la carte
//  blanche du bandeau : 3,24:1, sous le seuil de 4,5:1 (texte de 12 px).
//  L'encre était posée brute, en ligne ; sa voisine (« n / m gemessen », n > 0) passe
//  par kvFarbe. Le banc évalue l'encre du cas « 0 mesuré » telle qu'écrite dans App.jsx
//  et mesure le rapport WCAG sur la carte claire (#FFFFFF) et sur la carte sombre (#1B222D).
// ============================================================
import { describe, it, expect } from "vitest";
import { C } from "../styles/tokens.js";
import { appAllein } from "./_quelle.js";

const APP = appAllein().split("\n");
const hexRgb = (h) => { const x = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const lum = ([r, g, b]) => { const c = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function zweige(v) {
  const s = String(v).trim(); if (!s.startsWith("light-dark(")) return [s, s];
  const innen = s.slice("light-dark(".length, -1); let tiefe = 0;
  for (let i = 0; i < innen.length; i += 1) { if (innen[i] === "(") tiefe += 1; else if (innen[i] === ")") tiefe -= 1; else if (innen[i] === "," && tiefe === 0) return [innen.slice(0, i).trim(), innen.slice(i + 1).trim()]; }
  return [s, s];
}
function aufloesen(v) {
  const s = String(v).trim(); if (/^#[0-9a-f]{6}$/i.test(s)) return hexRgb(s);
  const m = /^color-mix\(in srgb,\s*(#[0-9a-f]{6})\s+(\d+(?:\.\d+)?)%,\s*(white|black)\)$/i.exec(s);
  if (m) { const p = Number(m[2]) / 100; const z = m[3].toLowerCase() === "white" ? 255 : 0; return hexRgb(m[1]).map((c) => Math.round(c * p + z * (1 - p))); }
  throw new Error("couleur non résolue par le banc : " + s);
}
/** La `kvFarbe` d'App.jsx, telle qu'écrite. */
function kvFarbe() {
  const z = APP.find((l) => /^const kvFarbe=/.test(l)); const m = /^const kvFarbe=(.*?);function Kpi/.exec(z);
  return new Function("CSS", `return (${m[1]});`)({ supports: () => true });
}
/** L'encre du compteur quand rien n'est mesuré : la branche « sinon » du style en ligne. */
function tinteOhneMessung() {
  const i = APP.findIndex((l) => l.includes("${zahlOderStrich(gemessen)} / ${zeilen.length} ${tt(\"gemessen\")}"));
  expect(i, "la ligne du compteur « gemessen »").toBeGreaterThan(0);
  const m = /style=\{\{color:gemessen\?kvFarbe\(C\.slate\):(.+?)\}\}>/.exec(APP[i - 1]);
  expect(m, "le style en ligne du compteur, une ligne plus haut").toBeTruthy();
  return new Function("kvFarbe", "C", `return (${m[1]});`)(kvFarbe(), C);
}

describe("M8 nuit · bandeau Plan / Ist : « 0 / n gemessen » se lit dans les deux thèmes", () => {
  it("témoin : l'or plein #B0893C lit moins de 4,5:1 sur la carte blanche", () => {
    expect(ratio(hexRgb("#B0893C"), hexRgb("#FFFFFF"))).toBeLessThan(4.5);
  });
  it("thème clair : ≥ 4,5:1 sur la carte blanche du bandeau", () => {
    expect(ratio(aufloesen(zweige(tinteOhneMessung())[0]), hexRgb("#FFFFFF"))).toBeGreaterThanOrEqual(4.5);
  });
  it("thème sombre : ≥ 4,5:1 sur la carte sombre du bandeau (#1B222D)", () => {
    expect(ratio(aufloesen(zweige(tinteOhneMessung())[1]), hexRgb("#1B222D"))).toBeGreaterThanOrEqual(4.5);
  });
});
