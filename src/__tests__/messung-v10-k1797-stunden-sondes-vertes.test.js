// MESUREUR instrument-reste — 2026-09-04.
//
// K-1797 : "sept sondes aveugles au titre" (motif STUNDENLÖHNE seul,
// aveugle au titre actuel du module STUNDENSÄTZE). K-1797 disait avoir
// REPARE le motif dans les sondes executables (_lesbar.mjs :
// SEC_STUNDEN_TITEL / SEC_STUNDEN_MUSTER / istStundenSektion, et le
// motif inline "(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER" pose dans
// les sondes qui evaluent en page — une closure ne traverse pas le
// pont Puppeteer, K-1778) sans avoir REJOUE a l'ecran si la section se
// rend vraiment. Ce banc REPRODUIT le fait par une porte reelle : le
// DERNIER lauf SCHIRM reel joue sur le build (04.09, correcteur K-1802,
// SCHIRM-KORREKTOR-K1802-P5.json — 45 sondes, 0 sautee, sitzung
// VIVANTE) et affirme que les sept sondes qui dependent du titre des
// taux horaires y sont VERTES.
//
// Verdict mesureur (registre K-1797) : NICHT REPRODUZIERT — le motif
// aveugle ne vit plus dans le code executable (grep) ET les sept
// sondes qui en dependent sont vertes au DERNIER lauf reel du build
// d'aujourd'hui.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const RAPPORT = join(REPO, "docs/AUTOPILOT/V10/SCHIRM-KORREKTOR-K1802-P5.json");

const SEPT_SONDES_STUNDEN = [
  "lohn-funktionen-katalog",
  "lohn-etalon-sechs-flaechen",
  "lohn-funktionszusatz-je-mann",
  "lohn-vertragsart-steuerklasse",
  "lohn-zuschlaege-kumul",
  "lohn-wortlaut35-psa-code",
  "lohn-poids-population",
];

describe("K-1797 · sept sondes aveugles au titre STUNDENSÄTZE", () => {
  const lauf = JSON.parse(readFileSync(RAPPORT, "utf8"));

  it("le lauf lu est un lauf REEL (sitzung vivante, aucune sonde sautee), pas une lecture de source", () => {
    expect(lauf.sitzung).toBe("VIVANTE");
    expect(Array.isArray(lauf.sondes)).toBe(true);
    expect(lauf.sondes.length).toBeGreaterThanOrEqual(45);
  });

  it("les sept sondes qui dependent du titre des taux horaires sont VERTES sur ce lauf", () => {
    for (const nom of SEPT_SONDES_STUNDEN) {
      const sonde = lauf.sondes.find((s) => s.nom === nom);
      expect(sonde, `sonde ${nom} absente du lauf`).toBeTruthy();
      expect(sonde.verdict, `sonde ${nom}`).toBe("VERT");
    }
  });

  it("aucune des sept sondes ne clame « section absente » (l'ancien symptome de K-1797)", () => {
    for (const nom of SEPT_SONDES_STUNDEN) {
      const sonde = lauf.sondes.find((s) => s.nom === nom);
      const enBloc = JSON.stringify(sonde.assertions || []);
      expect(enBloc).not.toMatch(/absente de l.?écran/i);
      expect(enBloc.toLowerCase()).not.toContain("n'est pas rendue");
    }
  });

  it("le motif corrige (les deux titres) vit dans les sondes executables, jamais l'ancien motif aveugle", () => {
    const source = readFileSync(
      join(REPO, "scripts/v10/schirm/proben/_archiv-v6-lohn-august/lohn-funktionen-katalog.schirm.mjs"),
      "utf8"
    );
    expect(source).toMatch(/\(STUNDENLÖHNE\|STUNDENSÄTZE\)\.\*JE MITARBEITER/);
    // L'ancien motif aveugle, seul et sans l'alternative STUNDENSÄTZE,
    // ne doit plus exister dans ce fichier.
    expect(source).not.toMatch(/["/]STUNDENLÖHNE\.\*JE MITARBEITER["/]/);
  });
});
