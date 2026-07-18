// ============================================================
//  Hooks du module dateien (P6). Lecture des sidecars KV (statut, fotos,
//  fuelreq, tankbelegzuordnung) via TanStack Query ; les sources gérées en
//  React (lnState, antraege, qualis, lohn) arrivent en argument.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../lib/storage.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";
import { TANKBELEG_ZUORDNUNG_KEY, TANKBELEG_ZUORDNUNG_QK } from "../ln/managementRepository.js";
import {
  dateienRepository, STATUS_QK, FOTOS_QK,
} from "./repository.js";
import {
  alleDateien, eingangDateien, nachKlassifikation, eingangBilanz,
} from "./logic.js";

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
  };
}

/** Eingang d'un profil Dispo : ses fichiers (par domaine), regroupés + statuts. */
export function useEingang({ drole, lnState = {}, antraege = [], qualis = [], lohn = [], sd = null, weeks = [] }) {
  const { fuelreq, tbZuordnung, overlay, fotos, laedt } = useDateiSidecars();

  const alle = useMemo(() => alleDateien({
    lnState, fuelreq, tbZuordnung, antraege, qualis, lohn, fotos, weeks, sd,
  }), [lnState, fuelreq, tbZuordnung, antraege, qualis, lohn, fotos, weeks, sd]);

  const meine = useMemo(() => eingangDateien(alle, drole, overlay), [alle, drole, overlay]);
  const geloescht = useMemo(() =>
    eingangDateien(alle, drole, overlay, { mitGeloescht: true }).filter((d) => d.status === "geloescht"),
    [alle, drole, overlay]);
  const gruppen = useMemo(() => nachKlassifikation(meine), [meine]);
  const bilanz = useMemo(() => eingangBilanz(meine), [meine]);

  return {
    laedt, alle, meine, geloescht, gruppen, bilanz, overlay,
    statusSetzen: (id, status, wer) => dateienRepository.statusSetzen(id, status, wer),
    wiederherstellen: (id, wer) => dateienRepository.wiederherstellen(id, wer),
  };
}

/** Données KV partagées pour le Baustellen-Postfach (fuelreq + fotos + statut). */
export function usePostfachSidecars() {
  return useDateiSidecars();
}
