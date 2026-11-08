// ============================================================
//  08.11.2026 · MA-DESIGN (A, C.rel-k4 buob) — le thème Team (team.png, mvzg) : sur l'écran Team, le héros,
//  « Anträge & Belege » (.mx-einr), les pastilles (.mx-ub, .mx-tseg i) et la pilule active lisent les jetons
//  --mx-team-* ; ailleurs, rien ne change (le héros de Heute reste --mx-nacht).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_TOKENS_CSS as ROH } from "../../../styles/ma-app-tokens.js";
import { jetonsAufgeloest } from "./jetonsAufloesen.js";
// La coque lit par var() les valeurs déjà déclarées une fois (digue wortlaut-444) : on les juge en valeurs.
const MA_APP_TOKENS_CSS = jetonsAufgeloest(ROH);

const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
const tok = readFileSync(new URL("../../../styles/ma-app-tokens.js", import.meta.url), "utf8");
const TEAM = '.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"]))';
const regel = (sel) => { const i = css.indexOf(`${TEAM} ${sel}`); return i < 0 ? "" : css.slice(i, css.indexOf("}", i) + 1); };

describe("Team · les jetons --mx-team-* lus par la coque", () => {
  it("① héros, Anträge & Belege, pastilles, pilule active", () => {
    // A 10:03Z : foncé en haut à gauche — le dégradé 135° held-a → held-b de team.png ; « Anträge » 180° aktion-a → aktion-b
    // (A 14:38Z / 14:55Z : rétablis, chacun déclaré une fois en jeton, ma-app-tokens.js).
    expect(regel(".mx-hero")).toMatch(/background:var\(--mx-grad-team-held\);/);
    expect(tok).toContain("--mx-grad-team-held:linear-gradient(135deg,var(--mx-team-held-a),var(--mx-team-held-b));");
    expect(regel(".mx-einr")).toMatch(/background:var\(--mx-grad-team-aktion\);/);
    expect(tok).toContain("--mx-grad-team-aktion:linear-gradient(180deg,var(--mx-team-aktion-a),var(--mx-team-aktion-b));");   // aktion-a en haut
    expect(regel(".mx-ub")).toMatch(/background:var\(--mx-team-zahl\)/);
    expect(regel(".mx-ub.mx-neu")).toMatch(/var\(--mx-team-neu\)/);
    expect(regel('.mx-tseg button[aria-pressed="true"]')).toMatch(/var\(--mx-team-pille-aktiv\)/);
    for (const j of ["held-a", "held-b", "aktion-a", "aktion-b", "zahl", "neu", "pille-aktiv"]) expect(tok).toMatch(new RegExp(`--mx-team-${j}:#[0-9A-F]{6}`));
    // .mx-team : le crochet de B1 sur sa page Team.
    expect(css).toContain(".maapp .mx-team .mx-hero{");
  });
  it("② hors Team, le héros reste celui de la nuit", () => {
    expect(css).toMatch(/\n\.maapp \.mx-hero\{[^}]*background:var\(--mx-nacht\)/);
  });
  it("③ Team en clair (A 10:03Z, C.rel-k4 c8ka, team.png) : page blanche, pilule grise, bleu et rouge vifs, heure, icônes pleines", () => {
    const L = 'html:not([data-theme="dark"]) .maapp';
    expect(css).toContain(`${L}:has(.mx-team){--grund:var(--mx-team-seite)}`);
    expect(css).toContain(`${L} .mx-team{--st-info:var(--mx-team-push);--st-gefahr:var(--mx-team-rot)}`);
    expect(css).toContain(`${L} .mx-team .mx-tseg button:not([aria-pressed="true"]){background:var(--mx-team-pille)}`);
    expect(css).toContain(`${L} .mx-team .mx-trow .mx-l1 small.mx-team-neu{color:var(--mx-team-zeit)}`);
    expect(css).toContain(".maapp .mx-team .mx-cav svg{fill:currentColor;stroke:none}");
    for (const [j, hex] of [["seite", "#FFFFFF"], ["pille", "#F1F2F6"], ["push", "#1472E9"], ["rot", "#EB003A"], ["zeit", "#228742"]]) expect(MA_APP_TOKENS_CSS).toContain(`--mx-team-${j}:${hex};`);
  });
  it("④ Team en clair : l'heure non lue et « Einschalten » ≥ 4,5:1 sur blanc (A 10:12Z, couleur de l'image assombrie)", () => {
    const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const k = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const w = (n) => (new RegExp(`--mx-team-${n}:(#[0-9A-F]{6});`, "i").exec(MA_APP_TOKENS_CSS) || [])[1];
    expect(k(w("zeit"), w("seite"))).toBeGreaterThanOrEqual(4.5);    // l'heure, texte sur la page blanche
    expect(k(w("push"), "#FFFFFF")).toBeGreaterThanOrEqual(4.5);    // « Einschalten », texte blanc sur le bouton
    // les couleurs de l'image n'y tenaient pas
    expect(k("#2DB257", "#FFFFFF")).toBeLessThan(4.5);
    expect(k("#1F7AEC", "#FFFFFF")).toBeLessThan(4.5);
  });
});
