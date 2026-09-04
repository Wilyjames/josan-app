// ============================================================
//  Hooks Verwaltung — TanStack Query autour du repository (P5).
//    useVerwaltung() : dokumentTypen + maDokumente + schulungen +
//                      urlaubKonto + kostenPositionen + maFunktionen
//                      + toutes les actions (invalident ["verwaltung"]).
//  Les Kfz-Kosten remonteront au Statistiker (P7) ; le blocage
//  planbar est calculé côté logic à l'affichage.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { verwaltungRepository } from "./repository.js";

const LEER = {
  dokumentTypen: [], maDokumente: [], schulungen: [], kostenPositionen: [],
  urlaubKonto: {}, maFunktionen: {}, medizinischZugriffe: [],
  psaArtikel: [], psaBestellungen: [],
};

export function useVerwaltung() {
  const q = useQuery({
    queryKey: ["verwaltung", "uebersicht"],
    queryFn: () => verwaltungRepository.uebersicht(),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["verwaltung"] });
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      refresh();
      return r;
    };
    return {
      laedt: q.isLoading,
      dokumentTypen: daten.dokumentTypen,
      maDokumente: daten.maDokumente,
      schulungen: daten.schulungen,
      kostenPositionen: daten.kostenPositionen,
      urlaubKonto: daten.urlaubKonto,
      maFunktionen: daten.maFunktionen,
      medizinischZugriffe: daten.medizinischZugriffe,
      psaArtikel: daten.psaArtikel,
      psaBestellungen: daten.psaBestellungen,
      urlaubVorlage: daten.urlaubVorlage || null,
      refresh,
      dokumentTypSpeichern: aktion((a) => verwaltungRepository.dokumentTypSpeichern(a)),
      dokumentTypLoeschen: aktion((a, b) => verwaltungRepository.dokumentTypLoeschen(a, b)),
      // 04.09.2026 — LE BOUTON EXISTAIT, LA PORTE EXISTAIT, LE HOOK NE LES
      // PRÉSENTAIT PAS L'UN À L'AUTRE (audit SZENARIEN, « fonctions sans
      // écran » n°176, verdict PARTIEL).
      // MESURÉ : `VerwaltungBereich.jsx` rend « ⚠ Pflicht » / « · » sur chaque
      // Dokumenttyp et appelle `vw.dokumentTypPflichtUmschalten(...)` ; les 23
      // autres actions étaient ici, celle-là non. `vw.dokumentTypPflichtUmschalten`
      // valait donc `undefined`, le `TypeError` tombait dans le
      // `catch (e) { toast(tt(e.message)) }` de l'écran, et le clic ne
      // produisait qu'un toast d'erreur. CONSÉQUENCE RÉELLE : la Verwaltung ne
      // pouvait PAS rendre un document obligatoire — c'est-à-dire pas armer le
      // blocage `planbar` J-30/J-7, la garde qui empêche d'envoyer sur un
      // chantier un homme dont le Schein a expiré. Un écran qui ment sur son
      // seul geste, exactement la famille « l'application ment à l'écran ».
      dokumentTypPflichtUmschalten: aktion((id, akteur) => verwaltungRepository.dokumentTypPflichtUmschalten(id, akteur)),
      dokumentSpeichern: aktion((a) => verwaltungRepository.dokumentSpeichern(a)),
      dokumentLoeschen: aktion((a) => verwaltungRepository.dokumentLoeschen(a)),
      dokumentPruefen: aktion((a) => verwaltungRepository.dokumentPruefen(a)),
      urlaubVorlageSetzen: aktion((a) => verwaltungRepository.urlaubVorlageSetzen(a)),
      uebertragVerfallBuchen: aktion((a) => verwaltungRepository.uebertragVerfallBuchen(a)),
      standardTypenSicherstellen: aktion(() => verwaltungRepository.standardTypenSicherstellen()),
      medizinischOeffnen: aktion((a) => verwaltungRepository.medizinischOeffnen(a)),
      personalakteTrennen: aktion(() => verwaltungRepository.personalakteTrennen()),
      // 03.09.2026 — LE DÉCLENCHEUR D'ÉCHÉANCE, sorti du `useEffect` de
      // l'onglet « Dokumente & Scheine » : il partait seulement si quelqu'un
      // ouvrait cet écran-là. Il est appelé au chargement de la Verwaltung,
      // et il est idempotent par jour (voir `dokumentAblaufMelden`).
      dokumentAblaufMelden: aktion((a) => verwaltungRepository.dokumentAblaufMelden(a)),
      schulungSpeichern: aktion((a) => verwaltungRepository.schulungSpeichern(a)),
      schulungLoeschen: aktion((a) => verwaltungRepository.schulungLoeschen(a)),
      // 02.09.2026, agents (R04, n°227) : la correction manuelle porte le nom
      // de qui l'a faite — l'écran le passe, le repository l'écrit et le trace.
      urlaubSpeichern: aktion((maId, konto, akteur) => verwaltungRepository.urlaubSpeichern(maId, konto, akteur)),
      // 03.09.2026, Q22 — LA PORTE DE PREMIÈRE LECTURE. `urlaubSpeichern` est la
      // porte du FORMULAIRE ; celle-ci fait la même bascule d'année sans qu'un
      // humain saisisse quoi que ce soit, pour qu'un compte resté sur l'année
      // d'avant porte ses jours DÉJÀ PRIS avant que l'écran n'affiche un solde.
      // Sans ce passe-plat, la porte du repository était écrite et prouvée mais
      // aucun écran ne pouvait l'appeler : six jours de congé pris restaient
      // invisibles au solde — de l'argent.
      urlaubJahrUebernehmen: aktion((maId, jahr, akteur) => verwaltungRepository.urlaubJahrUebernehmen(maId, jahr, akteur)),
      kostenSpeichern: aktion((a) => verwaltungRepository.kostenSpeichern(a)),
      kostenLoeschen: aktion((a) => verwaltungRepository.kostenLoeschen(a)),
      funktionenSetzen: aktion((maId, fn) => verwaltungRepository.funktionenSetzen(maId, fn)),
      psaArtikelSpeichern: aktion((a) => verwaltungRepository.psaArtikelSpeichern(a)),
      psaArtikelLoeschen: aktion((a) => verwaltungRepository.psaArtikelLoeschen(a)),
      psaBestellungSpeichern: aktion((b) => verwaltungRepository.psaBestellungSpeichern(b)),
      psaBestellungLiefern: aktion((id) => verwaltungRepository.psaBestellungLiefern(id)),
      psaBestellungLoeschen: aktion((id) => verwaltungRepository.psaBestellungLoeschen(id)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}
