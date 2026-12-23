// ============================================================
//  27.10.2026 — LISTE DES MODULES DE PROPRIETAIRE, n°6 : le Gewinn d'une période,
//  tel que la Statistik le calcule, pour les écrans qui l'affichent sans être
//  la Statistik (Kosten & Erlöse, le Cockpit). Mêmes entrées que la Statistik
//  « Rentabilität je Baustelle » et le GF-Cockpit : `useStatistik` (coûts et
//  réglages), les sources de l'entreprise (`useFirmenQuellen`), l'agrégat de
//  paie déposé (`state:lohnkosten`) pour le profil sans taux.
//
//  Rend `null` tant que rien n'est calculable — l'écran dit « nicht
//  gemessen », jamais zéro.
// ============================================================
import { useMemo } from "react"; import { schalterAn } from "../../data/backendFlag.js";   // ST-08 (41) : interrupteur statistik.ergebnis_gemerkt, voir fin de fichier
import { useQuery } from "@tanstack/react-query";
import { useStatistik } from "./hooks.js";
import { useFirmenQuellen } from "./firmenQuellen.js";
import { LOHNKOSTEN_QK, lohnkostenRepository, lohnkostenServerAn, lohnkostenLaden, serverMonate } from "./lohnkosten.js";   // ST-12 (41)
import { useLohnPforte } from "./lohnPforte.js";   // LAUF 4 · R2 : la porte de la paie
import { firmenErgebnisse, firmenErgebnisseSchritte, ohneLohnKeinGewinn } from "./firmenkosten.js"; import { buildGeld } from "../../lib/geld.js"; import { geldPlatz, geldSchritte, reihePlatz, useInSchritten } from "./geldGeteilt1223.js"; import { ERLOES_SCHICHT_QK, schichtRechnungKarte } from "../ln/erloesSchicht.js"; import { useRechnregEineQuelle } from "../ln/useRechnregEineQuelle1213.js"; import { erloesSchichtRepository } from "../ln/erloesSchichtRepository.js";   // QCM A1 (K1-ERLOES)

const ankerText = (a) => (a instanceof Date ? a.toISOString() : String(a || ""));

export function useFirmenErgebnisse({ data, fin, fuelwk, rechnreg: regRoh, ist, perioden = [], befund = null }) { const rechnreg = useRechnregEineQuelle(regRoh);   // LAUF 4 · R2 : `befund` (Zeitbefund) quand l'hôte l'a
  const st = useStatistik(); const lohnZaehlt = useLohnPforte(data);
  const fkQ = useFirmenQuellen();
  const lkServer = lohnkostenServerAn(); const lkMonate = lkServer ? serverMonate(perioden) : []; const lkQ = useQuery(lkServer ? { queryKey: [...LOHNKOSTEN_QK, "server", lkMonate.join(",")], queryFn: () => lohnkostenLaden(lkMonate, { an: true }) } : { queryKey: LOHNKOSTEN_QK, queryFn: () => lohnkostenRepository.liste() }); const ezQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() });   // ST-12 (41) : EIN → les mois regardés viennent de la fonction serveur (clé à part, sous LOHNKOSTEN_QK) ; AUS → comme avant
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
  const merken = ergebnisGemerktAn(); const eingaben = useMemo(() => [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data, st, fkQ.data, lkQ.data, schluessel], [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data, st, fkQ.data, lkQ.data, schluessel]); const schonDa = merken && rechenbar && ergebnisStelle(eingaben) >= 0; const geldRechnen = () => geldPlatz([data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data], () => buildGeld(data, fin, { fuelwk, rechnreg, ist, befund, lohnZaehlt, schichtRechnung: schichtRechnungKarte(ezQ.data), planGemerkt: true })); const da = useInSchritten(rechenbar && !schonDa, reihePlatz, eingaben, function* () { const g = yield* geldSchritte([data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data]); yield; return ohneLohnKeinGewinn(yield* firmenErgebnisseSchritte({ data, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, perioden, befund, geld: g })); }); const geld = useMemo(() => {   // 23.12 : en étapes (perf:app_tempo_1223), null comme pendant une lecture   // ST-08 (41) : EIN → geld fait seulement si le résultat de CES entrées manque
    if (!rechenbar || schonDa || !da || reihePlatz.hat(eingaben)) return null;
    try { return geldRechnen(); }   // LAUF 4 · R2 · QCM A1 (K1-ERLOES)
    catch (e) { console.warn("[statistik] firmenErgebnisse", e); return null; }
  }, [rechenbar, schonDa, da, data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => {
    if (!rechenbar || !da) return null; const rechne = () => { if (reihePlatz.hat(eingaben)) return { ok: true, wert: reihePlatz(eingaben, null) }; if (!geld) return { ok: false, wert: null };   // ST-08 (41) : le même calcul, rendu { ok, wert } pour la mémoire
    try {
      // R3.3 : sans Lohn (ni taux ni agrégat déposé), pas de Gewinn affiché — il serait trop haut.
      return { ok: true, wert: ohneLohnKeinGewinn(firmenErgebnisse({ data, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, perioden, befund, geld })) };
    } catch (e) {
      console.warn("[statistik] firmenErgebnisse", e);
      return { ok: false, wert: null };
    } }; return merken ? ergebnisGemerkt(eingaben, rechne) : rechne().wert;   // AUS : un calcul par montage, comme avant
  }, [rechenbar, da, merken, eingaben, geld, data, ist, befund, st, fkQ.data, lkQ.data, schluessel]); // eslint-disable-line react-hooks/exhaustive-deps
}

