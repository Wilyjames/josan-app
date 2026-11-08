// B3 · bureau ≥ 1024 px (palette : bloc @media (min-width:1024px) de ma-app-komponenten.css). Le prototype rendait deux DOM
// (téléphone : une pile ; bureau : deux .mx-col) ; ici le même choix se fait au rendu, par matchMedia.
import { useSyncExternalStore } from "react";

const MQ = "(min-width:1024px)";
const abo = (cb) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const m = window.matchMedia(MQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const jetzt = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(MQ).matches : false);

export function useBuero() { return useSyncExternalStore(abo, jetzt, () => false); }
