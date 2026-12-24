// ============================================================
//  PERF 03.11 · `weekEinsaetze` UNE FOIS PAR SEMAINE ET PAR ÉTAT DU MONDE.
//
//  L'audit mesurait 77–157 ms par connexion dans `weekEinsaetze`, appelée
//  21 fois par l'écran (dont des boucles sur toutes les semaines à chaque
//  rendu). Le résultat ne dépend que de la semaine — un objet qu'on ne mute
//  plus en place depuis que `updateWeek` passe par `wocheAendern` (un geste
//  = une semaine NEUVE) — et du stand des réglages (einsatzWelt.js).
//
//  Le cache rend une COPIE de chaque Einsatz (et de sa `wirk`) : un lecteur
//  qui trie, filtre ou annote sa liste ne touche jamais celle des autres —
//  la même garantie qu'un appel frais.
//
//  Garde supplémentaire : si quelqu'un remplace `week.blocks` ou change sa
//  longueur en place, l'entrée est recalculée.
// ============================================================
import { weekEinsaetze, NICHT_DURCHGEFUEHRT } from "./woche.js";
import { einsatzWeltStand } from "./einsatzWelt.js"; import { ohnePauseSchichtAn } from "./ohnePauseSchicht.js"; import { folgtSchichtAn } from "./zelleSid1224.js";   // hotfix 13.11 : l'interrupteur lohn:ohne_pause_schicht change le net d'un poste marqué
import { istEntwurf } from "./wocheEntwurf.js";

const CACHE = new WeakMap();
let TREFFER = 0, RECHNUNGEN = 0;

// Z4 23.12 : « nicht durchgeführt » se reconnaît à l'objet lui-même (`e.wirk === NICHT_DURCHGEFUEHRT`, kettePremium/wahrheit.js) : la copie le garde, comme un appel frais.
const kopie = (e) => (e && typeof e === "object"
  ? { ...e, wirk: e.wirk && typeof e.wirk === "object" && e.wirk !== NICHT_DURCHGEFUEHRT ? { ...e.wirk } : e.wirk }
  : e);

/** Même contrat que `weekEinsaetze(week)` — liste fraîche à chaque appel. */
export function weekEinsaetzeGemerkt(week) {
  // Un brouillon de geste (wocheAendern) change pendant le geste : jamais en cache.
  if (!week || typeof week !== "object" || istEntwurf(week)) return weekEinsaetze(week);
  const stand = einsatzWeltStand() + (ohnePauseSchichtAn() ? 0.5 : 0) + (folgtSchichtAn() ? 0.25 : 0);   // hotfix 13.11 : AN/AUS fait partie de la clé (le stand est entier, +0.5 ne peut pas se confondre)
  const blocks = week.blocks;
  const n = Array.isArray(blocks) ? blocks.length : -1;
  let c = CACHE.get(week);
  if (c && c.stand === stand && c.blocks === blocks && c.n === n) TREFFER += 1;
  else {
    RECHNUNGEN += 1;
    c = { stand, blocks, n, liste: weekEinsaetze(week) };
    CACHE.set(week, c);
  }
  return c.liste.map(kopie);
}

/** Pour les bancs : combien d'appels ont été servis / recalculés. */
export function weekEinsaetzeCacheZaehler() { return { treffer: TREFFER, rechnungen: RECHNUNGEN }; }
