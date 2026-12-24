// P1 · 24.12.2026 — Pendant une panne du serveur, l'enregistrement met 6 à 12 secondes à répondre (mesuré). Le bouton restait muet : on ne savait pas
// si le clic avait compté. Il dit maintenant « Wird gespeichert … » et ne prend pas de second clic, jusqu'à la réponse.
import { useState } from "react";
import { tt } from "../../../i18n.js";

export default function WarteKnopf({ onClick, laeuft = false, disabled = false, title, children, ...rest }) {
  const [wartet, setWartet] = useState(false); const zu = wartet || laeuft;
  const los = async (e) => { if (zu) return; setWartet(true); try { await onClick(e); } finally { setWartet(false); } };
  return <button type="button" className="btn-dark" {...rest} disabled={zu || disabled} title={zu ? tt("Wird gespeichert …") : title} aria-busy={zu || undefined} onClick={los}>{zu ? tt("Wird gespeichert …") : children}</button>;
}
