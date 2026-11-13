// ============================================================
//  P064-01 (parcours 064, 11.11.2026 ; M2.fautes-app, 12.11.2026) — LE
//  FORMULAIRE S'OUVRE À L'ÉCRAN.
//  Mietmaterial › « ✎ Bearbeiten » sur une carte (1366 × 768) : le formulaire
//  « MIETVORGANG BEARBEITEN » s'ouvrait EN HAUT de la page, hors de la fenêtre,
//  et rien ne bougeait — on croyait le bouton mort.
//  À l'ouverture (ou au changement de location éditée), si le haut du
//  formulaire n'est pas dans la fenêtre, on y défile (bloc « start »).
//  Changement visible : interrupteur AUS (PROTOCOLE §5)
//  `read_from["material:miete_formular_zeigen"] = "an"`, fiche
//  docs/schalter/material-miete-formular-zeigen.md. AUS : rien ne bouge.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MIETE_FORMULAR_ZEIGEN_SCHALTER = "material:miete_formular_zeigen";

export function mieteFormularZeigenAn() {
  try { return schalterAn(MIETE_FORMULAR_ZEIGEN_SCHALTER); } catch { return false; }
}

/** Défile vers `el` si son haut n'est pas dans la fenêtre. Rend true si l'on a défilé. */
export function mieteFormularZeigen(el, { an = mieteFormularZeigenAn(), hoehe = (typeof window !== "undefined" ? window.innerHeight : 0) } = {}) {
  if (!an || !el || typeof el.getBoundingClientRect !== "function" || typeof el.scrollIntoView !== "function") return false;
  const top = el.getBoundingClientRect().top;
  if (top >= 0 && top < hoehe) return false;
  el.scrollIntoView({ block: "start" });
  return true;
}
