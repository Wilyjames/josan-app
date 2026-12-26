// 25.12.2026 (LOTS-VILLE : « l'app demande des adresses inconnues à nominatim et photon pendant que la ville est ouverte ») — UNE ADRESSE
// INCONNUE SE DEMANDE UNE FOIS. Trois trous, mesurés : ① un service dit « rien », l'autre refuse : rien n'était retenu, et TOUT repartait à
// chaque lecture ; ② deux écrans posent la même question en même temps : deux demandes ; ③ la page rechargée oubliait les inconnues.
// Ici : ① ce qu'un service a répondu (« rien ») est retenu par question ; ② une question en route est partagée ; ③ une adresse que TOUTES les
// sources ont dite inconnue reste sept jours sur cet appareil, sous son empreinte (n°443 : jamais l'adresse en clair).
// UN REFUS NE DEVIENT JAMAIS « INCONNUE » (S128-6) : il est rendu comme refus. Le premier nouvel essai est immédiat ; dès le deuxième refus de
// suite, la même question attend 30 s, puis le double, au plus 15 min (la règle de waechterTor.js).
export const UNBEKANNT_TAGE = 7;
export const UNBEKANNT_MAX = 500;
export const UNBEKANNT_KEY = "josan:geo:unbekannt";
export const REFUS_PAUSE_MS = 30_000;
export const REFUS_PAUSE_MAX_MS = 15 * 60_000;

const nichts = new Set(), refus = new Map(), unterwegs = new Map(), laeuft = new Map();
const pause = (k) => { const e = refus.get(k); return e && Date.now() < e.bis ? e : null; };
/** La question d'un POINT, telle que geo.js la pose (le banc compare les deux) : sert à savoir si elle est déjà répondue. */
export const nominatimUrl = (t) => "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q=" + encodeURIComponent(t);
/** La réponse est-elle déjà là, sans rien demander ? (la cadence d'une demande par seconde n'attend pas pour rien) */
export const schonBeantwortet = (k) => nichts.has(k) || !!pause(k);

/** Une recherche entière (magasin, puis services, puis repli) : qui la demande pendant qu'elle court en reçoit la réponse. */
export function zusammen(key, suchen) {
  let l = laeuft.get(key); if (!l) { l = suchen().finally(() => laeuft.delete(key)); laeuft.set(key, l); }
  return l;
}

/** `fragen()` rend `{ punkt, grund }`. Même question : une seule demande, et sa réponse « rien » est retenue. */
export async function einmalFragen(k, fragen) {
  if (nichts.has(k)) return { punkt: null, grund: null };
  const p = pause(k); if (p) return { punkt: null, grund: p.grund };
  let l = unterwegs.get(k);
  if (!l) {
    l = fragen().then((a) => {
      if (a.grund && a.grund !== "offline") { const n = ((refus.get(k) || {}).n || 0) + 1; refus.set(k, { n, grund: a.grund, bis: n >= 2 ? Date.now() + Math.min(REFUS_PAUSE_MAX_MS, REFUS_PAUSE_MS * 2 ** (n - 2)) : 0 }); }
      else if (!a.grund) { refus.delete(k); if (!a.punkt) nichts.add(k); }
      return a;
    }).finally(() => unterwegs.delete(k));
    unterwegs.set(k, l);
  }
  return l;
}

const lesen = () => { try { const o = JSON.parse(localStorage.getItem(UNBEKANNT_KEY)); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
const frisch = (am) => Number(am) <= Date.now() && Date.now() - Number(am) < UNBEKANNT_TAGE * 86400000;
/** Cette adresse (empreinte) a-t-elle été dite inconnue par toutes les sources, ces sept derniers jours ? */
export const alsUnbekanntBekannt = (key) => frisch(lesen()[key]);
export function unbekanntMerken(key) {
  try { const alle = Object.entries({ ...lesen(), [key]: Date.now() }).filter(([, am]) => frisch(am)).sort((a, b) => b[1] - a[1]).slice(0, UNBEKANNT_MAX);
    localStorage.setItem(UNBEKANNT_KEY, JSON.stringify(Object.fromEntries(alle))); } catch { /* sans stockage : la page s'en souvient (GEO) */ }
}
/** Bancs. */
export function _adresseEinmalVergessen() { nichts.clear(); refus.clear(); unterwegs.clear(); laeuft.clear(); try { localStorage.removeItem(UNBEKANNT_KEY); } catch { /* pas de stockage */ } }
