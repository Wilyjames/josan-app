// ============================================================
//  P1 P54 (d2) · 2/3 — LA PORTE DE RÉSERVATION SUIT LA PERSONNE.
//
//  `urlaubVerbuchen` refuse tout net quand `urlaubstage(von, bis) <= 0`
//  (repository.js, première ligne utile). Tant que cette porte compte lun–ven,
//  une personne qui travaille le SAMEDI ne peut pas poser son samedi : la
//  demande est rejetée AVANT d'atteindre la liste des jours, et le défaut ne
//  se voit nulle part — ni au compte, ni à l'écran.
//
//  C'est pour cela que `urlaubstage` et `urlaubstageListe` suivent la personne
//  ENSEMBLE, sous la même clé.
//
//  Données FICTIVES (« MA-Test »). Aucun nom de personne, aucune donnée de paie.
//  ROUGE ATTENDU sur 8b2c35a640 : la porte y refuse le samedi.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { URLAUB_REGEL_SCHALTER } from "../../../lib/urlaubRegel.js";
import { URLAUB_REGEL_TAGE_SCHALTER } from "../../../lib/arbeitstage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { einheitUmstellen, EINHEIT_AKTION, UMSTELLUNG_AUS, UMSTELLUNG_NICHTS, UMSTELLUNG_KEIN_RECHT } from "../urlaubEinheitSchreiben.js";

const LOHN = { name: "Lohn-Test", rolle: "Lohnbuchhaltung", drole: "lohn" };
//  Mardi et samedi — le samedi est un vrai jour de travail pour cette personne.
const MA = { id: "ma-test", name: "MA-Test", vertrag: "teilzeit_80", arbeitstage: [2, 6] };
const SA = "2026-11-21";   // samedi
const LES_DEUX = () => schalterLeserSetzen(() => ({ [URLAUB_REGEL_SCHALTER]: "an", [URLAUB_REGEL_TAGE_SCHALTER]: "an" }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); setVerlaufAkteur(LOHN);
});
afterEach(() => { schalterLeserSetzen(null); });

