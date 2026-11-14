// ============================================================
//  Hooks Notation — bewertung + stellungnahmen autour du repository (P5).
//    useNotation() : événements de note + Stellungnahmen + actions.
//  Consommé par l'écran Notation & Stellungnahme et le bandeau planif.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js"; import { schalterAn } from "../../data/backendFlag.js"; export const RELECTURE_SCHALTER = "notation:relecture_attendue";   // P85 (T41) : sim5/korrektur-o5 derrière un Schalter (Standard AUS = comme hier)
import { notationRepository } from "./repository.js";   // K4-NOTATION-BAU (30.10.2026, ROT 6531963988 B2) : der Leser fragt IMMER — der Server liefert die ganze Zeile oder die Dispo-Projektion

// 05.09.2026 — décision n°20 de Proprietaire (« Pünktlichkeit : proposition puis
// décision humaine »). Le repli du hook doit porter le MÊME jeu de clefs que
// `uebersicht()`, sinon l'écran lit `undefined` pendant le premier rendu et
// rend « aucune proposition » là où il y en a — un écran qui ment pendant
// 200 ms est un écran qui ment.
const LEER = { bewertungEreignisse: [], stellungnahmen: [], notenVorschlaege: [],
  regeln: null, regelnEigen: false };

export function useNotation() {
  const q = useQuery({
    queryKey: ["notation", "uebersicht"],
    queryFn: () => notationRepository.uebersicht(),
  });
  const daten = q.data || LEER;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["notation"] }); const relecture = () => queryClient.invalidateQueries({ queryKey: ["notation"] }).then(() => {}, (e) => { console.warn("[notation] Auffrischung", e); });   // SIM5 FAMILLE ABW-FUHRPARK-01 : la relecture est ATTENDUE, un refus ne fait pas échouer l'écriture passée
    const aktion = (fn) => async (...args) => {
      const r = await fn(...args);
      if ((() => { try { return schalterAn(RELECTURE_SCHALTER); } catch { return false; } })()) await relecture(); else refresh();   // P85 : EIN = l'écran se repeint au retour de l'action ; AUS = comme hier
      return r;
    };
    return {
      laedt: q.isLoading,
      bewertungEreignisse: daten.bewertungEreignisse || [],
      stellungnahmen: daten.stellungnahmen || [],
      // 05.09.2026 — décision n°20 : les points de note CONSTATÉS PAR LA
      // MACHINE et pas encore décidés. Sans cette ligne, la proposition
      // n'atteignait aucun écran : « proposition puis décision humaine » se
      // serait lu « proposition puis rien », la note ne bougeant plus jamais
      // pour un retard — le contraire de ce que Proprietaire a tranché.
      notenVorschlaege: daten.notenVorschlaege || [],
      // le barème réglé par l'entreprise (toujours complété par le standard)
      regeln: daten.regeln || null,
      regelnEigen: !!daten.regelnEigen,
      refresh,
      regelnSpeichern: aktion((a) => notationRepository.regelnSpeichern(a)),
      regelnZuruecksetzen: aktion((grund) => notationRepository.regelnZuruecksetzen(grund)),
      bewertungHinzufuegen: aktion((a) => notationRepository.bewertungHinzufuegen(a)),
      bewertungEinmalig: aktion((a) => notationRepository.bewertungEinmalig(a)),
      puenktlichkeitBuchen: aktion((a) => notationRepository.puenktlichkeitBuchen(a)),
      // 04.09.2026 — reprendre le point de note qu'un check-in avait posé.
      // Le chemin normal passe par `antraege#checkinKorrigieren` (motif, rôle,
      // mois clos, cloche) ; l'écran Notation y accède pour le point isolé.
      puenktlichkeitStornieren: aktion((refId) => notationRepository.puenktlichkeitStornieren(refId)),
      // 05.09.2026 — décision n°20, L'AUTRE MOITIÉ : la main qui tranche.
      // Même rang que `schuldEntscheiden` juste en dessous — c'est le même
      // geste (un homme décide ce qu'une machine a seulement constaté), et il
      // rafraîchit le même magasin.
      ereignisEntscheiden: aktion((a) => notationRepository.ereignisEntscheiden(a)),
      stellungnahmeSpeichern: aktion((a) => notationRepository.stellungnahmeSpeichern(a)),
      // 05.09.2026 — S65 : la réponse du Mitarbeiter revient DANS l'affaire.
      stellungnahmeAntworten: aktion((a) => notationRepository.stellungnahmeAntworten(a)),
      stellungnahmeStatus: aktion((a) => notationRepository.stellungnahmeStatus(a)),
      schuldEntscheiden: aktion((a) => notationRepository.schuldEntscheiden(a)),
      // 04.09.2026 — RÈGLE (1) : la boîte demande désormais un MOTIF obligatoire
      // avant d'effacer une affaire. Le motif ne sert à rien s'il s'arrête à
      // l'écran : il traverse la porte et devient la colonne `grund` du Verlauf.
      stellungnahmeLoeschen: aktion((a, grund) => notationRepository.stellungnahmeLoeschen(a, grund)),
      // 04.09.2026 — R6 : reprendre un point de note posé à la main.
      bewertungLoeschen: aktion((a) => notationRepository.bewertungLoeschen(a)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading]);
}

// ============================================================
//  05.09.2026 (ÉCART ABBILDUNG) — LE HOOK DU TÉLÉPHONE.
//
//  `useNotation` charge `uebersicht()` : les points de note de la maison
//  entière, les Schuldfragen, le barème. Le Wortlaut n°32 interdit tout cela
//  au Mitarbeiter — donc son écran ne peut pas emprunter ce hook, même en
//  n'affichant qu'une part de ce qu'il rapporte : ce qui arrive dans le
//  navigateur d'un homme est ce qu'il possède.
//
//  CLEF DE CACHE SÉPARÉE, ET C'EST LE POINT. `["notation","meine",<id>]` ne
//  partage rien avec `["notation","uebersicht"]` : le magasin des notes
//  n'entre jamais dans son cache, pas même par un voisin qui l'aurait chargé
//  avant lui. Le préfixe `notation` reste commun pour que l'invalidation d'un
//  geste rafraîchisse les deux — sa réponse doit apparaître aussitôt.
// ============================================================
export function useMeineStellungnahmen(mitarbeiterId) {
  const q = useQuery({
    queryKey: ["notation", "meine", mitarbeiterId || ""],
    queryFn: () => notationRepository.meineStellungnahmen(mitarbeiterId),
    enabled: !!mitarbeiterId,
  });
  const liste = q.data;
  return useMemo(() => ({
    laedt: q.isLoading,
    liste: liste || [],
    // Ce qu'on attend ENCORE de lui — le seul compteur dont il ait besoin.
    offen: (liste || []).filter((s) => s.status === "offen" && !s.beantwortet && s.bewertet !== true),   // AUDIT2-1113 A2-gestes-13 : jugé = plus attendu (champ absent sous AUS)
    antworten: async (a) => {
      const r = await notationRepository.stellungnahmeAntworten(a);
      queryClient.invalidateQueries({ queryKey: ["notation"] });
      return r;
    },
  }), [liste, q.isLoading]);
}
