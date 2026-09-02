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
  hatGelesen, lesungenBilanz, ungeleseneAnzahl, anschlagEmpfaenger, anschlagZiel,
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
  // 12.08 — LA LISTE DE DESTINATAIRES POUVAIT VIEILLIR DANS LE `ref`.
  //
  // Ce ref existe pour qu'`erstellen` lise TOUJOURS l'état courant sans se
  // recréer. Mais il ne se rafraîchissait que sur `[leser, mId]`, alors qu'il
  // mémorise AUSSI `empfaengerQuellen` — reconstruit à chaque rendu dans
  // App.jsx à partir de `data.stammdaten.mitarbeiter`.
  //
  // Conséquence : publier une annonce prévenait les destinataires tels qu'ils
  // étaient au dernier changement de lecteur. Un Mitarbeiter embauché depuis
  // n'était pas prévenu, un parti l'était encore — sans que rien ne le dise.
  // Même famille que les n°53 et n°56 : une liste de destinataires qui cesse
  // d'être vraie, en silence.
  //
  // Pas de tableau de dépendances : « garder un ref à jour » veut dire à
  // CHAQUE rendu. Une liste partielle rouvrirait le même trou au premier
  // champ ajouté — le lint le dit, et il avait raison.
  useEffect(() => {
    ref.current = { leser, mId, empfaengerQuellen };
  });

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
          // R16 A13 (02.09.2026, agents) — « l'Aushang publié arrivait à la
          // cloche sans son identité ». On lisait `r.id` ; `erstellen` rend
          // { store, anschlag } : la cible partait sans id, et une cloche sans
          // id s'EMPILE au lieu de remplacer (banc n°52 ⑬). La cible se bâtit
          // désormais sur l'annonce telle qu'écrite — voir anschlagZiel().
          const cible = anschlagZiel(payload, r);
          const adressen = anschlagEmpfaenger(cible, Q || {});
          if (adressen.length) {
            await notificationsRepository.sendeAlle(adressen.map((an) => anschlagNotif(an, cible)));
          }
        } catch (e) { console.warn("[anschlaege] Benachrichtigung", e); }
        refetch();
        return r;
      },
      // 02.09.2026 — décision de Wilfrid, les 245 : le retrait d'un Aushang
      // écrit au Verlauf. Un journal qui dit « System » ne répond pas à la
      // question pour laquelle il existe ; on lui passe donc la personne qui
      // a cliqué, comme `erstellen` le fait déjà pour l'auteur.
      loeschen: async (id) => {
        const { leser: L } = ref.current;
        await anschlaegeRepository.loeschen({ id, von: (L && L.name) || null, vonRolle: (L && L.drole) || null });
        refetch();
      },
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
