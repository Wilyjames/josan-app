// MA-DESIGN-2b · Bureau ≥ 1024 px (Palette : .mx-page in zwei Spalten .mx-col ; am Telefon
// ist .mx-col « display:contents »). Wo die Spalten die Reihenfolge ändern (Stunden : links
// Held + Verlauf, rechts Kacheln + Balken + Urlaub), rendert der Schirm je nach Breite.
import { useSyncExternalStore } from "react";

const BREIT = "(min-width:1024px)";
const abo = (f) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const m = window.matchMedia(BREIT);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
const jetzt = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(BREIT).matches : false);
export const useBreit = () => useSyncExternalStore(abo, jetzt, () => false);
