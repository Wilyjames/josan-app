// ============================================================
//  09.11.2026 · SUCHE-MODULE — LA RECHERCHE EN TÊTE D'UN MODULE (hors
//  Fuhrpark). Un module donne ses sources (forme de gemeinsam/modulSuche.js)
//  et la liste de ses écrans ; ce composant rend <ModulSuche> et, sur l'écran
//  arrivé, prend la cible et se pose sur la ligne. `beimZiel(z)` laisse le
//  module préparer l'écran (ex. ouvrir le tiroir d'une personne) avant que
//  la ligne soit cherchée.
// ============================================================
import { useEffect, useRef } from "react";
import ModulSuche from "../gemeinsam/ModulSuche.jsx";
import { zielNehmen, zielAnwenden, ZIEL_EREIGNIS } from "./ziel.js";

const VERSUCHE = 14;
const TAKT_MS = 80;

export default function SucheKopf({ modulId, quellen, views, view, beimZiel = null, label, platzhalter, kurz }) {
  const beim = useRef(beimZiel);
  useEffect(() => { beim.current = beimZiel; });
  const schluessel = (views || []).join(",");
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    let uhr = null;
    const anwenden = () => {
      const z = zielNehmen(view);
      if (!z) return;   if (uhr) { clearTimeout(uhr); uhr = null; }   // rev-suche 1 : une nouvelle cible arrête la poursuite de l'ancienne (sinon elle courait encore, démontage compris)
      if (beim.current) { try { beim.current(z); } catch { /* l'écran reste tel quel */ } }
      let n = 0;
      const versuch = () => {
        if (zielAnwenden(document, z.schluessel) || ++n >= VERSUCHE) return;
        uhr = setTimeout(versuch, TAKT_MS);
      };
      uhr = setTimeout(versuch, 0);
    };
    anwenden();
    window.addEventListener(ZIEL_EREIGNIS, anwenden);
    return () => { window.removeEventListener(ZIEL_EREIGNIS, anwenden); if (uhr) clearTimeout(uhr); };
  }, [view, schluessel]);
  return <ModulSuche modulId={modulId} quellen={quellen} label={label} platzhalter={platzhalter} kurz={kurz} />;
}
