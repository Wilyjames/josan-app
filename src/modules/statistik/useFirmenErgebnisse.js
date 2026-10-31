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
import { useStatistik } from "./hooks.js";
import { useFirmenQuellen } from "./firmenQuellen.js";
import { LOHNKOSTEN_QK, lohnkostenRepository } from "./lohnkosten.js";
import { firmenErgebnisse, ohneLohnKeinGewinn } from "./firmenkosten.js"; import { ERLOES_SCHICHT_QK, schichtRechnungKarte } from "../ln/erloesSchicht.js"; import { erloesSchichtRepository } from "../ln/erloesSchichtRepository.js";   // QCM A1 (K1-ERLOES)

const ankerText = (a) => (a instanceof Date ? a.toISOString() : String(a || ""));

export function useFirmenErgebnisse({ data, fin, fuelwk, rechnreg, ist, perioden = [] }) {
  const st = useStatistik();
  const fkQ = useFirmenQuellen();
  const lkQ = useQuery({ queryKey: LOHNKOSTEN_QK, queryFn: () => lohnkostenRepository.liste() }); const ezQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() });
  const schluessel = (perioden || []).map((p) => `${p.periode}|${ankerText(p.anker)}`).join(",");
  return useMemo(() => {
    if (!data || !data.weeks || !data.weeks.length || !(perioden || []).length) return null;
    try {
      // R3.3 : sans Lohn (ni taux ni agrégat déposé), pas de Gewinn affiché — il serait trop haut.
      return ohneLohnKeinGewinn(firmenErgebnisse({ data, fin, fuelwk, rechnreg, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, perioden, schichtRechnung: schichtRechnungKarte(ezQ.data) }));
    } catch (e) {
      console.warn("[statistik] firmenErgebnisse", e);
      return null;
    }
  }, [data, fin, fuelwk, rechnreg, ist, st, fkQ.data, lkQ.data, ezQ.data, schluessel]); // eslint-disable-line react-hooks/exhaustive-deps
}
