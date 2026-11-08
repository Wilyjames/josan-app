// ============================================================
//  08.11.2026 · MA-DESIGN (A 09:46Z : C1 C.rel-css, B3 6ejq, jbnn) — CONTRASTE EN SOMBRE, ≥ 4,5:1, lu des jetons :
//  ① l'or tief bascule sur l'or clair (« Zum Plan », codes de la bande semaine, « Im Profil ansehen », « 150 SA »,
//     « vorbei », liens or de B3) : sur la carte sombre (--card) ET sur la nuit (--mx-nacht) ;
//  ② les pastilles de la barre (.mx-bdg, fond --st-gefahr ou or) écrivent en nuit ;
//  ③ Team : chaque aplat vert qui porte du blanc (compteurs, « Anträge & Belege », héros) tient ≥ 4,5:1 ;
//  ④ (A 09:55Z) « Neue Benachrichtigung » (.nbell-ruf-k) : or clair dans la coque en sombre, 2,6 → 9,3:1 à l'écran ;
//  ⑤ (A 09:59Z) avatars des Kontakte (MaHeute.jsx AV_FARBE, fonds --lila / --st-info / --st-ok / --st-warn, clairs en sombre) :
//     initiale en nuit (.mx-av-f), « 14 » 1,95 → 9,15 et « 17 » 1,88 → 9,49:1 à l'écran ;
//  ⑥ (C.rel-cets, mineur) la CASCADE : dans la feuille assemblée (QUALITAET_CSS, ordre d'injection), aucune règle placée
//     après les nôtres ne réécrit ces couleurs — une surcharge plus loin rougit (mutant : une règle ajoutée en fin).
//  Mesuré à l'écran (sonde de contraste, 390 px, Heute 06:40 et Plan) : 3,1–3,6 → ≈ 9:1.
//  Mutants tués : la bascule sombre de --mx-gold-tief retirée (①) ; .mx-bdg sans couleur sombre (②) ; un vert clair
//  de l'image remis en sombre, p. ex. --mx-team-zahl:#1FD66A (③) ; la règle sombre de .nbell-ruf-k retirée (④) ;
//  la classe .mx-av-f retirée des avatars colorés, ou sa règle sombre retirée (⑤).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_TOKENS_CSS as ROH } from "../../../styles/ma-app-tokens.js";
import { jetonsAufgeloest } from "./jetonsAufloesen.js";
// La coque lit par var() les valeurs déjà déclarées une fois (digue wortlaut-444) : on les juge en valeurs.
const MA_APP_TOKENS_CSS = jetonsAufgeloest(ROH);
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { C } from "../../../styles/tokens.js";
import { QUALITAET_CSS } from "../../../styles/qualitaet.js";

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const block = (css, kopf) => { const i = css.indexOf(kopf + "{"); return i < 0 ? "" : css.slice(i, css.indexOf("}", i)); };
const wert = (b, n) => { const m = new RegExp(`${n}:([^;\\n}]+)`).exec(b); return m ? m[1].trim() : null; };

