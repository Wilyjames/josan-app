// ============================================================
//  22.11.2026 · M3, n°145 — L'ÉCHEC DE LECTURE DE L'ÉCRAN PERSONAL SE DIT.
//  Rendu par `VerwaltungBereich` à la place du squelette, sous la clé
//  `personal:lese_reprise_1122` seulement (AUS : jamais rendu). Le bouton est
//  la reprise : `onErneut` = `vw.refresh` (relit la requête « verwaltung »).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { PERSONAL_LESE_TEXT } from "../personalLeseReprise1122.js";

export default function PersonalLeseFehler({ onErneut = null }) {
  const [laeuft, setLaeuft] = useState(false);
  const erneut = async () => {
    setLaeuft(true);
    try { if (onErneut) await onErneut(); } catch (e) { console.warn("[personal] erneut", e); } finally { setLaeuft(false); }
  };
  return (
    <div className="hint orange lese-fehler" role="alert" data-testid="personal-lese-fehler">
      <span>{tt(PERSONAL_LESE_TEXT)}</span>{" "}
      <button type="button" className="btn-ghost sm" onClick={erneut} disabled={laeuft}>
        {laeuft ? tt("Wird geladen …") : tt("Erneut versuchen")}</button>
    </div>);
}
