// 09.11 · APRÈS-A (audit de parité 407c22c317, point 4) — Vorschuss : le fichier joint était ignoré à l'envoi.
// Le formulaire C2Vorschuss offre une pièce jointe (#wf-file) ; MaC2Antrag ne la préparait (prepFile) que pour krank/sonstige.
// Règle gardée ici : tout formulaire C2 qui OFFRE #wf-file l'ENVOIE (antragMitDatei). Un formulaire qui n'en offre pas n'en promet pas.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import MaC2Antrag from "../MaC2Antrag.jsx";
import { C2_ANTRAG_TYPEN, antragMitDatei } from "../ma-c2-verdrahtung.js";

const QUELLE = readFileSync(fileURLToPath(new URL("../MaC2Antrag.jsx", import.meta.url)), "utf8");
const bietetDatei = (t) => /id="wf-file"/.test(renderToStaticMarkup(<MaC2Antrag typ={t} onClose={() => {}} onSubmit={() => {}} />));
const stimmt = (mitDatei) => C2_ANTRAG_TYPEN.every((t) => bietetDatei(t) === mitDatei(t));

describe("MaC2Antrag · la pièce jointe offerte part avec l'Antrag", () => {
  it("Vorschuss offre une pièce jointe et l'envoie", () => {
    expect(bietetDatei("vorschuss")).toBe(true);
    expect(antragMitDatei("vorschuss")).toBe(true);
  });
  it("pour chaque type C2 : offre #wf-file ⇔ envoie le fichier", () => {
    expect(stimmt(antragMitDatei)).toBe(true);
  });
  it("MaC2Antrag prépare le fichier par antragMitDatei (plus de liste en dur)", () => {
    expect(QUELLE).toContain("if (antragMitDatei(typ) && datei) {");
    expect(QUELLE).not.toMatch(/\(typ === "krank" \|\| typ === "sonstige"\) && datei/);
  });
  it("MUTANT : l'ancienne règle (krank/sonstige seulement) → Vorschuss jette son fichier → ROUGE", () => {
    const alt = (t) => t === "krank" || t === "sonstige";
    expect(stimmt(alt)).toBe(false);
    expect(alt("vorschuss")).toBe(false);
  });
});
