// ============================================================
//  K3/ecrans-2 tour 2 — LE CONTRASTE EN THÈME SOMBRE SE CALCULE, IL NE SE LIT
//  PAS DANS UNE CHAÎNE (relecture K3-t3, M3).
//
//  Le banc évalue la VRAIE `kvFarbe` d'App.jsx (et `lesbar` de
//  lib/farbeLesbar.js), résout la branche sombre de `light-dark(…)` — le
//  `color-mix(in srgb, X p%, white)` calculé en sRGB — et mesure le ratio WCAG
//  sur le fond de carte du thème sombre (#1B222D, le plus clair des fonds
//  sombres : styles.js). Seuil : 4,5:1. Le clair doit rester la couleur d'origine.
//
//  Puis les deux textes verts que la relecture a trouvés bruts (« bestätigt »
//  de l'écran Ist du Mitarbeiter, « nichts zu reparieren ») passent par kvFarbe.
//
//  Et le repli (mineur) : un navigateur sans `light-dark()` ignorerait la
//  déclaration en ligne et le texte prendrait la couleur héritée (une alerte
//  rouge deviendrait de l'encre) ; là, kvFarbe et lesbar rendent la couleur
//  d'origine.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { C } from "../styles/tokens.js";
import * as farbe from "../lib/farbeLesbar.js";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle().split("\n");
const FOND_SOMBRE = "#1B222D";

/** La `kvFarbe` d'App.jsx, évaluée telle qu'écrite (avec un `CSS` de banc). */
function kvFarbeAusApp(css) {
  const z = APP.find((l) => /^const kvFarbe=/.test(l));
  expect(z, "la définition de kvFarbe").toBeTruthy();
  const m = /^const kvFarbe=(.*?);function Kpi/.exec(z) || /^const kvFarbe=(.*?);\s*$/.exec(z);
  expect(m, "kvFarbe se lit seule sur sa ligne").toBeTruthy();
  return new Function("CSS", `return (${m[1]});`)(css);
}

// ---------- couleurs ----------
const hexRgb = (h) => { const x = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const lum = ([r, g, b]) => {
  const c = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Les deux arguments de premier niveau de `light-dark(a, b)` ; sinon la valeur seule, des deux côtés. */
function zweige(v) {
  const s = String(v).trim();
  if (!s.startsWith("light-dark(")) return [s, s];
  const innen = s.slice("light-dark(".length, -1);
  let tiefe = 0;
  for (let i = 0; i < innen.length; i += 1) {
    if (innen[i] === "(") tiefe += 1; else if (innen[i] === ")") tiefe -= 1;
    else if (innen[i] === "," && tiefe === 0) return [innen.slice(0, i).trim(), innen.slice(i + 1).trim()];
  }
  return [s, s];
}
/** Résout une couleur : #hex, ou color-mix(in srgb, #hex p%, white|black). */
function aufloesen(v) {
  const s = String(v).trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return hexRgb(s);
  const m = /^color-mix\(in srgb,\s*(#[0-9a-f]{6})\s+(\d+(?:\.\d+)?)%,\s*(white|black)\)$/i.exec(s);
  if (m) {
    const p = Number(m[2]) / 100; const z = m[3].toLowerCase() === "white" ? 255 : 0;
    return hexRgb(m[1]).map((c) => Math.round(c * p + z * (1 - p)));
  }
  throw new Error("couleur non résolue par le banc : " + s);
}
const imDunkeln = (v) => ratio(aufloesen(zweige(v)[1]), hexRgb(FOND_SOMBRE));

const TEXTFARBEN = ["green", "red", "amber", "slate"];
const MIT_CSS = { supports: () => true };

describe("M3 · kvFarbe et lesbar : ≥ 4,5:1 sur la carte sombre, inchangées en clair", () => {
  it("témoin : la couleur BRUTE ne suffit pas en sombre (sinon le banc ne prouverait rien)", () => {
    expect(imDunkeln(C.green)).toBeLessThan(4.5);
  });
  for (const n of TEXTFARBEN) {
    it(`kvFarbe(C.${n}) : clair = ${C[n]}, sombre ≥ 4,5:1`, () => {
      const v = kvFarbeAusApp(MIT_CSS)(C[n]);
      expect(zweige(v)[0]).toBe(C[n]);
      expect(imDunkeln(v)).toBeGreaterThanOrEqual(4.5);
    });
    it(`lesbar(C.${n}) (lib/farbeLesbar.js) : même règle`, () => {
      const v = farbe.lesbar(C[n]);
      expect(zweige(v)[0]).toBe(C[n]);
      expect(imDunkeln(v)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe("M3 · les deux verts trouvés bruts passent par kvFarbe", () => {
  const zeile = (wort) => APP.find((l) => l.includes(`{tt("${wort}")}`) && /C\.green/.test(l));
  it("« bestätigt » (écran Ist du Mitarbeiter, à côté de « abgelehnt »)", () => {
    const z = zeile("bestätigt");
    expect(z).toBeTruthy();
    expect(z).toMatch(/style=\{\{color:kvFarbe\(C\.green\),fontWeight:800\}\}>\{tt\("bestätigt"\)\}/);
  });
  it("« nichts zu reparieren »", () => {
    const z = zeile("nichts zu reparieren");
    expect(z).toBeTruthy();
    expect(z).toMatch(/style=\{\{color:kvFarbe\(C\.green\)\}\}>\{tt\("nichts zu reparieren"\)\}/);
  });
  it("plus aucun texte en couleur d'état BRUTE (green, red, amber) dans un style en ligne de texte", () => {
    // Les séries de graphiques (`color:` d'un objet de série) et les fonds en ligne ne sont pas du texte sur la carte.
    const brut = APP.map((l, i) => [i + 1, l]).filter(([, l]) => /style=\{\{color:C\.(green|red|amber)\b/.test(l));
    expect(brut.map(([n]) => n)).toEqual([]);
  });
});

describe("mineur · un navigateur sans light-dark() garde la couleur d'origine", () => {
  const alt = globalThis.CSS;
  afterEach(() => { globalThis.CSS = alt; });
  it("kvFarbe (App.jsx) : sans light-dark, la couleur brute ; avec, light-dark", () => {
    expect(kvFarbeAusApp({ supports: () => false })(C.red)).toBe(C.red);
    expect(kvFarbeAusApp(MIT_CSS)(C.red)).toMatch(/^light-dark\(/);
    expect(kvFarbeAusApp(undefined)(C.red), "sans CSS (rendu serveur, banc) : light-dark").toMatch(/^light-dark\(/);
  });
  it("lib/farbeLesbar.js : même repli pour les trois formes", () => {
    globalThis.CSS = { supports: () => false };
    for (const f of [farbe.lesbar, farbe.lesbarTinte, farbe.lesbarAufHell]) expect(f(C.red)).toBe(C.red);
    globalThis.CSS = MIT_CSS;
    for (const f of [farbe.lesbar, farbe.lesbarTinte, farbe.lesbarAufHell]) expect(f(C.red)).toMatch(/^light-dark\(/);
  });
});
