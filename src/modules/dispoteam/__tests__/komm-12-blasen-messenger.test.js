// ============================================================
//  09.11.2026 · Wilfrid (via A) : « l'intérieur des messages dans Team Mitarbeiter ou Team Dispo doit être EXACTEMENT comme WhatsApp ».
//  Bancs ciblés (classes, structure) — Dispo (kommRahmen.css §34) et MA (komm12-ma-premium.css §11) :
//   ① jetons clair ET sombre (envoyé vert clair / reçu blanc ; sombre #005c4b / #202c33) ; les bulles ne lisent que ces jetons ;
//   ② coins 8 px, queue sur le premier d'une suite, ombre légère, texte sombre ;
//   ③ heure et coches DANS la bulle en bas à droite, coche « lu » bleue ;
//   ④ réactions : pastille posée sur le bord, jamais une rangée ; citation à barre colorée ;
//   ⑤ vocal : sans carte ni légende « Sprachnachricht » ; séparateurs / bandeau discrets ; fond à motif doux ;
//   ⑥ la couche passe DEVANT les anciennes (spécificité) — MUTANT : la même règle sans l'id doublé perd contre l'ancienne en sombre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const D = readFileSync("src/modules/dispoteam/komm/kommRahmen.css", "utf8");
const DS = D.slice(D.indexOf("§34 · 09.11.2026"));
const M = readFileSync("src/lib/komm12-ma-premium.css", "utf8");
const MS = M.slice(M.indexOf("§11 · 09.11.2026"));
const K = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const regel = (css, sel) => { const i = css.indexOf(sel + "{"); return i < 0 ? "" : css.slice(i, css.indexOf("}", i)); };
/** spécificité (a,b,c) d'un sélecteur simple (sans :is/:not imbriqués complexes) */
function spez(sel) {
  const s = sel.replace(/::[\w-]+/g, "");
  const a = (s.match(/#[\w-]+/g) || []).length;
  const b = (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!not|is|has)[\w-]+/g) || []).length;
  const c = (s.match(/(^|[\s>+~])[a-z]+/gi) || []).length;
  return a * 1e4 + b * 1e2 + c;
}

