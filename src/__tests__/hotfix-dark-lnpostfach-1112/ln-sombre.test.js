// =============================================================================
// M2 · HOTFIX 12.11.2026 — Leistungsnachweis-Postfach (Wortlaut 266) en SOMBRE.
// Vu par le propriétaire en prod (c502a3e5b3) : le panneau `.lnp` gardait le fond
// CRÈME de la palette claire (C.paper #F6F4EE), sans règle sombre. Les onglets gris,
// la ligne des compteurs (déjà passée en --tinte) et les aides devenaient illisibles.
// Même défaut sur les autres écrans LN : boîtes de refus et d'avis claires (.ln-abl,
// .lnp-warn, .lnp-refus, .lnwb*, .lnwv*), panneau .lnwb crème.
//
// Lecture STATIQUE de la feuille compilée (src/styles.js → css) : aucun navigateur.
// Pour chaque cible, la cascade est rejouée sur les règles dont le sélecteur est
// EXACTEMENT la cible, nue ou précédée de [data-theme=dark] (spécificité, puis ordre).
// Les var(--…) sont résolues avec les jetons du thème concerné.
// =============================================================================
import { describe, it, expect } from "vitest";
import { css } from "../../styles.js";
import { DUNKEL_CSS } from "../../styles/dunkel.js";

// Les blocs @media print sont retirés : ils rendent les jetons CLAIRS pour l'impression, même sous
// [data-theme=dark], et ne parlent pas de l'écran.
function ohneDruck(t) {
  let aus = "", i = 0;
  for (const m of t.matchAll(/@media\s+print\s*\{/g)) {
    if (m.index < i) continue;
    aus += t.slice(i, m.index);
    let tiefe = 0, k = m.index + m[0].length - 1;
    for (; k < t.length; k++) { if (t[k] === "{") tiefe++; else if (t[k] === "}" && --tiefe === 0) break; }
    i = k + 1;
  }
  return aus + t.slice(i);
}
const flach = ohneDruck(css.replace(/\/\*[\s\S]*?\*\//g, ""));
const REGELN = [...flach.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m, i) => ({ sel: m[1].trim(), decl: m[2], i }));

function jetons(dunkel) {
  const t = {};
  const wurzel = dunkel ? /^(:root|html)?\[data-theme=dark\]$/ : /^:root$/;
  for (const r of REGELN) {
    if (!r.sel.split(",").some((s) => wurzel.test(s.trim()))) continue;
    for (const m of r.decl.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) t[m[1]] = m[2].trim();
  }
  return t;
}
const DUNKEL = jetons(true);
const HELL = jetons(false);

const spez = (s) => (s.match(/\[[^\]]*\]|\.[\w-]+|:[\w-]+/g) || []).length * 10 + (s.match(/(^|[\s>+~])[a-z][\w-]*/g) || []).length;
function wert(ziel, eigenschaften, dunkel) {
  let best = null;
  for (const r of REGELN) for (const s of r.sel.split(",").map((x) => x.trim())) {
    const passt = s === ziel || (dunkel && s === `[data-theme=dark] ${ziel}`);
    if (!passt) continue;
    for (const e of eigenschaften) {
      const m = r.decl.match(new RegExp(`(?:^|;|\\s)${e}\\s*:\\s*([^;]+)`));
      if (!m) continue;
      const k = [spez(s), r.i];
      if (!best || k[0] > best.k[0] || (k[0] === best.k[0] && k[1] >= best.k[1])) best = { k, v: m[1].replace(/!important/, "").trim() };
    }
  }
  return best ? best.v : null;
}
function aufloesen(v, dunkel, tiefe = 0) {
  if (v == null || tiefe > 6) return v;
  const m = v.match(/var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)/);
  if (!m) return v;
  const t = (dunkel ? DUNKEL : HELL)[m[1]] ?? HELL[m[1]] ?? m[2];
  return aufloesen(v.replace(m[0], t ?? ""), dunkel, tiefe + 1);
}
function farbe(v) {
  if (!v) return null;
  const h = v.match(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/);
  if (h) { const x = h[1].length === 3 ? h[1].split("").map((c) => c + c).join("") : h[1]; return [0, 2, 4].map((j) => parseInt(x.slice(j, j + 2), 16)).concat(1); }
  const r = v.match(/rgba?\(([^)]+)\)/);
  if (r) { const p = r[1].split(",").map((x) => parseFloat(x)); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  if (/\b(white)\b/.test(v)) return [255, 255, 255, 1];
  return null;
}
const mischen = (f, g) => (f[3] >= 1 ? f : [0, 1, 2].map((j) => f[j] * f[3] + g[j] * (1 - f[3])).concat(1));
const lum = ([r, g, b]) => [r, g, b].map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, j) => a + c * [0.2126, 0.7152, 0.0722][j], 0);
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const grund = (ziel, dunkel, unter) => {
  const f = farbe(aufloesen(wert(ziel, ["background-color", "background"], dunkel), dunkel));
  return f ? mischen(f, unter) : unter;
};

