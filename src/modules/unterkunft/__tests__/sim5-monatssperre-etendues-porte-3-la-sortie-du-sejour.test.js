// ============================================================
//  SIM5 — O6 · ÉTENDUES, PORTE ③ : `freigeben` — LA SORTIE DU SÉJOUR.
//
//  `unterkunftRepository.freigeben` (repository.js:660) écrit le `bis` d'un
//  séjour : c'est la porte de l'Auszug. Elle DÉPLACE une fin, donc des nuits,
//  donc la vacance, donc les euros répartis à la Statistik.
//
//  SA RÈGLE D'AUJOURD'HUI, RELEVÉE À LA SOURCE (l.685-687, commentaire du
//  train 4 du 18.10.2026) : elle demande au verrou LES DEUX BORNES — « celui
//  de la fin qu'on écrit, et celui de la fin qu'elle remplace ». C'est déjà
//  mieux que la plupart de ses voisines, et ce n'est pas assez : entre les deux
//  bornes il peut y avoir des mois ENTIERS dont toutes les nuits changent, et
//  aucune des deux ne les nomme.
//
//  LA DÉCISION QUI LE TRANCHE : §0 bis du 23.10.2026 à 02 h 37, coordinateur
//  cloud par délégation — « tout mois dont une nuit, un loyer ou un montant
//  change se demande au verrou, pas seulement les mois de l'ancienne et de la
//  nouvelle borne ». Troisième porte du lot, une porte par commit.
//
//  LES TROIS FAÇONS DONT LES BORNES MENTENT ICI :
//
//    ① RACCOURCIR — séjour 25.06 → 10.09, Auszug le 15.07. S'en vont la fin de
//      juillet, TOUT AOÛT, et le début de septembre. Les bornes demandent
//      {07, 09} ; août : rien.
//
//    ④ ALLONGER — séjour 25.06 → 10.07, Auszug le 10.09. Des nuits NAISSENT
//      en juillet, AOÛT, septembre. Les bornes demandent {07, 09} ; août :
//      rien. Un loyer qui naît dans un mois arrêté le fausse autant qu'un
//      loyer qui en part.
//
//    ⑥ LA FIN OUVERTE — séjour 25.06 → (rien), Auszug le 15.07. Le séjour
//      courait TOUJOURS : la sortie lui donne une fin, et toutes les nuits du
//      15.07 à MAINTENANT s'en vont. Les bornes ne connaissent que {07} —
//      l'autre n'existe pas. L'étendue s'arrête au mois courant, le dernier
//      qu'un verrou puisse fermer, et `jetzt` permet au banc de le fixer.
//
//  UN SEUL MOIS EST CLOS DANS CHAQUE CLAUSE DE REFUS, et c'est ce qui rend le
//  rouge concluant : si les mois des bornes étaient clos eux aussi, ils
//  porteraient le refus à la place du mois du milieu.
//
//  ET DEUX CLAUSES GARDENT L'AUTRE BORD (⑤, ⑦) : une sortie entièrement dans
//  un mois ouvert passe, et la porte garde ses refus d'avant (une fin
//  antérieure au début).
//
//  Le refus reste dans `monatSperrePruefen`, seule autorité. Le calcul vit
//  dans `monatsTore.js`, qui n'est PAS cité — `repository.js` l'est (373
//  lignes, 1 751 citations), et sa l.687 porte le refus : elle ne bougera pas
//  d'un octet.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository as U } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
// L'ESPACE DE NOMS, ET NON L'IMPORT NOMMÉ : tant que `auszugMonate` n'existe
// pas, un import nommé casserait le FICHIER au chargement et les deux clauses
// de garde (⑤, ⑦) ne se joueraient même pas. Elles doivent être VERTES avant
// le correctif — c'est leur seul intérêt.
import * as Tore from "../monatsTore.js";

