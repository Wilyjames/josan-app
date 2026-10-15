// ============================================================
//  LAUF 4 · LOT D1 · LES QUATRE CONSTATS `durchfuehrung` DE LA FILE,
//  INSTRUITS — ET AUCUN DES QUATRE N'EST UN DÉFAUT D'APP.
//
//  CE QUE LA FILE DE M4 M'ATTRIBUE (`BEFUNDE-M4-PART-D-APP.jsonl`,
//  `chez: "D1"`), et ce que la mesure en dit :
//
//   ① `D-AVIS-QUI-NE-PART-PAS` · `durchfuehrungRepository.alleDurchgefuehrt`
//      geste `2026-11-29|einsatzleiter|passage|…#kontrolle`
//      → PAS UN DÉFAUT. L'absence de cloche est une DÉCISION écrite de la
//        maison, motivée dans le corps même de la porte : « confirmer trente
//        Schichten d'un clic enverrait trente cloches que personne n'a
//        demandées. La cloche suit le geste NOMMÉ, ligne à ligne. »
//
//   ② `D-MOIS-CLOS-SANS-GARDE` · `alleDurchgefuehrt`
//      geste `2026-12-03|einsatzleiter|monat-zu|…#kontrolle`
//      → PAS UN DÉFAUT, et c'est le plus net des quatre : RIEN NE PASSE. Le
//        mois clos sort du lot, il est NOMMÉ dans `uebersprungen`, et le
//        magasin n'est pas touché. Ce que le contrôle ne trouve pas, c'est un
//        MOTIF DE REFUS — et un geste de masse n'en porte pas : il ne peut
//        pas porter de motif par Schicht, c'est toute la raison pour laquelle
//        il SAUTE au lieu de refuser (§5.2, Wortlaut 136). La kontrolle cite
//        elle-même la garde (`"quelle":"…/repository.js:531"`) avec
//        `"motif": null` : elle sait que la garde est là et cherche un refus
//        qui n'a jamais eu à exister.
//
//   ③ `D-JOURNAL-MUET` · `durchfuehrungRepository.setzen`
//      geste `2026-11-26|einsatzleiter|durchfuehrung-feststellen|M05-B01-1300#v3`
//      → PAS UN DÉFAUT : le seul cas où le journal se taise est le NO-OP, et
//        c'est une décision de Wilfrid, écrite dans le code — « bug franc —
//        on ne journalise pas un no-op ». Un vrai changement écrit sa ligne.
//
//   ④ `D-AVIS-QUI-NE-PART-PAS` · `setzen`, même geste
//      → PAS UN DÉFAUT : la cloche part dès qu'il y a un DESTINATAIRE. Sans
//        `maId`, il n'y a personne à prévenir, et inventer un destinataire
//        serait pire que le silence.
//
//  POURQUOI CE BANC EXISTE QUAND MÊME, ET POURQUOI IL N'EST PAS DU TRAVAIL
//  INVENTÉ. Quatre constats classés « défaut d'app » chez D1 n'en sont pas :
//  le dire sans preuve ne vaut rien, et les corriger aurait été pire — faire
//  sonner `alleDurchgefuehrt` enverrait les trente cloches que la maison a
//  refusées, et journaliser le no-op défaire ce que Wilfrid a tranché. Ce banc
//  ÉPINGLE donc les quatre décisions comme des décisions : si l'une change en
//  silence, il rougit, et le prochain lot saura que c'était voulu.
//
//  Mon verdict part à M4 et à COORD : ces quatre lignes sont du bruit
//  d'instrument (classe C), pas de la part d'app — la cause est dans ce que le
//  contrôle ATTEND, pas dans ce que l'app FAIT.
//
//  16.10.2026 · CE BANC EST DANS LA FAMILLE `rolle`/`drole` — voir
//  `d1-30-le-refus-qui-arrive-apres-le-clic.test.js` et le balayage de
//  `TABLEAU/D1.md` ㉛. Son acteur porte `rolle:` et PAS `drole:`, et
//  `torWache` ne lit que `drole` : sans lui, « hors session : rien a juger »,
//  la garde se TAIT (clause 250 ⑥). Ce que ce banc mesure est donc vrai et
//  PLUS ETROIT que son titre ne le laisse croire : il montre qu'aucun MOTIF
//  de refus ne revient, pas qu'aucun REFUS n'est possible — un profil sans
//  droit d'ecrire ce domaine ferait LEVER la meme porte.
//  > UN BANC QUI POSE UN ACTEUR DANS LE CHAMP QUE LA GARDE NE LIT PAS NE
//  > MESURE PAS UNE PORTE GARDEE : IL MESURE LA MEME PORTE SANS SA GARDE,
//  > ET IL PASSE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { DURCH_KEY } from "../../modules/durchfuehrung/logic.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";

