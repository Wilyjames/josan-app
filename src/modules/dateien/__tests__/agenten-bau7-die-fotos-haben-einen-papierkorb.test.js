// ============================================================
//  04.09.2026, ronde 7 — BANC DE CONSTRUCTION · « LA PREUVE QUI PARTAIT
//  SANS CORBEILLE » (+ la porte ROUGE de G8 qui trouve son écran).
//
//  DEUX DÉFAUTS MESURÉS, nommés dans le relevé de la ronde 6 :
//   ① `fotoLoeschen` était un HARD DELETE — `filter` sec sur la liste du
//      Kasten. Une photo de chantier est une PREUVE (l'état à l'arrivée,
//      l'Absperrung montée, la livraison reçue) : c'est sur elle que se règle
//      un litige de Nachtrag. Le binaire `file:<id>` lui SURVIVAIT déjà — la
//      maison payait donc le stockage d'une pièce que plus aucun écran ne
//      pouvait retrouver.
//   ② `dateienRepository.statusEntfernen` était la porte ROUGE de G8 dans ce
//      territoire (« écriture sans appelant d'écran », terminale) : son seul
//      appelant était `fotoLoeschen`, une cascade interne. Aucun être humain
//      ne pouvait la déclencher.
//
//  LA RÈGLE DU 04.09, jouée ici : rôle habilité, MOTIF obligatoire, ligne de
//  Verlauf avant → après, cloche. (Le verrou du mois clos ne s'applique pas à
//  une photo de chantier : elle ne porte ni montant ni jour compté — la porte
//  le DIT dans son commentaire au lieu de mimer une garde décorative.)
//
//  Rien n'est lu dans le texte des sources : on joue les portes sur le magasin
//  en mémoire, puis on demande au magasin ce qu'il porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  dateienRepository, BAUSTELLENFOTOS_KEY, FOTOS_PAPIERKORB_KEY, DATEIEN_STATUS_KEY,
} from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const KEY = "KW23|0";
const FOTO = { id: "foto-r7", fileId: "file-r7", name: "Absperrung_montiert.jpg",
  note: "Sicherung Ostseite", von: "Linus Tannreich", ts: "2026-06-01T08:00:00.000Z" };

// `dateien` : le domaine de la matrice. Ces profils ne l'ont pas.
const OHNE_RECHT = ["material", "statistiker", "unterkunft", "fahrgemeinschaft"];

const fotos = () => (MEM[BAUSTELLENFOTOS_KEY] || {})[KEY] || [];
const korb = () => MEM[FOTOS_PAPIERKORB_KEY] || [];
const spuren = async (aktion) => (await verlaufListe("dateien"))
  .filter((e) => e && e.aktion === aktion);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  MEM[BAUSTELLENFOTOS_KEY] = { [KEY]: [FOTO] };
});

// ------------------------------------------------------------
describe("① la photo retirée va à la CORBEILLE, plus au néant", () => {
  it("LE DÉFAUT MESURÉ, puis sa réparation : elle quitte le dossier ET se relit entière", async () => {
    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia Frank", "einsatzleiter",
      "Falsche Baustelle erwischt");
    expect(fotos(), "le Kasten ne la montre plus — aucun lecteur ne change").toHaveLength(0);
    const [weg] = korb();
    expect(weg, "…et la preuve est dans la corbeille").toBeTruthy();
    expect(weg.name).toBe("Absperrung_montiert.jpg");
    expect(weg.fileId, "le binaire qui lui survivait est enfin rattaché à quelque chose").toBe("file-r7");
    expect(weg.baustelleKey, "on sait de QUEL Kasten elle vient").toBe(KEY);
    expect(weg.geloeschtVon).toBe("Julia Frank");
    expect(weg.geloeschtGrund).toBe("Falsche Baustelle erwischt");
    expect(weg.deletedAt).toBeTruthy();
  });

  it("la corbeille se lit par Kasten — et le retrait reste tracé comme avant (n°158)", async () => {
    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia", "einsatzleiter", "x");
    expect(await dateienRepository.fotoPapierkorb(KEY)).toHaveLength(1);
    expect(await dateienRepository.fotoPapierkorb("KW24|1"),
      "la corbeille d'un autre chantier ne déborde pas ici").toHaveLength(0);
    expect(await spuren("foto_geloescht"), "le banc voisin n'est pas désarmé").toHaveLength(1);
  });
});

