// ============================================================
//  Hooks Notifications — TanStack Query + broadcast `user:{id}`
//  (PLAN-V2 §4.1 : invalidations par broadcast debouncé, jamais
//  de polling). En démo/local le broadcast est un no-op propre.
// ============================================================
import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { subscribeBroadcast } from "../../data/broadcast.js";
import { notificationsRepository, notifKey } from "./repository.js";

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
