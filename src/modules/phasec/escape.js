// ============================================================
//  REV-PHASEC 2 (11.11.2026) — ÉCHAP FERME LE PANNEAU DE LA PHASE C.
//
//  TRANCHÉ selon la recommandation (délégation de le propriétaire du 10.11) : Échap
//  ferme le panneau comme « Schließen » (donc par `vorDemSchliessen` : une
//  saisie non enregistrée demande avant de fermer) — mais le PAD DE SIGNATURE
//  GARDE LA PRIORITÉ. Alternative écartée : Échap ferme tout, pad compris.
//
//  Échap NE ferme PAS le panneau quand :
//    · un autre a déjà pris la touche (`defaultPrevented`) ;
//    · un pad de signature est ouvert dans le panneau (`canvas.signatur-pad`) :
//      au bureau et en hochkant, un Échap par mégarde ne doit pas jeter un
//      trait (B-04, components/padEscape.js) ; en quer, le pad se ferme
//      lui-même, et le panneau reste ;
//    · une autre fenêtre modale est ouverte PAR-DESSUS (la question de la
//      maison `frage-bg`, montée AVANT le panneau mais posée au-dessus ; le lecteur de
//      document, l'aperçu, la question « Ungespeicherte Eingabe » de
//      `vorDemSchliessen`) : Échap est à elle ;
//    · la touche part d'un champ de saisie : Échap y rend la saisie
//      (GeduldigesFeld), il ne ferme pas l'écran autour.
//  Une fenêtre modale qui est DERRIÈRE le panneau (avant lui dans le
//  document, sans le contenir) ne compte pas.
//
//  Fichier à part : PhaseCSchirme.jsx est cité par numéro de ligne.
// ============================================================
import { useEffect, useRef } from "react";

const SUIVANT = 4; // Node.DOCUMENT_POSITION_FOLLOWING

function editierbar(ziel) {
  if (!ziel || typeof ziel !== "object") return false;
  const tag = String(ziel.tagName || "").toUpperCase();
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const typ = String(ziel.type || "text").toLowerCase();
    return !["button", "submit", "reset", "checkbox", "radio", "range", "color", "file", "image"].includes(typ);
  }
  return !!ziel.isContentEditable;
}

/** Échap ferme-t-il CE voile ? Pur : ne lit que l'événement et le DOM. */
export function escapeSchliesst(e, voile, doc) {
  if (!e || (e.key !== "Escape" && e.key !== "Esc") || e.defaultPrevented) return false;
  if (!voile || !doc || typeof doc.querySelectorAll !== "function") return false;
  if (editierbar(e.target)) return false;
  if (typeof voile.querySelector === "function" && voile.querySelector("canvas.signatur-pad")) return false;
  for (const m of Array.from(doc.querySelectorAll('[aria-modal="true"]'))) {
    // La question de la maison (`frage-bg`, Bestaetigen.jsx) passe AU-DESSUS de tout voile, quelle que soit sa place dans le document.
    if (/(^|\s)frage-bg(\s|$)/.test(String(m.className || ""))) return false;
    if (m === voile || (typeof m.contains === "function" && m.contains(voile))) continue;
    if (typeof voile.contains === "function" && voile.contains(m)) return false;
    if (typeof voile.compareDocumentPosition === "function" && (voile.compareDocumentPosition(m) & SUIVANT)) return false;
  }
  return true;
}

/** Pose l'écoute d'Échap tant que `aktiv` ; `schliessen` est lu au moment de la touche. */
export function usePanelEscape(aktiv, schliessen) {
  const zu = useRef(schliessen);
  useEffect(() => { zu.current = schliessen; });
  useEffect(() => {
    if (!aktiv || typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;
    const taste = (e) => {
      const doc = typeof document !== "undefined" ? document : null;
      const voile = doc && typeof doc.querySelector === "function" ? doc.querySelector('[data-anker="phasec.voile"]') : null;
      if (escapeSchliesst(e, voile, doc) && typeof zu.current === "function") zu.current();
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [aktiv]);
}
