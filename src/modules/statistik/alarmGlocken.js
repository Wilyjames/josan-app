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

/** Pour les bancs. */
export function _alarmGlockenVergessen() { zuletzt = ""; }
