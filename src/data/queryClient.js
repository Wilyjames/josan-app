// ============================================================
//  QueryClient central — PLAN-V2 §4.1 (data layer, palier 2).
//  Inoffensif tant qu'aucun composant n'utilise useQuery :
//  le Provider est monté dans main.jsx, rien d'autre ne change.
// ============================================================
import { QueryClient } from "@tanstack/react-query";
import { leseFehlerMelden, leseFehlerFrei, leseFehlerAbfrageSetzen, leseFehlerAbfragenVergessen, ABFRAGE_PRAEFIX } from "../lib/leseFehler.js";

// ============================================================
//  30.10.2026 · K1-FEHLERTEXTE-2 (Audit G6, 37-2) — EINE GEFALLENE ABFRAGE
//  IST KEINE LEERE ANZEIGE.
//  Eine Abfrage, die nur Hilfsdaten lädt (Zähler, Regeln, Zuordnungen …) und
//  keinen eigenen leeren Zustand hat, trägt `meta.lesefehler` (ein deutscher
//  Name). Fällt sie (nach den Wiederholungen), meldet der Cache sie in den
//  Lesefehler-Kanal (`abfrage:<Name>`) — das Band « Quelle fehlt » nennt sie ;
//  eine gelungene Lesung (oder das Verschwinden der letzten Abfrage dieses
//  Namens) löscht den Eintrag. « Erneut laden » holt diese Abfragen neu.
//  Listen zeigen ihren Fehler selbst (`q.isError` → « Konnte nicht geladen
//  werden » + « Erneut laden »). Bank : __tests__/k1/k1-usequery-fehlerzustand.
// ============================================================
const kanalName = (query) => {
  const n = query && query.meta && query.meta.lesefehler;
  return typeof n === "string" && n ? ABFRAGE_PRAEFIX + n : null;
};
const gleicheGefallen = (cache, name) => cache.getAll().some((q) => kanalName(q) === name && q.state.status === "error");
// Über die Ereignisse des Caches (kein eigener QueryCache : Bänke, die react-query
// nachbilden, kennen nur QueryClient). `updated` + `error`/`success` = Ende einer Lesung.
function kanalAnschliessen(client) {
  const cache = client && typeof client.getQueryCache === "function" ? client.getQueryCache() : null;
  if (!cache || typeof cache.subscribe !== "function") return;
  cache.subscribe((ev) => {
    const n = ev && kanalName(ev.query);
    if (!n) return;
    const art = ev.type === "updated" && ev.action ? ev.action.type : ev.type;
    if (art === "error") leseFehlerMelden(n, ev.action.error);
    else if ((art === "success" || art === "removed") && !gleicheGefallen(cache, n)) leseFehlerFrei(n);
  });
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Les invalidations viennent du broadcast ciblé (src/data/broadcast.js),
      // pas du polling : un staleTime confortable évite les re-fetch parasites.
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      // Retry raisonnable : 2 tentatives, backoff exponentiel plafonné.
      retry: 2,
      retryDelay: (attempt) => Math.min(1_000 * 2 ** attempt, 30_000),
      refetchOnWindowFocus: false,
    },
    mutations: {
      // Jamais de rejeu automatique d'écriture (idempotence gérée côté RPC, P2+).
      retry: 0,
    },
  },
});

// ============================================================
//  26.10.2026 · W2 A04 — LE CACHE APPARTIENT À UNE IDENTITÉ.
//  Le client est un singleton au-dessus d'AuthGate et les queryKeys ne portent
//  pas le compte (`dokumente`, `verwaltung/uebersicht` …) : après un changement
//  de compte dans le même onglet, B pouvait recevoir le cache (staleTime 30 s,
//  gcTime 5 min) ou une réponse en vol de A. AuthGate annonce chaque identité
//  vue (user.id, ou null au départ) ; seul un CHANGEMENT annule les lectures en
//  vol et vide le cache. Le renouvellement horaire du jeton (même user.id) ne
//  touche à rien : l'app n'est pas démontée sous les doigts.
// ============================================================
let identitaetDesCaches;   // undefined = encore aucune identité vue
export function cacheIdentitaet(neu, client = queryClient) {
  const wer = neu || null;
  const vorher = identitaetDesCaches;
  identitaetDesCaches = wer;
  if (vorher === wer) return false;
  // Première identité vue ET cache vide : rien à protéger.
  if (vorher === undefined && client.getQueryCache().getAll().length === 0) return false;
  client.cancelQueries().catch(() => {});
  client.clear();
  leseFehlerAbfragenVergessen();   // K1-FEHLERTEXTE-2 : die gefallenen Abfragen gehörten der alten Identität
  return true;
}
// Pour les bancs : repartir d'une page neuve.
export function cacheIdentitaetVergessen() { identitaetDesCaches = undefined; }

// ============================================================
//  28.10.2026 · EXT-33 A04 (reste « backend ») — LE CACHE SUIT AUSSI LA SOURCE.
//  Les queryKeys ne portent pas le backend : quand une valeur de `read_from`
//  change (relecture des 5 min ou bascule System-Health, data/backendFlag.js),
//  une vue pouvait rendre jusqu'à 30 s la réponse de l'ANCIENNE source. Même
//  règle que cacheIdentitaet : la première carte vue ne vide rien, seule une
//  carte DIFFÉRENTE annule les lectures en vol et vide le cache. L'ordre des
//  clés ne compte pas. Banc : __tests__/ext33-a04-backend-wechsel.test.js
// ============================================================
let quelleDesCaches;   // undefined = encore aucune carte vue
const quellenSchluessel = (k) => JSON.stringify(Object.keys(k || {}).sort().map((d) => [d, k[d]]));
export function cacheQuelle(karte, client = queryClient) {
  const neu = quellenSchluessel(karte);
  const vorher = quelleDesCaches;
  quelleDesCaches = neu;
  if (vorher === undefined || vorher === neu) return false;
  client.cancelQueries().catch(() => {});
  client.clear();
  leseFehlerAbfragenVergessen();   // K1-FEHLERTEXTE-2 : wie bei cacheIdentitaet
  return true;
}

// K1-FEHLERTEXTE-2 : der Kanal hört mit ; « Erneut laden » für `abfrage:<Name>` holt die Abfragen dieses Namens neu.
kanalAnschliessen(queryClient);
leseFehlerAbfrageSetzen((namen) => {
  const ziel = new Set(namen);
  return queryClient.refetchQueries({ predicate: (q) => ziel.has(kanalName(q)) });
});
