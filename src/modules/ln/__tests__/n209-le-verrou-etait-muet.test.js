// n°209 — UN VERROU MUET N EST PAS UN VERROU JUSTE, ET DEPUIS LE 24.12.2026 IL N Y A PLUS DE VERROU.
//
// Le n°209 exigeait que « Akzeptieren » et « Ablehnen », fermes tant que le fichier n etait pas ouvert, disent pourquoi.
// Ordre du Chef du 24.12.2026 : ouvrir le fichier n est plus une condition. Ce banc garde donc l absence du verrou, dans les
// trois ecrans qui le portaient (carte d un jour, liste Klassisch, LN-Dossier), et la regle d origine pour la lecture seule.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { lmvQuelle } from "./_ln-struktur-a.js";
import { entscheidungSperre } from "../dossierPhase.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const sansCommentaires = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[ \t]*\/\/.*$/gm, " ");
const APP = sansCommentaires(readFileSync(join(RACINE, "legacy", "App.jsx"), "utf8"));

describe("n209 — decider sans avoir ouvert le fichier", () => {
  it("Klassisch : ni verrou, ni mot ; la lecture seule dit toujours pourquoi", () => {
    expect(APP).not.toMatch(/lnMustRead|Bitte zuerst den Nachweis öffnen/);
    const gestes = (APP.match(/<button\b[^>]*onClick=\{\(\)=>(?:pruefen|ablehnen)\(r\)\}/g) || APP.split("\n").filter((l) => /onClick=\{\(\)=>(pruefen|ablehnen)\(r\)\}/.test(l)));
    expect(gestes).toHaveLength(2);
    for (const g of gestes) { expect(g).toContain("disabled={nurLesen}"); expect(g).toContain("title={nurLesen?"); }
  });

  it("la carte d un jour : ni verrou, ni mot ; un fichier illisible se dit encore", () => {
    const src = sansCommentaires(lmvQuelle());
    expect(src).not.toMatch(/mussOeffnen|zuerst öffnen|zuerst den Nachweis öffnen|noch ungelesen/);
    expect(src).toMatch(/nichtLesbar\(e\) && <span[\s\S]{0,120}Datei lässt sich nicht öffnen/);
  });

  it("LN-Dossier : des fichiers pas ouverts ne ferment plus la decision", () => {
    const dossier = { status: "eingereicht", dateien: [{ fileId: "f1" }], tage: [] };
    expect(entscheidungSperre({ dossier, darfSchreiben: true, ungelesen: 1, monatZu: false })).not.toMatch(/öffnen/);
  });
});
