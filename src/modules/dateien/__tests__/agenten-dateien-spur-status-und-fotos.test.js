// ============================================================
//  AGENT DATEIEN · 03.09.2026 — LE MAGASIN DES PIÈCES ÉCRIVAIT SANS TÉMOIN.
//
//  DÉCISION DE LE PROPRIÉTAIRE (« corrige tout », 03.09.2026) : la dette des écritures
//  muettes se vide module par module. Pour `dateien`, la garde n°158 nommait
//  DEUX portes (src/__tests__/n158-kein-akt-ohne-spur.test.js, liste BEKANNT) :
//  `statusSetzen` et `fotoHinzufuegen`.
//
//  CE QUI ÉTAIT MESURÉ. Le magasin portait déjà UNE trace — `fotoLoeschen`,
//  posée le 02.09 (R21 A13, Q37 : « qui a déposé, qui a classé, QUI A
//  SUPPRIMÉ »). Les deux autres portes du MÊME magasin, elles, écrivaient en
//  silence :
//   · `statusSetzen` décide du cycle de vie d'une pièce — `geloescht` la
//     retire de l'Eingang (soft-delete), `archiviert` la sort du travail
//     courant. Le Datencenter écrit par CETTE porte depuis le n°250
//     (`bearbStatusSetzen` délègue ici) : une pièce disparaissait de l'écran
//     de tout le monde, et rien dans l'app ne disait qui l'avait fait.
//   · `fotoHinzufuegen` DÉPOSE la photo que `fotoLoeschen` retire — la moitié
//     muette d'une paire dont l'autre moitié parlait déjà.
//
//  CE QUE LA TRACE DOIT PORTER (cahier §1) : le domaine, l'action, QUI, la
//  référence, l'avant et l'après. Et Q20 : reposer le même fait ne décide
//  rien — le journal ne compte pas les no-op (le double-clic de l'A6).
//
//  Le banc fait PARLER le témoin : il agit par la porte réelle, puis relit le
//  journal par le lecteur RÉEL de l'écran Verlauf (`verlaufListe`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { dateienRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const spuren = () => verlaufListe("dateien");
const KASTEN = "2027-02-15|0";

describe("DATEIEN · le cycle de vie d'une pièce laisse un témoin", () => {
  it("le socle tient : rien n'a été fait, le journal est vide", async () => {
    expect(await spuren()).toHaveLength(0);
  });

  it("poser un statut laisse UNE trace, avec l'avant, l'après et QUI", async () => {
    await dateienRepository.statusSetzen("tankbeleg:42", "in_bearbeitung", "Kraftstoff");
    const v = await spuren();
    expect(v, "un statut posé sans témoin").toHaveLength(1);
    expect(v[0].domaene).toBe("dateien");
    expect(v[0].aktion).toBe("datei_status_in_bearbeitung");
    expect(v[0].ref).toBe("tankbeleg:42");
    // Jamais constaté avant : l'« avant » est vide, pas inventé.
    expect(v[0].vorher).toBe(null);
    expect(v[0].nachher).toBe("in_bearbeitung");
  });

  it("le RETRAIT d'une pièce (soft-delete) nomme son auteur et son état d'avant", async () => {
    await dateienRepository.statusSetzen("foto:f1", "bearbeitet", "Einsatzleitung");
    await dateienRepository.statusSetzen("foto:f1", "geloescht", "Anna Weber");
    const v = await spuren();
    expect(v).toHaveLength(2);
    // Le plus récent d'abord — l'ordre que l'écran affiche.
    expect(v[0].aktion).toBe("datei_status_geloescht");
    expect(v[0].akteur).toBe("Anna Weber");
    expect(v[0].vorher).toBe("bearbeitet");
    expect(v[0].nachher).toBe("geloescht");
  });

  it("la restauration passe par la même porte et se journalise aussi", async () => {
    await dateienRepository.statusSetzen("foto:f1", "archiviert", "Anna Weber");
    await dateienRepository.wiederherstellen("foto:f1", "Anna Weber");
    const v = await spuren();
    expect(v[0].aktion).toBe("datei_status_neu");
    expect(v[0].vorher).toBe("archiviert");
  });

  it("Q20 · SAIN — reposer le MÊME statut ne fabrique pas un second témoin", async () => {
    await dateienRepository.statusSetzen("tankbeleg:42", "bearbeitet", "Anna");
    await dateienRepository.statusSetzen("tankbeleg:42", "bearbeitet", "Anna");
    expect(await spuren(), "un faux mouvement n'est pas un acte").toHaveLength(1);
  });

  it("SAIN · un refus n'écrit rien — ni magasin, ni journal", async () => {
    await dateienRepository.statusSetzen("", "geloescht", "Anna");
    await dateienRepository.statusSetzen("foto:f1", "", "Anna");
    expect(await spuren()).toHaveLength(0);
    expect(await dateienRepository.statusList()).toEqual({});
  });

  it("SAIN · la trace suit le fait : le magasin porte vraiment ce que le témoin dit", async () => {
    await dateienRepository.statusSetzen("foto:f1", "archiviert", "Anna");
    expect((await dateienRepository.statusList())["foto:f1"].status).toBe("archiviert");
    expect((await spuren())[0].nachher).toBe("archiviert");
  });
});

