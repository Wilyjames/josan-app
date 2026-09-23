// ============================================================
//  R02 · BATTERIE V10 JOUEE EN MACHINE — 03.09.2026
//  AXES A1 (les droits du lieu), A3 (le cycle de vie), A13 (la trace).
//
//  Le dossier (docs/AUTOPILOT/V10/DOSSIERS/R02.md, §III) demande :
//    A1 — « qui cree, qui uploade, qui controle, qui refuse, qui lit le PDF :
//          chaque profil aux quatre verbes […] ; le Mitarbeiter ne voit que
//          le sien. »
//    A3 — « un LN : nait, s uploade, se controle, se refuse, s escalade, se
//          bearbeitet, se zuordnet ; ce qu une suppression laisse (la box,
//          la reclamation, la trace). »
//    A13 — « qui a uploade, qui a controle, qui a refuse avec quel motif,
//          qui a bearbeitet ; l escalade nommee. »
//
//  Le banc joue par les PORTES REELLES du module — `lnRepository`,
//  `lnManagementRepository`, `lnEintraege` — sur le magasin en memoire, et
//  relit le journal avec le lecteur REEL de l ecran Verlauf (`verlaufListe`)
//  et la cloche avec le lecteur REEL du destinataire
//  (`notificationsRepository.list`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { lnRepository, LN_KEY } from "../repository.js";
import { lnManagementRepository } from "../managementRepository.js";
import { lnEintraege, lnBilanz, lnKey, mapStatus } from "../logic.js";
import { eskalierteLn, lnManagementListe } from "../management.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const TAG = "13.07-19.07.26";
const MONDAY = new Date(2026, 6, 13);
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine : bloc 0 = Kaiserslautern (Sakra Ben lundi + mardi, SiPo Anna),
 *  bloc 1 = Homburg (Sakra Carla mercredi). Deux responsables distincts :
 *  c est ce qui permet de jouer A1 (« le Mitarbeiter ne voit que le sien »). */
function mkWeek() {
  const b0 = emptyBlock();
  b0.titles[0] = "Kaiserslautern Hbf"; b0.titles[1] = "Kaiserslautern Hbf";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo", anr: "A-4711" };
  b0.days[1] = { ...b0.days[1], uhrzeit: "07:00-17:00", kunde: "InfraGo", anr: "A-4711" };
  b0.pers = [mkPers(), mkPers()];
  b0.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
  b0.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b0.pers[1].perDay[1] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  const b1 = emptyBlock();
  b1.titles[2] = "Homburg";
  b1.days[2] = { ...b1.days[2], uhrzeit: "08:00-16:00", kunde: "Fwd", anr: "A-9000" };
  b1.pers = [mkPers()];
  b1.pers[0].perDay[2] = { funktion: "150 SA", gemeldet: "Carla", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONDAY.toISOString(), blocks: [b0, b1] };
}
const mkData = () => ({ weeks: [mkWeek()] });

const K_BEN_MO = lnKey(TAG, 0, 0);
const K_BEN_DI = lnKey(TAG, 0, 1);
const K_CARLA = lnKey(TAG, 1, 2);

const spuren = () => verlaufListe("ln");

