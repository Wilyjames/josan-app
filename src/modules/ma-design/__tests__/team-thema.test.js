// ============================================================
//  08.11.2026 · MA-DESIGN (A, C.rel-k4 buob) — le thème Team (team.png, mvzg) : sur l'écran Team, le héros,
//  « Anträge & Belege » (.mx-einr), les pastilles (.mx-ub, .mx-tseg i) et la pilule active lisent les jetons
//  --mx-team-* ; ailleurs, rien ne change (le héros de Heute reste --mx-nacht).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
const tok = readFileSync(new URL("../../../styles/ma-app-tokens.js", import.meta.url), "utf8");
const TEAM = '.maapp:is(:has(.mx-top[data-tab="chat"]),:has(.mx-top[data-tab="team"]))';
const regel = (sel) => { const i = css.indexOf(`${TEAM} ${sel}`); return i < 0 ? "" : css.slice(i, css.indexOf("}", i) + 1); };

describe("Team · les jetons --mx-team-* lus par la coque", () => {
  it("① héros, Anträge & Belege, pastilles, pilule active", () => {
    expect(regel(".mx-hero")).toMatch(/var\(--mx-team-held-b\),var\(--mx-team-held-a\)/);
    expect(regel(".mx-einr")).toMatch(/var\(--mx-team-aktion-a\),var\(--mx-team-aktion-b\)/);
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
});
