// ============================================================
//  SIM5 — O6 · LES ÉTENDUES : UN MOIS DU MILIEU SE VIDE AUSSI.
//
//  LA DÉCISION, ET ELLE RENVERSE LA MIENNE. Consignes §0 bis, 23.10.2026 à
//  02 h 37 (coordinateur cloud, par délégation) : « tout mois dont une NUIT,
//  un LOYER ou un MONTANT change se demande au verrou, pas seulement les mois
//  de l'ancienne et de la nouvelle borne ». C'est la question que j'avais
//  routée moi-même sous MONATSSPERRE-BORNES-OU-ETENDUES-01, et l'en-tête de
//  `monatsTore.js` la porte encore en « limite connue, et dite plutôt que
//  cachée ». Elle est tranchée : ÉTENDUES.
//
//  CE QUE LES BORNES NE VOIENT PAS, MESURÉ DANS LA PORTE. `tagSetzen` ne
//  scinde pas un séjour couvrant : il le BORNE A LA VEILLE
//  (`return [{ ...b, bis: tagVorher(datum) }]`, repository.js, branche
//  « umgezogen »). Toutes les nuits du jour touché jusqu'à l'ANCIEN `bis`
//  disparaissent donc de ce logement — pas seulement celle qu'on déplace.
//
//  D'OÙ LE CAS DÉCISIF : un séjour 25.06 → 10.09, et un clic sur le 15.07.
//  Le séjour tombe à 25.06 → 14.07. S'en vont : la fin de juillet, TOUT
//  AOÛT, et les dix premiers jours de septembre. La règle des bornes demande
//  {06 (ancien von), 09 (ancien bis), 07 (la veille, nouvelle borne)} — et
//  AOÛT N'Y EST PAS. Un août clos se vide donc en silence, alors que le
//  Monatsabschluss est précisément la promesse que ce chiffre ne bouge plus.
//
//  POURQUOI UN SEUL MOIS EST CLOS. Clore août et LAISSER OUVERTS juin,
//  juillet et septembre est ce qui rend le rouge concluant : les trois mois
//  que les bornes savent nommer ne peuvent pas porter le refus à la place du
//  mois du milieu. Avec les quatre clos, le banc ne prouverait rien.
//
//  POURQUOI DES MOIS PASSÉS, et c'est une mesure, pas un goût : la maison
//  refuse de clore un mois à venir (« Ein Monat in der Zukunft wird nicht
//  geschlossen », abschluss/repository.js:93, le mois courant excepté). Un
//  cas posé en novembre ne se jouerait donc pas du tout — ma première
//  écriture de ce banc l'a appris en rougissant pour LA MAUVAISE RAISON.
//
//  LA CLAUSE ④ INTERDIT LE DEMI-CORRECTIF : avec un séjour 25.05 → 10.09
//  tronqué au 14.06, ce sont DEUX mois du milieu qui se vident (juillet et
//  août). Un correctif qui ajouterait « le mois suivant la nouvelle borne »
//  passerait la clause ① et tomberait ici. C'est une étendue qu'on demande,
//  pas un mois de plus.
//
//  ET LA BRANCHE DU PREMIER JOUR NE TRONQUE PAS — mesuré, et cela a corrigé
//  ma première écriture de ce banc. Quand le jour cliqué est le `von` du
//  séjour, la porte le fait REPARTIR AU LENDEMAIN (`{ ...b, von: morgen }`,
//  après le garde de BUGS-947 · JOSAN-V2-L10) : une seule nuit s'en va, les
//  mois suivants gardent les leurs. La question des étendues ne se pose donc
//  pas là, et la clause ⑥ dit ce qui est vrai au lieu de ce que j'avais
//  supposé.
//
//  ET LA CLAUSE ⑤ GARDE L'AUTRE BORD. Un verrou qui refuse TROP rend la
//  colonne inutilisable : un séjour entièrement dans un mois ouvert passe,
//  même si un autre mois du calendrier est clos. Une correction qui
//  demanderait « tous les mois du monde » allumerait cette clause.
//
//  Le refus reste où il a toujours été : `monatSperrePruefen`, seule
//  autorité. Ce banc ne juge que les MOIS DEMANDÉS, et le refus qui s'ensuit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { tagSetzenMonate } from "../monatsTore.js";

