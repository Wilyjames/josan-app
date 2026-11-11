// ============================================================
//  MA-13 · 09.11.2026 — TEAM MA EN PLEIN ÉCRAN, AU BUREAU (ordre de Wilfrid : « il faut également
//  le vollbild modus… en vollbild ça doit être très très classe »). Le pendant, côté Mitarbeiter,
//  de KommVollbild du Team Dispo — sans en recopier une ligne : les besoins diffèrent.
//
//  · DÉCIDÉ (différence assumée avec la Dispo, qui entre en plein écran SANS clic) : chez le
//    Mitarbeiter, Team n'est qu'un onglet parmi six et la barre latérale EST sa navigation. Un
//    plein écran d'office l'enfermerait au premier clic sur « Team ». Donc : un geste, « ⤢ Vollbild »,
//    dans l'en-tête de la liste ET dans celui du fil ouvert ; le choix tient pour la session de
//    l'onglet (sessionStorage), donc revenir sur Team pendant la session le retrouve en plein écran.
//  · Dedans : la barre latérale, l'en-tête de page MA et la barre d'onglets du téléphone s'effacent
//    (<html data-ma-team-voll>, règles dans le GÉNÉRATEUR palette-zu-modul.cjs). Liste + fil prennent
//    toute la fenêtre. La sortie est TOUJOURS visible : « ⤡ Zurück » à la même place, et Échap —
//    sauf si une feuille, un menu ou une fenêtre est ouvert : Échap le ferme d'abord. Jamais d'impasse.
//  · Téléphone et tablette étroite (< 1024 px, la borne de la liste-volet de B1) : le composant ne rend
//    RIEN et ne pose AUCUN attribut. Aucune régression possible.
// ============================================================
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import I from "./Ikon.jsx";

// la MÊME borne que le deux-colonnes de TeamMaB1 (useBreit) : sous elle, Team est un écran de téléphone
const BUREAU = "(min-width: 1024px)";
const SCHLUESSEL = "ma.team.vollbild";
const ATTR = "data-ma-team-voll";
// Ce qu'Échap doit fermer AVANT de sortir du plein écran : les feuilles de Team (Anträge & Belege,
// Neue Nachricht), un aperçu de fichier, une question, un menu, un sélecteur Josan.
const OFFEN = '.maapp :is([role=dialog],[role=menu],[role=listbox],.mx-sheet,.mx-blatt,.josan-wahl-pop):not([hidden]), .modal-bg [role=dialog], [data-anker="datei-vorschau"]';

const VOLL = "M3 9V3h6v2H5v4H3Zm12-6h6v6h-2V5h-4V3ZM5 15v4h4v2H3v-6h2Zm14 0h2v6h-6v-2h4v-4Z";
const ZU = "M9 3v2H5v4H3V3h6Zm12 0v6h-2V5h-4V3h6ZM3 15h2v4h4v2H3v-6Zm18 0v6h-6v-2h4v-4h2Z";

const mq = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(BUREAU) : null);
const lesen = () => { try { return sessionStorage.getItem(SCHLUESSEL) === "an"; } catch { return false; } };
const schreiben = (an) => { try { sessionStorage.setItem(SCHLUESSEL, an ? "an" : "aus"); } catch { /* sans stockage : pour la vue seulement */ } };

/**
 * L'état du plein écran de Team MA. Un seul porteur de l'attribut : plusieurs boutons peuvent
 * l'appeler (liste, fil), l'attribut est posé par chacun — poser deux fois le même attribut ne nuit pas,
 * et le dernier démontage l'enlève (la liste et le fil se démontent ensemble, à la sortie de Team).
 */
// Le hook et son bouton partagent BUREAU/ATTR/SCHLUESSEL et le banc team-vollbild ④ les épingle dans CE fichier :
// la règle ne touche que le rechargement à chaud en développement (aucun effet utilisateur).
// eslint-disable-next-line react-refresh/only-export-components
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

/** Le geste, à poser dans un en-tête. `an` / `setzen` viennent de useTeamVollbild (un seul état par écran). */
export default function TeamVollbildKnopf({ an = false, bureau = false, setzen = () => {}, tt = (s) => s, stelle = "liste" }) {
  if (!bureau) return null;
  return (
    <button type="button" className="mx-team-voll" data-stelle={stelle} data-anker={an ? "ma-team-b1.vollbild.zurueck" : "ma-team-b1.vollbild.an"}
      aria-pressed={an ? "true" : "false"} onClick={() => setzen(!an)}
      aria-label={an ? tt("Vollbild verlassen") : tt("Team im Vollbild")}
      title={an ? tt("Vollbild verlassen · Esc") : tt("Team im Vollbild")}>
      <I d={an ? ZU : VOLL} /><span>{tt(an ? "Zurück" : "Vollbild")}</span>
    </button>
  );
}
