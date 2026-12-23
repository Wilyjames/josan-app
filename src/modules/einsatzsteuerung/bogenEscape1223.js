// A1-WOCHENPLAN · 23.12.2026 — ÉCHAP FERME LES FENÊTRES D'UN KASTEN (Sollbesetzung, Schichten, Übertragen,
// Duplizieren, Ersatz vorbereiten, Schicht-Details), comme un clic à côté : rien n'est écrit. Mêmes réserves que la phase C (escapeSchliesst) : une fenêtre
// posée par-dessus et un champ de saisie gardent la touche. Une feuille qui est en train d'écrire (`laeuft`) reste.
import { useEffect, useRef } from "react";
import { escapeSchliesst } from "../phasec/escape.js";

/** La feuille qu'Échap ferme, ou null. Pur : ne lit que l'événement, l'état et le DOM. */
export function bogenZuEscape(e, boegen, doc) {
  // Une fenêtre à `dialogA11y` porte `aria-modal` sur son cadre, DANS le voile : c'est elle-même, pas une autre par-dessus.
  const rahmen = (v) => (v && v.querySelector(':scope > [aria-modal="true"]')) || v;
  return boegen.find(([anker, stand]) => stand && !stand.laeuft && escapeSchliesst(e, rahmen(doc.querySelector(`[data-anker="${anker}"]`)), doc)) || null;
}

/** `boegen` : [[ancre du voile, état de la feuille, son setter], …] */
export function useBogenEscape(boegen) {
  const jetzt = useRef(boegen);
  useEffect(() => { jetzt.current = boegen; });
  const offen = boegen.some(([, stand]) => !!stand);
  useEffect(() => {
    if (!offen || typeof window === "undefined") return undefined;
    const taste = (e) => {
      const zu = bogenZuEscape(e, jetzt.current, document);
      if (zu) { e.preventDefault(); zu[2](null); }
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [offen]);
}