// ============================================================
//  ST-08 (train 41, C2b Statistik ; reprise de PR-dispo-l-04, m2/zero-pr-dispo-l-04-1111 @fb45682837, jamais en prod).
//  Code neuf en FIN de fichier : ce fichier est cité par numéro de ligne (registre des liens LIENS-LAUF-4).
//  Interrupteur `statistik.ergebnis_gemerkt` (fiche docs/schalter/statistik-ergebnis-gemerkt.md). AUS : comme avant.
//  EIN (« an ») : le calcul (12 semaines du Cockpit : 1,1 s au téléphone, jeu gonflé) n'est plus refait à chaque montage.
//  Mémoire HORS du montage : les derniers résultats, rangés par l'IDENTITÉ de leurs entrées (une liste lue compte pour
//  la même si elle porte les mêmes éléments). Toute entrée changée (autre objet) refait le calcul. Quatre places :
//  Cockpit et Kosten & Erlöse alternent. Rouvrir l'écran sans rien changer ne refait ni buildGeld ni le Gewinn.
// ============================================================
export const ERGEBNIS_GEMERKT_SCHALTER = "statistik.ergebnis_gemerkt";
function ergebnisGemerktAn() { try { return schalterAn(ERGEBNIS_GEMERKT_SCHALTER); } catch { return false; } }
const ERGEBNIS_PLAETZE = 4;
const ergebnisse = [];   // [{ deps, wert }], le plus récent en tête
function gleich(a, b) {
  if (Object.is(a, b)) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false;
  return true;
}
function ergebnisStelle(deps) { return ergebnisse.findIndex((e) => e.deps.length === deps.length && e.deps.every((d, j) => gleich(d, deps[j]))); }
function ergebnisGemerkt(deps, rechne) {
  const i = ergebnisStelle(deps);
  if (i >= 0) { const [e] = ergebnisse.splice(i, 1); ergebnisse.unshift(e); return e.wert; }
  const r = rechne();
  if (r.ok) { ergebnisse.unshift({ deps, wert: r.wert }); ergebnisse.length = Math.min(ergebnisse.length, ERGEBNIS_PLAETZE); }
  return r.wert;
}
/** Banc seulement : vide la mémoire. */
export function _ergebnisseVergessen() { ergebnisse.length = 0; }