describe("Team · l'intérieur des fils comme une messagerie", () => {
  it("① jetons clair et sombre, des deux côtés", () => {
    for (const css of [DS, MS]) {
      expect(css).toMatch(/--wa-ein:#fff;--wa-aus:#d9fdd3;--wa-tx:#111b21;--wa-meta:#667781;--wa-lu:#53bdeb/);
      expect(css).toMatch(/--wa-grund:#0b141a;[^}]*--wa-ein:#202c33;--wa-aus:#005c4b;--wa-tx:#e9edef/);
    }
    expect(DS).toContain("[data-theme=dark] #komm-maquette.teamapp{--wa-grund:#0b141a");
    expect(MS).toContain('[data-theme="dark"] .maapp{--wa-grund:#0b141a');
  });
  it("② bulle : reçue blanche, envoyée verte, coins 8 px, ombre légère, queue sur le premier d'une suite", () => {
    expect(regel(DS, "#komm-maquette#komm-maquette.teamapp #msgs .m .bub,[data-theme=dark] #komm-maquette#komm-maquette.teamapp #msgs .m .bub")).toContain("background:var(--wa-ein);background-image:none;color:var(--wa-tx);border:0;border-radius:8px;box-shadow:var(--wa-schatten)");
    expect(regel(DS, "#komm-maquette#komm-maquette.teamapp #msgs .m.me .bub,[data-theme=dark] #komm-maquette#komm-maquette.teamapp #msgs .m.me .bub")).toContain("background:var(--wa-aus)");
    expect(DS).toContain("#komm-maquette#komm-maquette.teamapp #msgs .m.first:not(.me) .bub::after{left:-8px;clip-path:polygon(100% 0,0 0,100% 100%)}");
    expect(DS).toContain("#komm-maquette#komm-maquette.teamapp #msgs .m.first.me .bub::after{right:-8px;background-color:var(--wa-aus);clip-path:polygon(0 0,100% 0,0 100%)}");
    expect(MS).toContain(".mx-bm:not(.me)>.mx-who+.mx-bb::after{content:\"\";position:absolute;top:0;left:-8px");
    expect(MS).toContain("background:var(--wa-aus);color:var(--wa-tx);border:0}");
  });
  it("③ heure et coches DANS la bulle, en bas à droite ; « lu » en bleu", () => {
    expect(regel(DS, "#komm-maquette#komm-maquette.teamapp #msgs .m .bub .meta,#komm-maquette#komm-maquette.teamapp #msgs .m.me .bub .meta")).toMatch(/^[^{]*\{float:right;display:inline-flex;align-items:center;gap:3px;position:relative;top:5px;margin:0 0 0 10px;font-size:11px/);
    expect(DS).toContain("#komm-maquette#komm-maquette.teamapp #msgs .m.me .bub .meta .read,#komm-maquette#komm-maquette.teamapp #msgs .m.me .bub .meta .read svg{color:var(--wa-lu)}");
    expect(MS).toContain(".mx-bm .mx-bb .mx-tm2{float:right;position:relative;top:5px;margin:0 0 0 10px;font-size:11px");
  });
  it("④ réactions en pastille sur le bord ; citation à barre colorée", () => {
    expect(regel(DS, "#komm-maquette#komm-maquette.teamapp #msgs .m .bub>.reacts")).toContain("position:absolute;bottom:-15px;left:8px;display:inline-flex");
    expect(DS).toContain("#komm-maquette#komm-maquette.teamapp #msgs .m.has-r{margin-bottom:14px}");
    expect(MS).toContain(">.rk-zeile:has(.rk-chip){align-self:flex-start;margin:-10px 0 0 10px;padding:1px 4px;gap:0;border-radius:999px");
    expect(regel(DS, "#komm-maquette#komm-maquette.teamapp #msgs .bub .km-zitat")).toContain("box-shadow:inset 4px 0 0 var(--wa-zitat-b)");
    expect(MS).toContain(".mx-bb .mx-zitat{margin:0 0 4px;padding:5px 8px 6px 10px;border:0;border-radius:6px;background:var(--wa-zitat-g);box-shadow:inset 4px 0 0 var(--wa-zitat-b)");
  });
  it("⑤ vocal sans carte ni légende ; séparateurs discrets ; fond à motif doux", () => {
    expect(DS).toContain("[data-kaudio-blase] .dta-blase{background:none;border:0;box-shadow:none;padding:0");
    expect(K).toContain('text: m.art === "audio" ? (m.audio ? "" : "🎤 " + tt("Sprachnachricht")) : ');
    expect(regel(DS, "#komm-maquette#komm-maquette.teamapp #msgs .daypill")).toContain("text-transform:none");
    expect(regel(DS, "#komm-maquette#komm-maquette.teamapp #msgs")).toContain("background-color:var(--wa-grund);background-image:radial-gradient(var(--wa-motiv)");
    expect(DS + MS).not.toMatch(/!important/);
  });
  it("⑥ la couche passe devant les anciennes ; MUTANT : sans l'id doublé, l'ancienne règle sombre gagnerait", () => {
    const neu = "#komm-maquette#komm-maquette.teamapp #msgs .m.me .bub";
    const alt = ["#komm-maquette.teamapp #msgs .m.me .bub", "[data-theme=dark] #komm-maquette.teamapp .m.me .bub", "[data-theme=dark] #komm-maquette.teamapp #msgs .m:not(.me) .bub"];
    for (const a of alt) expect(spez(neu), a).toBeGreaterThan(spez(a));
    const mutant = "#komm-maquette.teamapp #msgs .m.me .bub";
    expect(spez(mutant)).toBeLessThanOrEqual(Math.max(...alt.map(spez)));
    expect(D.indexOf("§34 · 09.11.2026")).toBeGreaterThan(D.indexOf("#komm-maquette.teamapp #msgs .m.me .bub{background:linear-gradient("));
  });
});