const SEITE_D = farbe(DUNKEL["--grund"]);
// Les panneaux et les boîtes de ces écrans : aucune ne doit rester claire en sombre.
const FLAECHEN = [".lnp", ".lnp-gruppe", ".lnp-zeile", ".lnp-pruefen", ".lnp-uebergang", ".lnp-warn", ".lnp-refus", ".lnp-v-pdf",
  ".ln-abl", ".lnwb", ".lnwb-tab", ".lnwb-refus", ".lnwv-warn", ".lnwv-refus"];
// Les textes posés sur le panneau .lnp : contraste AA (4,5:1).
const TEXTE_LNP = [".lnp-hinweis", ".lnp-zahl", ".lnp-zahl b", ".lnp-label", ".lnp-aufgabe", ".lnp-referenz", ".lnp-naechste", ".lnp-nr", ".lnp-titel",
  ".seg2 button", ".seg2 button.on"];
// Les textes du panneau .lnwb (LnwBearbeiten), sur ce panneau.
const TEXTE_LNWB = [".lnwb-kopf h4", ".lnwb-gruppe h5", ".lnwb-hinweis", ".lnwb-leer", ".lnwb-label", ".lnwb-grund", ".lnwb-warn"];
// Les textes des boîtes d'avis, sur leur propre fond.
const TEXTE_BOX = [".lnp-warn", ".lnp-refus", ".ln-abl", ".lnwb-refus", ".lnwv-warn", ".lnwv-refus"];

describe("hotfix-dark-lnpostfach · le Leistungsnachweis-Postfach et les écrans LN en sombre", () => {
  const panel = grund(".lnp", true, SEITE_D);

  it("① aucun fond clair : panneau .lnp et boîtes LN sombres (luminance < 0,1)", () => {
    const hell = FLAECHEN.map((z) => [z, lum(grund(z, true, panel))]).filter(([, l]) => l >= 0.1).map(([z, l]) => `${z} ${l.toFixed(2)}`);
    expect(hell).toEqual([]);
  });

  it("② textes et onglets du panneau .lnp : contraste AA ≥ 4,5:1 en sombre", () => {
    const schwach = [];
    for (const z of TEXTE_LNP) {
      const unter = z.startsWith(".seg2 button.on") ? grund(z, true, panel) : panel;
      const v = aufloesen(wert(z, ["color"], true), true);
      const f = farbe(v) || farbe(aufloesen("var(--tx-body)", true));
      const k = kontrast(mischen(f, unter), unter);
      if (k < 4.5) schwach.push(`${z} ${k.toFixed(2)}`);
    }
    expect(schwach).toEqual([]);
  });

  it("② bis textes du panneau .lnwb (LnwBearbeiten) : contraste AA ≥ 4,5:1 en sombre", () => {
    const lnwb = grund(".lnwb", true, SEITE_D);
    const schwach = TEXTE_LNWB.map((z) => [z, kontrast(farbe(aufloesen(wert(z, ["color"], true), true)) || farbe(DUNKEL["--tx-body"]), lnwb)])
      .filter(([, k]) => k < 4.5).map(([z, k]) => `${z} ${k.toFixed(2)}`);
    expect(schwach).toEqual([]);
  });

  it("③ boîtes d'avis et de refus : texte AA sur leur propre fond en sombre", () => {
    const schwach = [];
    for (const z of TEXTE_BOX) {
      const unter = grund(z, true, panel);
      const f = farbe(aufloesen(wert(z, ["color"], true), true)) || farbe(DUNKEL["--tx-body"]);
      const k = kontrast(mischen(f, unter), unter);
      if (k < 4.5) schwach.push(`${z} ${k.toFixed(2)}`);
    }
    expect(schwach).toEqual([]);
  });

  it("④ le CLAIR ne change pas : chaque règle de dunkel.js ne vise que [data-theme=dark], et le .lnp clair reste crème", () => {
    const regeln = [...DUNKEL_CSS.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{[^{}]*\}/g)].map((m) => m[1].trim());
    const nackt = regeln.flatMap((s) => s.split(",").map((x) => x.trim())).filter((s) => !s.startsWith("[data-theme=dark]"));
    expect(nackt).toEqual([]);
    expect(aufloesen(wert(".lnp", ["background"], false), false)).toBe("#F6F4EE");
    expect(aufloesen(wert(".ln-abl", ["background"], false), false)).toBe("#F5E5E3");
  });
});
