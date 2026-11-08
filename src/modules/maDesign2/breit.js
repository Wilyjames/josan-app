// MA-DESIGN-2b · Bureau ≥ 1200 px (coque f34eb327dd : 1024–1199 = une colonne, max 760 px ; deux colonnes dès 1200) (Palette : .mx-page in zwei Spalten .mx-col ; am Telefon
// ist .mx-col « display:contents »). Wo die Spalten die Reihenfolge ändern (Stunden : links
// Held + Verlauf, rechts Kacheln + Balken + Urlaub), rendert der Schirm je nach Breite.
import { useSyncExternalStore } from "react";

const BREIT = "(min-width:1200px)";
const abo = (f) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const m = window.matchMedia(BREIT);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
const jetzt = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(BREIT).matches : false);
export const useBreit = () => useSyncExternalStore(abo, jetzt, () => false);
