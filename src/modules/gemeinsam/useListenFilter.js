// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE (lot 2) — LE FILTRE D'UNE LISTE.
//  La même grammaire que la recherche du module (`listePasst`,
//  modulSuche.js) : casse, accents, espaces et tirets ne comptent pas.
//
//    const lf = useListenFilter(liste, felder, kontext);
//    lf.liste      ce qui passe (toute la liste quand rien n'est tapé)
//    lf.passt(o)   pour une AUTRE liste du même écran, avec le même texte
//    lf.q, lf.setQ, lf.treffer, lf.gesamt, lf.aktiv
//
//  `felder(objet, kontext)` rend les textes où chercher ; `kontext` porte ce
//  que la ligne ne sait pas d'elle-même (la liste des Mitarbeiter, …).
// ============================================================
import { useCallback, useMemo, useState } from "react";
import { listePasst, suchKompakt } from "./modulSuche.js";

export function useListenFilter(liste, felder, kontext) {
  const [q, setQ] = useState("");
  const aktiv = !!suchKompakt(q);
  const passt = useCallback((o) => !aktiv || (o != null && listePasst(felder(o, kontext), q)), [aktiv, felder, kontext, q]);
  const alle = useMemo(() => (Array.isArray(liste) ? liste : []), [liste]);
  const gefiltert = useMemo(() => (aktiv ? alle.filter(passt) : alle), [aktiv, alle, passt]);
  return { q, setQ, aktiv, passt, liste: gefiltert, treffer: gefiltert.length, gesamt: alle.length };
}
