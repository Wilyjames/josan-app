// ============================================================
//  BUGS-947 · L13 — LES FICHES DE FAITS : CE QUE JE DECLARE A LA FENETRE,
//  MESURE ICI PLUTOT QUE RELU DE MEMOIRE.
//
//  La fenetre de bureau collecte, pour chaque garde de mois clos devenue
//  verte, un bloc `monat` : quel mois clos essayer, avec quelle `eingabe`,
//  et LE MOTIF EXACT que la porte rend — « le banc ⑦ lit chaque motif a sa
//  ligne de source », donc une paraphrase le ferait rougir. Mes quatre
//  portes sont `bewertungZuruecknehmen`, `ereignisEntscheiden`,
//  `schuldEntscheiden` et `stellungnahmeLoeschen` (S179-6), plus un bloc
//  `idempotenz` pour la premiere.
//
//  POURQUOI CE BANC EXISTE. Mon banc S179-6 mesure bien les trois refus,
//  mais il ne les lit qu'au `/ist abgeschlossen/` : il laisserait passer
//  un changement du MOT propre a chaque porte (`Rücknahme`, `Schuldfrage`,
//  `Löschen`) — precisement ce que je transmets, et precisement ce que le
//  banc ⑦ de la fenetre va epingler. Une fiche non mesuree est une fiche
//  qui derive en silence.
//
//  ET IL CORRIGE DEUX CHOSES QUE JE NE POUVAIS PAS AFFIRMER :
//   · `ereignisEntscheiden` n'a AUCUNE garde a lui. Sa seule exposition au
//     mois clos est la REPRISE d'une proposition deja acceptee, qui passe
//     par `bewertungZuruecknehmen` — donc son motif dit « Rücknahme », pas
//     « Entscheidung ». Et la voie d'ACCEPTATION ne peut pas atteindre un
//     mois clos : `bewertungHinzufuegen` date du jour (`jetzt()`), et le
//     mois d'un point est celui de son `createdAt` (`bewertungMonat`).
//   · l'idempotence de la reprise, y compris son defaut : elle filtre par
//     FAIT, pas par identite, tant qu'on ne nomme pas l'evenement.
//
//  Aucune donnee reelle, magasin en memoire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { notationRepository, NOTATION_KEY } from "../../../modules/notation/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker" });
});

// ============================================================
//  LE MOIS DE L ESSAI, ET UN AVERTISSEMENT POUR LA FENETRE.
//
//  Le gabarit de la fenetre date son essai du 27.11, parce que le monde du
//  Drehbuch cloture novembre le 03.12. Ici, non : `abschlussRepository`
//  REFUSE de clore un mois a venir — « Ein Monat in der Zukunft wird nicht
//  geschlossen » — et nous sommes en octobre 2026. Novembre ne se cloture
//  donc pas depuis ce banc, et la garde ne serait jamais atteinte.
//
//  Je mesure donc sur AOUT, deja passe. Le motif ne depend pas du mois (il
//  l interpole), donc la fiche reste vraie ; mais le banc ⑦ de la fenetre
//  doit clore novembre depuis la date de SON monde (apres le 03.12), sinon
//  c est `schliessen` qui refuse avant la porte, et pour une autre raison.
// ============================================================
const MONAT = "2026-08";
const TAG = `${MONAT}-27`;

const schliessen = async () => {
  await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
};

/** Un point de note DATE du 27.11 : `bewertungHinzufuegen` daterait
 *  d'aujourd'hui, et c'est un point de NOVEMBRE qu'il faut pour que le
 *  verrou ait quelque chose a mordre. */
async function punkt(e) {
  const S = (await sGet(NOTATION_KEY, null)) || {};
  const alt = Array.isArray(S.bewertungEreignisse) ? S.bewertungEreignisse : [];
  const neu = { notiz: "LAUF 4, essai", erstelltVon: "LAUF 4",
    createdAt: `${TAG}T08:00:00.000Z`, ...e };
  await sSet(NOTATION_KEY, { ...S, bewertungEreignisse: [...alt, neu] });
  return neu;
}

const etat = async () => (await sGet(NOTATION_KEY, null)) || {};

/** Les traces du jour : la tranche vive est `state:eventlog` elle-meme (les
 *  tranches prefixees ne portent que les jours REVOLUS, apres rotation). */
