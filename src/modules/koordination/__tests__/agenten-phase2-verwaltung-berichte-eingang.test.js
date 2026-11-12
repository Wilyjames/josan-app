// ============================================================
//  05.09.2026 (09 h 05) · ORDRE DE LE PROPRIÉTAIRE, MOT POUR MOT :
//
//  « tout Bericht porte une pièce jointe (dateiId + nom + type, téléversée par
//    la porte de fichiers, origine “Bericht”, archivée jamais détruite) ;
//    la boîte des Berichte reçus chez GF / Admin / Teamleiter se classe
//    (neu → gelesen → in Bearbeitung → erledigt / archiviert, tri, filtre,
//    “gelesen von <nom> le <date>” tracé, accusé visible chez l'auteur) ;
//    le droit `berichte_lesen` garde la lecture (matrice + lauf500.familie17) ;
//    cloche au destinataire. »
//
//  CE QUI ÉTAIT MESURÉ AVANT CE MATIN, et que ce banc empêche de revenir :
//   ① la LECTURE n'était gardée que par le MENU. `koordinationRepository
//     .uebersicht()` rendait tous les rapports de toutes les Abteilungen à qui
//     l'appelait — et le masquage d'écran n'est pas une frontière (TEST 2 du
//     13.08, n°403) : un profil kraftstoff qui ouvrait sa Todo-Ecke recevait
//     dans le même paquet la Lage de la paie ;
//   ② un rapport n'avait que DEUX états, « dans la liste » ou « archivé » : un
//     lecteur qui en recevait onze ne pouvait pas dire lesquels il avait lus,
//     et l'AUTEUR n'apprenait jamais que le sien avait été ouvert ;
//   ③ aucun rapport ne pouvait porter un fichier — le PDF d'une Lage de
//     semaine n'avait nulle part où aller.
//
//  CE BANC JOUE LA PORTE (le repository, sur le magasin mémoire, comme ses
//  voisins de koordination) et relit par les VRAIS lecteurs : `berichteEingang`,
//  `berichteZaehler`, `verlaufListe`, `notificationsRepository.list`,
//  `sammleDokumente` du Datencenter. Il ne lit le TEXTE d'aucune source :
//  toutes les règles mesurées ici sont des règles, pas des mises en page.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { SCHREIB_BEREICHE, schreibRollen, unentziehbar } from "../../../lib/roles.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { sammleDokumente } from "../../datencenter/logic.js";
import {
  BERICHT_LESER, BERICHT_STATUS, berichtLeser, darfBerichteLesen,
  berichtStatus, berichtStatusRoh, istBerichtStatus, sichtbareBerichte,
  berichteEingang, berichteZaehler, berichtGelesenText,
  berichtAnlagen, aktiveAnlagen, anlageGroesse, darfAnlageEntfernen,
  berichtGelesenNotif,
} from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const ANLAGE = { dateiId: "f-lage-36", dateiName: "Lage-KW36.pdf",
  typ: "application/pdf", groesse: 254_000 };

const melden = (abteilung, extra = {}) => koordinationRepository.berichtSpeichern({
  abteilung, titel: `Lage der Woche — ${abteilung}`,
  text: "Alles im Plan, zwei Punkte offen.", periode: "woche", datum: "2026-08-31", ...extra,
});
const alle = async (sicht) => (await koordinationRepository.uebersicht(sicht)).berichte;
const einer = async (id) => (await alle()).find((b) => b.id === id);

