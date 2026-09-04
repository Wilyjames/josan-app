// ============================================================
//  Hooks Fuhrpark — TanStack Query autour du repository (P3).
//    useFuhrpark()               : véhicules + Zuordnungen +
//                                  Einstellungen + actions.
//    useVerbrauchEinstellungen() : Verbrauch Auto/Bus programmés
//                                  (consommé par le Stepper ④).
//  Chaque action invalide fuhrpark ET kraftstoff : le Stepper MA
//  et le Leitstand lisent la même liste via le repository.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { fuhrparkRepository } from "./repository.js";

export function useFuhrpark() {
  const q = useQuery({
    queryKey: ["fuhrpark", "uebersicht"],
    queryFn: () => fuhrparkRepository.uebersicht(),
  });
  const daten = q.data || { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] };

  return useMemo(() => {
    const refresh = () => {
      queryClient.invalidateQueries({ queryKey: ["fuhrpark"] });
      queryClient.invalidateQueries({ queryKey: ["kraftstoff"] });
      queryClient.invalidateQueries({ queryKey: ["statistik"] });
    };
    const aktion = (fn) => async (args) => {
      const r = await fn(args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      fahrzeuge: daten.fahrzeuge,
      zuordnungen: daten.zuordnungen,
      einstellungen: daten.einstellungen,
      ereignisse: daten.ereignisse || [],
      kfzKosten: daten.kfzKosten || [],
      versicherungen: daten.versicherungen || [],
      refresh,
      speichern: aktion((a) => fuhrparkRepository.speichern(a)),
      // 03.09.2026, R12/A13 — le hook n'avait qu'un id a offrir et la trace de
      // suppression restait anonyme. Il accepte desormais { id, akteur } sans
      // casser l'appel court `loeschen(id)`.
      loeschen: aktion((a) => (a && typeof a === "object")
        ? fuhrparkRepository.loeschen(a.id, a.akteur)
        : fuhrparkRepository.loeschen(a)),
      zuordnen: aktion((a) => fuhrparkRepository.zuordnen(a)),
      zuordnenPeriode: aktion((a) => fuhrparkRepository.zuordnungPeriodeSpeichern(a)),
      periodeBearbeiten: aktion((a) => fuhrparkRepository.zuordnungPeriodeBearbeiten(a)),
      periodeLoeschen: aktion((a) => fuhrparkRepository.zuordnungPeriodeLoeschen(a)),
      einstellungenSpeichern: aktion((a) => fuhrparkRepository.einstellungenSpeichern(a)),
      ereignisSpeichern: aktion((a) => fuhrparkRepository.ereignisSpeichern(a)),
      ereignisLoeschen: aktion((a) => fuhrparkRepository.ereignisLoeschen(a)),
      kfzKostenSpeichern: aktion((a) => fuhrparkRepository.kfzKostenSpeichern(a)),
      kfzKostenLoeschen: aktion((a) => fuhrparkRepository.kfzKostenLoeschen(a)),
      versicherungSpeichern: aktion((a) => fuhrparkRepository.versicherungSpeichern(a)),
      versicherungLoeschen: aktion((a) => fuhrparkRepository.versicherungLoeschen(a)),
      // Wortlaut 23.07 : Führerschein-DB · Protokolle signés · Pannen-Zyklus
      fuehrerscheine: daten.fuehrerscheine || {},
      protokolle: daten.protokolle || [],
      dokumente: daten.dokumente || [],
      fahrzeugAnfragen: daten.fahrzeugAnfragen || [],
      fahrzeugAnfrageStellen: aktion((a) => fuhrparkRepository.fahrzeugAnfrageStellen(a)),
      fahrzeugAnfrageErledigen: aktion((a) => fuhrparkRepository.fahrzeugAnfrageErledigen(a)),
      fahrzeugDokumentAnlegen: aktion((a) => fuhrparkRepository.fahrzeugDokumentAnlegen(a)),
      fahrzeugDokumentLoeschen: aktion((a) => fuhrparkRepository.fahrzeugDokumentLoeschen(a)),
      fuehrerscheinSetzen: aktion(({ maId, ...d }) => fuhrparkRepository.fuehrerscheinSetzen(maId, d)),
      protokollAnlegen: aktion((a) => fuhrparkRepository.protokollAnlegen(a)),
      // 04.09.2026, constructeur B — DIGNITÉ : le PV signé se révoque.
      protokollWiderrufen: aktion((id, grund, wer, opt) =>
        fuhrparkRepository.protokollWiderrufen(id, grund, wer, opt)),
      panneMelden: aktion((a) => fuhrparkRepository.panneMelden(a)),
      panneStatusSetzen: aktion(({ id, ...p }) => fuhrparkRepository.panneStatusSetzen(id, p)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}

/** Verbrauch programmé (Auto & Bus) — repli du calcul quand aucun
 *  véhicule précis n'est choisi (Stepper ④ « le type suffit »). */
export function useVerbrauchEinstellungen() {
  const q = useQuery({
    queryKey: ["fuhrpark", "einstellungen"],
    queryFn: () => fuhrparkRepository.einstellungen(),
  });
  return q.data || {};
}