const DEPOT = readFileSync(
  new URL("../../modules/durchfuehrung/repository.js", import.meta.url), "utf8");

//  LA SEMAINE DE MESURE N'EST PAS CELLE DU GESTE, ET C'EST FORCÉ. Le geste de
//  la file est daté 2026-11-26 / 2026-12-03, et l'horloge de ce conteneur est
//  au 14.10.2026 : `abschlussRepository.schliessen` REFUSE un mois futur
//  (« Ein Monat in der Zukunft wird nicht geschlossen »), donc le mois de
//  novembre n'est pas fermable ici du tout. La garde, elle, ne connaît pas le
//  mois : elle compare `tagIso(e.datum).slice(0,7)` à l'ensemble des mois
//  clos. On mesure donc sur un mois PASSÉ — même garde, même chemin, et c'est
//  le choix du banc déjà vert du module (`agenten-r10-massenkonstat`, qui ferme
//  2026-08). Ce qui est mesuré reste la garde, pas la date.
const TAG = "03.08-09.08.26";
const MONAT = "2026-08";
const MA = "p-vt2609-m05";
const LIGNE = { name: "Lukas Brandt", schichtKey: "b0:t3:p1", maId: MA,
  datum: "2026-08-03", baustelle: "VT2609-B01 Frankfurt" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});

const journal = () => verlaufListe("durchfuehrung");
// Le destinataire est un DESCRIPTEUR, pas une chaîne : `notifKey` compose
// `{ art: "ma", id }` → « ma:<id> ». La chaîne déjà composée rend le seed de
// démo et jamais les avis du Mitarbeiter — mesuré, et ça m'a coûté deux tours.
const glocke = () => notificationsRepository.list({ art: "ma", id: MA });

/** Ce que le geste fait sonner, et lui seul. */
async function avisDe(fait) {
  const avant = (await glocke()).map((m) => m.id);
  await fait();
  return (await glocke()).filter((m) => !avant.includes(m.id));
}

// ------------------------------------------------------------
//  ② LE MOIS CLOS — RIEN NE PASSE (le constat le plus net)
// ------------------------------------------------------------
describe("② `alleDurchgefuehrt` et le mois clos : rien ne passe", () => {
  it("la ligne du mois clos est SAUTÉE, NOMMÉE, et le magasin n'est pas touché", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT,
      akteur: "Lohnbuchhaltung", schnappschuss: { lohn: { brutto: 1000 } } });
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [LIGNE], akteur: "Marek Wolf" });
    expect(res.anzahl, "aucune écriture").toBe(0);
    expect(res.uebersprungen, "et elle est NOMMÉE").toHaveLength(1);
    expect(res.uebersprungen[0].name).toBe(LIGNE.name);
    expect(await sGet(DURCH_KEY, {}), "le magasin reste vide").toEqual({});
  });

  it("CE QUE LE CONTRÔLE CHERCHAIT : un motif de refus. La porte ne refuse pas, elle SAUTE", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT,
      akteur: "Lohnbuchhaltung", schnappschuss: { lohn: { brutto: 1000 } } });
    // Elle ne lève pas, et ne rend aucun `refus` : son contrat est
    // `{ anzahl, uebersprungen }`. Un contrôle qui attend un motif ne trouve
    // rien et conclut « le mois clos est passé » — alors que RIEN n'est passé.
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [LIGNE], akteur: "Marek Wolf" });
    expect(res.refus, "aucun motif : ce n'est pas un refus").toBeUndefined();
    expect(Object.keys(res).sort()).toEqual(["anzahl", "uebersprungen"]);
  });

  it("TÉMOIN CONTRAIRE : mois OUVERT, la même ligne s'écrit", async () => {
    const res = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [LIGNE], akteur: "Marek Wolf" });
    expect(res.anzahl).toBe(1);
    expect(res.uebersprungen).toEqual([]);
    expect(Object.keys(await sGet(DURCH_KEY, {})), "le magasin porte la semaine").toHaveLength(1);
  });

  it("et la raison du SAUT est écrite dans la porte, pas devinée ici", () => {
    expect(DEPOT).toContain("un geste de masse ne peut pas porter de motif par Schicht");
  });
});

