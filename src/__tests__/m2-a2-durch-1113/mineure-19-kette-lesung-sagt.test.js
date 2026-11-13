// M2.a2-durch (13.11) — FAUTE-A2-partiels-19 (mineure) : l'hôte de la chaîne
// affichait « Nicht bewertet » sans erreur quand la lecture ratait, et un refus
// de dossierStand vidait le dossier en silence. Contrat de l'hôte l.16 : un refus se montre.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const H = readFileSync(new URL("../../modules/ketten/components/ErsatzKetteHost.jsx", import.meta.url), "utf8");

describe("FAUTE-A2-partiels-19 · la lecture ratée et le refus se disent", () => {
  it("dossierStand refusé : sag(d) avant de vider", () => {
    expect(H).toContain("if (d && d.refus) sag(d); setDossier(d && !d.refus ? d : null);");
  });
  it("lecture à l'ouverture qui casse : un message, pas seulement la console", () => {
    expect(H).toMatch(/\.catch\(\(e\) => \{ console\.warn\("\[kette\] Hôte", e\); if \(lebt\) setFehler\("Die Kette konnte nicht gelesen werden/);
    expect(H).toContain('data-anker="kette.host-refus"');
  });
});