// ============================================================
//  ① LE DROIT — `berichte_lesen` EST UN DOMAINE DE LA MATRICE
// ============================================================
describe("① Le droit de lire les Berichte vit dans la matrice, pas à côté de la porte", () => {
  it("`berichte_lesen` est un domaine réglable, et il dit EXACTEMENT ce que la liste d'hier disait", () => {
    expect(SCHREIB_BEREICHE.berichte_lesen, "le domaine n'existe pas").toBeTruthy();
    expect(SCHREIB_BEREICHE.berichte_lesen.label).toBeTruthy();
    // Personne n'a gagné ni perdu un droit ce matin : le standard EST
    // `BERICHT_LESER`, à l'ordre de rangement près.
    // 07.10.2026 · lot Q1 — LA MATRICE A UN PORTEUR DE PLUS QUE LA LISTE
    // GRAVEE, et c est exactement ce que la decision du 05.09 rendait
    // possible : la liste de secours ne bouge plus, la matrice vit. Le
    // Qualitatsmanagement entre parce que son Aufgabe 8 est le
    // Qualitatsbericht a la Geschaeftsfuehrung. Ce qui est garde ici, c est
    // que la liste gravee reste CONTENUE dans la matrice : le repli ne donne
    // jamais un droit que la matrice refuse.
    for (const r of BERICHT_LESER) expect(schreibRollen("berichte_lesen"), r).toContain(r);
    expect([...schreibRollen("berichte_lesen")].sort()).toEqual(["chefin", "master", "qm", "teamleiter"]);
    // Q9 : master, chefin et teamleiter ne peuvent pas se le retirer entre eux.
    // Et il entre comme un porteur ORDINAIRE : les trois inamovibles restent
    // les trois memes, et la Geschaeftsfuehrung peut lui retirer ce droit.
    // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter »). `unentziehbar` ne filtre plus `DARF_RECHTE_AENDERN` mais `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
    expect([...unentziehbar("berichte_lesen")].sort())
      .toEqual(["chefin", "master"]);
  });

  it("la surcharge de la GF est OPPOSABLE : ouvrir le droit à un profil le lui ouvre vraiment", () => {
    const rechte = { berichte_lesen: ["chefin", "lohn"] };
    expect(darfBerichteLesen("lohn"), "sans surcharge, la paie ne lit pas les rapports").toBe(false);
    expect(darfBerichteLesen("lohn", rechte)).toBe(true);
    // `master` ne se perd JAMAIS d'une surcharge (règle de `schreibRollen`).
    expect(berichtLeser(rechte)).toContain("master");
    expect(darfBerichteLesen("kraftstoff", rechte)).toBe(false);
  });
});

// ============================================================
//  ② LA PORTE DE LECTURE — « QUE PAR CEUX QUI ONT LE DROIT »
// ============================================================
describe("② La porte de lecture — le droit garde la boîte, pas seulement le menu", () => {
  it("un profil SANS le droit ne reçoit que SES rapports, jamais ceux d'une autre Abteilung", async () => {
    await melden("lohn", { titel: "Lohn — Lage", autor: "buchhalterin@josan.de" });
    await melden("kraftstoff", { titel: "Kraftstoff — Lage" });

    const beiKraftstoff = await alle({ drole: "kraftstoff" });
    expect(beiKraftstoff.map((b) => b.abteilung), "la Lage de la paie a fuité").toEqual(["kraftstoff"]);

    // …et les TROIS lecteurs voient tout ce qui est remonté.
    for (const r of BERICHT_LESER) {
      expect((await alle({ drole: r })).length, r + " ne voit pas les rapports").toBe(2);
    }
  });

  it("l'AUTEUR voit toujours SES Berichte, même après avoir changé d'Abteilung", async () => {
    await melden("lohn", { titel: "Signé", autor: "anna@josan.de" });
    const gesehen = await alle({ drole: "kraftstoff", akteur: "anna@josan.de" });
    expect(gesehen.map((b) => b.titel)).toEqual(["Signé"]);
  });

  it("un appelant qui ne se NOMME pas passe — la garde est à la porte, pas dans un défaut d'argument", async () => {
    await melden("lohn");
    await melden("kraftstoff");
    // C'est la doctrine que le Datencenter écrit déjà en tête de sa porte : la
    // liste rendue ici est celle du magasin, et c'est l'appelant nommé qui est
    // jugé. La frontière réseau, elle, est la RLS.
    expect((await alle()).length).toBe(2);
    expect(sichtbareBerichte([{ abteilung: "lohn" }], {})).toHaveLength(1);
  });

  it("classer un rapport demande le droit de le lire — un profil sans lui est refusé", async () => {
    const b = await melden("kraftstoff");
    await expect(koordinationRepository.berichtStatusSetzen(
      { id: b.id, status: "erledigt", rolle: "kraftstoff" })).rejects.toThrow(/Berechtigung/);
    await expect(koordinationRepository.berichtGelesen(
      { id: b.id, rolle: "einsatzleiter" })).rejects.toThrow(/Berechtigung/);
    // …et la surcharge de la GF ouvre la porte à qui elle nomme.
    await expect(koordinationRepository.berichtStatusSetzen({ id: b.id, status: "erledigt",
      rolle: "lohn", schreibRechte: { berichte_lesen: ["chefin", "lohn"] } })).resolves.toBeTruthy();
  });
});

