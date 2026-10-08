// ============================================================
//  08.10.2026 · WORTLAUT 474 — LE TÉLÉPHONE EN PORTRAIT, LU PAR LA REQUÊTE.
//  Un fichier à lui : le composant DispoFalten n'exporte que des composants
//  (le rafraîchissement à chaud l'exige), la coque et PlanEdit lisent ce
//  crochet par la même requête que la feuille (TELEFON_HOCH).
// ============================================================
import { useEffect, useState } from "react";
import { TELEFON_HOCH } from "../../lib/planung/dispoReihenfolge.js";

const lesen = () => {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function"
      && window.matchMedia(TELEFON_HOCH).matches;
  } catch { return false; }
};

/** Vrai au téléphone en portrait. Suit la rotation et le redimensionnement :
 *  l'événement de la requête, et la fenêtre en secours (un `matchMedia` qui
 *  ne prévient pas). Sans `matchMedia` (un banc), le bureau. */
export function useTelefonHoch() {
  const [telefon, setTelefon] = useState(lesen);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia(TELEFON_HOCH);
    const auf = () => setTelefon(mq.matches);
    auf();
    if (mq.addEventListener) mq.addEventListener("change", auf); else if (mq.addListener) mq.addListener(auf);
    window.addEventListener("resize", auf);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", auf); else if (mq.removeListener) mq.removeListener(auf);
      window.removeEventListener("resize", auf);
    };
  }, []);
  return telefon;
}
