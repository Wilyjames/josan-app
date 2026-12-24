// ============================================================
//  08.11 · MA-DESIGN-2b (A 09:55Z) — CONTRASTE EN SOMBRE des avatars de Plan (.mx-av.mx-q-av0…4), ≥ 4,5:1, lu des
//  jetons : en sombre l'initiale est `--flaeche` (styles.js, bloc [data-theme=dark]), le fond la variante Nacht de
//  maDesign2/stil.js (hex seulement dans tokens.js). Mesuré à l'écran (Plan KW 46, 390, sombre) : MA-15 3,02 → 6,02 ;
//  MA-17 4,68 → 5,87 ; MA-14 5,84 ; MA-16 5,70 ; MA-18 6,10.
//  Mutants tués : MA-15 remis sur le vert d'équipe de 1b (#087A60, réglé pour du blanc) ; MA-14 remis sur la couleur
//  claire de l'image (#576CD7) en sombre.
//  (Banc propre à 2b : kontrast-dunkel.test.js est le fichier de 1b.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";
import { C } from "../../../styles/tokens.js";

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const stylesJs = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
// le fond sombre peut passer par un jeton (KOMM : --flaeche:var(--hd-nacht-1)) : on le résout jusqu'au hex
const aufloesen = (v) => { const m = /^var\((--[a-z0-9-]+)\)$/.exec(v); return m ? aufloesen(new RegExp(`${m[1]}:(#[0-9A-Fa-f]{6}|var\\(--[a-z0-9-]+\\))`).exec(stylesJs)[1]) : v; };
const INITIALE = aufloesen(/\[data-theme=dark\]\{[\s\S]*?--flaeche:(#[0-9A-Fa-f]{6}|var\(--[a-z0-9-]+\))/.exec(stylesJs)[1]);

/** Le fond de chaque classe d'avatar EN SOMBRE : la classe → sa variable → la valeur du bloc sombre de MQ2_CSS. */
const dunkelFond = (css) => {
  const dunkel = (css.match(/html\[data-theme="dark"\] \.maapp\{([^}]*)\}/) || [])[1] || "";
  const out = {};
  for (let k = 0; k < 5; k++) {
    const v = (new RegExp(`\\.mx-av\\.mx-q-av${k}\\{background:var\\((--[a-z0-9-]+)\\)\\}`).exec(css) || [])[1];
    const w = v && (new RegExp(`${v}:([^;]+)`).exec(dunkel) || [])[1];
    out[k] = w ? w.trim() : null;
  }
  return out;
};

describe("MA-DESIGN-2b · avatars de Plan en sombre ≥ 4,5:1", () => {
  it("chaque avatar a une variante Nacht (hex de tokens.js) lisible sous l'initiale sombre", () => {
    expect(INITIALE).toMatch(/^#[0-9A-F]{6}$/i);
    const f = dunkelFond(MQ2_CSS);
    for (const [k, hex] of Object.entries(f)) {
      expect(hex, `av${k}`).toMatch(/^#[0-9A-F]{6}$/i);
      expect(Object.values(C)).toContain(hex);
      expect(kontrast(hex, INITIALE), `av${k} ${hex}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("mutants : le vert d'équipe de 1b pour MA-15, ou la couleur claire de MA-14 en sombre → rouge", () => {
    const m1 = MQ2_CSS.replace(`--mx-av-ma15:${C.teamMa15Nacht}`, "--mx-av-ma15:#087A60");
    expect(m1).not.toBe(MQ2_CSS);
    expect(kontrast(dunkelFond(m1)[0], INITIALE)).toBeLessThan(4.5);
    const m2 = MQ2_CSS.replace(`--mx-team-ma14:${C.teamMa14Nacht}`, `--mx-team-ma14:${C.teamMa14}`);
    expect(m2).not.toBe(MQ2_CSS);
    expect(kontrast(dunkelFond(m2)[4], INITIALE)).toBeLessThan(4.5);
  });
});

describe("avatars de Plan en clair (24.12) : l'initiale blanche sur la couleur foncée par l'ombre intérieure", () => {
  const TINTE = /--tinte:(#[0-9A-Fa-f]{6})/.exec(readFileSync(new URL("../../../styles/ma-app-tokens.js", import.meta.url), "utf8"))[1];
  const misch = (a, b, teil) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - teil) + parseInt(b.slice(i, i + 2), 16) * teil).toString(16).padStart(2, "0")).join("");
  it("le violet : 4,5 au moins ; avec l'ancienne ombre de 25 % il restait dessous", () => {
    const teil = +/\.mx-av\.mx-q-av1\{box-shadow:[^}]*var\(--tinte\) (\d+)%/.exec(MQ2_CSS)[1] / 100;
    expect(kontrast(misch(C.teamMa16, TINTE, teil), "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(misch(C.teamMa16, TINTE, 0.25), "#ffffff")).toBeLessThan(4.5);
  });
});