// ============================================================
//  A1 — LES DROITS DU LIEU (part jouable en machine)
// ============================================================
describe("R02 · A1 — les droits du lieu : chacun ne voit que son Nachweis", () => {
  it("le Sakra Ben ne recoit QUE ses deux journees ; celle de Carla ne lui est jamais demandee", () => {
    const data = mkData();
    const ben = lnEintraege(data, "Ben", {});
    expect(ben.map((e) => e.key).sort()).toEqual([K_BEN_MO, K_BEN_DI].sort());
    expect(ben.some((e) => e.key === K_CARLA), "le LN d un autre chantier lui est reclame").toBe(false);
  });

  it("Carla ne voit que le sien — la symetrie du droit, prouvee des deux cotes", () => {
    const data = mkData();
    const carla = lnEintraege(data, "Carla", {});
    expect(carla.map((e) => e.key)).toEqual([K_CARLA]);
  });

  it("Anna (SiPo, non Sakra) ne porte aucun LN : la fonction fait le devoir, pas la presence", () => {
    // Wortlaut : le LN est porte par le Sakra (et le BUEP), pas par toute l equipe.
    expect(lnEintraege(mkData(), "Anna", {})).toHaveLength(0);
  });

  it("le Nachweis depose par Ben n apparait pas dans la liste de Carla, meme apres depot", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f-ben", fname: "LN_Ben.pdf", wer: "Ben" });
    const ln = await lnRepository.list();
    const carla = lnEintraege(mkData(), "Carla", ln);
    expect(carla).toHaveLength(1);
    expect(carla[0].status, "un depot etranger a change son ecran").toBe("angefordert");
  });

  it("le LN-Management, lui, voit les DEUX chantiers — c est son metier", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f-ben", fname: "LN_Ben.pdf", wer: "Ben" });
    const ln = await lnRepository.list();
    const liste = lnManagementListe(mkWeek(), ln, null);
    const keys = liste.map((z) => z.key);
    expect(keys).toContain(K_BEN_MO);
    expect(keys).toContain(K_CARLA);
  });
});

