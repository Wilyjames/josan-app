// ============================================================
//  R3.3.1 · HOTFIX (27.10.2026) — « RENTABILITÄT » NE SONNE PLUS À CHAQUE CALCUL.
//
//  MESURÉ (Deploy-Agent, Production 3.3, Rundgang lecture seule, écritures
//  bloquées) : à la seule ouverture de « rentab », 48 `glocke_senden` par rôle
//  (master, chefin, teamleiter, projektmanager), 96 pour statistiker et qm —
//  384 des 422 cloches du Rundgang. L'effet de WirtschaftCockpit envoyait
//  chaque alarme (jusqu'à 12) à chaque destinataire, UN appel par avis, à
//  CHAQUE recalcul de `alarme` ; un envoi refusé n'étant pas retenu, chaque
//  recalcul rejouait tout.
//
//  CE QUI CHANGE. Les MÊMES avis (construits par l'écran, id déterministe)
//  partent en UN lot (`sendeAlle`), et seulement quand le lot diffère du
//  dernier lot envoyé dans cet onglet. Le lot est retenu AVANT l'envoi : un
//  refus ne déclenche pas de tempête ; le prochain chargement de la page, ou
//  un changement réel des alarmes, renvoie.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

let zuletzt = "";

// ------------------------------------------------------------
//  NUIT 21.11.2026 — LA CLOCHE MEURT AVEC SON ALARME (§11.1, n°266), derrière
//  `statistik:alarm_glocken_raeumen_1121` (AUS par défaut : rien de ce bloc n'agit).
//  Les alarmes partaient en cloches à id fixe et rien ne les retirait : une
//  Baustelle redevenue verte gardait « … ist rot — und ohne offene Entscheidung ».
//  Le balai (`raeumeAuf` sous le préfixe `stat-alarm:`) part au geste, en tâche
//  de fond, et seulement quand le soll est SÛR :
//   · les décisions et les règles sont lues (`alarmLotWennGelesen`) ;
//   · le lot n'a pas bougé depuis ALARM_RUHE_MS (des données qui arrivent encore
//     changent les alarmes : retirer puis reposer ferait re-sonner la cloche) ;
//   · le lot n'est pas tronqué (au-delà de ALARM_LOT_MAX, le soll est inconnu).
//  `statistik_lohn_vorlaeufig` n'est PAS balayé dans ce lot (paie : OUI de M3).
// ------------------------------------------------------------
export const ALARM_RAEUMEN_SCHALTER = "statistik:alarm_glocken_raeumen_1121";
export const ALARM_PRAEFIX = "stat-alarm:";
export const ALARM_RAEUM_TYPEN = Object.freeze(["statistik_prognose_rot", "statistik_rot_ohne_entscheidung",
  "statistik_erloes_offen", "statistik_daten_unvollstaendig", "statistik_nicht_zugeordnet", "statistik_stunden_ohne_ln"]);
export const ALARM_RUHE_MS = 10_000;
export const ALARM_LOT_MAX = 12;
let lesung = { gelesen: false, voll: 0 };   // ce que le dernier `alarmLotWennGelesen` a vu (même effet, juste avant `alarmGlockenVormerken`)
let soll = null;                            // { sig, ids, repo, seit } : le dernier lot SÛR, et depuis quand il n'a plus bougé
let geraeumt = null;                        // la signature du dernier soll balayé dans cet onglet

/** Le balai, au geste : rend 1 s'il est parti, 0 sinon. Jamais attendu, jamais levé. */
function alarmGlockenRaeumen() {
  if (!soll || !schalterAn(ALARM_RAEUMEN_SCHALTER)) return 0;
  if (soll.sig === geraeumt || Date.now() - soll.seit < ALARM_RUHE_MS) return 0;
  const { ids, repo, sig } = soll;
  if (!repo || typeof repo.raeumeAuf !== "function") return 0;
  geraeumt = sig;   // retenu AVANT l'appel, comme le lot : un refus ne déclenche pas de tempête
  Promise.resolve().then(() => repo.raeumeAuf({ praefix: ALARM_PRAEFIX, typen: [...ALARM_RAEUM_TYPEN], sollIds: ids })).catch(() => {});
  return 1;
}

/** Envoie le lot s'il a changé depuis le dernier envoi de cet onglet. Rend le
 *  nombre d'avis partis (0 : rien de neuf). */
export function alarmGlockenSenden(lot, repo) {
  const liste = Array.isArray(lot) ? lot.filter(Boolean) : [];
  if (!liste.length || !repo) return 0;
  const sig = JSON.stringify(liste);
  if (sig === zuletzt) return 0;
  zuletzt = sig;
  Promise.resolve().then(() => repo.sendeAlle(liste)).catch(() => {});
  return liste.length;
}

// R3.5 · 28.10.2026 (Prod-Rundgang 3.4, écritures bloquées) : l'ouverture de
// « rentab » envoyait encore UN lot par rôle (master, chefin, teamleiter,
// projektmanager) — la règle est 0 à l'ouverture. Le lot calculé est
// MIS DE CÔTÉ (`alarmGlockenVormerken`) et part au premier geste DANS
// l'écran (`alarmGlockenGeste`, pointerdown/keydown sur le cockpit), par le
// même `alarmGlockenSenden` — donc par `sendeAlle` et son `serverHatSchon` :
// un seul mécanisme. Quitter l'écran sans geste : rien ne part.
let wartend = null;

/** Retient le lot pour le premier geste ; ne parle pas au serveur. */
export function alarmGlockenVormerken(lot, repo) {
  const liste = Array.isArray(lot) ? lot.filter(Boolean) : [];
  wartend = liste.length && repo ? { liste, repo } : null;
  const ids = liste.map((n) => String(n.id)), sig = JSON.stringify([...ids].sort());
  if (!repo || !lesung.gelesen || lesung.voll > ALARM_LOT_MAX) soll = null;   // NUIT-1121 : pas de soll sûr, pas de balai
  else if (!soll || soll.sig !== sig) soll = { sig, ids, repo, seit: Date.now() };
  else soll.repo = repo;
  return liste.length;
}

/** Le geste : envoie le lot retenu (s'il a changé depuis le dernier envoi). */
export function alarmGlockenGeste() {
  alarmGlockenRaeumen();   // NUIT-1121 : en tâche de fond ; AUS : rien
  if (!wartend) return 0;
  const { liste, repo } = wartend;
  wartend = null;
  return alarmGlockenSenden(liste, repo);
}

/** Pour les bancs. */
export function _alarmGlockenVergessen() { zuletzt = ""; wartend = null; lesung = { gelesen: false, voll: 0 }; soll = null; geraeumt = null; }

/** mod-statistik 9 (11.11.2026) — LE LOT NE PART QUE QUAND TOUT EST LU. Tant que les décisions ou les règles
 *  ne sont pas lues (requête en route ou en échec : `undefined`), le Cockpit calculait avec « aucune décision »
 *  et les seuils standard : chaque Baustelle rouge donnait « … ohne offene Entscheidung (Regel 13) », mis de
 *  côté puis envoyé au premier geste — une fausse cloche que rien ne retire. Une lecture manquante : aucun lot. */
export function alarmLotWennGelesen(lot, ...lesungen) {
  const fehlt = lesungen.some((x) => x === undefined);
  lesung = { gelesen: !fehlt, voll: Array.isArray(lot) ? lot.length : 0 };   // NUIT-1121 : le balai ne part que d'un lot LU et entier
  return fehlt ? [] : (Array.isArray(lot) ? lot : []);
}
