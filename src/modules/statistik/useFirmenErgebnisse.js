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
import { useLohnPforte } from "./lohnPforte.js";   // LAUF 4 · R2 : la porte de la paie
import { firmenErgebnisse, ohneLohnKeinGewinn } from "./firmenkosten.js"; import { buildGeld } from "../../lib/geld.js"; import { ERLOES_SCHICHT_QK, schichtRechnungKarte } from "../ln/erloesSchicht.js"; import { erloesSchichtRepository } from "../ln/erloesSchichtRepository.js";   // QCM A1 (K1-ERLOES)

const ankerText = (a) => (a instanceof Date ? a.toISOString() : String(a || ""));

// PR-dispo-l-04 (11.11.2026) : le calcul (12 semaines du Cockpit : 1,1 s au téléphone, jeu gonflé)
// vivait dans le seul useMemo du montage — rouvrir le Cockpit le refaisait de zéro, entrées inchangées.
// Mémoire HORS du montage : les derniers résultats, rangés par l'IDENTITÉ de leurs entrées (une liste
// lue — agrégat, Erlös — compte pour la même si elle porte les mêmes éléments). Toute entrée changée
// (autre objet) refait le calcul, comme avant. Quatre places : Cockpit et Kosten & Erlöse alternent.
// Banc : src/__tests__/zero-pr-1111/pr-dispo-l-04-cockpit-recalcul.test.js
const ERGEBNIS_PLAETZE = 4;
const ergebnisse = [];   // [{ deps, wert }], le plus récent en tête
const gleich = (a, b) => {
  if (Object.is(a, b)) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false;
  return true;
};
const ergebnisStelle = (deps) => ergebnisse.findIndex((e) => e.deps.length === deps.length && e.deps.every((d, j) => gleich(d, deps[j])));
const ergebnisDa = (deps) => ergebnisStelle(deps) >= 0;   // lecture pure : le résultat de ces entrées est-il gardé ?
function ergebnisGemerkt(deps, rechne) {
  const i = ergebnisStelle(deps);
  if (i >= 0) { const [e] = ergebnisse.splice(i, 1); ergebnisse.unshift(e); return e.wert; }
  const r = rechne();
  if (r.ok) { ergebnisse.unshift({ deps, wert: r.wert }); ergebnisse.length = Math.min(ergebnisse.length, ERGEBNIS_PLAETZE); }
  return r.wert;
}

export function useFirmenErgebnisse({ data, fin, fuelwk, rechnreg, ist, perioden = [], befund = null }) {   // LAUF 4 · R2 : `befund` (Zeitbefund) quand l'hôte l'a
  const st = useStatistik(); const lohnZaehlt = useLohnPforte(data);
  const fkQ = useFirmenQuellen();
  const lkQ = useQuery({ queryKey: LOHNKOSTEN_QK, queryFn: () => lohnkostenRepository.liste() }); const ezQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() });
  const schluessel = (perioden || []).map((p) => `${p.periode}|${ankerText(p.anker)}`).join(",");
  // PERF 03.11.2026 (audit : connexion Statistiker 12,1 s, 8 s de long tasks) : tant
  // qu'une des quatre lectures est EN ROUTE, aucun calcul. Avant, chaque arrivée
  // (Statistik, sources, agrégat, Erlös) relançait les 12 semaines du Cockpit sur
  // des entrées encore incomplètes — quatre calculs jetés avant le bon. Pendant
  // la lecture l'écran dit « nicht gemessen » (null), comme sans données ; une
  // lecture en ERREUR n'est pas en route : on calcule avec ce qu'on a, comme avant.
  const unterwegs = !!(st && st.laedt) || fkQ.isLoading === true || lkQ.isLoading === true || ezQ.isLoading === true;   // isLoading : une lecture en pause (hors ligne) ne bloque pas
  // c-stat 01 (11.11.2026) : `buildGeld` a SON `useMemo` — il ne lit ni les périodes, ni `st`, ni les sources, ni l'agrégat.
  // Une semaine de plus au Cockpit ou une écriture du Statistiker ne le rejoue plus (mesuré, 19 008 Einsätze : 3,4 s).
  // Le reste est `firmenErgebnisse`, qui reçoit ce `geld` au lieu de le refaire.
  const rechenbar = !unterwegs && !!data && !!data.weeks && data.weeks.length > 0 && (perioden || []).length > 0;
  // PR-dispo-l-04 × c-stat 01 : `geld` reste au montage (c-stat 01 : un buildGeld par jeu d'entrées), mais il
  // n'est fait QUE si le résultat de CES entrées manque : rouvrir le Cockpit, rien de changé, ne refait ni
  // buildGeld ni le Gewinn.
  const eingaben = useMemo(() => [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data, st, fkQ.data, lkQ.data, schluessel], [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data, st, fkQ.data, lkQ.data, schluessel]);
  const schonDa = rechenbar && ergebnisDa(eingaben);
  const geld = useMemo(() => {
    if (!rechenbar || schonDa) return null;
    try { return buildGeld(data, fin, { fuelwk, rechnreg, ist, befund, lohnZaehlt, schichtRechnung: schichtRechnungKarte(ezQ.data) }); }   // LAUF 4 · R2 · QCM A1 (K1-ERLOES)
    catch (e) { console.warn("[statistik] firmenErgebnisse", e); return null; }
  }, [rechenbar, schonDa, data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data]);
  return useMemo(() => {
    if (!rechenbar) return null;
    return ergebnisGemerkt(eingaben, () => {
      if (!geld) return { ok: false, wert: null };
      try {
        // R3.3 : sans Lohn (ni taux ni agrégat déposé), pas de Gewinn affiché — il serait trop haut.
        return { ok: true, wert: ohneLohnKeinGewinn(firmenErgebnisse({ data, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, perioden, befund, geld })) };
      } catch (e) {
        console.warn("[statistik] firmenErgebnisse", e);
        return { ok: false, wert: null };
      }
    });
  }, [rechenbar, eingaben, geld, data, ist, befund, st, fkQ.data, lkQ.data, schluessel]); // eslint-disable-line react-hooks/exhaustive-deps
}
