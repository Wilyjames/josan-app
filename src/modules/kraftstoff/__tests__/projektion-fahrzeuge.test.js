// ============================================================
//  Test final 09.08 — CE QUE LA PROJECTION DOIT RAPPORTER.
//
//  La Kraftstoff-Anfrage écrit un avertissement sur chaque véhicule dont le
//  TÜV est expiré — « · ⛔ TÜV » et « TÜV abgelaufen — bitte melden »
//  (KraftstoffAnfrage.jsx). Il se calcule depuis `f.tuevBis`.
//
//  RESSERRÉ LE 05.09.2026 — DÉCISION n°11 DE PROPRIETAIRE : ce n'est plus un
//  AVERTISSEMENT, c'est un REFUS (l'étape ④ n'offre plus le véhicule, la porte
//  du dépôt le rejette). Le contrat que ce banc défend n'en est que plus dur :
//  sans `tuev_bis` dans la projection, le backend « tables » ne refuserait
//  RIEN — un véhicule interdit de route se laisserait choisir et payer. Ce qui
//  change est le NOM de la fonction qui lit le champ : la condition recopiée
//  `tuevInfo(f.tuevBis)` a laissé la place à la serrure de la maison,
//  `tuevAnfrageSperre(f)` (fuhrpark/logic.js), qui lit le même `tuevBis`.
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
    const rein = readFileSync(join(ICI, "..", "fuelreqRein.js"), "utf8"); const j = rein.indexOf("export const FAHRZEUG_SPALTEN"); expect(REPO.slice(i, REPO.indexOf("\n}", i))).toMatch(/\.select\(FAHRZEUG_SPALTEN\)[\s\S]*\.map\(fahrzeugZeileAus\)/); return REPO.slice(i, REPO.indexOf("\n}", i)) + "\n" + rein.slice(j, rein.indexOf("\n});", j));   // T40 e5 (M3.t40e5) : la projection et la forme des lignes vivent dans fuelreqRein.js (partagées avec l'edge) ; la fonction doit les employer
  })();

  it("l'écran de demande se sert bien de `tuevBis` — par la serrure de la maison (n°11)", () => {
    expect(ANFRAGE, "l'étape ④ juge chaque véhicule").toContain("tuevAnfrageSperre(f)");
    expect(ANFRAGE, "l'étape ⑤ juge celui qui a été choisi").toContain("tuevAnfrageSperre(fahrzeug)");
    // La serrure LIT `tuevBis` : la chaîne écran → logic → projection tient
    // bout à bout, et c'est elle que les deux tests suivants prolongent.
    const LOGIC = readFileSync(join(ICI, "..", "..", "fuhrpark", "logic.js"), "utf8");
    const i = LOGIC.indexOf("export function tuevSperrGrund");
    expect(i, "la serrure existe toujours").toBeGreaterThan(-1);
    expect(LOGIC.slice(i, LOGIC.indexOf("\n}", i))).toContain("tuevBis");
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
