// ============================================================
//  M4 · TRAIN 42 · F4 — LA COLONNE `akteur` DU VERLAUF NOMME LA PERSONNE.
//
//  LE FAIT, MESURÉ (Gate Sweep ④, AUDIT). Trois portes mettaient dans la
//  colonne de la PERSONNE autre chose qu'une personne :
//    · un ENDROIT — `adresseGeaendert(..., "stammdaten")`, le champ d'adresse
//      d'un Kasten : « stammdaten a périmé 4 distances », et on ne pouvait
//      demander à personne pourquoi (BEWEIS-BANC-2026-11-28:269) ;
//    · un POSTE — `wer="Fuhrpark-Manager"`, posé en dur par les quatre écrans
//      du Fahrzeugpostfach, alors que Dennis Baum avait déposé la pièce
//      (BEWEIS-BANC-2026-11-28:292) ;
//    · un LIEU — « Kanal », quand l'appel ne nomme pas son auteur, alors que
//      Carla Ihde parlait (BEWEIS-BANC-2026-12-16:96).
//  La règle de la maison est plus ancienne (n°159, verlauf.js) : la PERSONNE
//  dans `akteur`, le RÔLE dans `rolle`, et le reste à côté. Elle était
//  inopérante ici parce qu'une chaîne qui RESSEMBLE à un nom gagne sur la
//  session (`akteurPerson` la laisse passer) : il fallait donc cesser de
//  dicter `akteur` à la porte.
//
//  CE BANC ne juge QUE les trois portes de F4, sur le monde de démo, avec une
//  personne de session connue. Les deux bancs du Gate Sweep ④ de la source
//  (lauf4/gs4-*) couvrent sept autres portes d'autres couloirs : ils ne sont
//  pas repris ici.
//
//  CE QUI EST GARDÉ, et le banc le vérifie : l'endroit descend dans
//  `details.quelle`, le poste reste dans `details.wer`, le rôle va dans
//  `rolle`. Rien n'est perdu — seule la colonne de la personne change de main.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { distanzRepository, DISTANZ_KEY } = await import("../../modules/einsatzsteuerung/repository.js");
const { distanzSchluessel, MATRIX_ART } = await import("../../modules/einsatzsteuerung/logic.js");
const { fuhrparkRepository, FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js");
const { kanalRepository, SAKRA_KANAL_KEY } = await import("../../modules/ln/kanalRepository.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const flag = await import("../../data/backendFlag.js");
const { ZURUECKNEHMEN_SCHALTER } = await import("../../modules/ln/kanalRepository.js");

const PERSONNE = { name: "VT2609 Einsatzleitung · Testperson Eins", drole: "einsatzleiter", rolle: "einsatzleiter" };
// Le Fuhrpark a sa propre porte de droits : la personne qui dépose la pièce est du Fuhrpark.
const PERSONNE_FZ = { name: "VT2609 Fuhrpark · Testperson Drei", drole: "fuhrpark", rolle: "fuhrpark" };

async function ligne(aktion) {
  const l = (await verlaufListe()) || [];
  return l.find((e) => e.aktion === aktion) || null;
}

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur(PERSONNE);
  flag._readFromFuerBank(null);
});

describe("F4 · le Verlauf nomme la personne — un endroit, un poste et un lieu quittent la colonne de l'acteur", () => {
  it("distanzen_veraltet : « stammdaten » n'est plus l'acteur, et l'endroit est gardé dans details.quelle", async () => {
    // la matrice est un objet plat, clé = distanzSchluessel (logic.js) ; `eintraege` la porte
    const k = distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: "Alt-Adresse 1", nach: "Ziel 1" });
    expect(k, "la clé de la case se construit").toBeTruthy();
    await S.sSet(DISTANZ_KEY, { eintraege: { [k]: { km: 12, lage: "ok", quelle: "banc", am: "2026-11-14T00:00:00.000Z" } } });
    const n = await distanzRepository.adresseGeaendert({ alt: "Alt-Adresse 1", neu: "Neu-Adresse 2" }, "stammdaten");
    expect(n, "la porte a bien travaillé : une distance périmée").toBeGreaterThan(0);
    const e = await ligne("distanzen_veraltet");
    expect(e).toBeTruthy();
    expect(e.akteur).toBe(PERSONNE.name);
    expect(e.akteur).not.toBe("stammdaten");
    expect(e.details && e.details.quelle, "l'endroit d'où le changement vient est gardé").toBe("stammdaten");
  });

  it("fahrzeug_dokument_angelegt : le poste n'est plus l'acteur, et il reste dans details.wer", async () => {
    setVerlaufAkteur(PERSONNE_FZ);   // le Fuhrpark ne laisse écrire que les siens
    await S.sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "fz-f4", kennzeichen: "AB-VT 2609", name: "Sprinter" }], dokumente: [] });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: "fz-f4", art: "versicherung", titel: "Versicherung",
      dateiId: "file-f4", dateiName: "vers.pdf", wer: "Fuhrpark-Manager", rolle: "fuhrpark",
    });
    const e = await ligne("fahrzeug_dokument_angelegt");
    expect(e).toBeTruthy();
    expect(e.akteur).toBe(PERSONNE_FZ.name);
    expect(e.akteur).not.toBe("Fuhrpark-Manager");
    expect(e.details && e.details.wer, "la mention du dossier n'est pas perdue").toBe("Fuhrpark-Manager");
  });

  it("sakra_nachricht : « Kanal » n'est plus l'acteur ; sans nom dicté, c'est la personne de session, et le rôle va dans rolle", async () => {
    await kanalRepository.senden({ text: "Probe am Kanal", vonRolle: "lnb", vonId: "u-f4" });
    const e = await ligne("sakra_nachricht");
    expect(e).toBeTruthy();
    expect(e.akteur).toBe(PERSONNE.name);
    expect(e.akteur).not.toBe("Kanal");
    expect(e.rolle, "le rôle a sa propre colonne").toBe("lnb");
  });

  it("sakra_nachricht : un nom dicté par l'écran reste l'acteur (rien ne régresse)", async () => {
    await kanalRepository.senden({ text: "Probe mit Name", vonName: "VT2609 LN-Management · Testperson Zwei", vonRolle: "lnb", vonId: "u-f4" });
    const e = await ligne("sakra_nachricht");
    expect(e.akteur).toBe("VT2609 LN-Management · Testperson Zwei");
  });

  // Le retrait vit derrière son propre interrupteur (komm:zuruecknehmen) : on l'allume
  // POUR CE BANC seulement, sinon la porte refuse avant d'écrire la ligne du Verlauf.
  it("sakra_nachricht_zurueckgenommen : le retrait non plus n'inscrit « Kanal » comme auteur", async () => {
    flag._readFromFuerBank({ [ZURUECKNEHMEN_SCHALTER]: "an" });
    await kanalRepository.senden({ text: "Probe zum Zurücknehmen", vonRolle: "lnb", vonId: "u-f4" });
    const store = await S.sGet(SAKRA_KANAL_KEY, { messages: [] });
    const msg = (store.messages || [])[(store.messages || []).length - 1];
    expect(msg, "le message est au magasin").toBeTruthy();
    await kanalRepository.zuruecknehmen({ id: msg.id, vonId: "u-f4", grund: "Tippfehler" });
    const e = await ligne("sakra_nachricht_zurueckgenommen");
    expect(e).toBeTruthy();
    expect(e.akteur).toBe(PERSONNE.name);
    expect(e.akteur).not.toBe("Kanal");
  });
});
