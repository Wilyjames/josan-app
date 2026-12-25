// ============================================================
//  05.11.2026 · URGENT PRODUCTION — « WIRD GELADEN » SANS FIN (Inhaber,
//  Brave, `josan-cockpit.de/lage` : « ça tourne indéfiniment parce que ça
//  essaye de repartir au dernier stand avant la fermeture de l'app, alors
//  qu'entre-temps il y a eu une déconnexion »).
//
//  REPRODUIT (banc navigateur, Supabase intercepté) : une session restée dans
//  l'appareil, la lecture du profil qui ne répond JAMAIS (rafraîchissement du
//  jeton en vol, requête bloquée par un bouclier, serveur muet). Après 8 s le
//  veilleur S57 entre « par la mémoire de l'appareil » (le profil gardé hors
//  ligne) et monte l'application. L'application attend ses lectures de
//  démarrage, sans délai : l'écran « JOSAN COCKPIT · wird geladen » reste.
//  Au bout de 10 s il dit « Das Laden dauert zu lange » et ne propose que
//  « Neu laden » — qui repart de la même session morte, par le même tunnel.
//
//  LA RÈGLE (ce module la tranche, sans DOM ni horloge) :
//   · l'écran de démarrage de l'app a disparu → rien ;
//   · il est encore là après la garde ET la session est INCERTAINE (entrée
//     par la mémoire de l'appareil, ou jeton d'accès déjà échu) → retour au
//     formulaire de connexion, la session locale effacée, avec une phrase ;
//   · il est encore là ET la session est confirmée (profil lu au serveur) →
//     on ne met personne dehors ; l'image de démarrage reste, et porte « Erneut versuchen » si le
//     réseau est vraiment coupé (components/LadeWache.jsx ; 25.12.2026, Ordre du Chef : plus de bandeau).
//  Une seule décision par session (par jeton d'accès) : jamais de boucle,
//  jamais de rechargement décidé ici.
// ============================================================

/** La garde : ce que l'écran de démarrage a le droit de durer après le montage. */
export const START_WACHE_MS = 8000;

/** Le texte dit à la porte quand la garde a ramené au formulaire. */
export const START_WACHE_TEXT = "Die Anmeldung ließ sich nicht wiederherstellen. Bitte melde dich erneut an.";

/** Rein : le jeton d'accès est-il déjà échu ? (`expires_at` en secondes) */
export function sitzungAbgelaufen(session, jetztMs = Date.now()) {
  const e = session && Number(session.expires_at);
  return !!e && e * 1000 <= jetztMs;
}

/** Rein : la décision de la garde.
 *  @returns {"ok"|"anmelden"|"hilfe"} */
export function startWacheEntscheid({ langsam = false, bootSichtbar = false, durchNotausgang = false, abgelaufen = false, schonEntschieden = false, online = null, offline = online === false || (online == null && typeof navigator !== "undefined" && navigator.onLine === false) } = {}) {
  if (!bootSichtbar || schonEntschieden || (offline && !abgelaufen)) return "ok";   // revue 11.11 (P010-1 = P020-F4) : hors ligne, un jeton valable ne s'efface jamais — la lenteur vient du réseau, pas de la session
  return offline ? "hilfe" : !langsam && (durchNotausgang || abgelaufen) ? "anmelden" : "hilfe";   // hors ligne et jeton échu : on propose, on n'efface pas (aucune connexion possible sans réseau)
}

/** L'écran de démarrage de l'app est-il encore à l'écran ? (App : `.boot`,
 *  index.html : `#boot0`). Lu, jamais écrit. */
export function bootSichtbar(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || typeof doc.querySelector !== "function") return false;
  return !!(doc.querySelector(".boot[data-boot='app']") || doc.querySelector("#boot0"));
}
