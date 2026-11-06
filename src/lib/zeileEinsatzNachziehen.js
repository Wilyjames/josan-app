// ============================================================
//  AUDIT REMONTÉE R1 (06.11.2026) · BLOQUANT PAIE — « Zeile löschen »
//  RÉINDEXE AUSSI LES MAGASINS DE TERRAIN.
//
//  `delPersonenZeile` (App.jsx) fait `pers.splice(pi, 1)` : toutes les
//  rangées sous `pi` remontent d'un cran. `state:ist`, `state:anwesen` et
//  `state:psaq` sont clés `<weekTag>_<bi>_<d>_<pi>` ; la paie lit l'Ist PAR
//  CETTE CLÉ (zeitbefund/adapter.js), sans contrôle du nom. Sans ce pas,
//  chaque homme sous la ligne effacée était payé sur le pointage de celui du
//  dessus, et celui de la ligne effacée passait au suivant.
//
//  Décision de A : même règle que conf2/durchfuehrung
//  (lib/schichtSpeicher.js `nachZeilenLoeschungReindexieren`) :
//  `p < pi` reste, `p === pi` part, `p > pi` monte d'un cran.
//
//  Écriture : comme la cascade (`lotSchreiben`, U6 R8), le chemin d'aujourd'hui
//  (`positionsUmbau` : CAS de la clé entière, jamais la porte par ligne), et
//  la LECTURE se fait DANS la file de la clé (`sSeriell`), pour qu'une
//  collision rejouée relise le magasin au lieu d'écrire une carte périmée.
//  Chaque magasin est tenté ; ceux qui tombent sont NOMMÉS (`gefallen`),
//  jamais tus. Aucune réparation de données : l'app seule corrige.
// ============================================================
import { sGet, sSet, sSeriell } from "./storage.js";
import { positionsUmbau } from "./umzug/d6Ziele.js";
import { nachZeilenLoeschungReindexieren, ZEILE_EINSATZ_SPEICHER } from "./schichtSpeicher.js";
import { planGeschriebenAbonnieren } from "../data/repositories/planung.js";

/** v3 · ZF-06-g — la garde serveur ne reconnaît un déplacement que si le plan
 *  porte DÉJÀ, à la cible, l'homme de la case (migration 20261107137600). Le
 *  splice part par `saveWeekDebounced` : on attend que la semaine soit écrite
 *  (`planGeschriebenMelden`), au plus `frist` ms. Au-delà on écrit quand même :
 *  un refus de la garde est alors NOMMÉ (`gefallen`), jamais tu. */
export function planGeschriebenAbwarten(weekTag, { abonnieren = planGeschriebenAbonnieren, frist = 10000 } = {}) {
  return new Promise((fertig) => {
    let aus = false, weg = () => {};
    const ende = (r) => { if (aus) return; aus = true; clearTimeout(uhr); weg(); fertig(r); };
    const uhr = setTimeout(() => ende("zeit"), frist);
    weg = abonnieren((t) => { if (t === weekTag) ende("ok"); }) || (() => {});
  });
}

/**
 *  @returns `{ neu: { [magasin]: carte écrite }, gefallen: [magasin] }`.
 *           Un magasin inchangé n'est ni écrit ni rendu.
 */
export async function zeileEinsatzSpeicherNachziehen(weekTag, bi, pi, ioTeil = {}) {
  const io = { sGet, sSet, sSeriell, planWarten: () => planGeschriebenAbwarten(weekTag), ...ioTeil };
  const neu = {};
  const gefallen = [];
  await io.planWarten();
  await positionsUmbau(() => Promise.all(ZEILE_EINSATZ_SPEICHER.map((key) =>
    io.sSeriell(key, async () => {
      const alt = await io.sGet(key, {});
      const r = nachZeilenLoeschungReindexieren({ weekTag, speicher: { [key]: alt || {} } }, bi, pi);
      if (!r.geaendert.includes(key)) return;
      await io.sSet(key, r.speicher[key]);
      neu[key] = r.speicher[key];
    }).catch(() => { delete neu[key]; gefallen.push(key); }))));
  return { neu, gefallen };
}
