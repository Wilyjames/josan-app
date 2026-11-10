// ============================================================
//  08.10.2026 · WORTLAUT 473 et 517, LOT H4 : LES TROIS CARTES DU ZEITBEFUND
//  DE LA DÉMO VIVENT AUSSI DANS LE MAGASIN.
//
//  CE QUI A ÉTÉ MESURÉ (recette U-ZE-04 de la Seitenabdeckung, démo locale) :
//  une ligne dont les heures réelles étaient déjà saisies PERDAIT ses heures
//  à l'écran dès qu'on reprenait les Planzeiten des autres lignes du Kasten.
//
//  LA CAUSE. Le chargement de la démo (App.jsx, l'effet « Charge la DÉMO en
//  local ») posait `ist`, `anwesen` et `psaq` dans l'état React de l'hôte
//  SEULEMENT, jamais dans le magasin. Or l'écran Zeiterfassung relit lui-même
//  les trois magasins (clause 311) et ne garde la copie de l'hôte que tant
//  que le magasin est vide. La première écriture d'une porte du Zeitbefund
//  (`spiegelEintrag`, une case à la fois sur la vérité fraîche du magasin)
//  créait donc un magasin qui ne portait QUE la case écrite : l'écran passait
//  à cette copie, et la mesure semée disparaissait. La porte elle-même ne
//  pouvait pas voir la mesure (« schon erfasst » se lit au magasin), ni la
//  paie, ni la feuille du client.
//
//  LA RÈGLE. Le magasin porte ce que l'écran montre. Au chargement de la
//  démo, chaque carte semée est versée dans le magasin ; ce qu'une écriture y
//  a déjà posé l'emporte, case par case (une écriture est plus jeune qu'un
//  semis). Hors de la démo, rien n'est écrit : la production charge ces
//  cartes depuis le magasin, elle n'a rien à y verser.
// ============================================================

export const HOST_MAGAZINE = Object.freeze(["ist", "anwesen", "psaq"]);

/** Verse les cartes semées de la démo dans le magasin.
 *  @param {object} S les `demoStates` de `demoData()`
 *  @param {{demo:boolean, sGet:Function, sSet:Function, sSeriell:Function}} portes
 *  @returns {Promise<string[]>} les clés écrites */
export async function demoHostMagazineVersen(S, { demo, sGet, sSet, sSeriell } = {}) {
  if (!demo || !S || typeof S !== "object") return [];
  const geschrieben = [];
  for (const name of HOST_MAGAZINE) {
    const saat = S[name];
    if (!saat || typeof saat !== "object" || !Object.keys(saat).length) continue;
    const key = "state:" + name;
    await sSeriell(key, async () => {
      const frisch = await sGet(key, null);
      const vorhanden = frisch && typeof frisch === "object" ? frisch : {};
      await sSet(key, { ...saat, ...vorhanden });
    });
    geschrieben.push(key);
  }
  return geschrieben;
}

// ============================================================
//  08.10.2026 · LOT H5 : LES GENS DE LA DÉMO VIVENT AUSSI DANS LE MAGASIN.
//
//  CE QUI A ÉTÉ MESURÉ. Dans la démo, assigner une fonction à quelqu'un par
//  la Funktionsliste était refusé avec « Diese Personalakte gibt es nicht
//  mehr », alors que la personne était À L'ÉCRAN, nommée, avec ses lignes.
//
//  LA CAUSE, et elle n'est PAS dans la porte. L'effet « Charge la DÉMO en
//  local » d'App.jsx pose `demoData().stammdaten` dans l'état React de
//  l'hôte, et l'écran reçoit cette copie par sa propriété `stammdaten`. Le
//  magasin `app:stammdaten`, lui, reste vide : la démo ne le sème nulle part.
//  La porte `funktionenBestaetigen` relit le magasin (c'est la vérité fraîche,
//  et c'est juste), n'y trouve personne, et refuse. Hors de la démo les deux
//  côtés sont le MÊME magasin : l'hôte charge par `stammdatenLesen()`, qui
//  lit `app:stammdaten`, et se réabonne à cette clé. Le refus mesuré était
//  donc un artefact de la démo, pas un défaut de la porte, et le refus
//  lui-même est le bon dans le seul cas réel qui l'atteigne : une fiche
//  supprimée ailleurs pendant que l'écran est périmé.
//
//  LA RÈGLE, la même que ci-dessus. Le magasin porte ce que l'écran montre.
//  Ici le semis est un blob écrit d'un seul tenant par ses propres portes
//  (`stammdatenSchreiben`), pas une carte case par case : si le magasin porte
//  déjà des gens, il a été écrit, et il l'emporte ENTIER. Fondre à moitié un
//  blob et un semis inventerait un état qu'aucune porte ne produit jamais.
//  Hors de la démo, rien n'est écrit.
// ============================================================

