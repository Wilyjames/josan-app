// ============================================================
//  14.11.2026 · TRAIN 42 — LES PROJETS, POUR LA FIN DE BAUSTELLE.
//
//  Les quatre écrans qui appellent `mieteEndeLeser` (Mietmaterial, en-tête du
//  module, Postfach, récapitulatif de la semaine) ont besoin de la même liste
//  de projets, et d'aucune autre.
//
//  PAS DE `useQuery` ICI. Les bancs d'écran du matériel, posés et verts, ne
//  montent aucun `QueryClientProvider` ; un `useQuery` les ferait tous tomber
//  avec « No QueryClient set », et on ne touche pas à un banc posé pour faire
//  passer du code neuf. Donc : `useEffect` + `useState`, et la lecture est
//  PARTAGÉE — une seule promesse en vol pour tous les écrans montés, et un
//  petit cache de `FRISCH_MS` pour qu'un changement d'onglet ne relise pas.
//
//  INTERRUPTEUR AUS : rien n'est lu du tout (l'effet ne part pas) et le crochet
//  rend `null`, ce que `mieteEndeLeser` traite comme « pas de projets »,
//  c'est-à-dire l'app du 11.11 au jour près.
//
//  L'import du dépôt des projets est DYNAMIQUE : le morceau du matériel ne
//  grossit pas et aucun asset neuf n'apparaît (borne `MAX_ASSETS`,
//  `public/sw.js`) — c'est le morceau que le module Projekte charge déjà.
// ============================================================
import { useEffect, useState } from "react";
import { mieteEndeProjektAbschlussAn } from "./mieteEndeProjekt.js";

const FRISCH_MS = 30000;
let cache = null;        // { liste, ts }
let inFlight = null;     // la promesse partagée

/** Une seule lecture pour tous les écrans montés. Une panne rend []. */
export function projekteLesen() {
  if (cache && Date.now() - cache.ts < FRISCH_MS) return Promise.resolve(cache.liste);
  if (inFlight) return inFlight;
  inFlight = import("../projekte/repository.js")
    .then((m) => m.projekteRepository.liste())
    .then((l) => { const liste = Array.isArray(l) ? l : []; cache = { liste, ts: Date.now() }; return liste; })
    .catch(() => [])
    .finally(() => { inFlight = null; });
  return inFlight;
}

/** Pour les bancs : vider le cache entre deux cas. */
export function _projekteCacheLeeren() { cache = null; inFlight = null; }

/** La liste des projets quand l'interrupteur est EIN, sinon `null`. */
export function useProjekteFuerEnde() {
  const an = mieteEndeProjektAbschlussAn();
  const [liste, setListe] = useState(() => (an && cache ? cache.liste : null));
  useEffect(() => {
    if (!an) return undefined;   // AUS : on ne lit rien ; le retour ci-dessous rend déjà `null`
    let lebt = true;
    projekteLesen().then((l) => { if (lebt) setListe(l); });
    return () => { lebt = false; };
  }, [an]);
  return an && Array.isArray(liste) ? liste : null;
}
