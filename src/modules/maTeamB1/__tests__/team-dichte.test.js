// 09.11.2026 · FIX-TEAM — ORDRE DE LE PROPRIÉTAIRE (A 00:31Z, point 7) : la densité de team-app.html#ma (mesurée à 412 :
// ligne 74, avatar 46 rendu, titre 15 / 600 encre, heure 11,5 / 500, aperçu 13 gris). Sonde app à 412 après : ligne 72,
// avatar 44, titre 15 / 600 rgb(26,39,56), heure 11,5, aperçu 13 rgb(95,101,111). Lignes de Team seulement (.mx-cav sert ailleurs).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CSS = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
const B1 = readFileSync(new URL("../team-b1.css", import.meta.url), "utf8");

describe("Team · densité de la maquette", () => {
  it("avatar 44 (--mx-ziel), titre 15 encre, heure 11,5, aperçu 13 clair, filet à 72", () => {
    expect(CSS).toContain(".maapp .mx-team .mx-trow>.mx-cav{width:var(--mx-ziel);height:var(--mx-ziel)}");
    expect(CSS).toContain(".maapp .mx-team .mx-trow .mx-l1 b{font-size:var(--mx-fs-lg);font-weight:var(--fw-text);color:var(--tinte)}");
    expect(CSS).toContain(".maapp .mx-team .mx-trow .mx-l1 small{font-size:var(--mx-fs-11-5);font-weight:500}");
    expect(CSS).toContain(".maapp .mx-team .mx-trow .mx-l2 span{font-size:var(--mx-fs-sm);color:var(--tx-muted)}");
    expect(CSS).toContain(".maapp .mx-team .mx-trow+.mx-trow::before{left:72px}");
    // les règles de densité viennent APRÈS celles de team.png (50 px, 17 / 15) qu'elles remplacent
    expect(CSS.indexOf(".maapp .mx-team .mx-trow>.mx-cav{")).toBeGreaterThan(CSS.indexOf(".maapp .mx-cav{width:50px"));
  });
  it("« Archiviert » au palier du titre (15), plus 17", () => {
    expect(B1).toContain(".maapp .mx-team .mx-trow.arch b{font-size:var(--mx-fs-lg);font-weight:normal}");
    expect(B1).not.toContain(".mx-trow.arch b{font-size:var(--mx-fs-xl)");
  });
});
