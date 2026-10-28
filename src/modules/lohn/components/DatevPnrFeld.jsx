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

export default function DatevPnrFeld({ ma, sd, disabled = false, onSetzen, className = "inp cell stkl" }) {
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
      <input className={className} inputMode="numeric" maxLength={5} disabled={disabled}
        aria-label={tt("DATEV-Personalnummer")} title={tt("DATEV-Personalnummer: 1–5 Ziffern, eindeutig")}
        value={entwurf ?? gespeichert} placeholder="—"
        onChange={(e) => { setEntwurf(datevPnrEingabe(e.target.value)); setHinweis(""); }}
        onBlur={speichern} onKeyDown={(e) => { if (e.key === "Enter") speichern(); }} />
      {hinweis && <div className="hint" role="alert">{hinweis}</div>}
    </>
  );
}
