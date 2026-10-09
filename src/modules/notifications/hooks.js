// ============================================================
//  Hooks Notifications — TanStack Query + broadcast `user:{id}`
//  (PLAN-V2 §4.1 : invalidations par broadcast debouncé, jamais
//  de polling). En démo/local le broadcast est un no-op propre.
// ============================================================
import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { subscribeBroadcast } from "../../data/broadcast.js";
import { kanalZustand } from "../../lib/kanalstatus.js";
import { notificationsRepository, notifKey } from "./repository.js";

// ------------------------------------------------------------
//  09.10.2026 · Wortlaut 526 ② — « la cloche n est pas echtzeit ».
//
//  La cloche n'avait AUCUN moyen à elle de se rafraîchir : le broadcast
//  `user:<id>` qu'elle écoute n'est émis par aucune fonction serveur, la
//  relecture au retour de la fenêtre est coupée (queryClient), et le seul
//  signal vivant est le canal temps réel du magasin (`app_state_rt`, App.jsx).
//  Quand ce canal est refusé (session expirée, réseau, n°342), l'app retombe
//  sur son filet de deux minutes, et sur RIEN tant que l'onglet est caché :
//  une cloche posée par quelqu'un d'autre arrivait deux minutes plus tard, ou
//  au rechargement. Deux gestes, bornés à la seule clé de la cloche :
//   ① au retour au premier plan, la cloche se relit ;
//   ② tant que le canal n'est PAS « SUBSCRIBED », elle se relit toutes les
//      vingt secondes, et jamais dans un onglet caché. Canal vivant : rien de
//      plus que le temps réel, le quota de sortie n'en paie pas le prix.
// ------------------------------------------------------------
export const GLOCKE_NETZ_MS = 20_000;
export function glockeNetzIntervall({ kanal = kanalZustand("app_state_rt"), versteckt = typeof document !== "undefined" && document.hidden } = {}) {
  if (versteckt) return false;
  return kanal && kanal.status === "SUBSCRIBED" ? false : GLOCKE_NETZ_MS;
}

/**
 * Liste de notifications du destinataire `who` ({art:'dispo'} ou
 * {art:'ma', id}) + actions. `userId` (uuid profil) branche le topic
 * Broadcast privé `user:{id}` → invalidation debouncée 500 ms.
 */
export function useNotifications(who, { userId } = {}) {
  const key = notifKey(who);
  const q = useQuery({
    queryKey: ["notifications", key],
    queryFn: () => notificationsRepository.list(who),
    enabled: !!who,
    // Wortlaut 526 ② — voir `glockeNetzIntervall` plus haut.
    refetchOnWindowFocus: true,
    refetchInterval: () => glockeNetzIntervall(),
    refetchIntervalInBackground: false,
  });

  useEffect(() => {
    if (!userId) return undefined;
    return subscribeBroadcast("user:" + userId, [["notifications", key]]);
  }, [userId, key]);

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["notifications", key] });
    return {
      list: q.data || [],
      laedt: q.isLoading,
      // Wortlaut 531 : une liste vraiment LUE (pas le vide du chargement ni
      // celui d'une erreur) — la cloche ne juge une arrivée que sur elle.
      bereit: q.data !== undefined,
      fehler: q.error || null,
      refresh,
      markGelesen: async (id) => { await notificationsRepository.markGelesen(who, id); refresh(); },
      markAlleGelesen: async () => { await notificationsRepository.markAlleGelesen(who); refresh(); },
      bestaetigen: async (id) => { await notificationsRepository.bestaetigen(who, id); refresh(); },
      // REFINEMENT #11 — Handlungen inline exécutées depuis la cloche.
      ablehnen: async (id, grund) => { await notificationsRepository.ablehnen(who, id, grund); refresh(); },
      erinnern: async (id, stunden) => { await notificationsRepository.erinnern(who, id, stunden); refresh(); },
      // ------------------------------------------------------------
      //  04.09.2026 — R7 · LES QUATRE CHEMINS DE RETOUR DE LA CLOCHE.
      //  Trois portes étaient nées la veille SANS aucun appelant d'écran
      //  (garde G8, rouge : `statusKorrigieren`, `markUngelesen`,
      //  `quittungZuruecknehmen`) — une porte que personne ne peut pousser
      //  n'existe pas. Le hook est le chaînon manquant : l'écran ne connaît
      //  pas `who`, il ne connaît que le geste.
      // ------------------------------------------------------------
      markUngelesen: async (id, grund) => {
        await notificationsRepository.markUngelesen(who, id, { grund }); refresh();
      },
      quittungZuruecknehmen: async (id, grund) => {
        await notificationsRepository.quittungZuruecknehmen(who, id, { grund }); refresh();
      },
      letzteLesemarkierungZuruecknehmen: async (grund) => {
        const r = await notificationsRepository.letzteLesemarkierungZuruecknehmen(who, { grund });
        refresh();
        return r;
      },
      ablehnungGrundKorrigieren: async (id, neuerGrund, grund) => {
        await notificationsRepository.ablehnungGrundKorrigieren(who, id, { neuerGrund, grund }); refresh();
      },
    };
    // key résume `who` (art+id) — l'objet inline peut changer d'identité à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.error, key]);
}

// `useUnreadCount` a été RETIRÉ le 08.08 (inventaire des fonctions jamais
// appelées). Il enveloppait `useNotifications` + `zaehleUngelesen` — ce que
// NotificationBell fait déjà, en une ligne, avec la liste qu'il a déjà en
// main. Le brancher aurait ajouté une SECONDE requête pour le même chiffre.
// `zaehleUngelesen` reste la règle, et elle est appelée là où elle sert.
