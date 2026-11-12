// MA-13 · 09.11.2026 — TEAM MA EN PLEIN ÉCRAN AU BUREAU (le propriétaire : « il faut également le vollbild modus »).
//  ① au bureau (≥ 1024), le geste existe dans la liste ET dans l'en-tête du fil ; il pose <html data-ma-team-voll> ;
//  ② Échap sort ; une feuille ouverte prend la touche d'abord (jamais de sortie surprise) ;
//  ③ le choix tient pour la session de l'onglet (sessionStorage), pas au-delà ;
//  ④ au téléphone (< 1024) : AUCUN bouton, AUCUN attribut — aucune régression possible ;
//  ⑤ en plein écran, « Anträge & Belege » est rendu DANS la colonne (l'en-tête de page est masqué) : pas d'impasse ;
//  ⑥ les règles de masquage et la grille d'une rangée vivent dans le GÉNÉRATEUR (src/styles/ma-app.js est fabriqué).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import TeamVollbildKnopf from "../TeamVollbild.jsx";
import AntraegeKnopf from "../AntraegeKnopf.jsx";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const m = (el) => renderToStaticMarkup(el);
// Pas d'environnement DOM ici (vite.config.js : aucun jsdom) : le vrai geste — le clic qui pose
// <html data-ma-team-voll>, Échap qui sort, la barre latérale qui s'efface — a sa SONDE RÉELLE :
// src/modules/maTeamB1/werkzeug/vollbild-team.cjs (app locale, Playwright).

describe("Team MA · Vollbild (bureau)", () => {
  it("① au bureau le geste existe, avec ses deux états ; au téléphone il n'existe pas", () => {
    const aus = m(<TeamVollbildKnopf bureau an={false} setzen={() => {}} />);
    expect(aus).toContain('data-anker="ma-team-b1.vollbild.an"');
    expect(aus).toContain('aria-pressed="false"');
    expect(aus).toContain('aria-label="Team im Vollbild"');
    expect(aus).toContain(">Vollbild<");
    const an = m(<TeamVollbildKnopf bureau an setzen={() => {}} />);
    expect(an).toContain('data-anker="ma-team-b1.vollbild.zurueck"');
    expect(an).toContain('aria-pressed="true"');
    expect(an).toContain('title="Vollbild verlassen · Esc"');
    expect(an).toContain(">Zurück<");
    // téléphone / tablette étroite : RIEN (aucune régression possible)
    expect(m(<TeamVollbildKnopf bureau={false} an setzen={() => {}} />)).toBe("");
  });
  it("② en plein écran « Anträge & Belege » est rendu DANS la colonne (l'en-tête de page est masqué) : pas d'impasse", () => {
    const inline = m(<AntraegeKnopf inline />);
    expect(inline).toContain('data-anker="ma-team-b1.antraege-voll"');
    expect(inline).toContain('data-anker="ma-team-b1.antraege"');
    expect(inline).toContain("Anträge &amp; Belege");
    // en Nur-Ansicht, une action impossible reste ABSENTE (règle viewAs), même en plein écran
    expect(m(<AntraegeKnopf inline nurLesen />)).toBe("");
  });
  it("③ le geste est posé dans la liste, dans Für dich/Gesendet ET dans les deux fils", () => {
    for (const f of ["TeamChats.jsx", "TeamKopf.jsx", "TeamFil.jsx", "DispoFaden.jsx"]) {
      expect(readFileSync(join(M, f), "utf8"), f).toMatch(/<TeamVollbildKnopf \{\.\.\.vb\}/);
    }
    // la tête de la colonne (barre + pilules) est un bloc : elle reste en place quand la liste défile
    for (const f of ["TeamChats.jsx", "TeamKopf.jsx"]) expect(readFileSync(join(M, f), "utf8"), f).toContain('className="mx-team-kopfblock"');
    // un seul état pour tout l'écran Team : TeamMaB1 l'ouvre une fois et le distribue
    const b1 = readFileSync(join(M, "TeamMaB1.jsx"), "utf8");
    expect(b1).toMatch(/const vb = useTeamVollbild\(\)/);
    expect((b1.match(/useTeamVollbild\(/g) || []).length).toBe(1);
  });
  it("④ la borne du plein écran est CELLE du deux-colonnes de Team (1024), et le choix tient pour la session de l'onglet", () => {
    const v = readFileSync(join(M, "useTeamVollbild.js"), "utf8");   // F22b : le hook a quitté TeamVollbild.jsx, mêmes attendus
    expect(v).toContain('const BUREAU = "(min-width: 1024px)"');
    expect(readFileSync(join(M, "TeamMaB1.jsx"), "utf8")).toContain('const BREIT = "(min-width: 1024px)"');
    expect(v).toContain("sessionStorage");
    expect(v).not.toContain("localStorage");   // le choix ne survit pas à l'onglet
    expect(v).toContain('const ATTR = "data-ma-team-voll"');
    // Échap : capture d'abord (une feuille ouverte prend la touche), puis sortie
    expect(v).toMatch(/addEventListener\("keydown", vorher, true\)/);
    expect(v).toMatch(/e\.defaultPrevented \|\| offen/);
  });
  it("⑤ les règles vivent dans le GÉNÉRATEUR, et la sortie fabriquée les porte", () => {
    const gen = readFileSync(join(M, "../../../scripts/maquette/palette-zu-modul.cjs"), "utf8");
    const aus = readFileSync(join(M, "../../styles/ma-app.js"), "utf8");
    for (const r of [
      "html[data-ma-team-voll] .maapp.maapp.maapp>:is(.mx-top,.mx-side,.bday-banner,.jd-knopf){display:none}",
      "html[data-ma-team-voll] .maapp:has(> .mx-side){padding-left:0}",
      "html[data-ma-team-voll] .maapp:has(.mx-team-dk){--mx-team-liste-b:clamp(320px,26vw,480px);grid-template-rows:minmax(0,1fr)}",
      "html[data-ma-team-voll] .maapp .macontent>.mx-team-dk{grid-row:1/2}",
    ]) { expect(gen, r).toContain(r); expect(aus, r).toContain(r); }
    expect(aus).toContain("FICHIER FABRIQUÉ");   // src/styles/ma-app.js : toute règle passe par le générateur
  });
});
