// ============================================================
//  Hooks Notifications — TanStack Query + broadcast `user:{id}`
//  (PLAN-V2 §4.1 : invalidations par broadcast debouncé, jamais
//  de polling). En démo/local le broadcast est un no-op propre.
// ============================================================
import { alsGelesenVorStichtag } from "./stichtag.js";
import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { subscribeBroadcast } from "../../data/broadcast.js";
import { kanalZustand } from "../../lib/kanalstatus.js";
import { notificationsRepository, notifKey } from "./repository.js";
import { lesemarkierungAbfrage } from "./lesemarkierungOffen.js"; import { erinnerungMarkieren } from "./logic.js";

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

/** Wortlaut 532 : le geste se voit sur SA cloche avant la relecture du
 *  serveur. Une relecture en vol est annulée d'abord (elle rapporterait
 *  l'état d'avant par-dessus). `nur` = l'id de la cloche, ou null pour toutes. */
export async function glockeVorab(qc, key, patch, nur = null) {
  await qc.cancelQueries({ queryKey: ["notifications", key] });
  qc.setQueryData(["notifications", key], (alt) => (Array.isArray(alt)
    ? alt.map((n) => (n && (nur === null || n.id === nur) ? { ...n, ...patch(n) } : n)) : alt));
}

/**
 * Liste de notifications du destinataire `who` ({art:'dispo'} ou
 * {art:'ma', id}) + actions. `userId` (uuid profil) branche le topic
 * Broadcast privé `user:{id}` → invalidation debouncée 500 ms.
 */
export function useNotifications(who, { userId, lesemarkierung = false } = {}) {
  const key = notifKey(who);
  // r33 · Etappe 3 — gibt es einen „Alle gelesen“-Lot zum Zurücknehmen? (lesemarkierungOffen.js)
  const lm = useQuery(lesemarkierungAbfrage(who, lesemarkierung));
  const q = useQuery({
    queryKey: ["notifications", key],
    queryFn: () => notificationsRepository.list(who),
    select: alsGelesenVorStichtag,   // 03.11.2026 : compté à partir du 01.11.2026 (stichtag.js) — une règle pour badge, panneau, « Zu erledigen »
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
    const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ["notifications", key] }),
      queryClient.invalidateQueries({ queryKey: ["notifications", "lesemarkierung-offen"] })]).then(() => {}, (e) => console.warn("[glocke] Auffrischung", e));
    // Wortlaut 532 : en mode table, la relecture de la liste part au serveur
    // (3 162 avis pour l'Administrator du staging, quatre pages) ; le magasin
    // la rendait de sa mémoire. Sans ceci, « Zur Kenntnis genommen » restait
    // affiché le temps de la relecture et le geste paraissait sans effet. Le
    // geste se voit tout de suite sur SA cloche ; la relecture qui suit le
    // confirme, ou remet l'état du serveur si l'écriture a échoué.
    const geste = async (patch, nur, tun) => {
      await glockeVorab(queryClient, key, patch, nur);
      try { return await tun(); } finally { await refresh(); }
    };
    const jetzt = () => new Date().toISOString();
    return {
      list: erinnerungMarkieren(q.data || [], who),   // K3-FIX-BEISEITE 29.10 : « Erinnerung » seulement là où le serveur prend la Frist (logic.js)
      laedt: q.isLoading,
      // Wortlaut 531 : une liste vraiment LUE (pas le vide du chargement ni
      // celui d'une erreur) — la cloche ne juge une arrivée que sur elle.
      bereit: q.data !== undefined,
      lesemarkierungOffen: lm.data === true,
      fehler: q.error || null,
      refresh,
      markGelesen: (id) => geste((n) => ({ gelesen_am: n.gelesen_am || jetzt() }), id,
        () => notificationsRepository.markGelesen(who, id)),
      markAlleGelesen: () => geste((n) => ({ gelesen_am: n.gelesen_am || jetzt() }), null,
        () => notificationsRepository.markAlleGelesen(who)),
      bestaetigen: (id) => geste((n) => ({ bestaetigt_am: n.bestaetigt_am || jetzt(), gelesen_am: n.gelesen_am || jetzt() }), id,
        () => notificationsRepository.bestaetigen(who, id)),
      // REFINEMENT #11 — Handlungen inline exécutées depuis la cloche.
      ablehnen: (id, grund) => geste((n) => ({ bestaetigt_am: n.bestaetigt_am || jetzt(), gelesen_am: n.gelesen_am || jetzt(),
        abgelehnt_am: n.abgelehnt_am || jetzt(), ...(grund ? { ablehnung_grund: grund } : {}) }), id,
        () => notificationsRepository.ablehnen(who, id, grund)),
      erinnern: async (id, stunden) => { await notificationsRepository.erinnern(who, id, stunden); await refresh(); },
      // ------------------------------------------------------------
      //  04.09.2026 — R7 · LES QUATRE CHEMINS DE RETOUR DE LA CLOCHE.
      //  Trois portes étaient nées la veille SANS aucun appelant d'écran
      //  (garde G8, rouge : `statusKorrigieren`, `markUngelesen`,
      //  `quittungZuruecknehmen`) — une porte que personne ne peut pousser
      //  n'existe pas. Le hook est le chaînon manquant : l'écran ne connaît
      //  pas `who`, il ne connaît que le geste.
      // ------------------------------------------------------------
      markUngelesen: async (id, grund) => {
        await notificationsRepository.markUngelesen(who, id, { grund }); await refresh();
      },
      quittungZuruecknehmen: async (id, grund) => {
        await notificationsRepository.quittungZuruecknehmen(who, id, { grund }); await refresh();
      },
      letzteLesemarkierungZuruecknehmen: async (grund) => {
        const r = await notificationsRepository.letzteLesemarkierungZuruecknehmen(who, { grund });
        await refresh();
        return r;
      },
      ablehnungGrundKorrigieren: async (id, neuerGrund, grund) => {
        await notificationsRepository.ablehnungGrundKorrigieren(who, id, { neuerGrund, grund }); await refresh();
      },
    };
    // key résume `who` (art+id) — l'objet inline peut changer d'identité à chaque rendu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.error, key, lm.data]);
}

// `useUnreadCount` a été RETIRÉ le 08.08 (inventaire des fonctions jamais
// appelées). Il enveloppait `useNotifications` + `zaehleUngelesen` — ce que
// NotificationBell fait déjà, en une ligne, avec la liste qu'il a déjà en
// main. Le brancher aurait ajouté une SECONDE requête pour le même chiffre.
// `zaehleUngelesen` reste la règle, et elle est appelée là où elle sert.
