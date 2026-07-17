// ============================================================
//  Broadcast Realtime privé → invalidation TanStack Query.
//  PLAN-V2 §1.3 / §4.1 : abonnement par topic (`plan:{jahr}-{kw}`,
//  `chat:{id}`, `user:{id}`…), payload minimal, re-fetch côté client.
//  COALESCING OBLIGATOIRE : invalidations debouncées à 500 ms PAR TOPIC,
//  un seul re-fetch par rafale (condition de tenue à 200 Mitarbeiter).
//  En mode démo ou local (pas de window.storage) : no-op propre.
// ============================================================
import { DEMO } from "../lib/storage.js";
import { queryClient } from "./queryClient.js";

export const DEBOUNCE_MS = 500;

// Un timer par topic : plusieurs abonnés au même topic partagent le debounce.
const timers = new Map();

/**
 * S'abonne au topic Broadcast privé `topic` ; chaque message reçu invalide
 * (debouncé à 500 ms par topic) les queryKeys passées — par défaut [[topic]].
 * Retourne une fonction de désabonnement. No-op en mode démo/local.
 */
export function subscribeBroadcast(topic, queryKeys, { debounceMs = DEBOUNCE_MS } = {}) {
  // Mode démo (tout en mémoire) ou mode local (pas de Supabase) : rien à faire.
  if (DEMO || typeof window === "undefined" || !window.storage) return () => {};

  let channel = null;
  let closed = false;

  // Import paresseux : ne tire src/supabase.js (side effects) que si on s'abonne vraiment.
  import("../supabase.js").then(({ supabase }) => {
    if (closed) return;
    channel = supabase.channel(topic, {
      config: { private: true, broadcast: { self: false } },
    });
    channel.on("broadcast", { event: "*" }, () => {
      clearTimeout(timers.get(topic));
      timers.set(
        topic,
        setTimeout(() => {
          timers.delete(topic);
          const keys = queryKeys && queryKeys.length ? queryKeys : [[topic]];
          for (const key of keys) queryClient.invalidateQueries({ queryKey: key });
        }, debounceMs)
      );
    });
    channel.subscribe();
  }).catch((e) => console.error("[broadcast] Abonnement fehlgeschlagen:", topic, e));

  return () => {
    closed = true;
    clearTimeout(timers.get(topic));
    timers.delete(topic);
    if (channel) {
      import("../supabase.js").then(({ supabase }) => supabase.removeChannel(channel)).catch(() => {});
      channel = null;
    }
  };
}

// Topic canonique du planning hebdomadaire (PLAN-V2 §1.3).
export const planTopic = (jahr, kw) => `plan:${jahr}-${String(kw).padStart(2, "0")}`;
