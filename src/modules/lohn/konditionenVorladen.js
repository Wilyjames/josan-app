// ============================================================
//  EXT-08b (28.10.2026) — « Konditionen mit Gültig-ab », PRÊTES SANS ÊTRE POSÉES.
//
//  Sous les Stundenlöhne, l'écran des Konditionen se pose quand la page
//  l'approche (SichtbarBlock) : son morceau (`faul`) et `state:lohnkonditionen`
//  ne retardent plus l'ouverture. Mais à l'IMPRESSION il se pose pendant
//  `beforeprint`, et là rien d'asynchrone n'arrive à temps : sans préparation,
//  le papier portait son gabarit « Wird geladen … ».
//
//  Après le premier dessin de la vue, en arrière-plan et SANS toucher au DOM :
//   · le module est chargé (`faul(...).vorladen()`), l'instance montée ensuite
//     le rend sans Suspense ;
//   · la lecture des Konditionen remplit le cache react-query, sous la MÊME
//     clé et par la MÊME fonction que l'écran (LOHN_KONDITIONEN_QK,
//     lohnRepository.konditionen) — l'écran posé lit le cache, rien de plus.
//  Une lecture, aucune écriture ; c'est celle que l'écran faisait déjà à
//  l'ouverture avant EXT-08b.
// ============================================================
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { lohnRepository, LOHN_KONDITIONEN_QK } from "./repository.js";

export function useKonditionenVorladen(Komponente) {
  const qc = useQueryClient();
  useEffect(() => {
    let aus = false;
    const los = () => {
      if (aus) return;
      try { if (Komponente && typeof Komponente.vorladen === "function") Komponente.vorladen().catch(() => {}); }
      catch { /* le chemin Suspense reste */ }
      qc.prefetchQuery({ queryKey: LOHN_KONDITIONEN_QK, queryFn: () => lohnRepository.konditionen() }).catch(() => {});
    };
    const t = setTimeout(los, 0);   // après le premier dessin : l'ouverture ne l'attend pas
    return () => { aus = true; clearTimeout(t); };
  }, [qc, Komponente]);
}
