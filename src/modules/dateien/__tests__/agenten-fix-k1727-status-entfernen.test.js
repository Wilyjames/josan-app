// ============================================================
//  RÉPARATION PARTIELLE · 03.09.2026 (soir) · K-1727 (R21).
//
//  LE CONSTAT (banc agenten-fix-k1727-dateien-status-cascade, ex-messung) :
//  quand une Baustelle était supprimée, son Postfach partait et l'overlay de
//  suivi du même fichier SURVIVAIT dans `state:dateien_status`. La cascade
//  elle-même a été réparée le 03.09 au soir par le couloir qui possède
//  `src/lib` (`collectRefIds` : les IDENTIFIANTS des objets retirés, pas
//  seulement leurs binaires) — ce banc-là est vert depuis.
//
//  CE QUI EST RÉPARÉ ICI, et c'est tout ce qui est réparable de ce couloir :
//  le magasin des fichiers n'offrait AUCUNE adresse pour retirer le suivi
//  d'un fichier qui s'en va — la cascade n'avait donc rien à appeler, même en
//  le voulant. `dateienRepository.statusEntfernen(ids, {wer, grund})` est
//  cette adresse : nommée, idempotente, tracée (n°158), acceptant les trois
//  formes de clef qui circulent (`foto:<id>`, `tankbeleg:<id>`, l'id nu).
//
//  CE QUE CETTE PORTE AJOUTE, la cascade réparée : une adresse NOMMÉE pour
//  tout autre appelant qui retire des fichiers (le Postfach, une suppression
//  à la pièce), avec sa trace n°158 et son idempotence — la cascade de la
//  Baustelle n'est pas le seul chemin par lequel un fichier s'en va.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { dateienRepository, DATEIEN_STATUS_KEY } from "../repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("K-1727 · la porte que la cascade n'avait pas", () => {
  it("① le suivi d'une photo qui s'en va se retire par son id NU — les trois formes de clef sont reconnues", async () => {
    await dateienRepository.statusSetzen("foto:foto-k1727", "bearbeitet", "Julia Frank");
    await dateienRepository.statusSetzen("tankbeleg:tb-k1727", "archiviert", "Büro");
    await dateienRepository.statusSetzen("f-nackt-k1727", "neu", "Anna");
    // Un fichier d'un AUTRE chantier : témoin qu'on ne balaie pas large.
    await dateienRepository.statusSetzen("foto:foto-voisin", "bearbeitet", "Sarah Kim");

    // La cascade n'a en main que les entrées de `state:baustellenfotos` —
    // donc des ids nus (et des objets {id, fileId} : les deux sont acceptés).
    await dateienRepository.statusEntfernen(
      ["foto-k1727", { id: "tb-k1727" }, "f-nackt-k1727"],
      { wer: "Sarah Kim", grund: "Baustelle geloescht" });

    const S = await sGet(DATEIEN_STATUS_KEY, {});
    expect(S["foto:foto-k1727"], "l'overlay de la photo supprimée est parti").toBeUndefined();
    expect(S["tankbeleg:tb-k1727"]).toBeUndefined();
    expect(S["f-nackt-k1727"]).toBeUndefined();
    expect(S["foto:foto-voisin"], "le chantier voisin n'est pas touché").toBeTruthy();
  });

  it("② elle est idempotente et ne trace RIEN quand il n'y a rien à retirer", async () => {
    await dateienRepository.statusSetzen("foto:foto-k1727", "bearbeitet", "Julia Frank");
    await dateienRepository.statusEntfernen(["foto-k1727"], { wer: "Sarah Kim", grund: "x" });
    const vorher = (await verlaufListe("dateien")).filter((e) => e.aktion === "datei_status_entfernt").length;
    // Rejeu du MÊME geste : le magasin est déjà propre.
    await dateienRepository.statusEntfernen(["foto-k1727"], { wer: "Sarah Kim", grund: "x" });
    await dateienRepository.statusEntfernen([], { wer: "Sarah Kim" });
    const nachher = (await verlaufListe("dateien")).filter((e) => e.aktion === "datei_status_entfernt").length;
    expect(nachher, "un no-op ne décide rien, donc ne journalise rien (Q20)").toBe(vorher);
    expect(vorher, "le retrait réel, lui, a bien laissé sa trace n°158").toBe(1);
  });

  it("③ la trace n°158 nomme l'auteur, le motif et les fichiers", async () => {
    await dateienRepository.statusSetzen("foto:foto-k1727", "bearbeitet", "Julia Frank");
    await dateienRepository.statusEntfernen(["foto-k1727"],
      { wer: "Sarah Kim", grund: "Baustelle geloescht" });
    const spur = (await verlaufListe("dateien")).find((e) => e.aktion === "datei_status_entfernt");
    expect(spur, "l'acte est au journal").toBeTruthy();
    expect(spur.akteur).toBe("Sarah Kim");
    expect(spur.details.grund).toBe("Baustelle geloescht");
    expect(spur.details.dateien).toEqual(["foto:foto-k1727"]);
    expect(spur.vorher).toBe("bearbeitet");
  });
});
