// ============================================================
//  M8.css-desktop · nuit 21.11.2026 — DEUX CONTRASTES DES ÉCRANS DU LOHN (couleur seule, OUI de M3).
//
//  Mesurés à l'écran (vite local, Administrator, 1280 × 800) :
//  ① Lohn & Gehalt › Abzüge, thème SOMBRE : la pastille « wartet auf Entscheidung »
//     (.kf-chip.amber) lit 2,44:1. LohnabzuegeTab pose l'encre claire AMBER_LESBAR en
//     ligne ; la règle sombre de .kf-chip.amber n'a pas le !important de sa jumelle
//     .wchip.amber : l'encre en ligne gagne sur le fond sombre de la pastille.
//  ② Lohn & Gehalt › Klärung, thème CLAIR : l'horodatage des bulles (.klr-zeit) lit
//     2,30:1 (C.slate2 sur le fond ambre de la question), 2,34:1 sur la réponse.
//  Banc STATIQUE : il lit la feuille (src/styles.js) et les sources, résout les jetons
//  dans chaque thème et mesure le rapport WCAG. Seuil 4,5:1.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { css } from "../styles.js";
import { AMBER_LESBAR } from "../modules/lohn/farben.js";
import { jetons, wert, aufloesen } from "./css-contraste-1112/_kontrast.js";

const SEUIL = 4.5;
const CARTE_SOMBRE = "#1B222D";
const hex = (h) => { const x = String(h).trim().replace("#", ""); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const lum = ([r, g, b]) => { const c = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** Un fond : #hex, ou rgba(r,g,b,a) posé sur `unter`. */
function fond(v, unter) {
  const s = String(v).trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return hex(s);
  const m = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/.exec(s);
  if (!m) throw new Error("fond non résolu par le banc : " + s);
  const a = Number(m[4]); const u = hex(unter);
  return [1, 2, 3].map((i, k) => Number(m[i]) * a + u[k] * (1 - a));
}
const T = jetons(css);

describe("M8 nuit · ① Abzüge, thème sombre : la pastille ambre garde son encre sombre", () => {
  const quelle = readFileSync(new URL("../modules/lohn/components/LohnabzuegeTab.jsx", import.meta.url), "utf8");
  const regel = wert(css, "[data-theme=dark] .kf-chip.amber", "color");
  const grund = wert(css, "[data-theme=dark] .kf-chip.amber", "background");
  it("témoin : l'écran pose bien AMBER_LESBAR en ligne sur .kf-chip.amber, et cette encre lit < 4,5:1 sur le fond sombre", () => {
    expect(quelle).toContain('className="kf-chip amber" style={{ color: AMBER_LESBAR }}');
    expect(ratio(hex(AMBER_LESBAR), hex(grund))).toBeLessThan(SEUIL);
  });
  it("la feuille ne force pas la cascade pour cela (aucun !important sur cette règle)", () => {
    expect(regel).not.toMatch(/!important/);
  });
  it("l'encre qui gagne en sombre lit ≥ 4,5:1 sur le fond de la pastille", () => {
    expect(regel, "la règle sombre de .kf-chip.amber").toBeTruthy();
    // Une encre posée en ligne bat `color` d'une règle sans !important ; le plafond de la feuille (99 !important,
    // p2.phasec-premium) interdit d'en ajouter un. `-webkit-text-fill-color`, que l'écran ne pose pas en ligne,
    // peint le texte à la place de `color` : c'est elle qui gagne quand la règle sombre la porte.
    const fuell = aufloesen(wert(css, "[data-theme=dark] .kf-chip.amber", "-webkit-text-fill-color"), T.dunkel);   // un jeton de la feuille (plafond des couleurs en dur)
    const gagne = fuell || (/!important/.test(regel) ? regel.replace(/\s*!important/, "") : AMBER_LESBAR);
    expect(ratio(hex(gagne), hex(grund))).toBeGreaterThanOrEqual(SEUIL);
  });
});

describe("M8 nuit · ② Klärung : l'horodatage des bulles se lit dans les deux thèmes", () => {
  const roh = wert(css, ".klr-zeit", "color");
  for (const art of ["frage", "antwort", "fertig"]) {
    it(`thème clair, bulle « ${art} » : ≥ 4,5:1`, () => {
      const encre = aufloesen(roh, T.hell); const bg = wert(css, `.klr-dialog.${art}`, "background");
      expect(ratio(hex(encre), fond(bg, "#FFFFFF"))).toBeGreaterThanOrEqual(SEUIL);
    });
    it(`thème sombre, bulle « ${art} » : ≥ 4,5:1`, () => {
      const encre = aufloesen(roh, T.dunkel); const bg = wert(css, `[data-theme=dark] .klr-dialog.${art}`, "background");
      expect(ratio(hex(encre), fond(bg, CARTE_SOMBRE))).toBeGreaterThanOrEqual(SEUIL);
    });
  }
});