// ============================================================
//  ③ LE CLASSEMENT — neu → gelesen → in Bearbeitung → erledigt
// ============================================================
describe("③ La boîte se classe — quatre états, et l'archive à côté", () => {
  it("un rapport NAÎT « neu » ; les rapports d'AVANT ce matin se lisent « gelesen »", async () => {
    const b = await melden("fuhrpark");
    expect(b.status).toBe("neu");
    expect(berichtStatus(b)).toBe("neu");
    // L'ancien : aucun champ `status`. L'absence EST la signature de son âge —
    // onze rapports d'un mois ne doivent pas sonner comme du courrier du jour.
    expect(berichtStatus({ id: "vieux", titel: "Lage" })).toBe("gelesen");
    expect(istBerichtStatus("erfunden")).toBe(false);
    await expect(koordinationRepository.berichtStatusSetzen(
      { id: b.id, status: "erfunden", rolle: "chefin" })).rejects.toThrow(/Status/);
  });

  it("le cycle se parcourt, et l'archive est ORTHOGONALE — elle ne mange pas l'état d'avant", async () => {
    const b = await melden("fuhrpark");
    for (const s of ["gelesen", "in_bearbeitung", "erledigt"]) {
      const n = await koordinationRepository.berichtStatusSetzen(
        { id: b.id, status: s, akteur: "Chefin", rolle: "chefin" });
      expect(berichtStatus(n)).toBe(s);
    }
    const arch = await koordinationRepository.berichtArchivieren({ id: b.id, rolle: "chefin" });
    expect(berichtStatus(arch), "l'archive prime à l'affichage").toBe("archiviert");
    expect(berichtStatusRoh(arch), "« erledigt puis archivé » n'est pas « neu puis archivé »")
      .toBe("erledigt");
    const zurueck = await koordinationRepository.berichtWiederherstellen(
      { id: b.id, grund: "Nachfrage der GF", rolle: "chefin" });
    expect(berichtStatus(zurueck), "le retour ramène le rapport là où il en était").toBe("erledigt");
  });

  it("un NO-OP n'est pas un acte : re-classer au même état ne trace rien (Q20)", async () => {
    const b = await melden("fuhrpark");
    await koordinationRepository.berichtStatusSetzen(
      { id: b.id, status: "gelesen", akteur: "Chefin", rolle: "chefin" });
    const vorher = (await verlaufListe()).filter((e) => e.aktion === "bericht_status").length;
    await koordinationRepository.berichtStatusSetzen(
      { id: b.id, status: "gelesen", akteur: "Chefin", rolle: "chefin" });
    const nachher = (await verlaufListe()).filter((e) => e.aktion === "bericht_status").length;
    expect(nachher, "un regard de plus a fait une ligne de journal de plus").toBe(vorher);
  });

  it("le tri, le filtre et la recherche sont dans UNE fonction — les deux écrans la partagent", async () => {
    await melden("lohn", { titel: "Aaa Lohn", datum: "2026-08-24", autor: "zoe" });
    const b2 = await melden("fuhrpark", { titel: "Bbb Fuhrpark", datum: "2026-08-31", autor: "anna" });
    await koordinationRepository.berichtStatusSetzen(
      { id: b2.id, status: "erledigt", akteur: "Chefin", rolle: "chefin" });
    const liste = await alle();

    // datum : le plus RÉCENT d'abord (une boîte d'entrée, pas un annuaire).
    expect(berichteEingang(liste, {}).map((b) => b.titel)).toEqual(["Bbb Fuhrpark", "Aaa Lohn"]);
    expect(berichteEingang(liste, { sortierung: "autor" }).map((b) => b.autor)).toEqual(["anna", "zoe"]);
    expect(berichteEingang(liste, { sortierung: "abteilung" }).map((b) => b.abteilung))
      .toEqual(["fuhrpark", "lohn"]);
    // status : « neu » en tête — la boîte montre d'abord ce que personne n'a ouvert.
    expect(berichteEingang(liste, { sortierung: "status" })[0].titel).toBe("Aaa Lohn");
    // filtres
    expect(berichteEingang(liste, { status: "erledigt" }).map((b) => b.titel)).toEqual(["Bbb Fuhrpark"]);
    expect(berichteEingang(liste, { abteilung: "lohn" }).map((b) => b.titel)).toEqual(["Aaa Lohn"]);
    expect(berichteEingang(liste, { suche: "zoe" }).map((b) => b.titel)).toEqual(["Aaa Lohn"]);
    // le compte par état, pour le bandeau
    const z = berichteZaehler(liste);
    expect(z.neu).toBe(1); expect(z.erledigt).toBe(1); expect(z.gesamt).toBe(2);
  });

  it("le compteur ne déborde JAMAIS de la liste que ce lecteur a le droit de voir", async () => {
    await melden("lohn");
    await melden("kraftstoff");
    const liste = await alle();
    expect(berichteZaehler(liste, { drole: "kraftstoff" }).gesamt,
      "le bandeau compte des rapports que l'écran ne montre pas").toBe(1);
    expect(berichteEingang(liste, { drole: "kraftstoff" }).map((b) => b.abteilung)).toEqual(["kraftstoff"]);
  });
});

