// ============================================================
//  27.10.2026 — LISTE DES MODULES DE WILFRID, n°6 : le Gewinn d'une période,
//  tel que la Statistik le calcule, pour les écrans qui l'affichent sans être
//  la Statistik (Kosten & Erlöse, le Cockpit). Mêmes entrées que la Statistik
//  « Rentabilität je Baustelle » et le GF-Cockpit : `useStatistik` (coûts et
//  réglages), les sources de l'entreprise (`useFirmenQuellen`), l'agrégat de
//  paie déposé (`state:lohnkosten`) pour le profil sans taux.
//
//  Rend `null` tant que rien n'est calculable — l'écran dit « nicht
//  gemessen », jamais zéro.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useStatistik } from "./hooks.js"; import { useLohnZaehlt } from "../lohn/lohnMonatQuelle.js";   // L-M7
import { useFirmenQuellen } from "./firmenQuellen.js";
import { LOHNKOSTEN_QK, lohnkostenRepository } from "./lohnkosten.js";
import { firmenErgebnisse, ohneLohnKeinGewinn } from "./firmenkosten.js"; import { ERLOES_SCHICHT_QK, schichtRechnungKarte } from "../ln/erloesSchicht.js"; import { erloesSchichtRepository } from "../ln/erloesSchichtRepository.js";   // QCM A1 (K1-ERLOES)

const ankerText = (a) => (a instanceof Date ? a.toISOString() : String(a || ""));

export function useFirmenErgebnisse({ data, fin, fuelwk, rechnreg, ist, perioden = [] }) {
  const lohnZaehlt = useLohnZaehlt(data);   // L-M7 : la Bestätigung de la paie juge aussi le coût
  const st = useStatistik();
  const fkQ = useFirmenQuellen();
  const lkQ = useQuery({ queryKey: LOHNKOSTEN_QK, queryFn: () => lohnkostenRepository.liste() }); const ezQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() });
  const schluessel = (perioden || []).map((p) => `${p.periode}|${ankerText(p.anker)}`).join(",");
  // PERF 03.11.2026 (audit : connexion Statistiker 12,1 s, 8 s de long tasks) : tant
  // qu'une des quatre lectures est EN ROUTE, aucun calcul. Avant, chaque arrivée
  // (Statistik, sources, agrégat, Erlös) relançait les 12 semaines du Cockpit sur
  // des entrées encore incomplètes — quatre calculs jetés avant le bon. Pendant
  // la lecture l'écran dit « nicht gemessen » (null), comme sans données ; une
  // lecture en ERREUR n'est pas en route : on calcule avec ce qu'on a, comme avant.
  const unterwegs = !!(st && st.laedt) || fkQ.isLoading === true || lkQ.isLoading === true || ezQ.isLoading === true || lohnZaehlt === null;   // L-M7 : la porte de la paie en lecture → on attend, comme les autres   // isLoading : une lecture en pause (hors ligne) ne bloque pas
  return useMemo(() => {
    if (unterwegs) return null;
    if (!data || !data.weeks || !data.weeks.length || !(perioden || []).length) return null;
    try {
      // R3.3 : sans Lohn (ni taux ni agrégat déposé), pas de Gewinn affiché — il serait trop haut.
      return ohneLohnKeinGewinn(firmenErgebnisse({ data, fin, fuelwk, rechnreg, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, perioden, schichtRechnung: schichtRechnungKarte(ezQ.data), lohnZaehlt }));
    } catch (e) {
      console.warn("[statistik] firmenErgebnisse", e);
      return null;
    }
  }, [unterwegs, data, fin, fuelwk, rechnreg, ist, st, fkQ.data, lkQ.data, ezQ.data, schluessel, lohnZaehlt]); // eslint-disable-line react-hooks/exhaustive-deps
}
