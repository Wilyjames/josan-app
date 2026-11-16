// ============================================================
//  MA-13 · 09.11.2026 — L'ÉTAT DU PLEIN ÉCRAN DE TEAM MA (le bouton est dans TeamVollbild.jsx).
//  t-mateam · F22b (11.11) : sorti de TeamVollbild.jsx, ligne pour ligne, pour que ce fichier-là
//  n'exporte qu'un composant (react-refresh/only-export-components) — aucun comportement changé.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useState } from "react";

// la MÊME borne que le deux-colonnes de TeamMaB1 (useBreit) : sous elle, Team est un écran de téléphone
const BUREAU = "(min-width: 1024px)";
const SCHLUESSEL = "ma.team.vollbild";
const ATTR = "data-ma-team-voll";
// Ce qu'Échap doit fermer AVANT de sortir du plein écran : les feuilles de Team (Anträge & Belege,
// Neue Nachricht), un aperçu de fichier, une question, un menu, un sélecteur Josan.
const OFFEN = '.maapp :is([role=dialog],[role=menu],[role=listbox],.mx-sheet,.mx-blatt,.josan-wahl-pop):not([hidden]), .modal-bg [role=dialog], [data-anker="datei-vorschau"]';

const mq = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(BUREAU) : null);
const lesen = () => { try { return sessionStorage.getItem(SCHLUESSEL) === "an"; } catch { return false; } };
const schreiben = (an) => { try { sessionStorage.setItem(SCHLUESSEL, an ? "an" : "aus"); } catch { /* sans stockage : pour la vue seulement */ } };

/**
 * L'état du plein écran de Team MA. Un seul porteur de l'attribut : plusieurs boutons peuvent
 * l'appeler (liste, fil), l'attribut est posé par chacun — poser deux fois le même attribut ne nuit pas,
 * et le dernier démontage l'enlève (la liste et le fil se démontent ensemble, à la sortie de Team).
 */
export function useTeamVollbild() {
  const [voll, setVoll] = useState(lesen);
  const [bureau, setBureau] = useState(() => { const m = mq(); return !!(m && m.matches); });
  useEffect(() => { const m = mq(); if (!m) return undefined; const f = (e) => setBureau(e.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const an = voll && bureau;
  useLayoutEffect(() => {
    if (!an || typeof document === "undefined") return undefined;
    document.documentElement.setAttribute(ATTR, "");
    return () => document.documentElement.removeAttribute(ATTR);
  }, [an]);
  const setzen = useCallback((x) => { schreiben(x); setVoll(x); }, []);
  useEffect(() => {
    if (!an) return undefined;
    // En capture : l'état AVANT que Team ferme sa feuille sur la même touche ; en bulle : on ne sort
    // que si personne n'a pris la touche.
    let offen = false;
    const vorher = (e) => { offen = e.key === "Escape" && typeof document !== "undefined" && !!document.querySelector(OFFEN); };
    const taste = (e) => { if (e.key !== "Escape" || e.defaultPrevented || offen) return; setzen(false); };
    window.addEventListener("keydown", vorher, true);
    window.addEventListener("keydown", taste);
    return () => { window.removeEventListener("keydown", vorher, true); window.removeEventListener("keydown", taste); };
  }, [an, setzen]);
  return { an, bureau, setzen };
}