// ============================================================
//  A3 — LE CYCLE DE VIE : naissance → depot → controle → refus →
//  correction → escalade → acceptation ; et ce qu une suppression laisse.
// ============================================================
describe("R02 · A3 — le cycle de vie complet d un Leistungsnachweis", () => {
  it("il NAIT angefordert sans qu on ecrive rien : l absence est un etat, pas un trou", () => {
    const e = lnEintraege(mkData(), "Ben", {});
    expect(e.every((x) => x.status === "angefordert")).toBe(true);
    expect(lnBilanz(e).offen).toBe(2);
  });

  it("depot → eingereicht ; controle → akzeptiert ; l etat se lit par la porte du Sakra", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f1", fname: "LN.pdf", wer: "Ben" });
    let ln = await lnRepository.list();
    expect(lnEintraege(mkData(), "Ben", ln).find((e) => e.key === K_BEN_MO).status).toBe("eingereicht");

    await lnManagementRepository.akzeptieren({ key: K_BEN_MO, rec: ln[K_BEN_MO],
      akteur: "Dora (LN-Management)", baustelle: "Kaiserslautern Hbf", wer: "Ben" });
    ln = await lnRepository.list();
    expect(lnEintraege(mkData(), "Ben", ln).find((e) => e.key === K_BEN_MO).status).toBe("akzeptiert");
    expect(ln[K_BEN_MO].pruefer).toBe("Dora (LN-Management)");
  });

  it("refus → abgelehnt avec son motif ; le Sakra le lit sur SA ligne", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f1", fname: "LN.pdf", wer: "Ben" });
    let ln = await lnRepository.list();
    await lnManagementRepository.ablehnen({ key: K_BEN_MO, rec: ln[K_BEN_MO],
      grundId: "unleserlich", note: "Bitte scharf fotografieren.", akteur: "Dora",
      baustelle: "Kaiserslautern Hbf", wer: "Ben" });
    ln = await lnRepository.list();
    const zeile = lnEintraege(mkData(), "Ben", ln).find((e) => e.key === K_BEN_MO);
    expect(zeile.status).toBe("abgelehnt");
    expect(zeile.motiv, "un refus sans motif n est pas corrigible").toBeTruthy();
    expect(zeile.note).toBe("Bitte scharf fotografieren.");
    // Le refus remonte en tete de liste : c est l urgence du Sakra.
    expect(lnEintraege(mkData(), "Ben", ln)[0].key).toBe(K_BEN_MO);
  });

  it("S-085 — la CORRECTION ne remet pas le compteur de refus a zero, et le 2e refus escalade", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f1", fname: "LN.pdf", wer: "Ben" });
    let ln = await lnRepository.list();
    const r1 = await lnManagementRepository.ablehnen({ key: K_BEN_MO, rec: ln[K_BEN_MO],
      grundId: "unleserlich", akteur: "Dora", baustelle: "Kaiserslautern Hbf", wer: "Ben" });
    expect(r1.anzahl).toBe(1);
    expect(r1.eskalation, "le PREMIER refus n escalade pas").toBe(false);

    // le Sakra corrige et redepose : le compte de refus est de l HISTOIRE
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f2", fname: "LN_v2.pdf", wer: "Ben" });
    ln = await lnRepository.list();
    expect(ln[K_BEN_MO].anzahlAblehnungen, "le redepot a efface l histoire").toBe(1);
    expect(ln[K_BEN_MO].motiv, "le motif d avant survivait a la correction").toBeFalsy();

    const r2 = await lnManagementRepository.ablehnen({ key: K_BEN_MO, rec: ln[K_BEN_MO],
      grundId: "falsche_baustelle", akteur: "Dora", baustelle: "Kaiserslautern Hbf", wer: "Ben" });
    expect(r2.anzahl).toBe(2);
    expect(r2.eskalation, "le seuil du S-085 restait inatteignable").toBe(true);

    // A13 — l escalade est NOMMEE, et le Teamleiter la recoit.
    ln = await lnRepository.list();
    expect(eskalierteLn(ln, 2).map((x) => x.key)).toEqual([K_BEN_MO]);
    const cloches = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    const esk = cloches.filter((n) => n.typ === "ln_eskalation");
    expect(esk, "l escalade ne quittait pas le journal").toHaveLength(1);
    expect(esk[0].titel).toContain("2×");
  });

  it("un redepot apres escalade eteint l escalade : la balle est revenue au LN-Management", async () => {
    await sSet(LN_KEY, { [K_BEN_MO]: { st: "abgelehnt", anzahlAblehnungen: 2, wer: "Ben", motiv: "unleserlich" } });
    expect(eskalierteLn(await lnRepository.list(), 2)).toHaveLength(1);
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f3", fname: "LN_v3.pdf", wer: "Ben" });
    expect(eskalierteLn(await lnRepository.list(), 2)).toHaveLength(0);
  });

  it("SUPPRESSION — un depot encore modifiable se retire, et la journee redevient reclamee", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f1", fname: "LN.pdf", wer: "Ben" });
    await lnRepository.entfernen({ key: K_BEN_MO, grund: "Banc: Nachweis zurückgezogen" });
    const ln = await lnRepository.list();
    expect(ln[K_BEN_MO]).toBeUndefined();
    // La reclamation revient : c est « ce qu une suppression laisse ».
    expect(lnEintraege(mkData(), "Ben", ln).find((e) => e.key === K_BEN_MO).status).toBe("angefordert");
  });

  it("SUPPRESSION REFUSEE — un Nachweis deja juge ne s efface pas dans le dos du controleur", async () => {
    await sSet(LN_KEY, { [K_BEN_MO]: { st: "geprueft", wer: "Ben", pruefer: "Dora" } });
    const r = await lnRepository.entfernen({ key: K_BEN_MO, grund: "Banc: Nachweis zurückgezogen" });
    expect(r.verweigert).toBe(true);
    expect((await lnRepository.list())[K_BEN_MO].st).toBe("geprueft");
  });

  it("supprimer une clef inexistante ne fabrique ni etat ni trace", async () => {
    const r = await lnRepository.entfernen({ key: "gibt-es-nicht|0|3", grund: "Banc: Nachweis zurückgezogen" });
    expect(r.verweigert).toBeFalsy();
    expect(await spuren()).toHaveLength(0);
  });
});

