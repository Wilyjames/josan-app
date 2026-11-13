// FAUTE-A2-partiels-19 (audit 13.11, mineure) — l'hôte de la chaîne : une lecture ratée à l'ouverture et un refus
// de dossierStand le disent (contrat de l'hôte l.16 « un refus se montre »). Lecture du source (méthode « lies »).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ketten/components/ErsatzKetteHost.jsx"), "utf8");

describe("FAUTE-A2-partiels-19 · ErsatzKetteHost ne se tait plus", () => {
  it("un refus de dossierStand passe par setFehler avant de vider le dossier", () => {
    expect(src).toContain("if (d && d.refus) setFehler(refusText(d)); setDossier(d && !d.refus ? d : null);");
  });
  it("un refus de la prévisualisation se dit aussi", () => {
    expect(src).toContain("if (v && v.refus) setFehler(refusText(v));");
  });
  it("une lecture qui casse à l'ouverture pose un texte d'erreur (plus seulement console.warn)", () => {
    expect(src).toMatch(/\.catch\(\(e\) => \{ console\.warn\("\[kette\] Hôte", e\); if \(lebt\) setFehler\(/);
    expect(src).not.toMatch(/\}\)\(\)\.catch\(\(e\) => console\.warn\("\[kette\] Hôte", e\)\);/);
  });
  it("témoin : le texte d'erreur s'affiche (kette.host-refus)", () => {
    expect(src).toContain('data-anker="kette.host-refus"');
  });
});
