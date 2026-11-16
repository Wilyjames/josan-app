// ============================================================
//  28.10.2026 · EXT-06b · LA COLONNE « DATEV-PNr. » des Stundenlöhne.
//
//  Saisie : des chiffres, cinq au plus (`datevPnrEingabe`). L'enregistrement
//  se fait en quittant le champ, et passe par `datevPnrSpeichern` : invalide
//  ou déjà portée par un autre → le Hinweis nomme la raison, la fiche reste
//  telle qu'elle était. Rien n'est attribué ni converti ; ouvrir l'écran
//  n'écrit rien.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { datevPnrEingabe, datevPnrSpeichern } from "../../../lib/datevPersonalnr.js";

// EXT-06 Nachzug (28.10) : `sperrGrund` — le profil ne tient pas `lohn.write` (datevPnrSperre) :
// le champ se montre en lecture, la raison dans le title et sous le champ.
export default function DatevPnrFeld({ ma, sd, disabled = false, onSetzen, className = "inp cell stkl", sperrGrund = null }) {
  const gespeichert = String((ma && ma.datevPersonalnr) ?? "");
  const [entwurf, setEntwurf] = useState(null);   // null = pas de saisie en cours
  const [hinweis, setHinweis] = useState("");
  const speichern = () => {
    if (entwurf == null) return;
    const r = datevPnrSpeichern(sd, ma.id, entwurf);
    if (!r.ok) { setHinweis(r.hinweis); return; }
    setHinweis(""); setEntwurf(null);
    if (r.wert !== gespeichert && typeof onSetzen === "function") onSetzen(r.wert);
  };
  return (
    <>
      <input className={className} inputMode="numeric" maxLength={5} disabled={disabled || !!sperrGrund} readOnly={!!sperrGrund}
        aria-label={tt("DATEV-Personalnummer")} title={sperrGrund || tt("DATEV-Personalnummer: 1–5 Ziffern, eindeutig")}
        value={entwurf ?? gespeichert} placeholder="—"
        onChange={(e) => { setEntwurf(datevPnrEingabe(e.target.value)); setHinweis(""); }}
        onBlur={speichern} onKeyDown={(e) => { if (e.key === "Enter") speichern(); }} />
      {hinweis && <div className="hint" role="alert">{hinweis}</div>}
      {sperrGrund && !disabled && <div className="hint" role="note">{tt("Nur lesen (lohn.write)")}</div>}
    </>
  );
}
