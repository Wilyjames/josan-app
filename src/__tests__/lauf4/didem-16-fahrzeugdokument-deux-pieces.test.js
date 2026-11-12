// ============================================================
//  LAUF 4 · D-IDEM ⑯ · PORTE `fuhrparkRepository.fahrzeugDokumentAnlegen`
//  AUCUNE GARDE : `src/modules/fuhrpark/repository.js:1010`
//  CE QUE LE SECOND GESTE DOUBLE : 2 lignes dans `dokumente` pour UN SEUL
//  fichier — le dossier du véhicule montre la même pièce deux fois, sous deux
//  ids, et le retrait de l'une laisse l'autre debout.
//  LE GESTE QUI LES DOUBLE : le même dépôt envoyé deux fois — double clic sur
//  « Dokument hinzufügen », F5 pendant l'envoi, rejeu de la file hors-ligne.
//
//  L'ACCUSATION A ÉTÉ VÉRIFIÉE AVANT LE CORRECTIF : `id: uid()` à chaque
//  appel, et la porte ne compare RIEN — pas même le `dateiId`, qu'elle exige
//  pourtant (« Datei ist Pflicht »).
//
//  POURQUOI PAS UNE GARDE SUR `dateiId` : le voisin le fait
//  (`kraftstoffRepository.tankbelegDirektAnlegen`, 17.09.2026), et c'est bon
//  chez lui parce que l'écran y dépose les OCTETS avant d'appeler la porte.
//  Mais une telle garde ne protège que si l'émetteur présente DEUX FOIS LA
//  MÊME clef de fichier — or un nouvel essai en frappe une neuve. La forme (a)
//  tient dans les deux cas : elle juge l'ENVOI, pas la pièce.
//
//  LA CORRECTION, forme (a) tranchée par le propriétaire le 14.10.2026 :
//  `src/modules/fuhrpark/repository.js:1022`.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet, sSet } from "../../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";
import { monde, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "fuhrparkRepository.fahrzeugDokumentAnlegen";
const LIGNE = "src/modules/fuhrpark/repository.js:1022";

const DEPOT = { fahrzeugId: "F1", art: "tuev", titel: "TÜV-Bericht 2026",
  dateiId: "f-tuev-2026", dateiName: "tuev-2026.pdf", wer: "Anna", rolle: "master" };
const RUF = "ruf-fzdok-2026-11-26-f1-tuev-01";

const pieces = async () => ((await sGet(FUHRPARK_KEY, {})).dokumente) || [];

const semerLeVehicule = async () => {
  const S = await sGet(FUHRPARK_KEY, {});
  await sSet(FUHRPARK_KEY, { ...S, fahrzeuge: [{ id: "F1", kennzeichen: "B-JO 1234" }], dokumente: [] });
};

describe(`LAUF 4 · D-IDEM ⑯ · ${PORTE} — une pièce déposée deux fois fait deux pièces`, () => {
  beforeEach(async () => { await monde(); await semerLeVehicule(); });

  it("① LA PORTE N'A AUCUNE GARDE — sans clef, le second dépôt écrit", async () => {
    await deuxFois(fuhrparkRepository.fahrzeugDokumentAnlegen, { ...DEPOT });
    const d = await pieces();
    expect(d.length, `${PORTE} : sans clef, ${d.length} pièce(s) pour un dépôt`).toBe(2);
    // ET C'EST LE MÊME FICHIER DEUX FOIS — ce que la mesure nomme vraiment.
    expect(new Set(d.map((x) => x.dateiId)).size, "un seul fichier, deux lignes").toBe(1);
  });

  it("② LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE pièce", async () => {
    await deuxFois(fuhrparkRepository.fahrzeugDokumentAnlegen, { ...DEPOT, clientRequestId: RUF });
    const d = await pieces();
    expect(d.length, `${PORTE} (${LIGNE}) : ${d.length} pièce(s) pour un seul envoi`).toBe(1);
    expect(d[0].titel).toBe("TÜV-Bericht 2026");
  });

  it("③ ET LA TRACE NE DOUBLE PAS : une seule ligne « fahrzeug_dokument_angelegt »", async () => {
    await deuxFois(fuhrparkRepository.fahrzeugDokumentAnlegen, { ...DEPOT, clientRequestId: RUF });
    const j = await journal("fuhrpark", "fahrzeug_dokument_angelegt");
    expect(j.length, `${PORTE} : ${j.length} ligne(s) pour une seule pièce`).toBe(1);
  });

  it("④ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux dépôts voulus restent deux pièces", async () => {
    // Deux pièces différentes du même jour sur la même voiture — par exemple
    // le rapport TÜV et sa facture : deux envois, deux clefs, deux lignes.
    await fuhrparkRepository.fahrzeugDokumentAnlegen({ ...DEPOT, clientRequestId: `${RUF}-a` });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({ ...DEPOT, dateiId: "f-rechnung-2026",
      titel: "TÜV-Rechnung", clientRequestId: `${RUF}-b` });
    const d = await pieces();
    expect(d.length, `${PORTE} : deux dépôts distincts doivent rester deux pièces`).toBe(2);
  });

  it("⑤ ET LES GARDES DE LA MAISON PARLENT TOUJOURS AVANT LA CLEF", async () => {
    // Le droit d'écriture Fuhrpark (K035) et le fichier obligatoire.
    await expect(fuhrparkRepository.fahrzeugDokumentAnlegen({ ...DEPOT, rolle: "mitarbeiter", clientRequestId: RUF }))
      .rejects.toThrow();
    await expect(fuhrparkRepository.fahrzeugDokumentAnlegen({ ...DEPOT, dateiId: null, clientRequestId: RUF }))
      .rejects.toThrow("Datei ist Pflicht");
    expect(await pieces()).toHaveLength(0);
  });
});