// ============================================================
//  A13 — LA TRACE : qui a uploade, qui a controle, qui a refuse avec quel
//  motif, qui a bearbeitet. Garde n°158 : aucun acte sans trace.
// ============================================================
describe("R02 · A13 — la trace nomme chaque main du cycle", () => {
  it("les cinq gestes du cycle laissent cinq lignes, dans l ordre, avec leur acteur", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f1", fname: "LN.pdf", wer: "Ben" });
    let ln = await lnRepository.list();
    await lnManagementRepository.ablehnen({ key: K_BEN_MO, rec: ln[K_BEN_MO],
      grundId: "unleserlich", note: "unscharf", akteur: "Dora", baustelle: "Kaiserslautern Hbf", wer: "Ben" });
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f2", fname: "LN_v2.pdf", wer: "Ben" });
    ln = await lnRepository.list();
    await lnManagementRepository.akzeptieren({ key: K_BEN_MO, rec: ln[K_BEN_MO],
      akteur: "Dora", baustelle: "Kaiserslautern Hbf", wer: "Ben" });
    await lnRepository.entfernen({ key: lnKey(TAG, 0, 1), grund: "Banc: Nachweis zurückgezogen" }); // rien a retirer : pas de trace

    // Le journal se lit du plus RECENT au plus ancien (l ecran Verlauf) :
    // on le remet dans l ordre du recit pour lire le cycle.
    const v = [...(await spuren())].reverse();
    const aktionen = v.map((x) => x.aktion);
    expect(aktionen).toEqual(["ln_eingereicht", "ln_abgelehnt", "ln_korrigiert", "ln_akzeptiert"]);
    // QUI : le deposant pour les depots, le controleur pour les decisions.
    expect(v[0].akteur).toBe("Ben");
    expect(v[1].akteur).toBe("Dora");
    expect(v[2].akteur).toBe("Ben");
    expect(v[3].akteur).toBe("Dora");
    // AVEC QUEL MOTIF : le refus porte son grundId et sa note.
    expect(v[1].details.grundId).toBe("unleserlich");
    expect(v[1].details.note).toBe("unscharf");
    // QUEL CONTROLE : la correction dit qu elle est la 2e ronde (S-085).
    expect(v[2].details.runde).toBe(2);
    // n°129 : le binaire est nomme — le Nachweis se relit plus tard.
    expect(v[0].dateien).toEqual(["f1"]);
    expect(v[2].dateien).toEqual(["f2"]);
  });

  it("le retrait d un Nachweis nomme ce qu il emportait — l etat d ou il venait et son fichier", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f1", fname: "LN.pdf", wer: "Ben" });
    await lnRepository.entfernen({ key: K_BEN_MO, grund: "Banc: Nachweis zurückgezogen" });
    const v = await spuren();
    const weg = v.find((x) => x.aktion === "ln_entfernt");
    expect(weg, "retirer la preuve d une journee de travail sans temoin").toBeTruthy();
    expect(weg.vorher).toBe("hochgeladen");
    expect(weg.nachher).toBe(null);
    expect(weg.details.fileId).toBe("f1");
  });

  it("le depot declenche le travail du LN-Management — la cloche arrive, et elle OUVRE ce Nachweis", async () => {
    await lnRepository.einreichen({ key: K_BEN_MO, fileId: "f1", fname: "LN.pdf", wer: "Ben",
      baustelle: "Kaiserslautern Hbf", datumLabel: "Mo 13.07." });
    const cloches = await notificationsRepository.list({ art: "dispo", drole: "lnb" });
    const m = cloches.filter((n) => n.typ === "ln_eingereicht");
    expect(m, "le controleur devait deviner qu il avait du travail").toHaveLength(1);
    expect(m[0].ziel.lnKey, "le clic ouvrait la liste, pas CE Nachweis").toBe(K_BEN_MO);
    expect(m[0].ziel.weekTag).toBe(TAG);
    expect(m[0].ziel.bi).toBe(0);
  });

  it("A15/(110) — un rec sans etat n EXISTE pas : il ne devient akzeptiert que par le haken du plan", () => {
    expect(mapStatus(null, false)).toBe("angefordert");
    expect(mapStatus({ st: "" }, false)).toBe("angefordert");
    expect(mapStatus(null, true)).toBe("akzeptiert");
  });
});
