// ============================================================
//  QueryClient central — PLAN-V2 §4.1 (data layer, palier 2).
//  Inoffensif tant qu'aucun composant n'utilise useQuery :
//  le Provider est monté dans main.jsx, rien d'autre ne change.
// ============================================================
import { QueryClient } from "@tanstack/react-query";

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
