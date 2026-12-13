// ============================================================
//  N4 · 13.12.2026 — l'état d'un écran dont la source n'est pas lue.
//  `fehler` : la lecture est tombée → icône, titre, motif, « Erneut laden ».
//  sinon : la lecture court → « Wird geladen … ». Jamais un chiffre.
//  Forme de la maison (`.empty`, `.empty-ic`, `.empty-grund`, `.lese-fehler`).
// ============================================================
import { useState } from "react";
import { tt } from "../i18n.js";

export default function NichtGelesenZustand({ fehler = false, ikone = "⚠", titel, grund, ladeGrund = null, onErneut = null, anker = null }) {
  const [laeuft, setLaeuft] = useState(false);
  if (!fehler) return (
    <div className="empty" role="status" data-anker={anker ? anker + "-laedt" : undefined}>
      <span className="empty-ic" aria-hidden="true">{ikone}</span>
      <b>{tt("Wird geladen …")}</b>
      {ladeGrund ? <span className="empty-grund">{ladeGrund}</span> : null}
    </div>);
  const erneut = async () => {
    setLaeuft(true);
    try { if (onErneut) await onErneut(); } catch (e) { console.warn("[nicht-gelesen] erneut", e); } finally { setLaeuft(false); }
  };
  return (
    <div className="empty lese-fehler" role="alert" data-anker={anker ? anker + "-fehler" : undefined}>
      <span className="empty-ic" aria-hidden="true">{ikone}</span>
      <b>{titel}</b>
      <span className="empty-grund">{grund}</span>
      {onErneut ? <button type="button" className="btn-ghost sm" style={{ marginTop: "var(--sp-3)" }} onClick={erneut} disabled={laeuft}>
        {laeuft ? tt("Wird geladen …") : tt("Erneut laden")}</button> : null}
    </div>);
}
