// ============================================================
//  VT10F · G6 · MODULE 8 — DATEIEN/POSTFACH (Foto, LN, Rechnung, Tankbeleg,
//  Status/Papierkorb)
//
//  Cadre : CONTRAT.md §3 (module 8), §5. Grep de
//  `src/modules/dateien/repository.js` : `statusSetzen`/`statusEntfernen`/
//  `wiederherstellen` (le suivi générique — un `dateiId` peut désigner un
//  LN, une Rechnung, un Tankbeleg : la porte ne connaît que l'overlay, pas
//  le domaine d'origine), `fotoHinzufuegen`/`fotoLoeschen`/`fotoPapierkorb`/
//  `fotoWiederherstellen` (le Postfach de chantier — corbeille réversible,
//  jamais un hard delete sur une preuve), `baustelleArchivieren` (les pièces
//  d'un chantier disparu, par catégorie — LN/Rechnung/Tankbeleg y
//  coexistent). La matrice `dateien` (lib/roles.js) autorise master/chefin/
//  teamleiter/einsatzleiter/lnb/kraftstoff/fuhrpark/verwaltung/lohn — PAS
//  statistiker/material : la garde négative de ce banc, silencieuse (R21 ④,
//  « le refus n'écrit rien », contrairement à la garde qui THROW des
//  Anschläge/Anträge).
//
//  À BLANC : `weltBauen()` idempotent, horloge pilotée.
//
//  ÉTAPE 2 (10.09) : `welt.js` est arrivé — `AKTEURE.verwaltung` et
//  `AKTEURE.statistiker` portent les vrais profils du monde.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { dateienRepository } from "../../../modules/dateien/repository.js";
import { weltBauen, AKTEURE } from "../welt/welt.js";

const AKT_VERWALTUNG = AKTEURE.verwaltung;
const AKT_FREMD = AKTEURE.statistiker;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 22, 9, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① STATUS/PAPIERKORB — le suivi générique (LN, Rechnung, Tankbeleg).
// ============================================================
describe("① Dateien · Status — le suivi générique traverse LN/Rechnung/Tankbeleg", () => {
  it("GARDE NÉGATIVE — un profil hors matrice (Statistiker) ne change AUCUN statut, en silence", async () => {
    await dateienRepository.statusSetzen("vt10f-g6-ln-t01", "in_bearbeitung", AKT_FREMD.name, AKT_FREMD.drole);
    const liste = await dateienRepository.statusList();
    expect(liste["vt10f-g6-ln-t01"]).toBeUndefined();
  });

  it("la Verwaltung pose un statut sur un LN, une Rechnung et un Tankbeleg — trois pièces, trois lignes", async () => {
    await dateienRepository.statusSetzen("vt10f-g6-ln-t01", "in_bearbeitung",
      AKT_VERWALTUNG.name, AKT_VERWALTUNG.drole, "LN en vérification");
    await dateienRepository.statusSetzen("vt10f-g6-rechnung-b01", "bearbeitet",
      AKT_VERWALTUNG.name, AKT_VERWALTUNG.drole);
    await dateienRepository.statusSetzen("vt10f-g6-tankbeleg-t02", "neu",
      AKT_VERWALTUNG.name, AKT_VERWALTUNG.drole);
    const liste = await dateienRepository.statusList();
    expect(liste["vt10f-g6-ln-t01"].status).toBe("in_bearbeitung");
    expect(liste["vt10f-g6-ln-t01"].notiz).toBe("LN en vérification");
    expect(liste["vt10f-g6-rechnung-b01"].status).toBe("bearbeitet");
    expect(liste["vt10f-g6-tankbeleg-t02"].status).toBe("neu");
    const spur = (await verlaufListe("dateien")).filter((e) => e.ref === "vt10f-g6-ln-t01");
    expect(spur.some((e) => e.aktion === "datei_status_in_bearbeitung" && e.akteur === AKT_VERWALTUNG.name)).toBe(true);
  });

  it("reposer LE MÊME statut n'écrit AUCUNE ligne de plus (Q20 — un no-op n'est pas un acte)", async () => {
    const avant = (await verlaufListe("dateien")).length;
    await dateienRepository.statusSetzen("vt10f-g6-rechnung-b01", "bearbeitet",
      AKT_VERWALTUNG.name, AKT_VERWALTUNG.drole);
    const apres = (await verlaufListe("dateien")).length;
    expect(apres).toBe(avant);
  });

  it("le Papierkorb — `statusEntfernen` retire le suivi, avec son motif — et `wiederherstellen` le ramène « neu »", async () => {
    await dateienRepository.statusEntfernen(["vt10f-g6-tankbeleg-t02"],
      { wer: AKT_VERWALTUNG.name, grund: "VT10F-G6 doublon", drole: AKT_VERWALTUNG.drole });
    let liste = await dateienRepository.statusList();
    expect(liste["vt10f-g6-tankbeleg-t02"]).toBeUndefined();
    const spur = (await verlaufListe("dateien")).filter((e) => e.aktion === "datei_status_entfernt");
    expect(spur.some((e) => (e.details && e.details.dateien || []).includes("vt10f-g6-tankbeleg-t02")
      && e.grund === "VT10F-G6 doublon")).toBe(true);
    await dateienRepository.wiederherstellen("vt10f-g6-ln-t01", AKT_VERWALTUNG.name, AKT_VERWALTUNG.drole);
    liste = await dateienRepository.statusList();
    expect(liste["vt10f-g6-ln-t01"].status).toBe("neu");
  });
});

