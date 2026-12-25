// ============================================================
//  PR-off-l-03 · suite (12.11.2026, M2.fautes-app) — LE RÉSEAU EST MORT,
//  `navigator.onLine` DIT LE CONTRAIRE.
//
//  Mesuré par M2.chef-preuves (12.11, 09:02Z, sonde off-l-03, EIN, N = 0) : la
//  porte entre bien par la mémoire de l'appareil, puis l'app reste sur
//  « JOSAN COCKPIT wird geladen » → « Das Laden dauert zu lange » (68 requêtes).
//  En mode avion, la même app s'ouvre : chaque lecture lit
//  `navigator.onLine === false` (src/supabase.js `ohneReprisesHorsLigne`,
//  src/lib/storage.js `ohneNetzJetzt`) et ne rejoue pas la requête trois fois
//  (1 s + 2 s + 4 s par GET). Wi-Fi sans Internet : onLine reste VRAI, chaque
//  lecture attend ~7 s, et le démarrage en enchaîne des dizaines.
//
//  CE MODULE SAIT UNE SEULE CHOSE : la DERNIÈRE requête est tombée sans
//  réponse du serveur (rejet du fetch, aucun statut HTTP). Une réponse,
//  quelle qu'elle soit (200, 401, 500…), l'efface. Le savoir vieillit :
//  passé `NETZ_TOT_FRIST_MS`, il ne vaut plus rien, et la requête suivante
//  repart au réseau comme avant (elle le reposera si elle tombe).
//
//  Derrière l'interrupteur `start_wache_netz_tot` (AUS, le même que la garde de
//  démarrage, fiche docs/schalter/start_wache_netz_tot.md), lu par
//  `schalterAnGemerkt` : la carte ne se relit pas réseau mort. AUS :
//  `ohneNetz()` vaut exactement `navigator.onLine === false`.
//
//  Le lecteur de l'interrupteur est POSÉ par src/data/backendFlag.js à son
//  chargement (`netzTotSchalterSetzen`), comme `setRollenSchalter` : ce
//  fichier n'importe rien (storage.js l'importe, et backendFlag.js importe
//  storage.js).
// ============================================================

export const NETZ_TOT_SCHALTER = "start_wache_netz_tot";
export const NETZ_TOT_FRIST_MS = 30_000;

let seit = 0;
let schalterLesen = () => false;

/** Posé par backendFlag.js : lit l'interrupteur (gardé sur l'appareil). */
export function netzTotSchalterSetzen(f) { schalterLesen = typeof f === "function" ? f : () => false; }

/** Une requête est tombée SANS réponse du serveur. */
export function netzTotMelden(jetzt = Date.now()) { seit = jetzt; }

/** Le serveur a répondu (n'importe quel statut). */
export function netzAntwort() { seit = 0; }

/** Le réseau est-il mort d'après la dernière requête, interrupteur EIN ? */
export function netzTotJetzt(jetzt = Date.now()) {
  if (startZu) return true;   // 25.12 : départ trop lent, l'app s'ouvre avec ses copies (lib/startFrist1225.js)
  if (!seit || jetzt - seit > NETZ_TOT_FRIST_MS) return false;
  try { return !!schalterLesen(NETZ_TOT_SCHALTER); } catch { return false; }
}

/** Ce que les lectures appellent « hors ligne » : le navigateur le sait, ou (EIN) le réseau vient de tomber. */
export function ohneNetz(jetzt = Date.now()) {
  return (typeof navigator !== "undefined" && navigator.onLine === false) || netzTotJetzt(jetzt);
}

// 23.12.2026 · K11 — LE RÉSEAU REVIENT : CE QU'ON SAVAIT NE VAUT PLUS RIEN. Mesuré au banc (Mitarbeiter, 130 s de coupure) : la
// dernière requête tombée datait de moins de 30 s, donc les lectures lancées par le retour (« online ») tombaient SANS PARTIR,
// allaient au bandeau « Quelle fehlt », et repartaient toutes ensemble 15 s plus tard (lib/leseFehler.js, NACHLESEN_MS) : une
// seconde salve, à la même seconde sur chaque appareil. En capture : effacé avant que les autres écouteurs ne lisent.
try { if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("online", () => { netzAntwort(); }, true); } catch { /* hors navigateur */ }

/** Un rejet de fetch qui n'est PAS un abandon voulu (AbortSignal) : le réseau n'a pas répondu. */
export function istNetzRejet(e) {
  return !!e && !(e.name === "AbortError" || e.code === "ABORT_ERR");
}

/** Banc : remise à zéro. */
export function _netzTotFuerBank() { seit = 0; schalterLesen = () => false; }

// 25.12.2026 · HOTFIX — pendant l'ouverture de l'app, passé le délai : les lectures vont aux copies (lib/startFrist1225.js).
let startZu = false;
export function startZuSetzen(w) { startZu = w === true; }
/** Un interrupteur gardé sur l'appareil, lisible avant la carte. */
export function netzSchalterAn(name) { try { return !!schalterLesen(name); } catch { return false; } }