describe("P1 P54 (d2) · la porte de réservation", () => {
  it("ÉTEINT : un samedi est refusé à la porte, comme aujourd'hui", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage).toBe(0);
    expect(r.konto).toBe(null);
  });
  it("ALLUMÉ : le samedi de qui travaille le samedi PASSE la porte et coûte un jour", async () => {
    LES_DEUX();
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage, "la porte ne refuse plus").toBe(1);
    expect(r.konto.gebuchteAntraege["a-1"].tageListe, "et la liste gelée porte bien ce samedi").toEqual([SA]);
  });
  it("ALLUMÉ sans `ma` : la porte reste celle d'aujourd'hui", async () => {
    LES_DEUX();
    const r = await verwaltungRepository.urlaubVerbuchen({ maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage, "aucune fiche passée : lun–ven, à l'octet").toBe(0);
  });
  it("ALLUMÉ : une semaine entière ne coûte que les jours travaillés", async () => {
    LES_DEUX();
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-2", von: "2026-11-16", bis: "2026-11-22", akteur: LOHN });
    expect(r.tage, "mardi et samedi").toBe(2);
    expect(r.konto.gebuchteAntraege["a-2"].tageListe).toEqual(["2026-11-17", SA]);
  });
  it("ÉTEINT, la même semaine coûte les cinq jours lun–ven", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-2", von: "2026-11-16", bis: "2026-11-22", akteur: LOHN });
    expect(r.tage).toBe(5);
  });
  it("le STORNO rend exactement ce qui avait été pris", async () => {
    LES_DEUX();
    await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-3", von: "2026-11-16", bis: "2026-11-22", akteur: LOHN });
    const s = await verwaltungRepository.urlaubStornieren({ ma: MA, maId: MA.id, antragId: "a-3", akteur: LOHN, grund: "Banc : Storno" });
    expect(s.konto.genommen, "le compte revient à zéro").toBe(0);
    expect(s.konto.gebuchteAntraege["a-3"], "et l'entrée disparaît du registre").toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ㉑ LE MARQUEUR D'UNITÉ SURVIT À LA BASCULE D'ANNÉE.
//
//  C'est déjà vrai par construction : `repository.js` construit le compte
//  repris avec un SPREAD (`{ ...bisher, … }`), et un champ inconnu de ce code
//  survit donc à la sauvegarde. Idem pour `jahresUebergang` et
//  `urlaubKontoAnzeige` (logic.js), qui rendent eux aussi des spreads.
//
//  Ce banc est vert le premier jour, et il faut l'écrire quand même : le jour
//  où quelqu'un remplacera un de ces spreads par une liste de champs énumérés,
//  `einheit` disparaîtrait EN SILENCE — un compte converti redeviendrait
//  lun–ven, et plus rien ne le dirait. (Fiche P54d2 § 10.9, banc 21.)
//
//  MESURE DU JOUR, et elle corrige la fiche sur un point : le marqueur SURVIT
//  (§ 10.9 a raison), mais il ne peut pas ENTRER par `urlaubSpeichern` — cette
//  porte lit une liste FERMÉE de champs sur son argument et jette le reste.
//  Le compte est donc posé ici comme la conversion le laisse : au magasin.
// ------------------------------------------------------------
describe("P1 P54 (d2) · ㉑ le marqueur d'unité survit à la bascule d'année", () => {
  const lager = async () => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[MA.id] || {};
  const legen = async (k) => { const S = (await sGet(VERWALTUNG_KEY, null)) || {}; await sSet(VERWALTUNG_KEY, { ...S, urlaubKonto: { ...(S.urlaubKonto || {}), [MA.id]: k } }); };

  it("un compte « personne » garde son marqueur quand l'année change", async () => {
    await legen({ anspruch: 12, genommen: 3, uebertrag: 2, jahr: 2026,
      einheit: "personne", convertiAm: "2026-11-17T06:00:00Z" });
    expect((await lager()).einheit, "posé").toBe("personne");
    //  La porte d'écriture reconstruit le compte (`{ ...bisher, … }`) : c'est
    //  elle qui pourrait perdre le champ en route.
    await verwaltungRepository.urlaubSpeichern(MA.id, { anspruch: 12, genommen: 3, uebertrag: 2, jahr: 2027 }, LOHN);
    const k = await lager();
    expect(k.jahr, "l'année a bien changé").toBe(2027);
    expect(k.einheit, "et le marqueur a suivi — sinon le compte redeviendrait lun–ven en silence").toBe("personne");
    expect(k.convertiAm, "la date de conversion aussi").toBe("2026-11-17T06:00:00Z");
  });
  it("un compte sans marqueur n'en gagne pas un en route", async () => {
    await verwaltungRepository.urlaubSpeichern(MA.id, { anspruch: 12, genommen: 3, uebertrag: 2, jahr: 2026 }, LOHN);
    await verwaltungRepository.urlaubSpeichern(MA.id, { anspruch: 12, genommen: 3, uebertrag: 2, jahr: 2027 }, LOHN);
    expect((await lager()).einheit, "absent = lun-ven, et rien ne l'invente").toBeUndefined();
  });
  it("et `urlaubSpeichern` ne sait pas le POSER — c'est pour cela qu'il faut une autre porte", async () => {
    await verwaltungRepository.urlaubSpeichern(MA.id, { anspruch: 12, genommen: 3, uebertrag: 2, jahr: 2026,
      einheit: "personne", convertiAm: "2026-11-17T06:00:00Z" }, LOHN);
    const k = await lager();
    expect(k.einheit, "jeté en silence : liste fermée de champs (mesuré, pas supposé)").toBeUndefined();
    expect(k.genommen, "le reste de la saisie passe normalement").toBe(3);
  });
});

// ------------------------------------------------------------
//  ㉕ L'ÉCRITURE DE LA CONVERSION, TRACÉE AU VERLAUF.
//
//  M5 (gsb5) : « l'écriture passe par l'APP — une fonction du repository,
//  tracée au Verlauf — jamais par SQL », et « aucune écriture de soldes n'est
//  exécutée : seulement la fonction, sous AUS, avec banc idempotent ».
//
//  Le cas, en une phrase : une semaine civile posée AVANT (comptée lun–ven,
//  5 jours) ; la personne travaille mardi et samedi ; le recompte exact ne
//  trouve qu'un seul de ces cinq jours. 5 → 1, et l'écart est au Verlauf.
// ------------------------------------------------------------
describe("P1 P54 (d2) · ㉕ la conversion écrit, une fois, et se trace", () => {
  const lager = async () => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[MA.id] || {};
  const spuren = async () => (await verlaufListe("verwaltung")).filter((e) => e.aktion === EINHEIT_AKTION);
  //  Posé la clé ÉTEINTE : c'est l'histoire réelle d'un compte d'aujourd'hui.
  const alteWoche = async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-alt", von: "2026-11-16", bis: "2026-11-22", akteur: LOHN });
    expect(r.tage, "cinq jours lun–ven, comme aujourd'hui").toBe(5);
  };
  const umstellen = () => einheitUmstellen({ mitarbeiter: [MA], akteur: LOHN, drole: "lohn",
    jetzt: "2026-11-17T06:00:00Z", regel: "feste_tage" });

  it("ÉTEINT : la porte ne lit rien et n'écrit rien", async () => {
    await alteWoche();
    const r = await umstellen();
    expect(r.geschrieben).toBe(0);
    expect(r.grund).toBe(UMSTELLUNG_AUS);
    const k = await lager();
    expect(k.genommen, "le compte est intact").toBe(5);
    expect(k.einheit, "et sans marqueur").toBeUndefined();
    expect(await spuren(), "aucune ligne au Verlauf").toHaveLength(0);
  });

  it("ALLUMÉ : le recompte exact est écrit, et le marqueur posé", async () => {
    await alteWoche();
    LES_DEUX();
    const r = await umstellen();
    expect(r.geschrieben, "un compte converti").toBe(1);
    expect(r.zeilen[0], "la ligne dit l'avant, l'après et l'écart").toMatchObject({ maId: MA.id, alt: 5, neu: 1, abweichung: -4, vorher: "lun-ven", nachher: "personne" });
    const k = await lager();
    expect(k.genommen, "un seul des cinq jours est un jour de travail de cette personne").toBe(1);
    expect(k.einheit, "et le compte porte SON unité").toBe("personne");
    expect(k.convertiAm).toBe("2026-11-17T06:00:00Z");
    expect(k.convertiRegel, "la règle appliquée est écrite au compte").toBe("feste_tage");
    expect(k.gebuchteAntraege["a-alt"].tageListe, "les dates gelées ne bougent pas — la preuve reste vérifiable").toEqual(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]);
  });

  it("la trace nomme les deux soldes, les deux unités et la règle", async () => {
    await alteWoche();
    LES_DEUX();
    await umstellen();
    const s = await spuren();
    expect(s, "une ligne par compte converti").toHaveLength(1);
    expect(s[0].vorher).toBe("5 (lun-ven)");
    expect(s[0].nachher).toBe("1 (personne)");
    expect(s[0].details).toMatchObject({ mitarbeiterId: MA.id, alt: 5, neu: 1, abweichung: -4, einheit: "personne", regel: "feste_tage" });
    expect(String(JSON.stringify(s[0])).includes(MA.name), "aucun nom de personne dans la trace").toBe(false);
  });

  it("IDEMPOTENTE : rejouée, elle n'écrit rien et ne réécrit pas sa date", async () => {
    await alteWoche();
    LES_DEUX();
    await umstellen();
    const r2 = await einheitUmstellen({ mitarbeiter: [MA], akteur: LOHN, drole: "lohn",
      jetzt: "2026-12-01T09:00:00Z", regel: "feste_tage" });
    expect(r2.geschrieben).toBe(0);
    expect(r2.grund).toBe(UMSTELLUNG_NICHTS);
    const k = await lager();
    expect(k.genommen, "le solde ne se recompte pas deux fois").toBe(1);
    expect(k.convertiAm, "et la date du premier passage tient").toBe("2026-11-17T06:00:00Z");
    expect(await spuren(), "une seule ligne, pas deux").toHaveLength(1);
  });

  it("un compte SANS demande datée n'est pas touché du tout", async () => {
    LES_DEUX();
    const S = (await sGet(VERWALTUNG_KEY, null)) || {};
    await sSet(VERWALTUNG_KEY, { ...S, urlaubKonto: { ...(S.urlaubKonto || {}), [MA.id]: { anspruch: 12, genommen: 4, uebertrag: 0, jahr: 2026 } } });
    const r = await umstellen();
    expect(r.geschrieben, "rien deviné").toBe(0);
    const k = await lager();
    expect(k.genommen).toBe(4);
    expect(k.einheit, "il reste dans son unité, et il SE VOIT dans la mesure").toBeUndefined();
  });

  it("sans le droit d'écrire au compte, la porte refuse", async () => {
    await alteWoche();
    LES_DEUX();
    const r = await einheitUmstellen({ mitarbeiter: [MA], akteur: LOHN, drole: "mitarbeiter",
      jetzt: "2026-11-17T06:00:00Z", regel: "feste_tage" });
    expect(r.grund).toBe(UMSTELLUNG_KEIN_RECHT);
    expect((await lager()).genommen, "le compte est intact").toBe(5);
  });
});

