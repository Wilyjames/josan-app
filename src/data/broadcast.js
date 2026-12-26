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
/** Live (25.12.2026) : « une ligne au journal » ne périme rien d'autre ; les données ont leurs propres sonnettes. */
export const STILLES_THEMA = "verlauf";

// ------------------------------------------------------------
//  M10-B5 (04.12.2026) — UN TOPIC, UN CANAL, PLUSIEURS ÉCRANS.
//  `supabase.channel(topic)` rend le canal DÉJÀ ouvert quand le topic existe
//  (realtime-js 2.110). Chaque abonné retirait pourtant « son » canal à son
//  départ : le premier écran démonté (le Brett) fermait le topic de tous les
//  autres (le compteur de l'accueil, Team…), jusqu'au rechargement, sans un mot.
//  Désormais : un canal par topic, ouvert au premier abonné, retiré au départ
//  du dernier ; chaque abonné garde SES clés et SA minuterie de regroupement ;
//  un topic rouvert pendant qu'il se retire attend la fin du retrait (sinon la
//  bibliothèque rendait le canal en partance, jamais rejoint).
//  Banc : src/data/__tests__/b5-broadcast-geteilter-kanal-1204.test.js
// ------------------------------------------------------------
const themen = new Map();      // topic → { channel, abonnes:Set, offen:Promise }
const imRueckzug = new Map();  // topic → Promise du retrait en cours

function themaOeffnen(topic) {
  const t = { channel: null, abonnes: new Set(), zu: false };
  t.offen = Promise.resolve(imRueckzug.get(topic))
    .then(() => import("../supabase.js"))
    .then(({ supabase }) => {
      if (t.zu) return;
      const channel = supabase.channel(topic, {
        config: { private: true, broadcast: { self: false } },
      });
      channel.on("broadcast", { event: "*" }, (m) => {
        if (topic !== STILLES_THEMA) try { frischEreignis("rpc:"); } catch { /* LOT FRAÎCHEUR : un message temps réel → les portes Team gardées sont oubliées */ }
        for (const a of [...t.abonnes]) { try { a(m); } catch { /* un abonné n'en bloque pas un autre */ } }
      });
      // n°342 : le `.catch` ci-dessous n'attrape que l'échec de l'IMPORT. Le
      // refus du canal, lui, arrive plus tard et par un autre chemin — le statut.
      channel.subscribe(kanalStatusLeser(topic));
      t.channel = channel;
    })
    .catch((e) => console.error("[broadcast] Abonnement fehlgeschlagen:", topic, e));
  themen.set(topic, t);
  return t;
}

function themaSchliessen(topic, t) {
  t.zu = true;
  if (themen.get(topic) === t) themen.delete(topic);
  if (t.channel) kanalAbsichtlichSchliessen(topic);   // canal déjà là : le `CLOSED` qui suit vient de nous, dit tout de suite
  // ------------------------------------------------------------
  //  n°342, BALAYAGE DE FAMILLE — le canal est capturé APRÈS l'ouverture
  //  (import paresseux) : jamais `removeChannel(null)` avalé par un catch vide.
  // ------------------------------------------------------------
  const rueckzug = t.offen.then(() => {
    const zu = t.channel;
    t.channel = null;
    if (!zu) return null;
    kanalAbsichtlichSchliessen(topic);   // ouvert pendant l'attente : annoncé ici
    return import("../supabase.js").then(({ supabase }) => supabase.removeChannel(zu));
  }).catch((e) => console.warn("[broadcast] Kanal nicht entfernt:", topic, e))
    .finally(() => { if (imRueckzug.get(topic) === rueckzug) imRueckzug.delete(topic); });
  imRueckzug.set(topic, rueckzug);
}

/**
 * S'abonne au topic Broadcast privé `topic` ; chaque message reçu invalide
 * (debouncé à 500 ms par abonné) les queryKeys passées — par défaut [[topic]].
 * Retourne une fonction de désabonnement. No-op en mode démo/local.
 */
export function subscribeBroadcast(topic, queryKeys, { debounceMs = DEBOUNCE_MS, beiNachricht = null, beiJeder = null } = {}) {   // HF1 ligne 11 (13.12) : `beiNachricht`, appelé une fois par rafale (facultatif ; absent = hier)
  // Mode démo (tout en mémoire) ou mode local (pas de Supabase) : rien à faire.
  if (DEMO || typeof window === "undefined" || !window.storage) return () => {};

  let timer = null;
  let fini = false;
  const keys = queryKeys && queryKeys.length ? queryKeys : [[topic]];
  const abonne = (m) => {
    if (typeof beiJeder === "function") { try { beiJeder((m && m.payload) || {}); } catch { /* wie unten */ } return; }   // 26.12.2026 (tabellenKlingel1226.js) : chaque message avec son contenu ; l'abonné regroupe lui-même
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      for (const key of keys) queryClient.invalidateQueries({ queryKey: key });
      if (typeof beiNachricht === "function") { try { beiNachricht(); } catch { /* un abonné n'en bloque pas un autre */ } }
    }, debounceMs);
  };
  const t = themen.get(topic) || themaOeffnen(topic);
  t.abonnes.add(abonne);

  return () => {
    if (fini) return;
    fini = true;
    clearTimeout(timer);
    t.abonnes.delete(abonne);
    if (!t.abonnes.size && !t.zu) themaSchliessen(topic, t);
  };
}

// Topic canonique du planning hebdomadaire (PLAN-V2 §1.3).
export const planTopic = (jahr, kw) => `plan:${jahr}-${String(kw).padStart(2, "0")}`;
