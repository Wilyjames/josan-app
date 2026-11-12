// 09.11.2026 · FIX-TEAM (le propriétaire, prod : fil Einsatzleitung vide, « c'est ça ici pour écrire un nouveau message ? »).
//  Un fil sans message montre l'état vide de la palette (.mx-tempty : icône, « Noch keine Nachrichten », et — sauf en
//  lecture seule ou archivé — « Schreib unten die erste Nachricht an <fil>. »), plus la seule pastille système.
//  Navigateur (dorian-hellmann, Neue Nachricht → Einsatzleitung) : .mx-tempty présent, saisie en bas.
//  MUTANT : l'ancienne pastille (.mx-sysm « Noch keine Nachrichten. ») → ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const SRC = fs.readFileSync(path.resolve(import.meta.dirname, "../TeamFil.jsx"), "utf8");
describe("Team MA · fil vide", () => {
  it("état vide de la palette, qui dit où écrire", () => {
    expect(SRC).toMatch(/<div className="mx-tempty" data-anker="ma-team-b1\.fil-leer">/);
    expect(SRC).toMatch(/\{!gesperrt && <small>\{tt\("Schreib unten die erste Nachricht"\)/);
    expect(SRC).not.toMatch(/<div className="mx-sysm">\{tt\("Noch keine Nachrichten\."\)\}<\/div>/);
  });
});
