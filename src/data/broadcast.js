// ============================================================
//  Broadcast Realtime privé → invalidation TanStack Query.
//  PLAN-V2 §1.3 / §4.1 : abonnement par topic (`plan:{jahr}-{kw}`,
//  `chat:{id}`, `user:{id}`…), payload minimal, re-fetch côté client.
//  COALESCING OBLIGATOIRE : invalidations debouncées à 500 ms PAR TOPIC,
//  un seul re-fetch par rafale (condition de tenue à 200 Mitarbeiter).
//  En mode démo ou local (pas de window.storage) : no-op propre.
// ============================================================
import { DEMO } from "../lib/storage.js";
import { queryClient } from "./queryClient.js"; import { frischEreignis } from "../lib/frische.js";   // LOT FRAÎCHEUR 11.11
// n°342 (balayage de famille) — même abonnement, même statut jeté.
import { kanalStatusLeser, kanalAbsichtlichSchliessen } from "../lib/kanalstatus.js";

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
      try { frischEreignis("rpc:"); } catch { /* LOT FRAÎCHEUR : un message temps réel → les portes Team gardées sont oubliées */ }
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
    // n°342 : le `.catch` ci-dessous n'attrape que l'échec de l'IMPORT. Le
    // refus du canal, lui, arrive plus tard et par un autre chemin — le statut.
    channel.subscribe(kanalStatusLeser(topic));
  }).catch((e) => console.error("[broadcast] Abonnement fehlgeschlagen:", topic, e));

  return () => {
    closed = true;
    clearTimeout(timers.get(topic));
    timers.delete(topic);
    if (channel) {
      // ------------------------------------------------------------
      //  n°342, BALAYAGE DE FAMILLE — CE CANAL N'ÉTAIT JAMAIS RETIRÉ.
      //
      //  Trouvé par le banc du n°342, sur la ligne même qu'il corrigeait.
      //  `channel = null` s'exécutait AVANT que l'import paresseux ne
      //  résolve : la fonction recevait donc `null`, `removeChannel(null)`
      //  jetait, et le `.catch(() => {})` mangeait le cri. Chaque
      //  changement de conversation, chaque démontage React laissait un
      //  topic joint sur le socket — pour toujours.
      //
      //  MÊME FAMILLE (ii) : une valeur que personne ne lit. Ce n'est pas
      //  le `null` qui a rendu le défaut invisible pendant des mois, c'est
      //  le catch vide. Il ne se tait plus.
      // ------------------------------------------------------------
      const zu = channel;                  // capturé AVANT d'être effacé
      channel = null;
      kanalAbsichtlichSchliessen(topic);   // ce `CLOSED`-ci vient de nous
      import("../supabase.js")
        .then(({ supabase }) => supabase.removeChannel(zu))
        .catch((e) => console.warn("[broadcast] Kanal nicht entfernt:", topic, e));
    }
  };
}

// Topic canonique du planning hebdomadaire (PLAN-V2 §1.3).
export const planTopic = (jahr, kw) => `plan:${jahr}-${String(kw).padStart(2, "0")}`;
