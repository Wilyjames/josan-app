// MA-TELEFON 23.12.2026 — un onglet du Mitarbeiter s'ouvre EN HAUT. La page est commune à tous les onglets : sans ceci, « Plan » ou
// « Stunden » s'ouvrait à la hauteur où l'on avait laissé l'écran d'avant (mesuré : 600 → 600), le haut hors de vue.
// Effet de mise en page, avant les effets des écrans : un saut voulu vers une Schicht ou une carte passe après et garde le dernier mot.
import { useLayoutEffect, useRef } from "react";
export function useReiterOben(tab) {
  const vorher = useRef(tab);
  useLayoutEffect(() => {
    if (vorher.current === tab) return; vorher.current = tab;
    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch { /* sans fenêtre */ }
  }, [tab]);
}
