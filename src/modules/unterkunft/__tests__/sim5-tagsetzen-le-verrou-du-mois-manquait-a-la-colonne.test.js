// ============================================================
//  SIM5 — O6 · LA COLONNE DE L'EINSATZTABELLE N'AVAIT PAS LE VERROU DU MOIS.
//
//  `unterkunftRepository.tagSetzen` (repository.js:522) est la porte
//  jour-par-jour du plan : choisir un logement pour un homme un jour donne
//  BORNE A LA VEILLE la periode couvrante d'un AUTRE logement (il a
//  demenage), ou la SUPPRIME si elle ne durait qu'un jour.
//
//  Elle deplace donc des NUITS, et une nuit est un loyer.
//
//  TOUTES LES AUTRES PORTES DU MODULE QUI DEPLACENT UNE NUIT CONSULTENT LE
//  VERROU : `belegen`/`belegungPatchen` (l.460), `freigeben` (l.687),
//  `auszugZuruecknehmen` (l.731), les paiements (l.597, 645, 1496, 1550,
//  1636, 1662), la Zuordnung (l.1306), le Vertrag (l.1412), l'Entscheidung
//  (l.1869, 1893, 1915, 2034). VINGT APPELS. `tagSetzen` : AUCUN.
//
//  LE DEGAT, CHIFFRABLE. Un sejour 10.09 -> 30.09 dans un septembre CLOS ;
//  un clic sur le 15 le borne au 14 : QUINZE NUITS de loyer disparaissent
//  d'un mois deja arrete, sans un mot. Le Monatsabschluss est precisement la
//  promesse que ce chiffre ne bouge plus.
//
//  ET LA MAISON A DEJA DIT COMMENT S'Y PRENDRE. Train 4, 18.10.2026, dans
//  `belegungPatchen` juste au-dessus : « les mois CHANGES se demandent au
//  verrou — l'ancienne borne comme la nouvelle ». Des BORNES, pas des
//  etendues. On suit cette phrase au mot : le mois du jour touche, et pour
//  chaque sejour raccourci ou supprime, le mois de son ANCIENNE borne et
//  celui de la NOUVELLE.
//
//  C'EST CE QUI REND LA CLAUSE ④ DECISIVE. Un sejour 25.09 -> 10.10 avec
//  SEPTEMBRE OUVERT et OCTOBRE CLOS : un clic sur le 28.09 le borne au
//  27.09 et fait disparaitre TOUT OCTOBRE. Un verrou qui ne regarderait que
//  le mois du jour clique (septembre, ouvert) laisserait passer. C'est le
//  demi-correctif que cette clause interdit — et c'est exactement le defaut
//  que je portais deja a l'etat : le verrou d'App.jsx:10920 teste le mois du
//  JOUR AFFICHE, pas celui de l'ancienne borne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "SIM5-O6-Unterkunft";
const MA = { id: "sim5-tag-ma", name: "Tobias Kern" };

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