// ------------------------------------------------------------
//  ① LA CLOCHE DU GESTE DE MASSE — UNE DÉCISION, PAS UN OUBLI
// ------------------------------------------------------------
describe("① `alleDurchgefuehrt` ne sonne pas, et c'est écrit", () => {
  it("le geste de masse ne fait partir AUCUN avis", async () => {
    const neufs = await avisDe(() => durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, eintraege: [LIGNE], akteur: "Marek Wolf" }));
    expect(neufs).toHaveLength(0);
  });

  it("TÉMOIN CONTRAIRE — le geste NOMMÉ, ligne à ligne, sonne bien", async () => {
    const neufs = await avisDe(() => durchfuehrungRepository.setzen({
      tag: TAG, name: LIGNE.name, maId: MA, schichtKey: LIGNE.schichtKey,
      status: "durchgefuehrt", akteur: "Nina", schichtDatum: LIGNE.datum,
      baustelle: LIGNE.baustelle, datumLabel: "03.08." }));
    expect(neufs, "la cloche suit le geste nommé").toHaveLength(1);
    expect(neufs[0].typ).toBe("schicht_erfasst");
  });

  it("LA DÉCISION, ÉPINGLÉE : si elle change en silence, ce banc rougit", () => {
    expect(DEPOT).toContain("le geste de MASSE (`alleDurchgefuehrt`) ne passe pas par ici");
    expect(DEPOT).toContain("trente cloches que personne n'a demandées");
  });
});

// ------------------------------------------------------------
//  ③ LE JOURNAL DE `setzen` — MUET SUR LE NO-OP SEULEMENT
// ------------------------------------------------------------
describe("③ `setzen` et le journal : seul le no-op se taît", () => {
  const poser = (status) => durchfuehrungRepository.setzen({
    tag: TAG, name: LIGNE.name, maId: MA, schichtKey: LIGNE.schichtKey,
    status, akteur: "Nina", schichtDatum: LIGNE.datum,
    baustelle: LIGNE.baustelle, datumLabel: "03.08." });

  it("un VRAI changement écrit sa ligne", async () => {
    await poser("durchgefuehrt");
    const j = await journal();
    expect(j.filter((e) => e.aktion === "durchfuehrung_durchgefuehrt")).toHaveLength(1);
  });

  it("le MÊME constat reposé n'en écrit pas une seconde — décision de Wilfrid", async () => {
    await poser("durchgefuehrt");
    const avant = (await journal()).length;
    await poser("durchgefuehrt");
    expect((await journal()).length, "aucune « décision » qui ne décide rien").toBe(avant);
  });

  it("LA DÉCISION, ÉPINGLÉE, avec son auteur", () => {
    expect(DEPOT).toContain("on ne journalise pas un no-op");
    expect(DEPOT).toContain("TRANCHÉ PAR WILFRID");
  });
});

// ------------------------------------------------------------
//  ④ LA CLOCHE DE `setzen` — IL FAUT UN DESTINATAIRE
// ------------------------------------------------------------
describe("④ `setzen` sonne dès qu'il y a quelqu'un à prévenir", () => {
  it("avec `maId`, l'avis part", async () => {
    const neufs = await avisDe(() => durchfuehrungRepository.setzen({
      tag: TAG, name: LIGNE.name, maId: MA, schichtKey: LIGNE.schichtKey,
      status: "durchgefuehrt", akteur: "Nina", schichtDatum: LIGNE.datum }));
    expect(neufs).toHaveLength(1);
  });

  it("sans `maId`, personne n'est prévenu — et inventer un destinataire serait pire", async () => {
    const avant = (await glocke()).length;
    await durchfuehrungRepository.setzen({
      tag: TAG, name: LIGNE.name, maId: null, schichtKey: LIGNE.schichtKey,
      status: "durchgefuehrt", akteur: "Nina", schichtDatum: LIGNE.datum });
    expect((await glocke()).length, "aucun avis sans destinataire").toBe(avant);
    // Mais l'écriture, elle, a bien eu lieu : le silence ne vient pas d'un refus.
    expect(Object.keys(await sGet(DURCH_KEY, {}))).toHaveLength(1);
  });
});