async function spuren(aktion) {
  const log = await sGet(EVENTLOG_KEY, []);
  return (Array.isArray(log) ? log : [])
    .filter((x) => x && (!aktion || x.aktion === aktion));
}

// ------------------------------------------------------------
//  ① LES QUATRE MOTIFS, MOT POUR MOT
// ------------------------------------------------------------
describe("Les motifs transmis a la fenetre sont ceux que la porte rend", () => {
  it("bewertungZuruecknehmen — « Rücknahme nicht möglich »", async () => {
    await punkt({ id: "p-ruck", mitarbeiterId: "m01", quelle: "einsatz",
      refId: "ref-11", delta: -3 });
    await schliessen();
    await expect(notationRepository.bewertungZuruecknehmen({
      mitarbeiterId: "m01", quelle: "einsatz", refId: "ref-11", akteur: "Sabine Krug" }))
      .rejects.toThrow("Monat 2026-08 ist abgeschlossen — Rücknahme nicht möglich");
  });

  it("schuldEntscheiden — « Schuldfrage nicht möglich »", async () => {
    const S = await etat();
    await sSet(NOTATION_KEY, { ...S, stellungnahmen: [{ id: "sn-1", mitarbeiterId: "m01",
      status: "offen", verursacher: "m01", text: "LAUF 4, essai" }] });
    await punkt({ id: "p-schuld", mitarbeiterId: "m01", quelle: "stellungnahme",
      refId: "sn-1", delta: -5 });
    await schliessen();
    await expect(notationRepository.schuldEntscheiden({ id: "sn-1", mitarbeiterId: "m01",
      entscheidung: "kein_verschulden",
      begruendung: "LAUF 4, essai : faute retiree apres la cloture de aout",
      entschiedenVon: "Sabine Krug" }))
      .rejects.toThrow("Monat 2026-08 ist abgeschlossen — Schuldfrage nicht möglich");
  });

  it("stellungnahmeLoeschen — « Löschen nicht möglich »", async () => {
    const S = await etat();
    await sSet(NOTATION_KEY, { ...S, stellungnahmen: [{ id: "sn-2", mitarbeiterId: "m01",
      status: "offen", text: "LAUF 4, essai" }] });
    await punkt({ id: "p-loesch", mitarbeiterId: "m01", quelle: "stellungnahme",
      refId: "sn-2", delta: -4 });
    await schliessen();
    await expect(notationRepository.stellungnahmeLoeschen("sn-2",
      "LAUF 4, essai : affaire effacee apres la cloture de aout"))
      .rejects.toThrow("Monat 2026-08 ist abgeschlossen — Löschen nicht möglich");
  });

  it("ereignisEntscheiden — le motif est celui de la REPRISE, et c'est un fait", async () => {
    // Sa seule exposition : revenir sur une proposition DEJA acceptee, dont
    // le point a ete pose en novembre. La cascade est `bewertungZuruecknehmen`,
    // donc le mot est le SIEN. Transmettre « Entscheidung » serait une
    // paraphrase, et le banc ⑦ la ferait rougir.
    const S = await etat();
    await sSet(NOTATION_KEY, { ...S, notenVorschlaege: [{ id: "vs-1", mitarbeiterId: "m01",
      quelle: "puenktlichkeit", refId: "ci-1", refTabelle: "checkins", delta: -3,
      notiz: "LAUF 4, essai", status: "angenommen", ereignisId: "p-vs" }] });
    await punkt({ id: "p-vs", mitarbeiterId: "m01", quelle: "puenktlichkeit",
      refId: "ci-1", delta: -3 });
    await schliessen();
    await expect(notationRepository.ereignisEntscheiden({ id: "vs-1",
      entscheidung: "abgelehnt",
      begruendung: "LAUF 4, essai : proposition refusee apres la cloture de aout",
      wer: "Sabine Krug" }))
      .rejects.toThrow("Monat 2026-08 ist abgeschlossen — Rücknahme nicht möglich");
  });

  it("et sa voie d ACCEPTATION ne peut pas atteindre un mois clos", async () => {
    // Un point neuf est date par la MAISON (`jetzt()`), et le mois d'un point
    // est celui de son `createdAt` : accepter ecrit donc toujours dans le mois
    // courant. Il n'y a pas de garde a declarer sur cette voie — il n'y a pas
    // de chemin.
    const S = await etat();
    await sSet(NOTATION_KEY, { ...S, notenVorschlaege: [{ id: "vs-2", mitarbeiterId: "m02",
      quelle: "puenktlichkeit", refId: "ci-2", refTabelle: "checkins", delta: -3,
      notiz: "LAUF 4, essai", status: "offen", ereignisId: null }] });
    await schliessen();
    const r = await notationRepository.ereignisEntscheiden({ id: "vs-2",
      entscheidung: "angenommen",
      begruendung: "LAUF 4, essai : proposition acceptee, le mois clos",
      wer: "Sabine Krug" });
    expect(r.status).toBe("angenommen");
    const pose = (await etat()).bewertungEreignisse.find((e) => e.id === r.ereignisId);
    expect(pose.createdAt.slice(0, 7), "le mois du point est celui du jour, jamais aout")
      .not.toBe(MONAT);
  });
});

