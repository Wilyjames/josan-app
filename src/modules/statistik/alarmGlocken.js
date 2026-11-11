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
let zuletzt = "";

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
  return liste.length;
}

/** Le geste : envoie le lot retenu (s'il a changé depuis le dernier envoi). */
export function alarmGlockenGeste() {
  if (!wartend) return 0;
  const { liste, repo } = wartend;
  wartend = null;
  return alarmGlockenSenden(liste, repo);
}

/** Pour les bancs. */
export function _alarmGlockenVergessen() { zuletzt = ""; wartend = null; }

/** mod-statistik 9 (11.11.2026) — LE LOT NE PART QUE QUAND TOUT EST LU. Tant que les décisions ou les règles
 *  ne sont pas lues (requête en route ou en échec : `undefined`), le Cockpit calculait avec « aucune décision »
 *  et les seuils standard : chaque Baustelle rouge donnait « … ohne offene Entscheidung (Regel 13) », mis de
 *  côté puis envoyé au premier geste — une fausse cloche que rien ne retire. Une lecture manquante : aucun lot. */
export function alarmLotWennGelesen(lot, ...lesungen) {
  return lesungen.some((x) => x === undefined) ? [] : (Array.isArray(lot) ? lot : []);
}
