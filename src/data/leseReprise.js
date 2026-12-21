// ============================================================
//  n°202 (23.11.2026, M8.p3 — lot neuf sur T6, reprise du travail du 21.11) — UNE REPRISE AU LIEU DE TROIS.
//
//  MESURÉ (n°145, banc src/__tests__/nuit-1121-personal/n145-lesefehler-mesure) :
//  @supabase/postgrest-js rejoue seul tout GET répondu 503 ou 520 (et tout
//  rejet du réseau) : 3 reprises, attentes 1 s · 2 s · 4 s. Pendant ces 7 s
//  l'app n'a rien appris — ni dernier état connu servi, ni « Quelle fehlt »
//  dit. L'écran Personal ouvert à froid restait 8,5 à 13,8 s en squelette.
//
//  Interrupteur `netz:lese_reprise_einmal_1123` (AUS par défaut, fiche
//  docs/schalter/netz-lese-reprise-einmal-1123.md), lu `=== true` à chaque
//  requête. AUS : la fonction rend `f(u, o)` tel quel — aujourd'hui, octet
//  pour octet. AN : la PREMIÈRE reprise part comme avant (la panne d'une
//  seconde reste absorbée) ; si elle tombe aussi, les deux reprises
//  suivantes de la bibliothèque sont servies SANS réseau ni attente par la
//  même réponse (`Retry-After: 0`), et l'appelant reçoit après ~1 s
//  exactement l'erreur qu'il recevait après 7 s (même statut, même corps).
//  Un rejet du réseau à la première reprise n'est plus rejoué (`code`
//  ABORT_ERR, comme `ohneReprisesHorsLigne` hors ligne).
//
//  Ne concerne QUE ce que la bibliothèque rejoue : les GET (en-tête
//  X-Retry-Count). Écritures, RPC, 500 / 401 / 408 : jamais rejoués, ni
//  avant ni après. Ce fichier n'importe rien : le lecteur de l'interrupteur
//  est POSÉ par src/data/backendFlag.js (comme src/data/netzTot.js).
// ============================================================

export const LESE_REPRISE_SCHALTER = "netz:lese_reprise_einmal_1123";
const REJOUES = [503, 520];   // = RETRYABLE_STATUS_CODES de postgrest-js

let schalterLesen = () => false;
/** Posé par backendFlag.js : lit l'interrupteur dans la carte. */
export function leseRepriseSchalterSetzen(f) { schalterLesen = typeof f === "function" ? f : () => false; }
const an = () => { try { return schalterLesen(LESE_REPRISE_SCHALTER) === true; } catch { return false; } };

const kopf = (o, name) => { const h = o && o.headers; if (!h) return null; if (typeof h.get === "function") return h.get(name); const k = Object.keys(h).find((x) => x.toLowerCase() === name.toLowerCase()); return k ? h[k] : null; };
const gemerkt = new Map();   // url → la réponse tombée de la première reprise
const antwort = (g, sofort) => { const headers = new Headers(g.headers); if (sofort) headers.set("Retry-After", "0"); return new Response(g.text, { status: g.status, statusText: g.statusText, headers }); };

/** Enveloppe le `fetch` du client PostgREST. */
export function einmalReprise(f) {
  return (u, o) => {
    if (!an()) return f(u, o);
    const n = Number(kopf(o, "X-Retry-Count")) || 0;
    if (n < 1) return f(u, o);                       // premier essai : comme avant (sa reprise attend 1 s, ou Retry-After)
    const url = String((u && u.url) || u);
    if (n >= 2) { const g = gemerkt.get(url); if (g) { if (n >= 3) gemerkt.delete(url); return Promise.resolve(antwort(g, n < 3)); } return f(u, o); }
    const p = f(u, o);                               // n === 1 : la seule reprise qui part au réseau
    return p && typeof p.then === "function" ? p.then(async (r) => {
      if (!r || !REJOUES.includes(r.status)) return r;
      const g = { text: await r.text(), status: r.status, statusText: r.statusText, headers: [...r.headers] };
      gemerkt.set(url, g);
      return antwort(g, true);
    }, (e) => { try { if (e && typeof e === "object" && e.code == null) e.code = "ABORT_ERR"; } catch { /* erreur gelée */ } throw e; }) : p;
  };
}

/** Banc : remise à zéro. */
export function _leseRepriseFuerBank() { schalterLesen = () => false; gemerkt.clear(); }
