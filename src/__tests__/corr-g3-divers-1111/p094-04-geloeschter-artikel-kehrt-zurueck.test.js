// ROUGE VOULU : un onglet périmé qui enregistre la fiche d'un article supprimé entre-temps le RECRÉE (même id, toast « gespeichert ») — à verdir par la correction dans src/modules/material/repository.js (l. 792, `inventarSpeichern` : une fiche lue au magasin — elle porte `createdAt` — dont l article a disparu est refusée ; une création à id choisi, sans `createdAt`, reste permise).
// ============================================================
//  PARCOURS 094 (11.11.2026) · P094-04 — L'ARTICLE SUPPRIMÉ QUI REVIENT.
//
//  Mesuré au navigateur (Administrator, deux onglets, 1366 × 768, monde de
//  banc local) : Lager & Bestand ouvert dans A et dans B.
//    A : 🗑 « Funkgerät » (2 encore dehors), Grund « Doppelt angelegt »,
//        « OK, löschen » → « Artikel entfernt » ; ses mouvements partent avec
//        lui (cascade voulue), la trace dit le motif.
//    B (pas rechargé) : ✎ « Funkgerät », Standort « Regal 9 », « Speichern »
//        → « ✓ Artikel gespeichert ». Le magasin porte de nouveau
//        `art-funk` (bestand 8, createdAt neuf), sans ses mouvements :
//        la suppression motivée est défaite en silence, et l'article revient
//        « tout au Lager » alors que deux pièces sont sur le chantier.
//  CAUSE : `inventarSpeichern` (repository.js l. 792-799) cherche `alt` par
//  l'id ; absent, il prend la branche CRÉATION et `artikelIdMitEindeutigemCode`
//  (l. 3078) garde l'id envoyé. Une fiche qui porte un id est une
//  MODIFICATION : si l'article n'existe plus, c'est un refus (« Artikel wurde
//  inzwischen gelöscht »), comme les autres portes du module refusent un objet
//  « nicht gefunden » (`inventarFeld` l. 833).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository } from "../../modules/material/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "P094-ADMIN", rolle: "Administrator" });
});

describe("PARCOURS 094 · P094-04 · une fiche périmée ne ressuscite pas un article supprimé", () => {
  it("A supprime, B (périmé) enregistre la fiche : refus, l'article reste supprimé", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "master", name: "P094-Funkgerät", kategorie: "werkzeug", einheit: "Stk", bestand: 8, preis: 10 });
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2, baustelle: "P094-BAU", wer: "Lager", empfaenger: "P094-MA" });
    const fiche = { ...art };                       // ce que l'onglet B tient dans son formulaire
    await materialRepository.inventarLoeschen(art.id, "Doppelt angelegt", "P094-ADMIN");   // onglet A
    await expect(materialRepository.inventarSpeichern({ ...fiche, standort: "Regal 9", rolle: "master" })).rejects.toThrow(/gelöscht|nicht gefunden/);
    const u = await materialRepository.uebersicht();
    expect(u.inventar.some((a) => a.id === art.id), "l'article reste supprimé").toBe(false);
  });
  it("témoin : une fiche à jour s'enregistre ; une fiche sans id crée un article", async () => {
    const art = await materialRepository.inventarSpeichern({ rolle: "master", name: "P094-Helm", kategorie: "psa", einheit: "Stk", bestand: 3 });
    const neu = await materialRepository.inventarSpeichern({ ...art, standort: "Regal 2", rolle: "master" });
    expect(neu.id).toBe(art.id);
    expect(neu.standort).toBe("Regal 2");
  });
});
