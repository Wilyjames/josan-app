// ============================================================
//  23.12.2026 · K11 — « KEINE VERBINDUNG ZUM SERVER » À L'OUVERTURE : L'APP REDEMANDE SEULE.
//  read_from["start_wiederholt_1223"] === "an" (AUS par défaut ; fiche docs/schalter/start-wiederholt-1223.md), lu par
//  `schalterAnGemerkt` : à ce moment la carte n'est pas là, la dernière valeur lue reste sur l'appareil.
//
//  Vu par C4-ABNAHME-3 (h96c) : serveur muet 20 s à l'ouverture, l'écran dit la panne ; le serveur revient, l'écran reste
//  (3 min attendues), un clic sur « Erneut versuchen » suffit. Sous AN, la même demande que ce bouton part d'elle-même :
//   · toutes les 15 s pendant la première minute, puis 30 s pendant deux minutes, puis chaque minute ;
//   · étalé au hasard (STREUUNG_MS) : cent appareils tombés ou revenus ensemble ne frappent pas dans la même seconde ;
//   · au retour du réseau et au retour sur la page, dans les 5 s, mais jamais deux demandes en moins de RUHE_MS :
//     une demande est tranchée en 8 s (profilWartefrist, sitzungWartefrist), il n'y en a donc qu'une à la fois ;
//   · page cachée ou navigateur hors ligne : rien.
//  La demande est SILENCIEUSE : l'écran, « Erneut versuchen » et « Abmelden » ne bougent pas tant que rien n'a répondu.
//  Elle lit, elle n'écrit rien et ne déconnecte pas.
// ============================================================
export const START_WIEDERHOLT_SCHALTER = "start_wiederholt_1223";
export const RUHE_MS = 10_000;
export const STREUUNG_MS = 5_000;
/** L'attente avant la demande n° `n` (0 = la première après l'écran). */
export const pauseVor = (n) => (n < 4 ? 15_000 : n < 8 ? 30_000 : 60_000);

/** Redemande jusqu'à l'arrêt. @param versuchen le geste du bouton, sans changer l'écran. @returns l'arrêt */
export function wiederholen({ versuchen, fenster = typeof window === "undefined" ? null : window, dok = typeof document === "undefined" ? null : document, jetzt = () => Date.now(), zufall = Math.random }) {
  let n = 0, uhr = null, faellig = Infinity, zuletzt = jetzt(), lebt = true;   // l'écran vient d'apparaître : une demande vient de tomber
  const kann = () => !(dok && dok.hidden) && !(fenster && fenster.navigator && fenster.navigator.onLine === false);
  const stellen = (ms, nurFrueher = false) => {   // `nurFrueher` : un réseau qui clignote avance une demande, ne la repousse jamais
    const w = ms + Math.round(zufall() * STREUUNG_MS); if (nurFrueher && jetzt() + w >= faellig) return;
    clearTimeout(uhr); faellig = jetzt() + w; uhr = setTimeout(los, w);
  };
  const los = () => {
    faellig = Infinity; if (!lebt || !kann()) return;   // rien ne tourne : le retour du réseau ou de la page relance
    zuletzt = jetzt(); n += 1; stellen(pauseVor(n));
    try { versuchen(); } catch (e) { console.warn("[start] erneuter Versuch", e); }
  };
  const zurueck = () => { if (lebt && kann()) stellen(Math.max(0, zuletzt + RUHE_MS - jetzt()), true); };
  stellen(pauseVor(0));
  if (fenster && fenster.addEventListener) fenster.addEventListener("online", zurueck);
  if (dok && dok.addEventListener) dok.addEventListener("visibilitychange", zurueck);
  return () => { lebt = false; clearTimeout(uhr); if (fenster && fenster.removeEventListener) fenster.removeEventListener("online", zurueck); if (dok && dok.removeEventListener) dok.removeEventListener("visibilitychange", zurueck); };
}

/** Quel écran redemande seul : « profil » (session là, profil non lu, faute du serveur), « sitzung » (la session n'a pas répondu), ou null.
 *  Une réponse du serveur (droit, session morte, trop de demandes) n'est jamais redemandée. */
export function wasWiederholen({ session, sitzungStill = false, zustand = "laedt", grund = null } = {}) {
  if (session === undefined) return sitzungStill ? "sitzung" : null;
  return session && zustand === "fehler" && (!grund || grund === "server") ? "profil" : null;
}
