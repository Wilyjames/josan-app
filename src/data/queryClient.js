// ============================================================
//  QueryClient central — PLAN-V2 §4.1 (data layer, palier 2).
//  Inoffensif tant qu'aucun composant n'utilise useQuery :
//  le Provider est monté dans main.jsx, rien d'autre ne change.
// ============================================================
import { QueryClient } from "@tanstack/react-query"; import { geteiltVergessen, geteiltAnGlocke } from "./leseGeteilt.js";   // LOT M (11.11) : les lectures partagées suivent le compte et la cloche
import { leseBremseVergessen } from "./leseBremse.js"; import { leseTuerEinsetzen } from "./leseTuer1226.js"; import { kanalAnschliessen } from "../lib/lesefehlerKanal.js";   // T44 I2 : une requête tombée est nommée dans « Quelle fehlt » (fehler:lesefehler_kanal, AUS : rien)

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
      // MA-TELEFON 23.12.2026 — SANS RÉSEAU, L'ÉCRAN RELIT QUAND MÊME CE QUE LE TÉLÉPHONE GARDE. Le réglage d'usine
      // (« online ») met toute relecture en pause hors ligne : un message envoyé dans un tunnel n'apparaissait pas,
      // « Ich bin vor Ort » restait à cliquer, et la personne recommençait. « offlineFirst » : la lecture part une fois ;
      // la file et le miroir (lib/storage.js) répondent ; une lecture qui a besoin du serveur attend, sans erreur,
      // et repart au retour du réseau. En ligne, rien ne change. Banc : __tests__/ma-telefon-offline-lesen-1223.test.js
      // Ce que le téléphone a rendu pendant la coupure est relu au retour : data/spiegelLesung.js (branché dans main.jsx).
      networkMode: "offlineFirst",
    },
    mutations: {
      // Jamais de rejeu automatique d'écriture (idempotence gérée côté RPC, P2+).
      retry: 0,
    },
  },
}); geteiltAnGlocke(queryClient); leseTuerEinsetzen(queryClient); kanalAnschliessen(queryClient);   // K7 26.12 : gefallen ohne Kopie → isError, nie eine erfundene leere Liste (fehler:lese_tuer_1226, AUS : wie vorher)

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
  identitaetDesCaches = wer; if (vorher !== wer) { geteiltVergessen(); leseBremseVergessen(); }   // LOT M : une lecture gardée appartient à SON compte
  if (vorher === wer) return false;
  // Première identité vue ET cache vide : rien à protéger.
  if (vorher === undefined && client.getQueryCache().getAll().length === 0) return false;
  client.cancelQueries().catch(() => {});
  client.clear();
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
  return true;
}