// ------------------------------------------------------------
//  ㉖ LE TROU DE L'EXCEPTION DU COMPTE VIDE (M5, 5bcw).
//
//  Un compte VIDE suit la personne tout de suite (il n'a aucun solde à
//  perdre). Mais sa première réservation le remplit : `kontoLeer` devient faux,
//  `kontoFolgtPerson` aussi — et le compte se relirait en lun–ven alors que sa
//  première demande a été comptée en jours de la personne. DEUX UNITÉS sur le
//  même compte, exactement ce que la garde interdit.
//
//  La réservation qui profite de l'exception fige donc SON unité dans la MÊME
//  écriture. M5 l'a lu dans le code avant moi ; je ne l'avais pas vu.
// ------------------------------------------------------------
describe("P1 P54 (d2) · ㉖ le compte vide fige son unité à la première réservation", () => {
  const lager = async () => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[MA.id] || {};
  const SA2 = "2026-11-28";   // le samedi suivant
  const poser = (antragId, tag) => verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId, von: tag, bis: tag, akteur: LOHN });

  it("la première demande pose le marqueur, et la DEUXIÈME reste dans la même unité", async () => {
    LES_DEUX();
    const un = await poser("a-1", SA);
    expect(un.tage, "le compte était vide : il suit la personne tout de suite").toBe(1);
    const k1 = await lager();
    expect(k1.einheit, "et son unité est FIGÉE dans la même écriture").toBe("personne");
    expect(k1.convertiRegel).toBe("compte vide");
    expect(k1.genommen).toBe(1);
    //  Sans le marqueur, ce compte n'est plus vide : la porte le relirait en
    //  lun–ven et REFUSERAIT ce second samedi — deux unités sur un compte.
    const deux = await poser("a-2", SA2);
    expect(deux.tage, "le second samedi passe encore").toBe(1);
    const k2 = await lager();
    expect(k2.genommen, "et le solde avance de un, pas de zéro").toBe(2);
    expect(k2.einheit, "l'unité ne bouge plus").toBe("personne");
    expect(k2.convertiAm, "et la date de bascule non plus").toBe(k1.convertiAm);
  });

  it("CLÉ ÉTEINTE ensuite : tout se relit lun–ven, ce compte-là compris", async () => {
    LES_DEUX();
    await poser("a-1", SA);
    expect((await lager()).einheit).toBe("personne");
    schalterLeserSetzen(null);   // la clé retombe
    const apres = await poser("a-2", SA2);
    expect(apres.tage, "sans les clés, un samedi est refusé — le marqueur ne décide RIEN tout seul").toBe(0);
  });

  it("sans fiche (le Büro-Kalender), aucun marqueur n'est posé", async () => {
    LES_DEUX();
    //  `bueroUrlaubHalbtag` ne connaît que l'id : la porte a compté lun–ven,
    //  et marquer « personne » mentirait sur ce qui vient d'être écrit.
    const r = await verwaltungRepository.urlaubVerbuchen({ maId: MA.id, antragId: "a-1", von: "2026-11-17", bis: "2026-11-17", akteur: LOHN });
    expect(r.tage, "un mardi, compté lun–ven").toBe(1);
    expect((await lager()).einheit, "et le compte reste dans son unité").toBeUndefined();
  });

  it("un compte qui porte DÉJÀ un solde ne gagne pas le marqueur en passant", async () => {
    LES_DEUX();
    const S = (await sGet(VERWALTUNG_KEY, null)) || {};
    await sSet(VERWALTUNG_KEY, { ...S, urlaubKonto: { ...(S.urlaubKonto || {}), [MA.id]: { anspruch: 12, genommen: 4, uebertrag: 0, jahr: 2026 } } });
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: "2026-11-17", bis: "2026-11-17", akteur: LOHN });
    expect(r.tage, "la porte compte lun–ven : ce compte a un solde à protéger").toBe(1);
    const k = await lager();
    expect(k.einheit, "et il attend la conversion, comme la garde de M5 l'exige").toBeUndefined();
    expect(k.genommen).toBe(5);
  });
});

