// ============================================================
//  n°189 (M8 · NUIT 21.11.2026) — LES ÉCRANS PASSENT PAR LA RÉSERVE : les cinq textes de succès des portes
//  du Mitarbeiter sur state:fuelreq (les 7 ÉCART du banc fuelreq-portes-mesure) sortent par `mitVorbehalt`
//  (modules/kraftstoff/offlineVorbehalt.js). Témoin de SOURCE, une ligne par écran ; le comportement
//  (AN/AUS/carte, sur le vrai client) est au banc fuelreq-ecart-vorbehalt-pglite.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const lies = (p) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const FAELLE = [
  ["modules/maB3/TankNachtraeglich.jsx", "toast(mitVorbehalt(tt(ok)))", "anfrageZurueckziehen ×2, anfrageKorrigieren (maNachtraeglich)"],
  ["modules/kraftstoff/components/KraftstoffAnfrage.jsx", 'toast(...kfStand(mitVorbehalt(tt("Anfrage korrigiert — die Disposition sieht die neue Fassung"))))', "anfrageKorrigieren ×2 (kraftstoffKorrektur)"],
  ["modules/kraftstoff/components/KraftstoffAnfrage.jsx", "toast(mitVorbehalt(tt(!istOffline() && kfWartet() ? WARTET_GERAET_TEXT : anfrageQuittung(istOffline()))))", "einreichen après refus ×2"],
  ["modules/kraftstoff/components/MeineAnfragen.jsx", "toast(...kfStand(mitVorbehalt(korr", "belegErgaenzen (BelegNachreichen)"],
  ["modules/maB3/TankBlattBeleg.jsx", 'toast(mitVorbehalt(korr ? `${tt("Beleg nachgereicht — danke!")}', "belegErgaenzen (TankBlattBeleg)"],
];

describe("n°189 — les textes de succès passent par mitVorbehalt", () => {
  for (const [datei, stelle, wofuer] of FAELLE) {
    it(`${datei} — ${wofuer}`, () => {
      const s = lies(datei);
      expect(s).toContain(stelle);
      expect(s).toMatch(/import \{ mitVorbehalt \} from "[./]+(kraftstoff\/)?offlineVorbehalt\.js";/);
    });
  }
  it("AUS : la réserve n'ajoute rien (le texte tel quel)", async () => {
    const { mitVorbehalt, offlineVorbehaltAn } = await import("../../modules/kraftstoff/offlineVorbehalt.js");
    expect(offlineVorbehaltAn()).toBe(false);
    expect(mitVorbehalt("Anfrage zurückgezogen")).toBe("Anfrage zurückgezogen");
  });
});
