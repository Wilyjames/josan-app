// ============================================================
//  23.11.2026 · Lot 1061-b (M8.g2) — « LA CLOCHE ET LES LISTES SE
//  RAFRAÎCHISSENT SANS RECHARGEMENT ».
//  Ordre du propriétaire n°1061 : « quand quelque chose est erledigt la cloche
//  ne s update pas … elle ne sort pas de la liste initial pour etre rangé ds la
//  liste des erledigt … il ya un probleme semblable dans tt les ecrans ».
//
//  Clé `read_from["glocke:frisch_1123"] = "an"` (Standard AUS, fiche
//  docs/schalter/glocke-frisch-1123.md). Éteinte : rien de ce module ne
//  s'exécute, chaque appelant garde son chemin d'hier.
//  Allumée :
//   ① la cloche se relit toutes les 20 s tant que l'onglet est visible, même
//     avec `app_state_rt` SUBSCRIBED (notifications/hooks.js) ;
//   ② les listes adossées aux tables (racines `TABELLEN_WURZELN`) se relisent
//     toutes les 60 s tant que l'onglet est visible (App.jsx, `tabellenFrischTakt`) ;
//   ③ une écriture faite hors du hook propriétaire invalide sa clé
//     (`nachGesteFrisch`, p. ex. ["koordination"] après « Erledigt » dans Team) ;
//   ④ les écrans qui lisaient en état local passent à `useQuery`
//     (`useFrischeLesung`) : relus après leur geste, au focus et toutes les 30 s.
// ============================================================
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { schalterAn } from "../data/backendFlag.js";
import { queryClient } from "../data/queryClient.js";
import { TABELLEN_WURZELN } from "../data/realtimeTabellenKarte.js";

export const GLOCKE_FRISCH = "glocke:frisch_1123";
/** La clé est-elle allumée ? Toute erreur de lecture = éteinte. */
export function glockeFrischAn() {
  try { return schalterAn(GLOCKE_FRISCH) === true; } catch { return false; }
}

const sichtbar = () => !(typeof document !== "undefined" && document.hidden);

/** ③ Après une écriture faite hors du hook propriétaire : invalide les clés
 *  données (racines TanStack). Éteinte : ne fait rien. Ne jette jamais. */
export function nachGesteFrisch(wurzeln, { an = glockeFrischAn, qc = queryClient } = {}) {
  let ja = false; try { ja = !!an(); } catch { ja = false; }
  if (!ja) return false;
  for (const w of Array.isArray(wurzeln) ? wurzeln : [wurzeln]) {
    try { Promise.resolve(qc.invalidateQueries({ queryKey: Array.isArray(w) ? w : [w] })).catch(() => {}); } catch { /* hors React */ }
  }
  return true;
}

// ② Le tour court des tables. Mesuré au banc (lenteur-1118, écran Lage) : un
// tour des racines = 21 requêtes ; seules les requêtes ACTIVES repartent
// (`invalidateQueries`, refetchType « active » par défaut). 60 s : ≈ 21 req/min
// de plus sur l'écran le plus chargé, rien dans un onglet caché.
export const TABELLEN_FRISCH_MS = 60_000;
/** Pose le tour court (allumée seulement). Rend la fonction d'arrêt, ou null. */
export function tabellenFrischTakt({ an = glockeFrischAn, invalidieren, wurzeln = TABELLEN_WURZELN, ms = TABELLEN_FRISCH_MS,
  versteckt = () => !sichtbar(), setI = setInterval, clearI = clearInterval } = {}) {
  let ja = false; try { ja = !!an(); } catch { ja = false; }
  if (!ja || typeof invalidieren !== "function") return null;
  const tick = () => {
    if (versteckt()) return;
    for (const r of wurzeln) { try { invalidieren(r); } catch { /* une racine ne doit pas arrêter le tour */ } }
  };
  const id = setI(tick, ms);
  return () => clearI(id);
}

// ④ Les écrans en état local.
export const LISTE_FRISCH_MS = 30_000;
/**
 * `an` : lu UNE fois au montage par l'appelant (`useState(glockeFrischAn)`),
 * pour que l'ordre des hooks ne change jamais. Éteinte : aucun hook, aucune
 * lecture, aucun intervalle ; l'appelant garde son `useEffect` d'hier. `nachlauf` : le compteur que les gestes de l'écran
 * font déjà monter — chaque montée invalide la clé.
 */
/** Les options de la requête (pure, pour les bancs). */
export function frischeAbfrage({ an, schluessel, lesen, aktiv = true, ms = LISTE_FRISCH_MS, versteckt = () => !sichtbar() }) {
  return {
    queryKey: ["frisch", ...schluessel],
    queryFn: () => lesen(),
    enabled: !!an && !!aktiv,
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: () => (an && !versteckt() ? ms : false),
    refetchIntervalInBackground: false,
  };
}
/** La racine que les gestes d'un écran invalident (tous les écrans d'une même racine se relisent). */
export const frischWurzel = (schluessel) => ["frisch", schluessel[0]];
// AUS : AUCUN hook appelé (ni useQuery, ni useEffect) — l'écran garde exactement ses hooks d'hier.
// `an` est fixé au montage par l'appelant : pour une instance donnée, la branche ne change jamais.
const AUS_LESUNG = Object.freeze({ data: undefined, error: null });
export function useFrischeLesung(o) { return o && o.an ? frischeLesungAn(o) : AUS_LESUNG; }
function frischeLesungAn({ an, schluessel, lesen, nachlauf = 0, aktiv = true, ms = LISTE_FRISCH_MS }) {
  const q = useQuery(frischeAbfrage({ an, schluessel, lesen, aktiv, ms }), queryClient);
  const erst = useRef(nachlauf);
  useEffect(() => {
    if (!an || erst.current === nachlauf) return;
    erst.current = nachlauf;
    Promise.resolve(queryClient.invalidateQueries({ queryKey: frischWurzel(schluessel) })).catch(() => {});
  }, [an, nachlauf]);   // eslint-disable-line react-hooks/exhaustive-deps
  return q;
}