// ------------------------------------------------------------
//  ㉗ LE « SAMEDI GRATUIT », REFUSÉ (M5, aaui/b46b).
//
//  La porte suivait la CLÉ ; le décompte suit l'UNITÉ DU COMPTE. Entre les
//  deux, un trou : clés allumées, compte NON converti, un samedi seul passait
//  la porte — puis la liste des jours, elle, comptait lun–ven et ne trouvait
//  rien. La demande s'inscrivait au registre **à 0 jour** : un congé posé,
//  accepté, qui ne coûte rien. Un samedi gratuit.
//
//  La porte suit donc la même unité que le décompte. Un compte qui porte un
//  solde garde la porte d'hier jusqu'à sa conversion.
// ------------------------------------------------------------
describe("P1 P54 (d2) · ㉗ le samedi gratuit", () => {
  const lager = async () => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[MA.id] || {};
  const legen = async (k) => { const S = (await sGet(VERWALTUNG_KEY, null)) || {}; await sSet(VERWALTUNG_KEY, { ...S, urlaubKonto: { ...(S.urlaubKonto || {}), [MA.id]: k } }); };
  const AVEC_SOLDE = { anspruch: 12, genommen: 4, uebertrag: 0, jahr: 2026 };

  it("clés AN, compte NON converti : le samedi seul est REFUSÉ, et rien n'est inscrit", async () => {
    LES_DEUX();
    await legen({ ...AVEC_SOLDE });
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage, "la porte d'hier, tant que ce compte n'est pas converti").toBe(0);
    expect(r.konto, "et surtout : AUCUNE inscription au registre").toBe(null);
    const k = await lager();
    expect((k.gebuchteAntraege || {})["a-1"], "pas de congé posé à 0 jour").toBeUndefined();
    expect(k.genommen, "le solde n'a pas bougé").toBe(4);
  });

  it("le MÊME cas sur un compte converti : accepté, et compté un jour", async () => {
    LES_DEUX();
    await legen({ ...AVEC_SOLDE, einheit: "personne", convertiAm: "2026-11-17T06:00:00Z" });
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage, "ce compte suit la personne : son samedi coûte un jour").toBe(1);
    expect(r.konto.genommen).toBe(5);
    expect(r.konto.gebuchteAntraege["a-1"].tageListe).toEqual([SA]);
  });

  it("et le compte VIDE garde son exception : son premier samedi passe et compte", async () => {
    LES_DEUX();
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: SA, bis: SA, akteur: LOHN });
    expect(r.tage).toBe(1);
    expect((await lager()).einheit).toBe("personne");
  });
});

