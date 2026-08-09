// ============================================================
//  Test final 09.08 — CE QUE LA PROJECTION DOIT RAPPORTER.
//
//  La Kraftstoff-Anfrage écrit un avertissement sur chaque véhicule dont le
//  TÜV est expiré — « · ⛔ TÜV » et « TÜV abgelaufen — bitte melden »
//  (KraftstoffAnfrage.jsx). Il se calcule depuis `f.tuevBis`.
//
//  Or `tablesFahrzeuge()` ne demandait pas `tuev_bis` à la base et ne le
//  recopiait pas. Sur le backend « tables », l'avertissement ne pouvait donc
//  JAMAIS s'afficher : mesuré en production, DA-ERB 550 — expiré depuis
//  février — était proposé sans un mot, alors que sa fiche Fuhrpark porte
//  « darf nicht genutzt/zugeordnet werden ».
//
//  Une projection est un CONTRAT avec l'écran qui la consomme. Ce banc lit la
//  requête à la source : si un champ nécessaire en disparaît, il tombe — même
//  si aucun rendu n'est simulé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = readFileSync(join(ICI, "..", "repository.js"), "utf8");
const ANFRAGE = readFileSync(join(ICI, "..", "components", "KraftstoffAnfrage.jsx"), "utf8");

describe("la projection des véhicules rapporte ce dont l'écran a besoin", () => {
  const projection = (() => {
    const i = REPO.indexOf("async function tablesFahrzeuge");
    expect(i, "la fonction existe toujours").toBeGreaterThan(-1);
    return REPO.slice(i, REPO.indexOf("\n}", i));
  })();

  it("l'écran de demande se sert bien de `tuevBis`", () => {
    expect(ANFRAGE).toContain("tuevInfo(f.tuevBis)");
  });

  it("…donc la requête demande `tuev_bis` à la base", () => {
    expect(projection, "sans lui, l'avertissement TÜV ne peut jamais s'afficher")
      .toContain("tuev_bis");
  });

  it("…et le recopie sous le nom que l'écran attend", () => {
    expect(projection).toMatch(/tuevBis:\s*f\.tuev_bis/);
  });

  it("les autres champs consommés restent présents", () => {
    for (const champ of ["kennzeichen", "typ", "verbrauch", "status"])
      expect(projection, `la projection doit rapporter ${champ}`).toContain(champ);
  });
});