import { STAMMDATEN_KEY } from "../lohnsaetze.js";

/** Verse les gens semés de la démo dans le magasin que les portes relisent.
 *  @param {object} sd le `stammdaten` de `demoData()`
 *  @param {{demo:boolean, sGet:Function, sSet:Function, sSeriell:Function}} portes
 *  @returns {Promise<string|null>} la clé écrite, ou null si rien n'était à verser */
export async function demoStammdatenVersen(sd, { demo, sGet, sSet, sSeriell } = {}) {
  if (!demo || !sd || typeof sd !== "object") return null;
  if (!Array.isArray(sd.mitarbeiter) || !sd.mitarbeiter.length) return null;
  let geschrieben = null;
  await sSeriell(STAMMDATEN_KEY, async () => {
    const frisch = await sGet(STAMMDATEN_KEY, null);
    const schonDa = frisch && typeof frisch === "object"
      && Array.isArray(frisch.mitarbeiter) && frisch.mitarbeiter.length;
    if (schonDa) return;
    await sSet(STAMMDATEN_KEY, sd);
    geschrieben = STAMMDATEN_KEY;
  });
  return geschrieben;
}

// ============================================================
//  03.11.2026 · DISPO-TEAM : DIE NACHRICHTEN UND DIE PRÄSENZ DER DEMO IM
//  MAGASIN. Dieselbe Regel wie oben : das Fenster des Dispo-Teams liest und
//  schreibt `state:dispomsgs` in der File des Schlüssels (frisch gelesen) —
//  ohne den Semis im Magasin hätte die erste Nachricht die Demo-Nachrichten
//  des Bildschirms verdrängt. Was eine Schreibung schon gesetzt hat, gewinnt.
//  Hors de la démo, rien n'est écrit.
// ============================================================
export async function demoDispoTeamVersen(S, { demo, sGet, sSet, sSeriell } = {}) {
  if (!demo || !S || typeof S !== "object") return [];
  const geschrieben = [];
  if (Array.isArray(S.dispomsgs) && S.dispomsgs.length) {
    await sSeriell("state:dispomsgs", async () => {
      const frisch = await sGet("state:dispomsgs", null);
      if (Array.isArray(frisch) && frisch.length) return;
      await sSet("state:dispomsgs", S.dispomsgs);
      geschrieben.push("state:dispomsgs");
    });
  }
  // Die Präsenz der Demo : KEIN Schlüssel (die echte lebt im Realtime-Kanal),
  // also kein sSet — sie geht in den Speicher des Tabs, ohne Netz.
  if (Array.isArray(S.dispopraesenz) && S.dispopraesenz.length) {
    const { praesenzSetzen } = await import("../../modules/dispoteam/praesenzSpeicher.js");
    praesenzSetzen(S.dispopraesenz);
  }
  return geschrieben;
}

// ============================================================
//  AUDIT 10.11.2026 · URLAUB M1 : LES ANTRÄGE DE LA DÉMO VIVENT AUSSI DANS LE MAGASIN.
//
//  MESURÉ : « Genehmigen » sur un Antrag semé rendait « Antrag nicht mehr
//  vorhanden », et la première saisie (téléphone, MA) remplaçait la liste par
//  sa seule ligne. La porte (abwesenheit/repository.js, `frischeListe`) relit
//  `state:antraege` au magasin ; la démo ne le posait que dans l'état React.
//  LA RÈGLE (celle du Lot H4, pour un TABLEAU) : chaque Antrag semé est versé ;
//  une ligne déjà écrite au magasin (même id) l'emporte, elle est plus jeune.
// ============================================================
/** @returns {Promise<string|null>} la clé écrite, ou null */
export async function demoAntraegeVersen(S, { demo, sGet, sSet, sSeriell } = {}) {
  if (!demo || !S || !Array.isArray(S.antraege) || !S.antraege.length) return null;
  let geschrieben = null;
  await sSeriell("state:antraege", async () => {
    const frisch = await sGet("state:antraege", null);
    const vorhanden = Array.isArray(frisch) ? frisch : [];
    const ids = new Set(vorhanden.map((a) => a && a.id));
    const fehlend = S.antraege.filter((a) => a && !ids.has(a.id));
    if (!fehlend.length) return;
    await sSet("state:antraege", [...fehlend, ...vorhanden]);
    geschrieben = "state:antraege";
  });
  return geschrieben;
}