const AKTEUR = "SIM5-O6-Etendues-3";
const MA = { id: "sim5-etendue3-ma", name: "Tobias Kern" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const haus = (name, kostenMonat = 900) =>
  U.anlegen({ name, adresse: name + "str. 1", plaetze: 6, kostenMonat }, AKTEUR);

const clore = async (monat) => {
  await abschlussRepository.schliessen({ monat, akteur: AKTEUR, rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat), "le mois " + monat + " est bien clos")
    .toBe(true);
};

const belegungen = async (uId) =>
  ((await U.liste()).find((x) => x.id === uId) || {}).belegungen || [];

/** Un séjour posé AVANT toute clôture, et son identifiant. `bis` omis = la fin
 *  ouverte, celle du cas ⑥. */
const sejour = async (uId, von, bis) => {
  await U.belegen(uId, { maId: MA.id, name: MA.name, von, ...(bis ? { bis } : {}) }, AKTEUR);
  const bel = await belegungen(uId);
  return bel[bel.length - 1].id;
};

const ouverts = async (...mois) => {
  for (const m of mois)
    expect(await abschlussRepository.istGeschlossen(m), "le mois " + m + " reste ouvert").toBe(false);
};

const refus = async (fn) => {
  let fehler = null;
  try { await fn(); } catch (e) { fehler = e; }
  return fehler;
};

describe("SIM5 O6 — étendues porte ③ : l'Auszug demande tous les mois dont il déplace les nuits", () => {
  it("① la fonction pure nomme TOUS les mois que la sortie vide, pas seulement les bornes", () => {
    // Séjour 25.06 → 10.09, sortie le 15.07. Août entier s'en va.
    const m = Tore.auszugMonate({ alt: { von: "2026-06-25", bis: "2026-09-10" }, ende: "2026-07-15" });
    expect(m, "août est entre les deux bornes et personne ne le nomme")
      .toEqual(["2026-07", "2026-08", "2026-09"]);
    expect(m, "juin ne change pas : aucune de ses nuits ne bouge").not.toContain("2026-06");
  });

  it("② un AOÛT clos refuse la sortie, et le refus nomme août", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-06-25", "2026-09-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => U.freigeben(u.id, bId, "2026-07-15", AKTEUR));
    expect(f, "août se vidait : la sortie doit etre refusee").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect(String(f && f.message)).toContain("Auszug");
  });

  it("③ et RIEN n'est écrit quand le verrou refuse : la fin n'a pas bougé", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-06-25", "2026-09-10");
    await clore("2026-08");
    await refus(() => U.freigeben(u.id, bId, "2026-07-15", AKTEUR));
    expect((await belegungen(u.id))[0].bis, "la fin n'a pas bouge").toBe("2026-09-10");
  });

  it("④ ALLONGER : un AOÛT clos refuse aussi — un loyer qui NAÎT dans un mois arrêté le fausse", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-06-25", "2026-07-10");
    await clore("2026-08");
    await ouverts("2026-06", "2026-07", "2026-09");
    const f = await refus(() => U.freigeben(u.id, bId, "2026-09-10", AKTEUR));
    expect(f, "des nuits naissaient en aout : la sortie doit etre refusee").toBeTruthy();
    expect(String(f && f.message)).toContain("2026-08");
    expect((await belegungen(u.id))[0].bis, "la fin n'a pas bouge").toBe("2026-07-10");
  });

  it("⑥ LA FIN OUVERTE : les nuits perdues vont du jour écrit jusqu'à MAINTENANT", () => {
    // `bis` vide veut dire « le séjour court toujours ». L'étendue ne peut pas
    // s'arrêter à une borne qui n'existe pas : elle s'arrête au mois courant,
    // le dernier qu'un verrou puisse encore fermer. `jetzt` le fixe, sans quoi
    // cette clause changerait de verdict selon le jour où on la joue.
    const m = Tore.auszugMonate({ alt: { von: "2026-06-25" }, ende: "2026-07-15", jetzt: "2026-10-23" });
    expect(m, "du 15.07 a maintenant : juillet, aout, septembre, octobre")
      .toEqual(["2026-07", "2026-08", "2026-09", "2026-10"]);
  });

  it("⑤ L'AUTRE BORD : une sortie entièrement dans un mois OUVERT passe, un autre mois clos ailleurs", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-09-05", "2026-09-20");
    await clore("2026-06");
    await ouverts("2026-09");
    const r = await U.freigeben(u.id, bId, "2026-09-25", AKTEUR);
    expect(r, "la sortie dans un mois ouvert passe").toBeTruthy();
    expect((await belegungen(u.id))[0].bis).toBe("2026-09-25");
  });

  it("⑦ L'AUTRE BORD : la porte garde son refus d'avant — une fin ANTÉRIEURE au début", async () => {
    const u = await haus("Lindenweg");
    const bId = await sejour(u.id, "2026-09-05", "2026-09-20");
    const f = await refus(() => U.freigeben(u.id, bId, "2026-08-30", AKTEUR));
    expect(f, "une fin avant le debut fabrique une occupation qui n'a jamais eu lieu").toBeTruthy();
    expect(String(f && f.message)).toContain("Ende liegt vor dem Beginn");
  });
});