const AKTEUR = "SIM5-O6-Etendues";
const MA = { id: "sim5-etendue-ma", name: "Tobias Kern" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name, kostenMonat = 900) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat }, AKTEUR);

const sejour = (uId, von, bis) =>
  U.belegen(uId, { maId: MA.id, name: MA.name, von, bis }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const belegungen = async (uId) =>
  ((await U.liste()).find((x) => x.id === uId) || {}).belegungen || [];

/** Le séjour qui enjambe quatre mois, et le jour qui le tronque. */
const VON = "2026-06-25", BIS = "2026-09-10", JOUR = "2026-07-15";
/** Les mois que l'ancienne règle des bornes savait déjà nommer. */
const BORNES = ["2026-06", "2026-07", "2026-09"];
/** Celui qu'elle ne voyait pas. */
const MILIEU = "2026-08";

const listeAvec = (von, bis) => [
  { id: "h-a", name: "Lindenweg", belegungen: [{ id: "b1", maId: MA.id, name: MA.name, von, bis }] },
  { id: "h-b", name: "Rosenstrasse", belegungen: [] },
];

describe("SIM5 O6 — étendues : tout mois dont une nuit change se demande au verrou", () => {
  it("① la fonction pure nomme TOUS les mois que la troncature vide, pas seulement les bornes", async () => {
    const monate = tagSetzenMonate({ liste: listeAvec(VON, BIS), maId: MA.id, name: MA.name,
      datum: JOUR, unterkunftId: "h-b" });
    // L'ASSERTION D'APPLICABILITE D'ABORD : sans elle, une sonde qui remettrait
    // les bornes pourrait passer en silence. Ces trois mois sont ce que
    // l'ancienne regle savait deja nommer — ils doivent le rester.
    for (const m of BORNES) expect(monate, "les bornes restent nommees : " + m).toContain(m);
    // ET LE MOIS DU MILIEU, que les bornes ne voient pas : tout aout s'en va.
    expect(monate, "aout se vide et doit etre demande au verrou").toContain(MILIEU);
  });

  it("② un AOÛT clos refuse la troncature, et le refus nomme août", async () => {
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, VON, BIS);
    await clore(MILIEU);
    // juin, juillet et septembre restent OUVERTS : aucun d'eux ne peut porter
    // le refus a la place du mois du milieu.
    for (const m of BORNES)
      expect(await abschlussRepository.istGeschlossen(m), "le mois " + m + " reste ouvert").toBe(false);
    let fehler = null;
    try { await U.tagSetzen({ maId: MA.id, name: MA.name, datum: JOUR, unterkunftId: b.id }, AKTEUR); }
    catch (e) { fehler = e; }
    expect(fehler, "la troncature videait aout : elle doit etre refusee").toBeTruthy();
    expect(String(fehler && fehler.message)).toContain(MILIEU);
    expect(String(fehler && fehler.message)).toContain("Tag im Plan setzen");
  });

  it("③ rien n'est ecrit quand le verrou refuse : le sejour garde son ancienne borne", async () => {
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, VON, BIS);
    await clore(MILIEU);
    try { await U.tagSetzen({ maId: MA.id, name: MA.name, datum: JOUR, unterkunftId: b.id }, AKTEUR); }
    catch { /* le refus est la clause ② */ }
    const bel = await belegungen(a.id);
    expect(bel.length, "aucune periode n'est apparue ni disparue").toBe(1);
    expect(bel[0].bis, "la borne n'a pas bouge").toBe(BIS);
    expect((await belegungen(b.id)).length, "le logement cible n'a rien recu").toBe(0);
  });

  it("④ DEUX mois du milieu, pas un : c'est une etendue, pas un mois de plus", async () => {
    // LA CLAUSE QUI INTERDIT LE DEMI-CORRECTIF. Un sejour 25.05 -> 10.09
    // tronque au 14.06 vide la fin de juin, JUILLET ENTIER, AOUT ENTIER et le
    // debut de septembre. Les bornes nomment {05, 09, 06}. Un correctif qui
    // ajouterait « le mois suivant la nouvelle borne » passerait la clause ①
    // et tomberait ici : il faut l'etendue entiere.
    const monate = tagSetzenMonate({ liste: listeAvec("2026-05-25", "2026-09-10"), maId: MA.id,
      name: MA.name, datum: "2026-06-15", unterkunftId: "h-b" });
    for (const m of ["2026-05", "2026-06", "2026-09"])
      expect(monate, "les bornes restent nommees : " + m).toContain(m);
    for (const m of ["2026-07", "2026-08"])
      expect(monate, "le mois du milieu " + m + " se vide entierement").toContain(m);
  });

  it("⑥ la branche du PREMIER JOUR ne retire qu'une nuit, et le mois de cette nuit est nomme", async () => {
    // MESURE, ET ELLE A CORRIGE MA PREMIERE ECRITURE DE CE BANC. Quand le jour
    // clique est le `von` du sejour, la porte ne tronque PAS : elle fait
    // repartir le sejour au lendemain (`return [{ ...b, von: morgen }]`,
    // repository.js, apres le garde de BUGS-947 · JOSAN-V2-L10). Une seule
    // nuit s'en va, les mois suivants gardent leurs nuits — la question des
    // etendues ne se pose donc pas ici, et j'avais eu tort de le supposer.
    const monate = tagSetzenMonate({ liste: listeAvec(JOUR, BIS), maId: MA.id, name: MA.name,
      datum: JOUR, unterkunftId: "h-b" });
    expect(monate, "le mois de la nuit retiree").toContain("2026-07");
  });

  it("⑦ un sejour A FIN OUVERTE perd aussi toutes les nuits jusqu'a aujourd'hui", async () => {
    // `bis` vide veut dire « le sejour court toujours » (BUGS-947 ·
    // JOSAN-V2-L10 le dit mot pour mot). La troncature le FERME a la veille :
    // toutes les nuits du jour clique jusqu'a maintenant s'en vont. Les bornes
    // n'en nomment aucune — `monatVon` d'une borne vide ne rend rien — et
    // l'etendue ne peut pas s'arreter a une borne qui n'existe pas. Elle
    // s'arrete donc au mois COURANT, le seul dernier mois qu'un verrou puisse
    // encore fermer. L'horloge est INJECTEE pour que la mesure ne depende pas
    // du jour ou l'on joue le banc.
    const monate = tagSetzenMonate({ liste: listeAvec("2026-06-25", ""), maId: MA.id,
      name: MA.name, datum: JOUR, unterkunftId: "h-b", jetzt: "2026-10-23" });
    expect(monate, "le mois du jour clique").toContain("2026-07");
    for (const m of ["2026-08", "2026-09", "2026-10"])
      expect(monate, "le mois " + m + " perd des nuits et doit etre demande").toContain(m);
  });

  it("⑤ L'AUTRE BORD : un verrou qui refuse trop rend la colonne inutilisable", async () => {
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    // un sejour entierement dans un mois OUVERT, et un mois clos ailleurs au
    // calendrier : le geste doit passer.
    await sejour(a.id, "2026-07-05", "2026-07-20");
    await clore(MILIEU);
    const aktionen = await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-07-12", unterkunftId: b.id }, AKTEUR);
    expect(Array.isArray(aktionen), "le geste a bien eu lieu").toBe(true);
    expect((await belegungen(b.id)).length, "la nuit est posee dans le logement choisi").toBe(1);
    const bel = await belegungen(a.id);
    expect(bel[0].bis, "et l'ancien sejour est borne a la veille, comme toujours").toBe("2026-07-11");
  });
});
