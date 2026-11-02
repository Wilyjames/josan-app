// ------------------------------------------------------------
//  K-0395 (schirm|plafond-de-navigation-par-defaut-et-attente-sans-veille).
//  Le plafond de navigation par défaut de Puppeteer (30 s) est ATTEIGNABLE
//  sous la charge réelle d'une campagne — mesuré 46-50 s sur
//  domcontentloaded, 3 fois sur 3 — et une fois franchi, la sonde meurt sur sa
//  première ligne sans jouer une assertion, en ne laissant qu'un fehl qui
//  nomme l'instrument et jamais l'écran. 31 des 34 sondes s'en remettaient au
//  défaut.
//
//  La correction ne se recopie pas sonde par sonde (rendre une sonde patiente
//  peut la rendre aveugle, K-0395 le dit) : le plafond se pose UNE fois, là
//  où SCHIRM crée ses pages, et les attentes de chaque sonde restent les
//  siennes.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schirmPlafondMin } from "../../scripts/v10/moteur/logik.mjs";

const SCHIRM = readFileSync(new URL("../../scripts/v10/schirm/schirm.mjs", import.meta.url), "utf8");

describe("v10 · SCHIRM — un plafond de navigation pour toutes les sondes (K-0395)", () => {
  // 03.09 : le « 20 min » de ce titre était le plafond du couloir. Il ne vaut
  // plus 20 : il se dérive (schirmPlafondMin). On le LIT au lieu de le recopier.
  it("① la constante existe, au-dessus des 50 s mesurés et sous le plafond que le couloir donne à SCHIRM", async () => {
    const m = SCHIRM.match(/export const NAVIGATION_PLAFOND_MS = (\d+);/);
    expect(m, "la constante est exportée").toBeTruthy();
    const ms = +m[1];
    expect(ms).toBeGreaterThanOrEqual(60000);
    expect(ms).toBeLessThan(schirmPlafondMin(34) * 60000);
  });

  it("② chaque page créée par SCHIRM reçoit le plafond — la sonde de départ et les pages des proben", () => {
    // Une LIGNE de naissance peut porter deux `.newPage()` (contexte isolé ou
    // navigateur) : on compte les lignes, pas les occurrences.
    const poses = SCHIRM.split("\n").filter((l) => l.includes("setDefaultNavigationTimeout(NAVIGATION_PLAFOND_MS)")).length;
    const pages = SCHIRM.split("\n").filter((l) => l.includes(".newPage()") && !l.trim().startsWith("//")).length;
    expect(pages, "deux lieux de naissance connus (K-0395)").toBeGreaterThanOrEqual(2);
    expect(poses, "autant de plafonds que de lignes de naissance").toBe(pages);
  });
});
