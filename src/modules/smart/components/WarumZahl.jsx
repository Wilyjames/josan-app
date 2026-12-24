// S4-VERBUNDEN · 23.12.2026 — « Warum? » à côté d'un nombre qui n'en avait pas. Clé josan:zwilling_eins_1223 ; AUS : rien, l'écran d'hier.
// Écran allumé : la même et seule composante « Herkunft ». `machen` ne court qu'allumé.
import Herkunft from "./Herkunft.jsx";
import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";
/** `druckAuf` : le nombre vit ailleurs que juste à côté (une cellule de tableau) — l'explication prend alors sa propre ligne, toute la largeur. */
export default function WarumZahl({ machen, titel = "", druckAuf = "" }) {
  if (!zwillingEinsAn()) return null;
  return druckAuf ? <div className="hk-zeile" style={{ gridColumn: "1 / -1", flex: "0 0 auto", width: "100%" }}><Herkunft herkunft={machen()} titel={titel} druckAuf={druckAuf} /></div> : <Herkunft herkunft={machen()} titel={titel} />;
}
