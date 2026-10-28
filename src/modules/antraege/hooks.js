// ============================================================
//  Hooks Antraege (sonstige) — Tausch/Vorschuss + check-ins autour du
//  repository (P5). useSonstigeAntraege() : liste + actions ; chaque action
//  invalide ["sonstige_antraege"] (et la note via notation à chaque check-in).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { sonstigeAntraegeRepository } from "./repository.js";
import { betragZahl } from "./logic.js";

const LEER = { antraege: [], checkins: [] };
const UEBERSICHT = ["sonstige_antraege", "uebersicht"];

// ============================================================
//  EXT-09 · 28.10.2026 — OPTIMISTISCH MIT RÜCKNAHME.
//  Stellen und Entscheiden zeigen ihr Ergebnis SOFORT im Cache der
//  Übersicht ; sagt die Tür nein, kehrt GENAU dieser Eintrag zurück (was
//  andere Gesten inzwischen gelegt haben, bleibt). Der Cache ist keine
//  Schreibung : die Geste bleibt ein einziger Ruf der Repository-Tür.
// ============================================================
function cacheErsetzen(qc, f) {
  const alt = qc.getQueryData(UEBERSICHT);
  if (!alt || !Array.isArray(alt.antraege)) return;
  qc.setQueryData(UEBERSICHT, { ...alt, antraege: f(alt.antraege) });
}
const imCache = (qc) => ((qc.getQueryData(UEBERSICHT) || LEER).antraege) || [];

export function sonstigeAktionen({ qc = queryClient, repo = sonstigeAntraegeRepository, refresh = async () => {} } = {}) {
  const antragStellen = async (a) => {
    const id = a && a.id;
    let vorlaeufig = null;
    if (id && !imCache(qc).some((x) => x && x.id === id)) {
      const jetztIso = new Date().toISOString();
      vorlaeufig = { createdAt: jetztIso, updatedAt: jetztIso, ...a, betrag: a.typ === "vorschuss" ? betragZahl(a.betrag) : null, status: (a.typ === "tausch" && a.zielMitarbeiterId) ? "kollege" : "beantragt", vorlaeufig: true };
      cacheErsetzen(qc, (l) => [...l, vorlaeufig]);
    }
    try { const r = await repo.antragStellen(a); await refresh(); return r; }
    catch (e) { if (vorlaeufig) cacheErsetzen(qc, (l) => l.filter((x) => !(x && x.id === id && x.vorlaeufig))); throw e; }
  };
  const antragBearbeiten = async (a) => {
    const vorher = imCache(qc).find((x) => x && a && x.id === a.id) || null;
    let vorlaeufig = null;
    if (vorher && a.status && a.status !== vorher.status) {
      vorlaeufig = { ...vorher, status: a.status };
      cacheErsetzen(qc, (l) => l.map((x) => (x && x.id === vorher.id ? vorlaeufig : x)));
    }
    try { const r = await repo.antragBearbeiten(a); await refresh(); return r; }
    catch (e) { if (vorlaeufig) cacheErsetzen(qc, (l) => l.map((x) => (x && x.id === vorher.id && x.status === vorlaeufig.status ? vorher : x))); throw e; }   // React Query kopiert (structural sharing) : die Identität zählt über id + Status
  };
  return { antragStellen, antragBearbeiten };
}

export function useSonstigeAntraege() {
  const q = useQuery({
    queryKey: UEBERSICHT,
    queryFn: () => sonstigeAntraegeRepository.uebersicht(),
  });
  const daten = q.data || LEER;
  // 04.09.2026 (ronde 7) — LA CORBEILLE, par sa propre porte : le modèle de
  // lecture courant reste « deux collections, pas une de plus » (R18/A7).
  const qp = useQuery({
    queryKey: ["sonstige_antraege", "papierkorb"],
    queryFn: () => sonstigeAntraegeRepository.papierkorb(),
  });

  return useMemo(() => {
    // SIM5 FAMILLE-FUHRPARK-01 — LA RELECTURE EST ATTENDUE : l'écran enchaîne au
    // RETOUR (`setOffen(false)`, `setF(LEER)`) et se repeignait sur l'état d'AVANT ;
    // un refus de relecture ne fait jamais dire « échec » à une écriture passée.
    const refresh = () => Promise.all([["sonstige_antraege"], ["notation"]] // check-in → note
      .map((queryKey) => queryClient.invalidateQueries({ queryKey })))
      .then(() => {}, (e) => console.warn("[antraege] Auffrischung", e));
    const aktion = (fn) => async (...args) => { const r = await fn(...args); await refresh(); return r; };
    return {
      laedt: q.isLoading,
      antraege: daten.antraege || [],
      // 04.09.2026 (ronde 7) — la corbeille : ce qui a été supprimé est
      // toujours là, et revient. Une demande porte un montant et le motif
      // d'un homme : elle ne part pas par un `filter` sec.
      papierkorb: qp.data || [],
      checkins: daten.checkins || [],
      refresh,
      ...sonstigeAktionen({ refresh }),   // EXT-09 : stellen / entscheiden, optimistisch mit Rücknahme
      antragLoeschen: aktion((a, grund) => sonstigeAntraegeRepository.antragLoeschen(a, grund)),
      checkinBuchen: aktion((a) => sonstigeAntraegeRepository.checkinBuchen(a)),
      // 04.09.2026 — LA CORRECTION D'UN POINTAGE. L'heure du clic n'est pas
      // toujours l'heure d'arrivée, et le retard descendait dans la NOTE du
      // Mitarbeiter sans aucun chemin de retour. Motif obligatoire, rôle et
      // mois clos jugés au magasin — l'écran ne fait que porter le geste.
      checkinKorrigieren: aktion((a) => sonstigeAntraegeRepository.checkinKorrigieren(a)),
      // 11.08 — les deux gestes du Schichttausch : la zusage du collègue, et
      // l'inscription au plan par l'Einsatzleitung.
      tauschKollegeAntwort: aktion((a) => sonstigeAntraegeRepository.tauschKollegeAntwort(a)),
      tauschUmsetzen: aktion((a) => sonstigeAntraegeRepository.tauschUmsetzen(a)),
      // 04.09.2026 — les portes de RETOUR : reprendre une décision accordée,
      // et annuler une coupe de Vorschuss déjà écrite sur la paie.
      genehmigungZuruecknehmen: aktion((a) => sonstigeAntraegeRepository.genehmigungZuruecknehmen(a)),
      abzugStornieren: aktion((a) => sonstigeAntraegeRepository.abzugStornieren(a)),
      // 24.09.2026 — ordre de Wilfrid (100 % Seitenabdeckung) : le demandeur
      // (ou la Disposition) retire un Tausch AVANT toute décision — statut
      // « kollege » ou « beantragt » seulement.
      tauschZurueckziehen: aktion((a) => sonstigeAntraegeRepository.tauschZurueckziehen(a)),
      // …et celles de la ronde 7 : sortir une demande de la corbeille, et
      // reprendre la réponse d'un collègue.
      antragWiederherstellen: aktion((a) => sonstigeAntraegeRepository.antragWiederherstellen(a)),
      tauschKollegeAntwortZuruecknehmen:
        aktion((a) => sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, qp.data]);
}