// ------------------------------------------------------------
//  ㉘ SOUS AUS, RIEN NE CHANGE — MÊME UNE ERREUR (M5, ioeq 3b).
//
//  En faisant descendre la porte de deux lignes (elle doit avoir LU le compte
//  pour suivre son unité), j'avais déplacé AUSSI le chemin d'erreur : sous la
//  clé éteinte, une demande sans jour ouvré lisait désormais le magasin avant
//  de rendre 0. Un magasin illisible ne se comportait donc plus comme hier.
//
//  La règle est plus forte que le cas : sous AUS, rien ne change, pas même la
//  façon d'échouer. La porte d'hier est restée à sa place, gardée par la clé.
// ------------------------------------------------------------
describe("P1 P54 (d2) · ㉘ le chemin d'erreur sous AUS", () => {
  const DIMANCHE = "2026-11-22";
  it("clé ÉTEINTE, magasin illisible, demande sans jour ouvré : 0 jour, et pas une erreur", async () => {
    //  Le magasin ne se lit PAS DU TOUT : toute lecture jette. C'est la seule
    //  façon de prouver que la porte rend AVANT de lire, et pas après.
    Object.defineProperty(MEM, VERWALTUNG_KEY, { configurable: true, get() { throw new Error("magasin illisible"); } });
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: DIMANCHE, bis: DIMANCHE, akteur: LOHN });
    expect(r, "exactement la réponse d'hier").toEqual({ tage: 0, konto: null });
  });
  it("et le même refus sur un magasin sain, clé éteinte", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({ ma: MA, maId: MA.id, antragId: "a-1", von: DIMANCHE, bis: DIMANCHE, akteur: LOHN });
    expect(r.tage).toBe(0);
    expect(r.konto).toBe(null);
  });
});
