// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — ② ablauf_ausfall übernommen → l'onglet « Vertretung » du Netz (Tagesberichte
//  Team). La carte « Was wäre, wenn » vit DANS cet écran (onglet « Abläufe ») : une intention lue à l'ouverture ne suffit
//  pas, l'onglet doit aussi changer sur place. Ce hook remplace `useState(start)` chez Tagesbericht (une ligne) :
//   · à l'ouverture : l'onglet noté (une fois), sinon `start` ;
//   · ouvert : sur l'événement NETZ_REITER_EVENT (clé allumée seulement), l'onglet noté.
//  Clé zwilling:q6_konzept_1213 — AUS : `start`, aucun écouteur : l'écran d'hier, à l'octet.
// ============================================================
import { useEffect, useState } from "react";
import { q6An } from "./schalter.js";
import { netzReiterNehmen, netzReiterSetzen } from "./weitere.js"; import { ablaeufeNeuAn, ablaufZielNehmen } from "../ablaeufeNeu/schalter.js"; import { ZIEL_EREIGNIS } from "../../suche/ziel.js";   // HF-TEXTE Abläufe neu (14.12) : renvois vers « ablauf » (AUS : rien)

export const NETZ_REITER_EVENT = "zwilling:netz_reiter";

/** Chez Tagesberichte Team, à la place de useState(start). → [reiter, setReiter] */
export function useNetzReiter(start) {
  const [reiter, setReiter] = useState(() => ablaufZielNehmen(netzReiterNehmen(start)));
  useEffect(() => {
    if ((!q6An() && !ablaeufeNeuAn()) || typeof window === "undefined") return undefined;
    const an = () => { if (q6An() && netzReiterNehmen(null) === "vertretung") setReiter("vertretung"); else if (ablaufZielNehmen(null)) setReiter("ablauf"); };
    window.addEventListener(NETZ_REITER_EVENT, an); const ab = ablaeufeNeuAn(); if (ab) { window.addEventListener(ZIEL_EREIGNIS, an); window.addEventListener("popstate", an); }
    return () => { window.removeEventListener(NETZ_REITER_EVENT, an); if (ab) { window.removeEventListener(ZIEL_EREIGNIS, an); window.removeEventListener("popstate", an); } };
  }, []);
  return [reiter, setReiter];
}

/** Depuis la carte du Netz : noter l'onglet et le dire à l'écran ouvert. */
export function zurVertretung() {
  if (!netzReiterSetzen()) return false;
  try { window.dispatchEvent(new CustomEvent(NETZ_REITER_EVENT)); } catch { /* l'onglet s'ouvrira au prochain passage */ }
  return true;
}
