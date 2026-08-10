// ============================================================
//  Hooks Schwarzes Brett (Anschläge) — TanStack Query + Broadcast temps réel.
//  useAnschlaege : lecture filtrée par lecteur + accusés + actions.
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { subscribeBroadcast } from "../../data/broadcast.js";
import {
  anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK, ANSCHLAEGE_TOPIC,
} from "./repository.js";
import {
  anschlaegeFuer, alleAnschlaege, leserTokens, leserId as leserIdOf,
  hatGelesen, lesungenBilanz, ungeleseneAnzahl, anschlagEmpfaenger,
} from "./logic.js";
import { notificationsRepository } from "../notifications/repository.js";
import { anschlagNotif } from "../notifications/ereignisse.js";

/**
 * @param leser   { istDispo, drole, istSakra, id, name } — descripteur du lecteur.
 * @param opts    { verwalten: bool } — vue gestion (voit TOUTES les annonces).
 */
export function useAnschlaege(leser = {}, { verwalten = false, empfaengerQuellen = null } = {}) {
  const storeQ = useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => anschlaegeRepository.list() });
  const lesQ = useQuery({ queryKey: LESUNGEN_QK, queryFn: () => anschlaegeRepository.lesungen() });

  // Temps réel : une annonce créée/lue ailleurs rafraîchit les deux stores.
  useEffect(() => subscribeBroadcast(ANSCHLAEGE_TOPIC, [ANSCHLAEGE_QK, LESUNGEN_QK]), []);

  const tokens = useMemo(
    () => leserTokens({ istDispo: !!leser.istDispo, drole: leser.drole, istSakra: !!leser.istSakra }),
    [leser.istDispo, leser.drole, leser.istSakra]
  );
  const mId = leserIdOf(leser);

  // Vue gestion = toutes les annonces ; vue lecteur = filtrées par Zielgruppe/validité.
  const liste = useMemo(
    () => (verwalten ? alleAnschlaege(storeQ.data) : anschlaegeFuer(storeQ.data, tokens)),
    [storeQ.data, tokens, verwalten]
  );
  const lesungen = useMemo(() => lesQ.data || {}, [lesQ.data]);
  const ungelesen = useMemo(() => ungeleseneAnzahl(liste, lesungen, mId), [liste, lesungen, mId]);

  const ref = useRef({});
  useEffect(() => {
    ref.current = { leser, mId, empfaengerQuellen };
  }, [leser, mId]);

  return useMemo(() => {
    const refetch = () => { storeQ.refetch(); lesQ.refetch(); };
    return {
      laedt: storeQ.isLoading,
      liste,
      lesungen,
      ungelesen,
      leserId: mId,
      hatGelesen: (id) => hatGelesen(lesungen, id, mId),
      bilanz: (id, gesamt) => lesungenBilanz(lesungen, id, gesamt),
      erstellen: async (payload) => {
        const { leser: L, empfaengerQuellen: Q } = ref.current;
        const r = await anschlaegeRepository.erstellen({
          ...payload, von: payload.von || L.name || "—", vonRolle: payload.vonRolle || L.drole || null,
        });
        // n°52 : l'annonce PRÉVIENT ceux qu'elle vise. Best-effort — un échec
        // de cloche ne doit jamais annuler une publication déjà écrite.
        try {
          const cible = { ...(r || {}), ...payload, id: (r && r.id) || payload.id };
          const adressen = anschlagEmpfaenger(cible, Q || {});
          if (adressen.length) {
            await notificationsRepository.sendeAlle(adressen.map((an) => anschlagNotif(an, cible)));
          }
        } catch (e) { console.warn("[anschlaege] Benachrichtigung", e); }
        refetch();
        return r;
      },
      loeschen: async (id) => { await anschlaegeRepository.loeschen({ id }); refetch(); },
      alsGelesen: async (id) => {
        const { mId: id2 } = ref.current;
        if (!id2) return;
        await anschlaegeRepository.alsGelesen({ id, leserId: id2 });
        refetch();
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liste, lesungen, ungelesen, mId, storeQ.isLoading]);
}
