// ============================================================
//  05.09.2026 (soir) — CONFIRMATION KONF2 · S39 « Das Medizinische ist
//  löschbar — und alles andere bleibt ».
//
//  CE QUE LA CONFIRMATION A RENDU (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05-KONF2/S39.confirm.json, voie3, ROUGE) :
//   · ligne (1) du 39.fix.json — le Verlauf NOMME l'acteur du retrait :
//     CONFIRMÉE VRAIE À L'ÉCRAN, geste destructeur réellement exécuté ;
//   · ligne (3) — la purge existe, motif obligatoire, la pièce disparaît :
//     CONFIRMÉE VRAIE À L'ÉCRAN, archive passée de 1 à 0 ;
//   · ligne (2) — la cloche au porteur : « kein Bildschirm » (le témoin n'a
//     pas de compte de connexion propre) ;
//   · ligne (4) — le nom du fichier ne fuit plus À LA SAISIE : NON TESTÉE.
//     Les deux tentatives d'upload frais ont échoué, « le clic Speichern
//     n'a pas abouti ».
//
//  ① POURQUOI LE CLIC N'ABOUTISSAIT PAS — FAUX ROUGE D'INSTRUMENT, PROUVÉ.
//     Le rapport de la sonde le dit noir sur blanc (SCHIRM-KONF2-VOIE3-
//     S38S39.json) : `s39_semis_rempli = { ok: false, motif: "select
//     Mitarbeiter ou Dokumenttyp introuvable", nSelects: 2 }`. Les DEUX
//     sélecteurs étaient bien là ; la sonde cherchait une option « G25 »
//     — le nom du type dans le CAHIER du scénario — alors que le catalogue
//     médical de la maison réelle ne porte que « Bahnarzt-Untersuchung » et
//     « Psychologische Untersuchung ». Elle sortait donc AVANT de remplir
//     quoi que ce soit, les deux champs restaient vides, et « Speichern »
//     était fermé — exactement ce que S21 a décidé ce matin même. L'app
//     s'est comportée comme le banc de S21 l'exige. Rien à réparer là :
//     la correction va dans la sonde, et le banc ci-dessous fixe la raison
//     pour que personne ne « répare » l'écran à l'aveugle.
//
//  ② CE QUE CE BANC A TROUVÉ EN JOUANT LA LIGNE (4) AVEC UN VRAI FICHIER.
//     Le banc du matin semait `dateiId: "datei-g25-frei"` SANS jamais
//     déposer de binaire : son « 0 occurrence de g25-frei-2025.pdf » sur
//     `JSON.stringify(MEM)` passait donc à vide. L'écran, lui, dépose pour
//     de bon (`saveFile`) — et alors la purge Art. 17 ne tenait plus sa
//     promesse : elle emportait le POINTEUR et le `fname` de la
//     Personalakte, jamais le binaire `file:<dateiId>` (qui porte son `name`
//     À L'INTÉRIEUR) ni sa ligne de `state:fileindex`. Le scanné médical
//     restait au magasin, invisible de tout écran, et repartait dans CHAQUE
//     sauvegarde suivante — alors que la porte promet dans les six langues
//     « Die Datei und ihr Name verlassen die Personalakte für immer ».
//     L'en-tête de `lib/fileindex.js` nommait déjà le trou : l'index « n'a
//     qu'un seul ecrivain et AUCUN effaceur ».
//
//  Rien n'est lu dans le TEXTE des sources ici : on dépose un vrai fichier,
//  on joue les portes sur le magasin en mémoire, puis on demande au magasin,
//  à l'index, au Verlauf et aux cloches ce qu'ils portent.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { saveFile, getFile } from "../../../lib/files.js";
import { FILEINDEX_KEY, fileindexIds, fileindexZeilenPruefen } from "../../../lib/fileindex.js";
import { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";

const FREI = "p-a2-ma4";
const VW = "Sabine Reuter";
// Le nom que la confirmation KONF2 a essayé de déposer à l'écran, repris ici
// au mot près : c'est LUI qu'on cherche, après, dans tous les magasins.
const FNAME = "P-KETTE-S39-KONF2-V3-g25.pdf";
const DATEI = "file-s39-konf2-g25";
const NACHBAR = "file-s39-konf2-buep";

const state = () => MEM[VERWALTUNG_KEY] || {};
const akte = () => MEM[PERSONALAKTE_KEY] || {};
const spuren = async (aktion) => (await verlaufListe("verwaltung"))
  .filter((e) => e && e.aktion === aktion);
const glockenFuer = async (maId, praefix, dokId) =>
  (await notificationsRepository.list({ art: "ma", id: maId }))
    .filter((n) => String(n.id) === praefix + dokId);

/** Un vrai dépôt : le binaire ET sa ligne d'index, comme `MedizinischTab`
 *  le fait à l'écran (＋ Hochladen → 📎 → prepFile → saveFile). */
const blob = (name) => ({ name, type: "application/pdf", data: "data:application/pdf;base64,Sk9TQU4=" });

/** Le dossier de Daniel Frei tel que S39 le pose — mais AVEC les fichiers. */
async function dossierFreiMitDatei() {
  const tBuep = await verwaltungRepository.dokumentTypSpeichern({ name: "BÜP-Schein", kategorie: "schein" });
  const tG25 = await verwaltungRepository.dokumentTypSpeichern({ name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" });
  await saveFile(NACHBAR, blob("buep-frei-2025.pdf"));
  const t2 = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: FREI, typId: tBuep.id,
    ablaufAm: "2027-09-30", fname: "buep-frei-2025.pdf", dateiId: NACHBAR,
    pruefung: { status: "geprueft", wer: VW } });
  await saveFile(DATEI, blob(FNAME));
  const t4 = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: FREI, typId: tG25.id,
    ablaufAm: "2028-02-04", fname: FNAME, dateiId: DATEI, notiz: "Befund liegt bei" });
  return { t2, t4, tG25 };
}

