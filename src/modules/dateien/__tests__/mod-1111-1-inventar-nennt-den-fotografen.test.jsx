// ============================================================
//  11.11.2026 · MOD-DATEIEN — AUDIT DU DOMAINE `dateien`.
//  Un banc de COMPORTEMENT par faute corrigée ; chacun était rouge sur la
//  tête du train 27+28 (f5d1a3d6f2). Mondes inventés, aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { postfachStueckeBauen } from "../components/BaustellenPostfach.jsx";
import { dateienRepository, BAUSTELLENFOTOS_KEY } from "../repository.js";
import { tabelleAus } from "../../dokumentation/logic.js";

const KEY = "03.08-09.08.26|0";

describe("① l'inventaire du Postfach nomme qui a déposé la photo", () => {
  it("la photo telle que `fotoHinzufuegen` l'écrit (auteur dans `von`) porte son auteur", async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f-1", name: "Absperrung.jpg", note: "Ostseite", von: "Carla Testmann" });
    const imMagasin = MEM[BAUSTELLENFOTOS_KEY][KEY];
    const [stueck] = postfachStueckeBauen({ fotos: imMagasin });
    expect(stueck.wer, "c'est le champ que le magasin écrit vraiment").toBe("Carla Testmann");
    // La colonne de l'inventaire PDF (`postfachVerzeichnis`, dokumentation/logic.js) : « Hinterlegt von » ← `wer`.
    const zeile = tabelleAus({ titel: "Inhalt des Postfachs", spalten: [["Datei", "datei"], ["Hinterlegt von", "wer"]],
      objekte: [stueck] }).block.zeilen[0];
    expect(zeile[1], "et la ligne de l'inventaire le montre, au lieu de « — »").toBe("Carla Testmann");
  });
  it("une pièce qui porterait encore `wer` (ancien appelant) le garde", () => {
    expect(postfachStueckeBauen({ fotos: [{ fileId: "f", name: "n", wer: "Einsatzleitung" }] })[0].wer).toBe("Einsatzleitung");
  });
});