// ============================================================
//  ④ « GELESEN VON … » ET L'ACCUSÉ CHEZ L'AUTEUR
// ============================================================
describe("④ La lecture laisse une marque, et l'auteur l'apprend", () => {
  it("la PREMIÈRE ouverture nomme son lecteur et sa date — la seconde ne la réécrit pas", async () => {
    const b = await melden("fuhrpark");
    const gelesen = await koordinationRepository.berichtGelesen(
      { id: b.id, akteur: "Chefin Anna", rolle: "chefin" });
    expect(gelesen.gelesenVon).toBe("Chefin Anna");
    expect(gelesen.gelesenRolle).toBe("chefin");
    expect(String(gelesen.gelesenAm)).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(berichtGelesenText(gelesen)).toMatch(/gelesen von Chefin Anna am \d{2}\.\d{2}\.\d{4}/);

    // Un SECOND lecteur ne vole pas la première ouverture — c'est un fait.
    const wieder = await koordinationRepository.berichtStatusSetzen(
      { id: b.id, status: "in_bearbeitung", akteur: "Teamleiter Max", rolle: "teamleiter" });
    expect(wieder.gelesenVon, "le second lecteur a réécrit la lecture du premier").toBe("Chefin Anna");
    // …et rien ne s'invente tant que personne n'a ouvert.
    expect(berichtGelesenText({ titel: "Lage" })).toBe("");
  });

  it("l'ACCUSÉ part chez l'auteur — une fois, et une seule", async () => {
    const b = await melden("fuhrpark");
    const glocke = () => notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect((await glocke()).some((n) => n.id === `bericht:${b.id}:gelesen`)).toBe(false);

    await koordinationRepository.berichtGelesen({ id: b.id, akteur: "Chefin Anna", rolle: "chefin" });
    const acc = (await glocke()).filter((n) => n.id === `bericht:${b.id}:gelesen`);
    expect(acc, "l'auteur n'apprend pas que son rapport a été ouvert").toHaveLength(1);
    expect(acc[0].typ).toBe("bericht_gelesen");
    expect(acc[0].titel, "la cloche part en ALLEMAND de source — elle se traduit chez le lecteur")
      .toBe("Dein Bericht wurde gelesen");

    // Le deuxième lecteur ne fait pas sonner une seconde fois : c'est « lu par
    // la Leitung » que l'auteur attend, pas un compteur de lecteurs.
    await koordinationRepository.berichtStatusSetzen(
      { id: b.id, status: "erledigt", akteur: "Teamleiter Max", rolle: "teamleiter" });
    expect((await glocke()).filter((n) => n.id === `bericht:${b.id}:gelesen`)).toHaveLength(1);
    // Sans lecture, aucune cloche à construire.
    expect(berichtGelesenNotif({ id: "x", abteilung: "lohn" })).toBeNull();
  });

  it("le classement laisse une trace nommée au Verlauf (n°158), avec l'ancien et le nouvel état", async () => {
    const b = await melden("fuhrpark");
    await koordinationRepository.berichtStatusSetzen(
      { id: b.id, status: "in_bearbeitung", akteur: "Chefin Anna", rolle: "chefin" });
    const e = (await verlaufListe()).find((x) => x.aktion === "bericht_status");
    expect(e, "classer un rapport ne laisse rien derrière").toBeTruthy();
    expect(e.vorher).toBe("neu");
    expect(e.nachher).toBe("in_bearbeitung");
    // n°159 : la PERSONNE dans « qui », le PROFIL dans sa propre colonne.
    expect(e.akteur).toBe("Chefin Anna");
    expect(e.rolle).toBe("chefin");
  });
});

