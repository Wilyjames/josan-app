// ============================================================
//  01.10.2026 · CLAUSE 305 (mission MENU-305) : LE CROCHET DU REGISTRE DES
//  NICHTKONFORMITÄTEN POUR LE MENU.
//
//  La même requête que les deux cockpits (`NK_QK`, le cache de react-query la
//  partage), et le même calcul (`nichtkonformitaeten.js#nkQuellen`, qui est
//  `nkOffeneSchritte` sous les deux clés de la file). `undefined` pour chaque
//  clé tant que la lecture n'a pas répondu : la file écrit « nicht gemessen ».
//
//  POURQUOI UN FICHIER À PART. `nichtkonformitaeten.js` est le magasin et ses
//  portes, lu par des bancs en Node ; il ne prend pas React. Ce crochet est
//  la seule pièce qui en a besoin.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { nichtkonformitaetenRepository, NK_QK, nkQuellen } from "./nichtkonformitaeten.js";

export function useNkQuellen() {
  const q = useQuery({ meta: { lesefehler: "Nichtkonformitäten" }, queryKey: NK_QK, queryFn: () => nichtkonformitaetenRepository.liste() });
  return useMemo(() => nkQuellen(q.data, { jetzt: new Date().toISOString() }), [q.data]);
}