// ============================================================
//  ② FOTO / POSTFACH — corbeille réversible, jamais un hard delete.
// ============================================================
describe("② Dateien · Postfach — une photo de chantier se retire vers une corbeille, jamais dans le néant", () => {
  const KASTEN = "vt10f-g6-b01";

  it("GARDE NÉGATIVE — le Material ne peut pas déposer au Postfach (hors matrice `dateien`)", async () => {
    await dateienRepository.fotoHinzufuegen(KASTEN,
      { fileId: "vt10f-g6-file-interdit", name: "interdit.jpg" }, "material");
    const fotos = await dateienRepository.fotosList();
    expect((fotos[KASTEN] || []).some((f) => f.fileId === "vt10f-g6-file-interdit")).toBe(false);
  });

  it("le dépôt d'une photo fait sonner l'Einsatzleitung du chantier (osmose de l'entrée, R21 ⑤)", async () => {
    await dateienRepository.fotoHinzufuegen(KASTEN,
      { fileId: "vt10f-g6-file-1", name: "vt10f-g6-photo.jpg" }, AKT_VERWALTUNG.drole);
    const fotos = await dateienRepository.fotosList();
    const foto = (fotos[KASTEN] || []).find((f) => f.fileId === "vt10f-g6-file-1");
    expect(foto).toBeTruthy();
    const cloches = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    expect(cloches.some((n) => n.id === "postfach-eingang:" + KASTEN + ":vt10f-g6-file-1")).toBe(true);
  });

  it("le retrait passe par la corbeille — la photo QUITTE le dossier mais reste dans le Papierkorb", async () => {
    const fotos = await dateienRepository.fotosList();
    const foto = (fotos[KASTEN] || []).find((f) => f.fileId === "vt10f-g6-file-1");
    await dateienRepository.fotoLoeschen(KASTEN, foto.id, AKT_VERWALTUNG.name, AKT_VERWALTUNG.drole, "VT10F-G6 doublon");
    const apresDossier = await dateienRepository.fotosList();
    expect((apresDossier[KASTEN] || []).some((f) => f.id === foto.id)).toBe(false);
    const korb = await dateienRepository.fotoPapierkorb(KASTEN);
    const enCorbeille = korb.find((f) => f.id === foto.id);
    expect(enCorbeille).toBeTruthy();
    expect(enCorbeille.geloeschtVon).toBe(AKT_VERWALTUNG.name);
    expect(enCorbeille.geloeschtGrund).toBe("VT10F-G6 doublon");
  });

  it("GARDE NÉGATIVE — restaurer une photo SANS motif est refusé", async () => {
    const korb = await dateienRepository.fotoPapierkorb(KASTEN);
    const foto = korb.find((f) => f.fileId === "vt10f-g6-file-1");
    await expect(dateienRepository.fotoWiederherstellen(KASTEN, foto.id,
      { wer: AKT_VERWALTUNG.name, drole: AKT_VERWALTUNG.drole }))
      .rejects.toThrow("Grund ist Pflicht");
  });

  it("avec motif, la photo revient dans le dossier du Kasten", async () => {
    const korb = await dateienRepository.fotoPapierkorb(KASTEN);
    const foto = korb.find((f) => f.fileId === "vt10f-g6-file-1");
    await dateienRepository.fotoWiederherstellen(KASTEN, foto.id,
      { wer: AKT_VERWALTUNG.name, drole: AKT_VERWALTUNG.drole, grund: "erreur de suppression" });
    const fotos = await dateienRepository.fotosList();
    expect((fotos[KASTEN] || []).some((f) => f.id === foto.id)).toBe(true);
  });
});

// ============================================================
//  ③ L'ARCHIVE D'UN CHANTIER DISPARU — LN, Rechnung, Tankbeleg y coexistent.
// ============================================================
describe("③ Dateien · l'archive d'une Baustelle disparue — chaque pièce garde sa catégorie", () => {
  it("trois pièces de catégories différentes s'archivent ensemble, statut « archiviert » sur les trois", async () => {
    const pieces = [
      { id: "vt10f-g6-arch-ln", dateiId: "vt10f-g6-arch-ln-file", name: "LN Septembre", kategorie: "ln",
        entfalleneBaustelle: "VT10F-G6 Baustelle disparue" },
      { id: "vt10f-g6-arch-rechnung", dateiId: "vt10f-g6-arch-rechnung-file", name: "Rechnung 4711", kategorie: "rechnung",
        entfalleneBaustelle: "VT10F-G6 Baustelle disparue" },
      { id: "vt10f-g6-arch-tankbeleg", dateiId: "vt10f-g6-arch-tankbeleg-file", name: "Tankbeleg KW39", kategorie: "tankbeleg",
        entfalleneBaustelle: "VT10F-G6 Baustelle disparue" },
    ];
    const archiv = await dateienRepository.baustelleArchivieren(pieces,
      { wer: AKT_VERWALTUNG.name, grund: "VT10F-G6 chantier clôturé", drole: AKT_VERWALTUNG.drole });
    for (const p of pieces) {
      expect(archiv[p.id].kategorie).toBe(p.kategorie);
      expect(archiv[p.id].entfallenGrund).toBe("VT10F-G6 chantier clôturé");
    }
    const liste = await dateienRepository.statusList();
    for (const p of pieces) expect(liste[archiv[p.id].dokId].status).toBe("archiviert");
    const archivList = await dateienRepository.archivList();
    expect(archivList["vt10f-g6-arch-rechnung"].kategorie).toBe("rechnung");
  });
});
