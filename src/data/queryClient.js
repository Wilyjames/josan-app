// ============================================================
//  QueryClient central — PLAN-V2 §4.1 (data layer, palier 2).
//  Inoffensif tant qu'aucun composant n'utilise useQuery :
//  le Provider est monté dans main.jsx, rien d'autre ne change.
// ============================================================
import { QueryClient, onlineManager } from "@tanstack/react-query"; import { geteiltVergessen, geteiltAnGlocke } from "./leseGeteilt.js";   // LOT M (11.11) : les lectures partagées suivent le compte et la cloche
import { kanalAnschliessen } from "../lib/lesefehlerKanal.js";   // T44 I2 : une requête tombée est nommée dans « Quelle fehlt » (fehler:lesefehler_kanal, AUS : rien)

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
}); geteiltAnGlocke(queryClient); kanalAnschliessen(queryClient);

// ============================================================
//  MA-TELEFON 23.12.2026 — UNE RÉPONSE DU MIROIR N'EST PAS UNE NOUVELLE.
//  Hors ligne, « offlineFirst » rend ce que le téléphone garde, et la réponse compte `staleTime` secondes comme
//  fraîche : après une coupure de 8 s, l'écran montrait l'état d'avant comme neuf et ne relisait pas le serveur.
//  Chaque lecture rendue sans réseau est donc notée, et refaite une fois au retour. Une lecture mise en pause repart
//  d'elle-même (« continue ») et n'est pas demandée deux fois. En ligne : deux `Set` vides, aucune lecture de plus.
//  Banc : __tests__/ma-telefon-offline-lesen-1223.test.js ③ ④ ⑤
// ============================================================
export function spiegelLesungenNachholen(client = queryClient, netz = onlineManager) {
  const begonnen = new Set(), ausSpiegel = new Set();   // queryHash : partie sans réseau · rendue sans réseau
  const neu = (hashes) => { if (hashes.size) client.invalidateQueries({ predicate: (q) => hashes.has(q.queryHash) && q.state.fetchStatus === "idle" }).catch(() => {}); };
  const ab = client.getQueryCache().subscribe((e) => {
    const h = e.query && e.query.queryHash;
    if (e.type === "removed") { begonnen.delete(h); ausSpiegel.delete(h); return; }
    const a = e.type === "updated" && e.action; if (!a) return;
    if (a.type === "fetch") { if (netz.isOnline()) begonnen.delete(h); else begonnen.add(h); }
    else if (a.type === "continue" || a.type === "error") begonnen.delete(h);
    else if (a.type === "success" && !a.manual) {
      const ohne = begonnen.delete(h);
      if (!netz.isOnline()) ausSpiegel.add(h);
      else if (ohne) setTimeout(() => neu(new Set([h])), 0);   // partie dans la coupure, rendue juste après le retour
      else ausSpiegel.delete(h);
    }
  });
  const abNetz = netz.subscribe((online) => { if (!online || !ausSpiegel.size) return; const alle = new Set(ausSpiegel); ausSpiegel.clear(); neu(alle); });
  return () => { ab(); abNetz(); };
}
spiegelLesungenNachholen();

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
  identitaetDesCaches = wer; if (vorher !== wer) geteiltVergessen();   // LOT M : une lecture gardée appartient à SON compte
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
