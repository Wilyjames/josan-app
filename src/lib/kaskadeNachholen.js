// ============================================================
//  R3.5.1 · RETEST B7 (28.10.2026) — LA REPRISE DES CASCADES ATTEND UN GESTE.
//
//  Deploy-Rundgang Staging 3.5 (écritures bloquées, 16 rôles) : 64 × PATCH
//  `state:kaskade_journal` à l'ouverture (master 28, chefin 27, einsatzleiter
//  15), une par changement de vue. La reprise des cascades ouvertes
//  (`baustelleKaskadenWiederaufnehmen`, OfflineLeiste) partait au démarrage,
//  à chaque relecture de l'acteur (`aufAkteur`) et au retour du réseau ; sous
//  refus, la marque de la reprise ne prenait pas et le tour suivant
//  réécrivait. Boot-Bank `--waechter --kaskade` (deux cascades ouvertes comme
//  en Prod) : 17 PATCH au seul démarrage de master, 14 à la vue suivante.
//
//  LA RÈGLE (même mécanisme que `alarmGlockenVormerken`/`alarmGlockenGeste`) :
//    · ouvrir, relire l'acteur, retrouver le réseau ne font que METTRE DE
//      CÔTÉ la reprise (`kaskadenVormerken`) — aucune requête ;
//    · le premier geste réel de la personne (pointerdown / keydown,
//      `isTrusted`) la lance (`kaskadenGeste`) ;
//    · UNE reprise automatique par session d'onglet : la marque est posée
//      AVANT le tour, dans sessionStorage, donc rechargement compris. Un refus,
//      une coupure, un rejoueur à moitié réussi ne relancent rien dans cette
//      session (« un refus parke »). L'intention reste OUVERTE au journal :
//      rien n'est fermé de force, rien n'est perdu — la session suivante, ou
//      le geste de suppression lui-même (`kaskadeLaeuftHier`), reprend.
// ============================================================

export const KASKADE_NACHGEHOLT_KEY = "josan:kaskade:nachgeholt";

let wartend = null;

const sitzung = () => { try { return typeof sessionStorage !== "undefined" ? sessionStorage : null; } catch { return null; } };
const schonNachgeholt = () => { const s = sitzung(); try { return !!s && s.getItem(KASKADE_NACHGEHOLT_KEY) === "1"; } catch { return false; } };
const markieren = () => { const s = sitzung(); try { if (s) s.setItem(KASKADE_NACHGEHOLT_KEY, "1"); } catch { /* sans disque : `wartend` tient la page */ } };

/** Met la reprise de côté pour le premier geste ; ne parle pas au serveur.
 *  Rend `true` si une reprise attend désormais. */
export function kaskadenVormerken(lauf) {
  if (typeof lauf !== "function" || schonNachgeholt()) { wartend = null; return false; }
  wartend = lauf;
  return true;
}

/** Le geste : lance la reprise retenue, une fois par session.
 *  Un événement synthétique (`isTrusted === false`) n'est pas un geste. */
export function kaskadenGeste(ev) {
  if (ev && ev.isTrusted === false) return null;
  if (!wartend) return null;
  const lauf = wartend;
  wartend = null;
  if (schonNachgeholt()) return null;
  markieren();
  return Promise.resolve().then(lauf);
}

/** Pour les bancs. */
export function _kaskadenNachholenVergessen() {
  wartend = null;
  const s = sitzung();
  try { if (s) s.removeItem(KASKADE_NACHGEHOLT_KEY); } catch { /* rien */ }
}
