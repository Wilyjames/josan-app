// ============================================================
//  24.09.2026 — LA BOÎTE QUI EFFACE UNE FAHRT LA NOMME.
//
//  Mesuré sur le staging (cinq Fahrten « BE-FG2 » mises au Papierkorb) :
//  « Fahrt wirklich löschen? · 2026-10-07 · 7e2907ad-6a4d-… ». La boîte
//  lisait `f.fahrer`, qui n'existe pas sur la Fahrt de l'écran (la carte
//  lit `f.baustelle` et `f.fahrerName`) : elle retombait TOUJOURS sur
//  l'UUID. Il a fallu lire le journal pour savoir quelle Fahrt partait.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const BEREICH = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "components", "FahrgemeinschaftBereich.jsx"), "utf8");
const boite = (() => {
  const i = BEREICH.indexOf('titel: tt("Fahrt wirklich löschen?")');
  expect(i).toBeGreaterThan(0);
  return BEREICH.slice(i, BEREICH.indexOf("});", i) + 3);
})();

describe("la boîte de suppression d'une Fahrt", () => {
  it("nomme la Baustelle et le conducteur, comme la carte", () => {
    expect(boite).toContain("${f.baustelle || \"—\"} · ${f.fahrerName || \"—\"}");
  });
  it("ne retombe plus sur l'UUID (le champ `f.fahrer` n'existe pas sur la Fahrt de l'écran)", () => {
    expect(boite).not.toContain("f.fahrer || f.id");
  });
  it("la carte lit bien ces deux champs : ce que la boîte montre est ce que l'homme a vu", () => {
    expect(BEREICH).toContain("🚗 {f.baustelle}</b>");
    expect(BEREICH).toContain("{f.fahrerName || \"—\"}</b>");
  });
});
