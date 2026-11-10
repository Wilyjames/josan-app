// ============================================================
//  10.11.2026 · AUDIT 2 (fonction) · F4 — POSTEINGANG : ARCHIVER / ROUVRIR
//  UN FIL QUI ÉCHOUE SE DIT.
//
//  Scénario : la Dispo archive une Unterhaltung du Posteingang, le dépôt lève
//  (réseau, refus). Avant : `console.warn` seul — la ligne restait là, sans un
//  mot, et l'on recliquait sans savoir. Le même geste dans Team (KommTeam,
//  `anfArchivieren`) disait déjà « Archivieren fehlgeschlagen ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const P = readFileSync("src/modules/chat/components/DispoPosteingang.jsx", "utf8");
const K = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const bloc = (nom) => { const a = P.indexOf(`const ${nom} = async (f) => {`); return P.slice(a, P.indexOf("\n  };", a)); };

describe("audit2 F4 · Posteingang : l'échec d'un archivage se dit", () => {
  it("archiver : succès → « Unterhaltung archiviert » ; échec → toast d'erreur, la même phrase que Team", () => {
    const b = bloc("archiviere");
    expect(b).toContain("await chatRepository.archivieren(f.konvId, { akteur: michName, drole });");
    expect(b).toContain('if (toast) toast(tt("Unterhaltung archiviert"));');
    expect(b).toMatch(/catch \(e\) \{ console\.warn\("\[chat\] archivieren", e\); if \(toast\) toast\(tt\("Archivieren fehlgeschlagen"\), "err"\); \}/);
    expect(K).toContain('}, "Archivieren fehlgeschlagen");');
    // le succès ne se dit qu'APRÈS l'écriture attendue
    expect(b.indexOf("await chatRepository.archivieren")).toBeLessThan(b.indexOf("Unterhaltung archiviert"));
  });
  it("rouvrir : échec → toast d'erreur", () => {
    const b = bloc("hole");
    expect(b).toContain("await chatRepository.reaktivieren(f.konvId, { akteur: michName, drole });");
    expect(b).toMatch(/catch \(e\) \{ console\.warn\("\[chat\] reaktivieren", e\); if \(toast\) toast\(tt\("Das hat nicht geklappt — bitte erneut versuchen\."\), "err"\); \}/);
  });
  it("plus aucun catch muet sur ces deux gestes", () => {
    expect(P).not.toMatch(/catch \(e\) \{ console\.warn\("\[chat\] (archivieren|reaktivieren)", e\); \}/);
  });
});