describe("SIM5 O6 — tagSetzen : un mois clos ne se laisse plus raccourcir", () => {
  it("① RACCOURCIR un sejour dans un mois CLOS est refuse, et le refus nomme le mois", async () => {
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, "2026-09-10", "2026-09-30");
    await clore("2026-09");
    let fehler = null;
    try {
      await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-15",
        unterkunftId: b.id }, AKTEUR);
    } catch (e) { fehler = e; }
    expect(fehler, "quinze nuits de loyer allaient partir d'un mois arrete").toBeTruthy();
    expect(String(fehler && fehler.message)).toMatch(/2026-09/);
    expect(String(fehler && fehler.message)).toMatch(/geschlossen/i);
  });

  it("② et apres ce refus, RIEN n'a bouge — ni la borne, ni la maison cible", async () => {
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, "2026-09-10", "2026-09-30");
    await clore("2026-09");
    try {
      await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-15",
        unterkunftId: b.id }, AKTEUR);
    } catch { /* le refus est la clause ① */ }
    const av = await belegungen(a.id);
    expect(av, "le sejour est intact").toHaveLength(1);
    expect(av[0].bis, "sa borne n'a pas recule").toBe("2026-09-30");
    expect(await belegungen(b.id), "et aucune journee n'est nee ailleurs").toHaveLength(0);
  });

  it("③ un mois OUVERT passe comme hier — le verrou ne deborde pas sur le quotidien", async () => {
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, "2026-09-10", "2026-09-30");
    await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-15",
      unterkunftId: b.id }, AKTEUR);
    const av = await belegungen(a.id);
    expect(av[0].bis, "le demenagement s'inscrit").toBe("2026-09-14");
    expect(await belegungen(b.id), "et la journee est posee").toHaveLength(1);
  });

  it("④ LE CAS QUI PIEGE UN DEMI-CORRECTIF : le mois de l'ANCIENNE borne compte aussi", async () => {
    // Sejour 25.09 -> 10.10. SEPTEMBRE OUVERT, OCTOBRE CLOS. Un clic sur le
    // 28.09 borne au 27.09 : tout OCTOBRE disparait. Un verrou qui ne lirait
    // que le mois du jour clique (septembre, ouvert) laisserait passer.
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, "2026-09-25", "2026-10-10");
    await clore("2026-10");
    let fehler = null;
    try {
      await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-28",
        unterkunftId: b.id }, AKTEUR);
    } catch (e) { fehler = e; }
    expect(fehler, "dix nuits d'octobre clos allaient partir par un clic de septembre")
      .toBeTruthy();
    expect(String(fehler && fehler.message), "et c'est OCTOBRE que le refus doit nommer")
      .toMatch(/2026-10/);
    const av = await belegungen(a.id);
    expect(av[0].bis, "la borne d'octobre a tenu").toBe("2026-10-10");
  });

  it("⑤ SUPPRIMER un sejour d'un seul jour dans un mois clos est refuse aussi", async () => {
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, "2026-09-15", "2026-09-15");
    await clore("2026-09");
    let fehler = null;
    try {
      await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-15",
        unterkunftId: b.id }, AKTEUR);
    } catch (e) { fehler = e; }
    expect(fehler, "une nuit unique est une nuit : elle ne s'efface pas d'un mois arrete")
      .toBeTruthy();
    expect(await belegungen(a.id), "elle est toujours la").toHaveLength(1);
  });

  it("⑥ POSER une journee dans un mois clos est refuse — on n'ajoute pas plus qu'on ne retire", async () => {
    const b = await haus("Rosenstrasse");
    await clore("2026-09");
    let fehler = null;
    try {
      await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-15",
        unterkunftId: b.id }, AKTEUR);
    } catch (e) { fehler = e; }
    expect(fehler, "un loyer qui APPARAIT dans un mois arrete le fausse autant")
      .toBeTruthy();
    expect(await belegungen(b.id)).toHaveLength(0);
  });

  it("⑦ l'AUSZUG du jour (unterkunftId vide) dans un mois clos est refuse", async () => {
    const a = await haus("Lindenweg");
    await sejour(a.id, "2026-09-10", "2026-09-30");
    await clore("2026-09");
    let fehler = null;
    try {
      await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-15",
        unterkunftId: null }, AKTEUR);
    } catch (e) { fehler = e; }
    expect(fehler, "vider la case est le meme deplacement de nuits").toBeTruthy();
    expect((await belegungen(a.id))[0].bis).toBe("2026-09-30");
  });

  it("⑧ un magasin muet ne fabrique pas un refus — l'absence n'est pas une preuve de faute", async () => {
    // La doctrine de `monatSperrePruefen` lui-meme (repository.js:52) :
    // « un magasin illisible ou une date inconnue ne se transforment JAMAIS
    // en refus ». Sans aucun Abschluss enregistre, le geste passe.
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, "2026-09-10", "2026-09-30");
    await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-15",
      unterkunftId: b.id }, AKTEUR);
    expect((await belegungen(a.id))[0].bis).toBe("2026-09-14");
  });

  it("⑩ et il NE BLOQUE PAS TROP : un sejour d'un mois clos que le jour ne touche pas laisse passer", async () => {
    // Un verrou qui refuse trop rend la colonne inutilisable, et c'est un
    // defaut symetrique de celui qu'on repare. L'homme a dormi au Lindenweg
    // en AOUT (clos) ; on le pose a la Rosenstrasse un jour d'OCTOBRE
    // (ouvert) : aout n'est pas touche, le geste doit passer.
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, "2026-08-01", "2026-08-20");
    await clore("2026-08");
    await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-10-05",
      unterkunftId: b.id }, AKTEUR);
    expect(await belegungen(b.id), "la journee d'octobre est posee").toHaveLength(1);
    const av = await belegungen(a.id);
    expect(av[0].bis, "et le sejour d'aout n'a pas ete touche").toBe("2026-08-20");
  });

  it("⑨ le refus dit sa SORTIE — « Erst den Monatsabschluss öffnen »", async () => {
    const a = await haus("Lindenweg");
    const b = await haus("Rosenstrasse");
    await sejour(a.id, "2026-09-10", "2026-09-30");
    await clore("2026-09");
    let fehler = null;
    try {
      await U.tagSetzen({ maId: MA.id, name: MA.name, datum: "2026-09-15",
        unterkunftId: b.id }, AKTEUR);
    } catch (e) { fehler = e; }
    expect(String(fehler && fehler.message),
      "un refus sans sortie est une impasse — la maison le dit partout")
      .toMatch(/Monatsabschluss öffnen/);
    expect(fehler && fehler.monatGeschlossen,
      "et il porte le mois en clair, comme le lot 524 l'exige").toBe("2026-09");
  });
});
