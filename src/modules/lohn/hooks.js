// ============================================================
//  Hook Lohn — TanStack Query autour du repository (P7).
//    useLohnKonfig() : réglages v2 einstellbar (Ausfall bezahlt mit/ohne
//    Zuschläge, calcul sur heures bestätigt, Rundung, Ziel-Wochenstunden).
//  Les Einsätze (allEinsaetze) + les conditions (stammdaten) sont fournis
//  par le composant hôte — pas persistés ici.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { lohnRepository } from "./repository.js";
import { LOHN_KONFIG_DEF } from "./logic.js";
// 07.10.2026 · SMART v2 §7.5.5 : la Vorschau du mois, rendue à la file.
import { monatAbschlussQuelle } from "../../lib/vorschau/lohn.js";

// R3.4 Lohn-Perf : la lecture de la Lohn-Konfig, nommée une fois — l'écran du
// Lohn la lance EN PREMIER (elle garde le squelette), avant ses autres lectures.
export const LOHN_KONFIG_Q = { queryKey: ["lohn", "konfig"], queryFn: () => lohnRepository.konfig() };
export function useLohnKonfig() {
  const q = useQuery(LOHN_KONFIG_Q);
  const konfig = q.data || LOHN_KONFIG_DEF;

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["lohn"] });
    return {
      laedt: q.isLoading, fehler: !!q.isError, erneut: q.refetch,   // K1-FEHLERTEXTE-2 (G6) : eine gefallene Lesung ist keine leere Liste
      konfig,
      konfigSetzen: async (patch) => {
        const r = await lohnRepository.konfigSetzen(patch);
        refresh();
        return r;
      },
      refresh,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.isError, q.refetch]);
}

// ============================================================
//  07.10.2026 · SMART v2, lot H du §13 (concept V2 §7.5.5, second alinéa) —
//  LA VORSCHAU DU MOIS RENDUE À LA FILE.
//
//  À partir du 25, le mois que la porte de clôture ne laisserait pas fermer
//  devient une tâche de la file unique (règle `monat_nicht_abschliessbar`).
//  Ce hook ne calcule rien : il passe la Prüfung que l'écran du Lohn a DÉJÀ
//  faite (`abschlussPruefung`) au producteur pur, et rend la source sous son
//  nom de file. La fenêtre qui coordonne la branche dans `menueWelt`.
//  `pruefung` absente = la source dit `null` (« nicht gemessen »), jamais
//  « rien à clore ».
// ============================================================

export function useLohnVorschauQuellen(monat, pruefung, { geschlossen = false, jetzt = null } = {}) {
  return useMemo(() => ({
    monatNichtAbschliessbar: monatAbschlussQuelle({
      monat, pruefung: pruefung || null, geschlossen: geschlossen === true,
      jetzt: jetzt instanceof Date ? jetzt : new Date(),
    }),
  }), [monat, pruefung, geschlossen, jetzt]);
}

// ============================================================
//  22.10.2026 · ORDRE DE WILFRID (15 h 05) — LES SONDERFAELLE DU PLANCHER
//  DE 8 H, À L'ÉCRAN. Le hook lit la carte par la porte (`alle()` rafraîchit
//  aussi le drapeau de module pour les lecteurs sans React : Nachweis, PDF),
//  et les deux gestes passent par le repository — jamais une écriture d'écran.
// ============================================================
export function useLohnSonderfaelle() {
  const q = useQuery({
    queryKey: ["lohn", "sonderfaelle"],
    queryFn: async () => (await import("./sonderfall.js")).sonderfallRepository.alle(),
  });
  const karte = q.data || null;
  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["lohn", "sonderfaelle"] });
    return {
      laedt: q.isLoading, fehler: !!q.isError, erneut: q.refetch,   // K1-FEHLERTEXTE-2 (G6) : eine gefallene Lesung ist keine leere Liste
      karte,
      setzen: async (args) => {
        const r = await (await import("./sonderfall.js")).sonderfallRepository.setzen(args);
        refresh();
        return r;
      },
      aufheben: async (args) => {
        const r = await (await import("./sonderfall.js")).sonderfallRepository.aufheben(args);
        refresh();
        return r;
      },
      refresh,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.data, q.isLoading, q.isError, q.refetch]);
}