const dunkel = block(MA_APP_TOKENS_CSS, '[data-theme="dark"] .maapp');
const basis = MA_APP_TOKENS_CSS.split('[data-theme="dark"] .maapp')[0];
const aufloesen = (v) => { const m = /^var\((--[a-z0-9-]+)\)$/.exec(v || ""); return m ? (wert(basis, m[1]) || "").replace(/^\$\{C\.(\w+)\}$/, (_, k) => C[k]) : v; };
// Les fonds sombres : la carte de la maison en sombre (styles.js, bloc [data-theme=dark]) et la nuit de la coque.
const stylesJs = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");
// le fond sombre peut passer par un jeton (hex-digue / KOMM : --card:var(--hd-nacht-1)) : on le résout jusqu'au hex (2c)
const hexAus = (v) => { const m = /^var\((--[a-z0-9-]+)\)$/.exec(v); return m ? hexAus(new RegExp(`${m[1]}:(#[0-9A-Fa-f]{6}|var\\(--[a-z0-9-]+\\))`).exec(stylesJs)[1]) : v; };
const KARTE = hexAus(/\[data-theme=dark\]\{[\s\S]*?--card:(#[0-9A-Fa-f]{6}|var\(--[a-z0-9-]+\))/.exec(stylesJs)[1]);
const NACHT = wert(MA_APP_TOKENS_CSS.split("/* ---------- TOUT CORRIGER")[1], "--mx-nacht");

describe("Contraste en sombre, lu des jetons", () => {
  it("① --mx-gold-tief bascule sur l'or clair : ≥ 4,5:1 sur la carte sombre et sur la nuit", () => {
    const gold = aufloesen(wert(dunkel, "--mx-gold-tief"));
    expect(gold).toMatch(/^#[0-9A-F]{6}$/i);
    expect(kontrast(gold, KARTE)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(gold, NACHT)).toBeGreaterThanOrEqual(4.5);
    // l'or tief du clair, lui, n'y tient pas : c'est bien la bascule qui porte le contraste
    expect(kontrast(C.primDeep, KARTE)).toBeLessThan(4.5);
  });
  it("② les pastilles de la barre écrivent en nuit, ≥ 4,5:1 sur l'or clair", () => {
    expect(MA_APP_CSS).toContain('[data-theme="dark"] .maapp .mx-bdg{color:var(--mx-nacht)}');
    expect(kontrast(NACHT, C.primSoft)).toBeGreaterThanOrEqual(4.5);
  });
  it("③ Team : chaque aplat vert sous du blanc tient ≥ 4,5:1 en sombre", () => {
    const team = MA_APP_TOKENS_CSS.split("/* ---------- TOUT CORRIGER")[1];
    for (const n of ["--mx-team-held-a", "--mx-team-held-b", "--mx-team-zahl", "--mx-team-neu", "--mx-team-aktion-a", "--mx-team-aktion-b"]) {
      const v = wert(dunkel, n) || wert(team, n);
      expect(kontrast(v, "#FFFFFF"), n).toBeGreaterThanOrEqual(4.5);
    }
    expect(kontrast(wert(team, "--mx-team-pille-aktiv"), wert(team, "--mx-team-held-a"))).toBeGreaterThanOrEqual(4.5);
  });
  it("④ « Neue Benachrichtigung » en sombre : l'or clair, ≥ 4,5:1 sur la carte sombre et sur la nuit", () => {
    expect(MA_APP_CSS).toContain('[data-theme="dark"] .maapp .nbell-ruf-k{color:var(--ma-gold-hell)}');
    expect(kontrast(C.primSoft, KARTE)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(C.primSoft, NACHT)).toBeGreaterThanOrEqual(4.5);
  });
  it("⑤ avatars colorés des Kontakte : initiale en nuit en sombre, ≥ 4,5:1 sur --lila sombre", () => {
    expect(MA_APP_CSS).toContain('[data-theme="dark"] .maapp .mx-av.mx-av-f{color:var(--mx-nacht)}');
    const heute = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    expect(heute).toContain('className={AV_FARBE[i] ? "mx-av sm mx-av-f" : "mx-av sm"}');
    const lila = /\[data-theme=dark\]\{--lila:(#[0-9A-Fa-f]{6})/.exec(stylesJs)[1];
    expect(kontrast(NACHT, lila)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast("#FFFFFF", lila)).toBeLessThan(4.5);   // le blanc d'avant n'y tenait pas
  });
  it("⑥ la cascade : rien, plus loin dans la feuille assemblée, ne réécrit ces couleurs", () => {
    const css = QUALITAET_CSS;
    const nachRegel = (regel) => { const i = css.lastIndexOf(regel); expect(i, regel).toBeGreaterThan(-1); return css.slice(i + regel.length); };
    // --mx-gold-tief : aucune affectation après le bloc sombre de ma-app-tokens
    expect(nachRegel(block(ROH, '[data-theme="dark"] .maapp'))).not.toMatch(/--mx-gold-tief\s*:/);
    for (const [regel, sel] of [
      ['[data-theme="dark"] .maapp .mx-bdg{color:var(--mx-nacht)}', "\\.mx-bdg"],
      ['[data-theme="dark"] .maapp .nbell-ruf-k{color:var(--ma-gold-hell)}', "\\.nbell-ruf-k"],
      ['[data-theme="dark"] .maapp .mx-av.mx-av-f{color:var(--mx-nacht)}', "\\.mx-av"],
    ]) expect(nachRegel(regel), regel).not.toMatch(new RegExp(`${sel}[^{}]*\\{(?:[^}]*;)?\\s*color\\s*:`));
  });
});
