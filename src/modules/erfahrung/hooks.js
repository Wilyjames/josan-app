// ============================================================
//  S6 · 01.10.2026 — LE CROCHET DE L'ERFAHRUNGSGEDÄCHTNIS.
//
//  UNE LECTURE PAR ÉCRAN, PAS PAR LIGNE. L'Unterkunft-Entscheidung montre un
//  dossier par personne, les propositions du matériel une ligne par article :
//  chaque carte appelle ce crochet, et react-query ne fait qu'UNE lecture par
//  clé. Le calcul par situation (`erfahrungFuer`) est pur, et se fait ensuite.
//
//  `null` TANT QUE RIEN N'EST LU. La carte dit alors « nicht gelesen » — elle
//  ne montre ni « aucune leçon » ni une statistique à zéro.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { erfahrungsQuellenLesen } from "../../lib/erfahrung/lesen.js";

export const ERFAHRUNG_QK = ["erfahrung", "quellen"];

export function useErfahrungsQuellen({ mitLn = false } = {}) {
  const q = useQuery({
    queryKey: [...ERFAHRUNG_QK, mitLn ? "ln" : "basis"],
    queryFn: () => erfahrungsQuellenLesen({ mitLn }),
    staleTime: 30000,
  });
  return q.data == null ? null : q.data;
}
