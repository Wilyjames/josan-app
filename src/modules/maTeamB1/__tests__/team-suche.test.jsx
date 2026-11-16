// 09.11.2026 · FIX-TEAM — AUDIT DE PARITÉ G2 (A 00:35Z) : la recherche de la liste (ancien MaChat : TeamSuche + teamHeld.trifft).
//  ① sucheTrifft = trifft de l'ancien écran sur titre, aperçu et collègues ; minuscules, sans accents ; vide → tout ;
//  ② la liste porte le champ (avant les fils) ; ③ la règle de filtre s'applique aux fils ET à l'annuaire (source).
//  Sonde réelle : werkzeug/team-suche.cjs (dorian) → « fabian » : 14 → 3 fils (ses Baustellen) ; « zzzz » : « Nichts gefunden ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { sucheTrifft } from "../chatsZeilen.js";
import TeamChats from "../TeamChats.jsx";

const R = { id: "bau:k1", art: "bau", konvId: "k1", titel: "Kaiserslautern Hbf", vorschau: "Wetter soll passen", team: ["Fabian Nack"] };

describe("Team · recherche (G2)", () => {
  it("① titre, aperçu, collègues ; sans accents ; vide = tout", () => {
    expect(sucheTrifft("", R)).toBe(true);
    expect(sucheTrifft("KAISERS", R)).toBe(true);
    expect(sucheTrifft("wetter", R)).toBe(true);
    expect(sucheTrifft("fabian", R)).toBe(true);
    expect(sucheTrifft("fabian", { ...R, team: [] })).toBe(false);
    expect(sucheTrifft("qualitat", { titel: "Qualitätsstelle" })).toBe(true);
    expect(sucheTrifft("zzzz", R)).toBe(false);
  });
  it("② le champ de recherche est dans la liste, avant les fils", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={[R]} />);
    expect(h).toMatch(/<label class="mx-team-suche" data-anker="ma-team-b1.suche">.*<input type="search" placeholder="Baustelle, Kolleg:in oder Abteilung suchen" aria-label="Suchen" value=""\/>/);
    expect(h.indexOf("ma-team-b1.suche")).toBeLessThan(h.indexOf("Kaiserslautern Hbf"));
  });
  it("③ fils et annuaire filtrés par la même règle", () => {
    const src = readFileSync(new URL("../TeamChats.jsx", import.meta.url), "utf8");
    expect(src).toContain("zeilen.filter((r) => !r.archiviert && !r.leer && sucheTrifft(suche, r))");
    expect(src).toContain("verzeichnisZeilen(zeilen).filter((r) => sucheTrifft(suche, r))");
    expect(readFileSync(new URL("../chatsZeilen.js", import.meta.url), "utf8")).toContain('import { trifft } from "../chat/teamHeld.js";');
  });
  // RECETTE APRÈS-A (train 6bf370a757, 412, réel/vide, clair/sombre) : l'<input> mesurait 330×23 — le label fait 44, le champ
  // non. Il s'étire maintenant sur la hauteur du label (--mx-ziel) : sonde dorian 412 clair/sombre → 330×44.
  it("④ le champ tapable fait la cible tactile entière (44)", () => {
    const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
    const regel = (c) => (c.match(/\.maapp \.mx-team-suche>input\{[^}]*\}/) || [""])[0];
    expect(css).toMatch(/\.maapp \.mx-team-suche\{[^}]*height:var\(--mx-ziel\)/);
    expect(regel(css)).toContain("align-self:stretch");
    expect(regel(css.replace("min-width:0;align-self:stretch;", "min-width:0;"))).not.toContain("align-self:stretch");   // mutant
  });
});
