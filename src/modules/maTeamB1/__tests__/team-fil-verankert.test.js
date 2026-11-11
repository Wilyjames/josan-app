// 09.11.2026 · FIX-TEAM (prod, données réelles) — le fil ouvert de Team (TeamFil, .mx-team-fil) :
//  ① .macontent devient une colonne flex sans réserve (comme le fil Dispo) → la saisie est collée à la barre d'onglets ;
//  ② le fil prend la hauteur restante et fait défiler SES messages (flex:1 1 0 ; min-height:0) — sinon, à 360×640,
//     un fil de 3 messages poussait la saisie SOUS la barre ;
//  ③ la bande Josan de fin de page se tait dans un fil ouvert (elle se posait sous la saisie) ;
//  ④ ces règles viennent du générateur (palette-zu-modul.cjs), pas d'une retouche de ma-app.js.
//  Mesure au navigateur : src/modules/maTeamB1/werkzeug/fil-verankert.cjs (360×640, 390×844 : bas de saisie = haut de barre).
//  MUTANT : retirer ② du générateur → ② ROUGE (et la sonde : saisie 55 px sous la barre à 360×640).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const css = typeof MA_APP_CSS === "string" ? MA_APP_CSS : fs.readFileSync(path.resolve(import.meta.dirname, "../../../styles/ma-app.js"), "utf8");
const gen = fs.readFileSync(path.resolve(import.meta.dirname, "../../../../scripts/maquette/palette-zu-modul.cjs"), "utf8");
const R1 = ".maapp:has(> .mx-tabbar) .macontent.macontent.macontent.macontent:has(> .mx-team-dispo, > .mx-team-fil){display:flex;flex-direction:column;padding-bottom:0}";
const R2 = ".maapp .macontent > .mx-team-fil{flex:1 1 0;min-height:0}";
const R3 = ".maapp .macontent:has(> .mx-team-dispo, > .mx-team-fil) > .jd-band-ende{display:none}";

describe("Team MA · fil ouvert ancré en bas", () => {
  it("① colonne sans réserve", () => { expect(css).toContain(R1); });
  it("② le fil remplit et défile", () => { expect(css).toContain(R2); });
  it("③ bande Josan muette dans un fil", () => { expect(css).toContain(R3); });
  it("④ du générateur", () => { for (const r of [R1, R2, R3]) expect(gen).toContain(r); });
});