// ------------------------------------------------------------
//  ② LE BLOC `idempotenz` DE LA REPRISE
// ------------------------------------------------------------
describe("bewertungZuruecknehmen, rejouee avec les memes valeurs", () => {
  const reprise = () => notationRepository.bewertungZuruecknehmen({
    mitarbeiterId: "m01", quelle: "einsatz", refId: "ref-11", akteur: "Sabine Krug" });

  it("le rejeu est un NON-GESTE, et il le dit par son compte", async () => {
    await punkt({ id: "p-idem", mitarbeiterId: "m01", quelle: "einsatz",
      refId: "ref-11", delta: -3 });
    expect(await reprise()).toEqual({ entfernt: 1 });
    expect(await reprise(), "rien a reprendre : rien n'est reecrit").toEqual({ entfernt: 0 });
    expect(await reprise()).toEqual({ entfernt: 0 });
    expect((await etat()).bewertungEreignisse).toHaveLength(0);
  });

  it("et il n'ajoute ni seconde ligne au journal, ni seconde cloche", async () => {
    await punkt({ id: "p-idem2", mitarbeiterId: "m01", quelle: "einsatz",
      refId: "ref-11", delta: -3 });
    await reprise();
    const une = (await spuren("bewertung_zurueckgenommen")).length;
    expect(une).toBe(1);
    await reprise();
    await reprise();
    expect((await spuren("bewertung_zurueckgenommen")).length,
      "le rejeu n'ecrit pas : `entfernt` est a zero, donc rien ne se trace").toBe(une);
  });

  it("LE DEFAUT A DECLARER : sans `ereignisId`, elle filtre par FAIT", async () => {
    // Un point REPOSE entre-temps sur le meme fait tombe au rejeu, bien qu'il
    // n'ait rien a voir avec le geste d'origine. Ce n'est pas un refus, c'est
    // un comportement — et la fiche de la fenetre doit le porter tel quel.
    await punkt({ id: "p-a", mitarbeiterId: "m01", quelle: "einsatz",
      refId: "ref-11", delta: -3 });
    expect(await reprise()).toEqual({ entfernt: 1 });
    await punkt({ id: "p-b", mitarbeiterId: "m01", quelle: "einsatz",
      refId: "ref-11", delta: -3 });
    expect(await reprise(), "le point NEUF tombe aussi").toEqual({ entfernt: 1 });
    expect((await etat()).bewertungEreignisse).toHaveLength(0);
  });

  it("nomme par son `ereignisId`, le rejeu ne peut plus emporter un voisin", async () => {
    // C'est S179-8, et c'est la sortie : l'appelant qui nomme SON evenement
    // obtient une reprise idempotente ET sans degat lateral.
    await punkt({ id: "p-c", mitarbeiterId: "m01", quelle: "einsatz",
      refId: "ref-11", delta: -3 });
    const nomme = () => notationRepository.bewertungZuruecknehmen({
      mitarbeiterId: "m01", ereignisId: "p-c", akteur: "Sabine Krug" });
    expect(await nomme()).toEqual({ entfernt: 1 });
    await punkt({ id: "p-d", mitarbeiterId: "m01", quelle: "einsatz",
      refId: "ref-11", delta: -3 });
    expect(await nomme(), "l'evenement nomme n'existe plus : rien ne bouge")
      .toEqual({ entfernt: 0 });
    expect((await etat()).bewertungEreignisse.map((e) => e.id)).toEqual(["p-d"]);
  });
});