// ------------------------------------------------------------
describe("② le retour de la preuve — rôle, motif, trace, cloche", () => {
  const weg = async () => dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia", "einsatzleiter", "Versehen");

  it("un rôle hors du domaine `dateien` ne remet rien, et n'écrit rien", async () => {
    await weg();
    const avant = JSON.stringify(MEM[FOTOS_PAPIERKORB_KEY]);
    for (const drole of OHNE_RECHT) {
      const r = await dateienRepository.fotoWiederherstellen(KEY, FOTO.id,
        { wer: "X", drole, grund: "warum auch immer" });
      expect(r, `« ${drole} » n'écrit pas ce magasin`).toBe(null);
    }
    expect(fotos(), "le Kasten reste vide").toHaveLength(0);
    expect(JSON.stringify(MEM[FOTOS_PAPIERKORB_KEY]), "la corbeille non plus n'a pas bougé").toBe(avant);
  });

  it("sans motif : refus explicite — c'est une porte NEUVE, elle naît à la règle du 04.09", async () => {
    await weg();
    for (const grund of [undefined, "", "   "]) {
      await expect(dateienRepository.fotoWiederherstellen(KEY, FOTO.id,
        { wer: "Julia", drole: "einsatzleiter", grund })).rejects.toThrow(/Grund ist Pflicht/);
    }
    expect(fotos()).toHaveLength(0);
  });

  it("le retour : la photo revient entière, la trace dit avant → après, la corbeille se vide", async () => {
    await weg();
    const zurueck = await dateienRepository.fotoWiederherstellen(KEY, FOTO.id,
      { wer: "Julia Frank", drole: "einsatzleiter", grund: "Sie gehört doch hierher" });
    expect(zurueck.name).toBe("Absperrung_montiert.jpg");
    expect(zurueck.note, "la note du dépôt survit au voyage").toBe("Sicherung Ostseite");
    expect(zurueck.von, "…et l'auteur du dépôt aussi").toBe("Linus Tannreich");
    expect(zurueck.geloescht, "la marque de corbeille ne survit pas au retour").toBeUndefined();
    expect(fotos(), "elle est de nouveau au dossier").toHaveLength(1);
    expect(korb(), "…et plus dans la corbeille").toHaveLength(0);

    const [sp] = await spuren("foto_wiederhergestellt");
    expect(sp, "n°158 : aucune écriture muette").toBeTruthy();
    expect(sp.vorher).toBe("entfernt");
    expect(sp.nachher).toMatch(/Absperrung_montiert/);
    expect(sp.grund).toBe("Sie gehört doch hierher");
    expect(sp.akteur).toBe("Julia Frank");
  });

  it("deux fois le même retour : la seconde REFUSE au lieu de dupliquer la preuve", async () => {
    await weg();
    await dateienRepository.fotoWiederherstellen(KEY, FOTO.id,
      { wer: "Julia", drole: "einsatzleiter", grund: "zurück" });
    await expect(dateienRepository.fotoWiederherstellen(KEY, FOTO.id,
      { wer: "Julia", drole: "einsatzleiter", grund: "nochmal" })).rejects.toThrow(/Papierkorb/);
    expect(fotos(), "une preuve ne compte jamais deux fois").toHaveLength(1);
  });

  it("une photo qui n'est PAS à la corbeille ne se « restaure » pas", async () => {
    await expect(dateienRepository.fotoWiederherstellen(KEY, "gibt-es-nicht",
      { wer: "Julia", drole: "einsatzleiter", grund: "x" })).rejects.toThrow(/Papierkorb/);
  });
});

// ------------------------------------------------------------
describe("③ statusEntfernen : la porte ROUGE de G8 lit enfin un profil", () => {
  async function mitStand() {
    await dateienRepository.statusSetzen(FOTO.id, "bearbeitet", "Julia Frank", "verwaltung");
    await dateienRepository.statusSetzen("foto:" + FOTO.id, "bearbeitet", "Julia Frank", "verwaltung");
  }

  it("un rôle hors du domaine `dateien` ne retire aucun suivi — refus SILENCIEUX, magasin intact", async () => {
    await mitStand();
    const avant = JSON.stringify(MEM[DATEIEN_STATUS_KEY]);
    for (const drole of OHNE_RECHT) {
      const r = await dateienRepository.statusEntfernen([FOTO.id],
        { wer: "X", grund: "warum auch immer", drole });
      expect(r, `« ${drole} » n'écrit pas ce magasin`).toBe(null);
    }
    expect(JSON.stringify(MEM[DATEIEN_STATUS_KEY])).toBe(avant);
  });

  it("un rôle habilité retire le suivi sur les DEUX adresses, avec son motif au Verlauf", async () => {
    await mitStand();
    await dateienRepository.statusEntfernen([FOTO.id],
      { wer: "Julia Frank", grund: "Stand auf der falschen Zeile gesetzt", drole: "verwaltung" });
    expect(Object.keys(MEM[DATEIEN_STATUS_KEY] || {}),
      "l'id nu ET le foto:<id> partent ensemble").toHaveLength(0);
    const [sp] = await spuren("datei_status_entfernt");
    expect(sp, "la porte terminale porte son témoin").toBeTruthy();
    expect(sp.grund).toBe("Stand auf der falschen Zeile gesetzt");
  });

  it("l'appelant MUET passe encore — on ne remplace pas un défaut de droit par une panne (n°250 ⑥)", async () => {
    await mitStand();
    await dateienRepository.statusEntfernen([FOTO.id], { wer: "Cascade", grund: "Kaskade" });
    expect(Object.keys(MEM[DATEIEN_STATUS_KEY] || {}),
      "la cascade interne de fotoLoeschen ne casse pas").toHaveLength(0);
  });

  it("la cascade de fotoLoeschen emporte toujours le suivi — le banc de la ronde 6 tient", async () => {
    await mitStand();
    await dateienRepository.fotoLoeschen(KEY, FOTO.id, "Julia Frank", "einsatzleiter", "x");
    expect(Object.keys(MEM[DATEIEN_STATUS_KEY] || {})).toHaveLength(0);
  });
});
