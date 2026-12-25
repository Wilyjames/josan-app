// 25.12.2026 (Ordre du Chef) — pendant le démarrage, rien que le logo et « wird geladen ». Un seul geste a le droit d'y paraître,
// « Erneut versuchen », et seulement quand le réseau est vraiment coupé. Ce fichier tranche « vraiment coupé ? » :
//   · le téléphone se sait hors ligne depuis quatre secondes, ou
//   · après huit secondes d'attente, le serveur ne répond pas du tout à une petite question (une réponse, même un refus, prouve le réseau), ou
//   · l'attente dure depuis une minute : quelque chose est resté accroché, on laisse une porte.
// Un réseau lent n'affiche donc rien.
export const OFFLINE_RUHE_MS = 4_000, PROBE_AB_MS = 8_000, PROBE_FRIST_MS = 8_000, PROBE_PAUSE_MS = 10_000, ENDE_MS = 60_000;

export const offline = () => { try { return navigator.onLine === false; } catch { return false; } };

/** Rein : faut-il montrer le geste ? `antwort` : true = le serveur a répondu, false = aucune réponse, null = pas encore demandé. */
export function nochmalZeigen({ seit = 0, offlineSeit = null, antwort = null } = {}) {
  if (offlineSeit != null) return offlineSeit >= OFFLINE_RUHE_MS;
  return antwort === false || seit >= ENDE_MS;
}

/** Une question au serveur de données, sans donnée ni droit : la moindre réponse vaut « le réseau est là ». Sans adresse ou sans `fetch` : null (on ne sait pas). */
export async function netzAntwortet({ adresse = typeof window !== "undefined" && window.__JOSAN_WELT__ && window.__JOSAN_WELT__.projekt, hole = globalThis.fetch, frist = PROBE_FRIST_MS } = {}) {
  if (!adresse || typeof hole !== "function") return null;
  const halt = typeof AbortController === "function" ? new AbortController() : null; let uhr = null;
  const zuSpaet = new Promise((los) => { uhr = setTimeout(() => { los(false); if (halt) halt.abort(); }, frist); });
  try { return await Promise.race([hole(`${adresse}/auth/v1/health`, { mode: "no-cors", cache: "no-store", ...(halt ? { signal: halt.signal } : {}) }).then(() => true, () => false), zuSpaet]); }
  finally { clearTimeout(uhr); }
}

let letzte = null;   // la dernière attente, quand un écran vient de passer la main au suivant
/** Surveille une attente et dit à chaque changement si le geste doit paraître. @returns l'arrêt */
export function netzWache(melden, { fragen = netzAntwortet, istOffline = offline, jetzt = () => Date.now(), takt = 500 } = {}) {
  // Le démarrage change trois fois d'écran (session, profil, app) : c'est une seule attente, l'horloge ne repart pas.
  const weiter = letzte && jetzt() >= letzte.ende && jetzt() - letzte.ende < 1_000 ? letzte : null; letzte = null;
  const t0 = weiter ? weiter.t0 : jetzt(); let aus = false, zeigt = false, off = weiter ? weiter.off : null, antwort = weiter ? weiter.antwort : null, naechste = weiter ? weiter.naechste : PROBE_AB_MS, fragt = false;
  const uhr = setInterval(() => {
    const t = jetzt(), seit = t - t0;
    if (istOffline()) { if (off == null) off = t; } else { if (off != null) antwort = null; off = null; }
    if (off == null && !fragt && seit >= naechste) { fragt = true; Promise.resolve(fragen()).catch(() => null).then((a) => { fragt = false; antwort = a; naechste = jetzt() - t0 + PROBE_PAUSE_MS; }); }
    const z = nochmalZeigen({ seit, offlineSeit: off == null ? null : t - off, antwort });
    if (!aus && z !== zeigt) { zeigt = z; melden(z); }
  }, takt);
  return () => { aus = true; clearInterval(uhr); letzte = { ende: jetzt(), t0, off, antwort, naechste }; };
}