async function inDenPapierkorb() {
  const d = await dossierFreiMitDatei();
  await verwaltungRepository.dokumentLoeschen(d.t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });
  return d;
}

const purge = (id) => verwaltungRepository.dokumentEndgueltigLoeschen({
  id, grund: "Antrag des Mitarbeiters (Art. 17 DSGVO)", akteur: VW, drole: "verwaltung" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("① le dépôt est RÉEL — c'est ce que le banc du matin n'avait pas", () => {
  it("le binaire est au magasin, sa ligne est à l'index, et le nom vit DEDANS", async () => {
    await dossierFreiMitDatei();
    const f = await getFile(DATEI);
    expect(f && f.data, "sans binaire, un « 0 occurrence » ne prouve rien").toBeTruthy();
    expect(f.name, "le nom du fichier voyage À L'INTÉRIEUR du binaire").toBe(FNAME);
    expect(fileindexIds(await sGet(FILEINDEX_KEY, [])), "l'index porte sa ligne").toContain(DATEI);
    expect(JSON.stringify(MEM), "avant la purge, le nom EST dans les magasins").toContain(FNAME);
  });
});

// ------------------------------------------------------------
describe("ligne (4) du 39.fix.json — LA SAISIE ne nomme pas le fichier médical", () => {
  it("`dokument_erfasst` dit qu'un fichier est là, jamais lequel", async () => {
    await dossierFreiMitDatei();
    const zeilen = await spuren("dokument_erfasst");
    const med = zeilen.find((z) => z.details && z.details.datei);
    expect(med, "la saisie du médical laisse sa ligne").toBeTruthy();
    expect(med.details.datei, "« un fichier EST là » — l'existence").toBe("vorhanden");
    expect(med.details.fname, "…et jamais lequel").toBeFalsy();
    expect(JSON.stringify(med), "la signature d'échec de S39, au mot près").not.toContain(FNAME);
  });

  it("les AUTRES catégories sont inchangées — le BÜP nomme encore son fichier", async () => {
    await dossierFreiMitDatei();
    const zeilen = await spuren("dokument_erfasst");
    const buep = zeilen.find((z) => z.details && z.details.fname);
    expect(buep, "un document ordinaire garde son nom au journal").toBeTruthy();
    expect(buep.details.fname).toBe("buep-frei-2025.pdf");
  });
});

// ------------------------------------------------------------
describe("lignes (1) et (2) — le retrait NOMME, et le porteur l'apprend", () => {
  it("la ligne dokument_geloescht porte l'acteur, et pas le fichier", async () => {
    const { t4 } = await inDenPapierkorb();
    const [z] = await spuren("dokument_geloescht");
    expect(z.akteur, "« durch Sabine Reuter » — la cellule Verlauf de S39").toBe(VW);
    expect(z.details.kategorie).toBe("medizinisch");
    expect(JSON.stringify(z)).not.toContain(FNAME);
    expect(state().maDokumente.find((d) => d.id === t4.id).deletedAt,
      "le retrait ARCHIVE — il ne détruit pas").toBeTruthy();
  });

  it("une cloche part chez le porteur, elle nomme le TYPE et jamais le fichier", async () => {
    const { t4 } = await inDenPapierkorb();
    const g = await glockenFuer(FREI, "dokument-geloescht:", t4.id);
    expect(g.length, "1 dokument_geloescht — la valeur attendue de S39").toBe(1);
    expect(g[0].text).toContain("Bahnarzt-Untersuchung");
    expect(JSON.stringify(g[0])).not.toContain(FNAME);
  });
});

// ------------------------------------------------------------
//  LE DÉFAUT DE LA CONFIRMATION KONF2 : la purge laissait le fichier.
// ------------------------------------------------------------
describe("ligne (3), jouée avec un VRAI fichier — la purge emporte le binaire ET sa ligne", () => {
  it("après la purge, 0 occurrence du nom dans TOUS les magasins, binaire compris", async () => {
    const { t4 } = await inDenPapierkorb();
    expect(JSON.stringify(MEM), "avant : le nom est là").toContain(FNAME);

    const r = await purge(t4.id);
    // L'ordre compte : quand ce banc rougit, c'est la PHRASE DU SCÉNARIO qu'il
    // doit dire — « 0 occurrence » — pas le nom d'un champ de retour.
    expect(JSON.stringify(MEM), "0 occurrence dans AUCUN magasin — binaire compris").not.toContain(FNAME);
    expect(await getFile(DATEI), "le scanné médical n'est plus au magasin").toBeFalsy();
    expect(fileindexIds(await sGet(FILEINDEX_KEY, [])), "l'index ne le porte plus").not.toContain(DATEI);
    expect(JSON.stringify(akte()), "…ni la Personalakte — la cellule Postfach/index de S39").not.toContain(FNAME);
    expect(r.dateiEntfernt, "l'entrée de Personalakte est partie").toBe(true);
    expect(r.binaerEntfernt, "…ET le binaire lui-même").toBe(true);
    expect(r.indexzeileEntfernt, "…ET sa ligne d'index").toBe(true);
  });

  it("l'invariant du lieu tient — aucune ligne d'index sans fichier après la purge", async () => {
    const { t4 } = await inDenPapierkorb();
    await purge(t4.id);
    const abgleich = await fileindexZeilenPruefen();
    expect(abgleich.zeilenOhneDatei, "une ligne morte fait échouer une restauration (R21)").toEqual([]);
    expect(abgleich.stimmt).toBe(true);
  });

  it("« und alles andere bleibt » — le fichier du BÜP voisin ne bouge pas d'un octet", async () => {
    const { t2, t4 } = await inDenPapierkorb();
    const vorher = JSON.stringify(await getFile(NACHBAR));
    await purge(t4.id);
    expect(JSON.stringify(await getFile(NACHBAR)), "le voisin garde son binaire").toBe(vorher);
    expect(fileindexIds(await sGet(FILEINDEX_KEY, [])), "…et sa ligne").toContain(NACHBAR);
    expect(akte().dokumente[t2.id].fname, "…et son nom dans la Personalakte").toBe("buep-frei-2025.pdf");
    expect(state().maDokumente.find((d) => d.id === t2.id), "…et la pièce elle-même").toBeTruthy();
  });

  it("la trace dit que le fichier a été DÉTRUIT — sans jamais le nommer", async () => {
    const { t4 } = await inDenPapierkorb();
    await purge(t4.id);
    const [z] = await spuren("dokument_endgueltig_geloescht");
    expect(z.akteur).toBe(VW);
    expect(z.details.binaer, "l'existence se trace…").toBe("vernichtet");
    expect(z.details.indexzeile).toBe("entfernt");
    expect(JSON.stringify(z), "…le contenu jamais").not.toContain(FNAME);
  });

  it("un binaire encore revendiqué par une AUTRE pièce n'est pas emporté", async () => {
    // Deux documents, un seul fichier : purger l'un ne détruit pas la pièce
    // jointe de l'autre. (Le partage n'arrive pas par l'écran — chaque upload
    // forge son `dateiId` — mais un import ou une restauration peut le poser.)
    const { t4, tG25 } = await inDenPapierkorb();
    const zwilling = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "p-a2-ma5",
      typId: tG25.id, ablaufAm: "2028-02-04", fname: FNAME, dateiId: DATEI });
    const r = await purge(t4.id);
    expect(r.binaerEntfernt, "on purge la sienne, jamais celle du voisin").toBe(false);
    expect(await getFile(DATEI), "le binaire partagé survit").toBeTruthy();
    expect(akte().dokumente[zwilling.id].dateiId).toBe(DATEI);
    const [z] = await spuren("dokument_endgueltig_geloescht");
    expect(z.details.binaer).toBe("noch beansprucht");
  });

  it("une pièce SANS fichier se purge comme avant — rien n'est inventé", async () => {
    const tEh = await verwaltungRepository.dokumentTypSpeichern({ name: "Erste-Hilfe", kategorie: "pruefung" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: FREI, typId: tEh.id, ablaufAm: "2028-01-15" });
    await verwaltungRepository.dokumentLoeschen(d.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });
    const r = await purge(d.id);
    expect(r.endgueltig).toBe(true);
    expect(r.binaerEntfernt).toBe(false);
    const [z] = await spuren("dokument_endgueltig_geloescht");
    expect(z.details.binaer, "aucune ligne « binaire » là où il n'y a pas de fichier").toBeUndefined();
  });

  it("le passage par la corbeille reste obligé — un seul clic ne détruit aucun fichier", async () => {
    const { t4 } = await dossierFreiMitDatei();
    await expect(purge(t4.id)).rejects.toThrow(/Erst entfernen/);
    expect(await getFile(DATEI), "le binaire est intact tant que la pièce est au dossier").toBeTruthy();
  });
});