// ============================================================
//  ⑤ L'ANLAGE — « archivée, jamais détruite »
// ============================================================
describe("⑤ La pièce jointe d'un Bericht", () => {
  it("elle voyage en RÉFÉRENCE (dateiId + nom + type), jamais en octets", async () => {
    const b = await melden("fuhrpark", { anlagen: [ANLAGE] });
    const a = berichtAnlagen(b);
    expect(a).toHaveLength(1);
    expect(a[0].dateiId).toBe("f-lage-36");
    expect(a[0].dateiName).toBe("Lage-KW36.pdf");
    expect(a[0].typ).toBe("application/pdf");
    expect(a[0].von, "la pièce dit qui l'a déposée").toBeDefined();
    expect(JSON.stringify(b), "le binaire est entré dans le magasin du rapport")
      .not.toMatch(/data:|base64/);
    expect(anlageGroesse(254_000)).toBe("248 KB");
    expect(anlageGroesse(0), "un chiffre faux est pire qu'un chiffre absent").toBe("");
  });

  it("une correction du titre n'emporte pas la pièce (« ce que l'appelant ne NOMME pas est conservé »)", async () => {
    const b = await melden("fuhrpark", { anlagen: [ANLAGE] });
    const korr = await koordinationRepository.berichtSpeichern({ id: b.id, abteilung: "fuhrpark",
      titel: "Lage der Woche — fuhrpark (korrigiert)", periode: "woche", datum: "2026-08-31" });
    expect(berichtAnlagen(korr)).toHaveLength(1);
    expect(korr.status, "une correction ne renvoie pas un rapport traité dans la pile du lundi")
      .toBe("neu");
  });

  it("l'auteur la retire TANT QUE le rapport n'est pas lu — et « retirer » veut dire ARCHIVER", async () => {
    const b = await melden("fuhrpark", { anlagen: [ANLAGE], autor: "anna@josan.de" });
    expect(darfAnlageEntfernen(b, "anna@josan.de")).toBe(true);
    const ohne = await koordinationRepository.berichtAnlageEntfernen(
      { id: b.id, anlageId: "f-lage-36", akteur: "anna@josan.de" });
    expect(aktiveAnlagen(ohne), "la pièce est encore portée par le rapport").toHaveLength(0);
    const bleibt = berichtAnlagen(ohne);
    expect(bleibt, "la pièce a été DÉTRUITE — le propriétaire : « jamais détruite »").toHaveLength(1);
    expect(bleibt[0].archiviert).toBe(true);
    expect(bleibt[0].dateiId, "le fichier a perdu son adresse").toBe("f-lage-36");
    expect((await verlaufListe()).some((e) => e.aktion === "bericht_anlage_archiviert")).toBe(true);
  });

  it("… et une fois LU, plus personne ne réécrit ce qui a été lu", async () => {
    const b = await melden("fuhrpark", { anlagen: [ANLAGE], autor: "anna@josan.de" });
    await koordinationRepository.berichtGelesen({ id: b.id, akteur: "Chefin", rolle: "chefin" });
    const gelesen = await einer(b.id);
    expect(darfAnlageEntfernen(gelesen, "anna@josan.de")).toBe(false);
    await expect(koordinationRepository.berichtAnlageEntfernen(
      { id: b.id, anlageId: "f-lage-36", akteur: "anna@josan.de" })).rejects.toThrow(/Berechtigung/);
    // Et un tiers n'y touche pas non plus, lu ou pas.
    const frisch = await melden("lohn", { anlagen: [ANLAGE], autor: "anna@josan.de" });
    expect(darfAnlageEntfernen(frisch, "jemand-anderes@josan.de", "kraftstoff")).toBe(false);
  });

  it("elle entre au DATENCENTER sous l'origine « Bericht », et elle y RESTE une fois retirée", async () => {
    const b = await melden("fuhrpark", { anlagen: [ANLAGE], autor: "anna@josan.de" });
    const berichte = await alle();
    const docs = sammleDokumente({ berichte });
    const d = docs.find((x) => x.dateiId === "f-lage-36");
    expect(d, "le PDF de la Lage n'entre nulle part").toBeTruthy();
    expect(d.kategorie).toBe("bericht");
    expect(d.herkunft).toEqual({ view: "berichte", id: b.id });
    expect(d.name).toBe("Lage-KW36.pdf");

    // Retirée du rapport, la pièce reste au centre — c'est le sens du mot de
    // le propriétaire : elle n'est plus au Bericht, elle n'est pas détruite.
    await koordinationRepository.berichtAnlageEntfernen(
      { id: b.id, anlageId: "f-lage-36", akteur: "anna@josan.de" });
    expect(sammleDokumente({ berichte: await alle() }).some((x) => x.dateiId === "f-lage-36")).toBe(true);
    // …et l'archivage du rapport ne l'emporte pas davantage.
    await koordinationRepository.berichtArchivieren({ id: b.id, rolle: "chefin" });
    expect(sammleDokumente({ berichte: await alle() }).some((x) => x.dateiId === "f-lage-36")).toBe(true);
  });

  it("le statut de la pièce au centre suit celui du rapport — rien n'arrive « neu » deux fois", async () => {
    const b = await melden("fuhrpark", { anlagen: [ANLAGE] });
    expect(sammleDokumente({ berichte: await alle() })
      .find((x) => x.dateiId === "f-lage-36").startStatus).toBe("neu");
    await koordinationRepository.berichtStatusSetzen(
      { id: b.id, status: "erledigt", akteur: "Chefin", rolle: "chefin" });
    expect(sammleDokumente({ berichte: await alle() })
      .find((x) => x.dateiId === "f-lage-36").startStatus).toBe("bearbeitet");
  });
});

// ============================================================
//  ⑥ LA CLOCHE AU DESTINATAIRE — elle n'a pas bougé, et elle suit le droit
// ============================================================
describe("⑥ La cloche au destinataire", () => {
  it("les trois lecteurs sont prévenus du dépôt, chacun une fois", async () => {
    const b = await melden("fuhrpark");
    for (const r of BERICHT_LESER) {
      const glocke = await notificationsRepository.list({ art: "dispo", drole: r });
      expect(glocke.filter((n) => n.id === `bericht:${b.id}:${r}`), r).toHaveLength(1);
    }
  });

  it("les quatre états de la boîte sont EXACTEMENT ceux que l'ordre nomme", () => {
    expect(BERICHT_STATUS).toEqual(["neu", "gelesen", "in_bearbeitung", "erledigt"]);
  });
});
