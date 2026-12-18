// ============================================================
//  VITESSE 3 · 18.12.2026 — perf:start_schlank_1218 (b) : UNE lecture en vol, jamais deux.
//  Au démarrage, plusieurs parties de l'app lancent la MÊME lecture au même moment (relevé du banc, piles + sourcemaps :
//  role_permissions 2× à la même ms, plan_wochen_lesen 2× à la même ms, app_state par paquets de 2-3 à la même ms…).
//  Sous AN, une lecture identique (même méthode, même adresse, même corps, mêmes en-têtes qui comptent) lancée pendant
//  que la première est encore en vol reçoit une copie de SA réponse : comme si les deux étaient parties ensemble.
//  Sûreté :
//   · seules les lectures sont partagées : GET/HEAD, et les RPC dont le nom finit par « _lesen » (lecture par contrat) ;
//   · toute autre requête (écriture, RPC qui écrit) VIDE la table : une lecture lancée après une écriture repart au réseau ;
//   · rien n'est gardé après la réponse (pas de cache) : seule la requête en vol est partagée.
//  AUS (défaut) : la fonction d'origine, appelée telle quelle (la clé est lue à chaque appel).
//  Posée comme teamBuendel.js : sur `supabase.rest.fetch`, à l'exécution, sans toucher supabase.js.
//  Banc : src/__tests__/vitesse3-1218/gleiche-lesung.test.js
// ============================================================
const ZAEHLT = ["accept", "accept-profile", "content-profile", "prefer", "range", "authorization", "apikey"];

function kopfListe(o) {
  const h = o && o.headers; if (!h) return "";
  const paare = typeof h.forEach === "function" && typeof h.get === "function" ? (() => { const p = []; h.forEach((v, k) => p.push([k, v])); return p; })() : Object.entries(h);
  return paare.map(([k, v]) => [String(k).toLowerCase(), String(v)]).filter(([k]) => ZAEHLT.includes(k)).sort().map((x) => x.join(":")).join("|");
}

/** La clé de partage d'une lecture, ou null si la requête n'est pas une lecture. */
export function leseSchluessel(u, o) {
  const url = String((u && u.url) || u);
  const m = String((o && o.method) || (u && u.method) || "GET").toUpperCase();
  if (m === "GET" || m === "HEAD") return m + " " + url + " " + kopfListe(o);
  if (m === "POST" && /\/rest\/v1\/rpc\/[a-z0-9_]+_lesen(\?|$)/.test(url) && (o && (typeof o.body === "string" || o.body == null))) return m + " " + url + " " + (o.body || "") + " " + kopfListe(o);
  return null;
}

export function gleicheLesungFetch(f, { an = () => false } = {}) {
  const inFlug = new Map();
  const neu = (u, o) => {
    let k = null;
    try { k = an() ? leseSchluessel(u, o) : null; } catch { k = null; }
    if (!k) { if (inFlug.size) { try { if (an()) inFlug.clear(); } catch { /* rien */ } } return f(u, o); }
    if (o && o.signal) return f(u, o);   // une lecture qu'on peut annuler garde sa propre requête
    let p = inFlug.get(k);
    if (!p) {
      p = Promise.resolve(f(u, o));
      inFlug.set(k, p);
      const weg = () => { if (inFlug.get(k) === p) inFlug.delete(k); };
      p.then(weg, weg);
    }
    return p.then((r) => (r && typeof r.clone === "function" ? r.clone() : r));
  };
  neu._inFlug = inFlug;
  return neu;
}

let eingebaut = null;
/** Pose le partage sur le client Supabase de l'app (une fois). La clé se lit à chaque appel. */
export function gleicheLesungEinbauen(lesen) {
  if (eingebaut) return eingebaut;
  eingebaut = import("../supabase.js").then(({ supabase }) => {
    const rest = supabase && supabase.rest;
    if (!rest || typeof rest.fetch !== "function" || rest.fetch.__gleicheLesung) return false;
    const neu = gleicheLesungFetch(rest.fetch, { an: lesen });
    neu.__gleicheLesung = true;
    rest.fetch = neu;
    return true;
  }).catch(() => false);
  return eingebaut;
}
