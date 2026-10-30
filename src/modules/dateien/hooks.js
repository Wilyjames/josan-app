// ============================================================
//  Hooks du module dateien (P6). Lecture des sidecars KV (statut, fotos,
//  fuelreq, tankbelegzuordnung) via TanStack Query ; les sources gérées en
//  React (lnState, antraege, qualis, lohn) arrivent en argument.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../lib/storage.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";
import { TANKBELEG_ZUORDNUNG_KEY, TANKBELEG_ZUORDNUNG_QK } from "../ln/managementRepository.js";
import {
  dateienRepository, STATUS_QK, FOTOS_QK,
} from "./repository.js";

const FUELREQ_QK = ["ln", "fuelreq"]; // même clé que le Baustellenkasten (cache partagé)

/** Sources KV communes (fuelreq, tankbelegzuordnung, statut, fotos). */
function useDateiSidecars() {
  const fuelreqQ = useQuery({ queryKey: FUELREQ_QK, queryFn: () => sGet(FUELREQ_KEY, null) });
  const tbZuordnungQ = useQuery({ queryKey: TANKBELEG_ZUORDNUNG_QK, queryFn: () => sGet(TANKBELEG_ZUORDNUNG_KEY, {}) });
  const statusQ = useQuery({ queryKey: STATUS_QK, queryFn: () => dateienRepository.statusList() });
  const fotosQ = useQuery({ queryKey: FOTOS_QK, queryFn: () => dateienRepository.fotosList() });
  return {
    fuelreq: fuelreqQ.data || null,
    tbZuordnung: tbZuordnungQ.data || {},
    overlay: statusQ.data || {},
    fotos: fotosQ.data || {},
    laedt: fuelreqQ.isLoading || statusQ.isLoading,
    // K1-FEHLERTEXTE-2 (G6) : je Quelle [Name, isError, refetch] — die Ansicht sagt « nicht geladen » (QuellenFehler).
    quellen: [["Tankbelege", fuelreqQ.isError, fuelreqQ.refetch], ["Tankbeleg-Zuordnung", tbZuordnungQ.isError, tbZuordnungQ.refetch],
      ["Dateistatus", statusQ.isError, statusQ.refetch], ["Fotos", fotosQ.isError, fotosQ.refetch]],
  };
}

/** Données KV partagées pour le Baustellen-Postfach (fuelreq + fotos + statut). */
export function usePostfachSidecars() {
  return useDateiSidecars();
}