describe("DATEIEN · le dépôt d'une photo de chantier laisse un témoin", () => {
  it("déposer une photo se journalise, avec le Kasten, le binaire et le déposant", async () => {
    await dateienRepository.fotoHinzufuegen(KASTEN, {
      fileId: "f-1", name: "Gleisbereich (vorher)", note: "Zustand bei Ankunft",
      von: "Dorian Hellmann",
    });
    const v = await spuren();
    expect(v, "un dépôt sans témoin").toHaveLength(1);
    expect(v[0].aktion).toBe("foto_hinzugefuegt");
    expect(v[0].akteur).toBe("Dorian Hellmann");
    expect(v[0].ref).toBe("foto-f-1");
    expect(v[0].vorher).toBe(null);
    expect(v[0].nachher).toBe("Gleisbereich (vorher) · Zustand bei Ankunft");
    // n°129 : le journal nomme le binaire — la pièce se relit plus tard.
    expect(v[0].dateien).toEqual(["f-1"]);
    expect(v[0].details.baustelleKey).toBe(KASTEN);
  });

  it("R21 A6 · la SECONDE version porte son nom et dit ce qu'elle remplace", async () => {
    await dateienRepository.fotoHinzufuegen(KASTEN, {
      fileId: "f-1", name: "Gleisbereich (vorher)", von: "Dorian Hellmann",
    });
    await dateienRepository.fotoHinzufuegen(KASTEN, {
      fileId: "f-1", name: "Gleisbereich (vorher) — korrigiert", note: "unscharf ersetzt",
      von: "Timon Neuber",
    });
    const v = await spuren();
    expect(v).toHaveLength(2);
    expect(v[0].aktion).toBe("foto_aktualisiert");
    expect(v[0].vorher).toBe("Gleisbereich (vorher)");
    expect(v[0].nachher).toBe("Gleisbereich (vorher) — korrigiert · unscharf ersetzt");
    // Le dépôt d'origine garde son auteur : c'est LUI que le journal nomme.
    expect(v[0].akteur).toBe("Dorian Hellmann");
  });

  it("Q20 · SAIN — le double-clic de l'A6 dépose UNE photo et écrit UNE ligne", async () => {
    const foto = { fileId: "f-1", name: "Absperrung montiert", von: "Timon Neuber" };
    await dateienRepository.fotoHinzufuegen(KASTEN, foto);
    await dateienRepository.fotoHinzufuegen(KASTEN, foto);
    expect((await dateienRepository.fotosList())[KASTEN]).toHaveLength(1);
    expect(await spuren(), "un rejeu identique n'est pas une décision").toHaveLength(1);
  });

  it("SAIN · un refus (sans Kasten, sans binaire) n'écrit rien", async () => {
    await dateienRepository.fotoHinzufuegen("", { fileId: "f-1" });
    await dateienRepository.fotoHinzufuegen(KASTEN, { name: "ohne Datei" });
    expect(await spuren()).toHaveLength(0);
    expect(await dateienRepository.fotosList()).toEqual({});
  });

  it("KETTE · déposer puis retirer : les deux moitiés parlent, dans l'ordre", async () => {
    await dateienRepository.fotoHinzufuegen(KASTEN, {
      fileId: "f-1", name: "Materiallieferung", von: "Dorian Hellmann",
    });
    await dateienRepository.fotoLoeschen(KASTEN, "foto-f-1", "Anna Weber", "", "Falsches Foto");
    const v = await spuren();
    expect(v.map((e) => e.aktion)).toEqual(["foto_geloescht", "foto_hinzugefuegt"]);
    expect(v[0].akteur).toBe("Anna Weber");
    expect(v[1].akteur).toBe("Dorian Hellmann");
  });
});
