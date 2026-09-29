// ============================================================
//  Hooks Koordination — TanStack Query autour du repository (P5).
//    useKoordination() : todos + ziele + berichte + toutes les actions
//                        (chaque action invalide ["koordination"]).
//  Consommé par les profils Teamleiter (coordination) & GF (cockpit).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { koordinationRepository } from "./repository.js";

const LEER = { todos: [], ziele: [], berichte: [] };

// ------------------------------------------------------------
//  05.09.2026 (09 h 05) · ORDRE DE WILFRID — « les Berichte reçus ne peuvent
//  être lus QUE PAR CEUX QUI ONT LE DROIT DE LIRE LES BERICHTE ».
//
//  LE HOOK DIT QUI LIT. La porte ne juge pas un appelant qui ne se nomme pas
//  (voir `kv.uebersicht`) : c'est ici, au bord de l'écran, que le profil de la
//  session entre dans la lecture. Le `drole` fait partie de la CLÉ de cache —
//  sans quoi deux profils ouverts côte à côte se partageraient une liste
//  filtrée pour l'un et pas pour l'autre, ce qui est exactement la fuite que
//  l'ordre ferme. Les appelants qui ne passent rien gardent le comportement
//  d'hier : ils lisent des todos et des Ziele, pas une boîte de rapports.
// ------------------------------------------------------------
export function useKoordination({ drole = "", akteur = "", schreibRechte = null } = {}) {
  const q = useQuery({
    queryKey: ["koordination", "uebersicht", drole || "", akteur || ""],
    queryFn: () => koordinationRepository.uebersicht({ drole, akteur, schreibRechte }),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["koordination"] });
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      todos: daten.todos || [],
      ziele: daten.ziele || [],
      berichte: daten.berichte || [],
      refresh,
      todoSpeichern: aktion((a) => koordinationRepository.todoSpeichern(a)),
      todoStatus: aktion((a) => koordinationRepository.todoStatus(a)),
      todoOrganisation: aktion((a) => koordinationRepository.todoOrganisation(a)),
      todoOrganisationAkzeptieren: aktion((a) => koordinationRepository.todoOrganisationAkzeptieren(a)),
      // 04.09.2026 — R6 : les deux retours que l'audit a nommés.
      todoOrganisationZurueckziehen: aktion((a) => koordinationRepository.todoOrganisationZurueckziehen(a)),
      todoPruefungAufheben: aktion((a) => koordinationRepository.todoPruefungAufheben(a)),
      todoNachricht: aktion((a) => koordinationRepository.todoNachricht(a)),
      todoLoeschen: aktion((a, grund) => koordinationRepository.todoLoeschen(a, grund)),
      zielSpeichern: aktion((a) => koordinationRepository.zielSpeichern(a)),
      // 04.09.2026 (19 h 55) — Wilfrid : « celui chez qui c'est fixé doit
      // pouvoir faire une Rückmeldung comme quoi le Ziel est erledigt ».
      zielRueckmelden: aktion((a) => koordinationRepository.zielRueckmelden(a)),
      zielStatus: aktion((a) => koordinationRepository.zielStatus(a)),
      zielLoeschen: aktion((a, grund) => koordinationRepository.zielLoeschen(a, grund)),
      berichtSpeichern: aktion((a) => koordinationRepository.berichtSpeichern(a)),
      // 04.09.2026 (14 h 32) — Wilfrid : « le Bericht doit aussi être
      // ARCHIVABLE ». Ranger n'efface rien, et le retour demande un motif.
      berichtArchivieren: aktion((a) => koordinationRepository.berichtArchivieren(a)),
      berichtWiederherstellen: aktion((a) => koordinationRepository.berichtWiederherstellen(a)),
      // 05.09.2026 (09 h 05) — le classement de la boîte, l'accusé chez
      // l'auteur, et la pièce jointe retirée sans être détruite.
      berichtStatusSetzen: aktion((a) => koordinationRepository.berichtStatusSetzen(a)),
      berichtGelesen: aktion((a) => koordinationRepository.berichtGelesen(a)),
      // 29.09.2026 (D3, update 6) — la marque de lecture avec son historique
      // complet, et la pièce qui arrive APRÈS le dépôt (datée, signée). Le
      // lecteur unique est monté dans les deux écrans : les deux passent par
      // ces deux portes-là, jamais par une copie locale.
      berichtAlsGelesen: aktion((a) => koordinationRepository.berichtAlsGelesen(a)),
      berichtAnlageNachreichen: aktion((a) => koordinationRepository.berichtAnlageNachreichen(a)),
      berichtAnlageEntfernen: aktion((a) => koordinationRepository.berichtAnlageEntfernen(a)),
      berichtLoeschen: aktion((a, grund) => koordinationRepository.berichtLoeschen(a, grund)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
