// RECHTE-1223 · der kurze Weg aus den Stammdaten (« Alle Rechte ») zu « Planspiel: Wer darf was? ». Nur beim Administrator und nur mit dem Schalter ; sonst nichts.
import { FREIGABE_ANSICHT, FREIGABE_TITEL, freigabeAn } from "./schalter.js";
export default function FreigabeTuer({ drole, onZiel = null, tt = (s) => s }) {
  if (typeof onZiel !== "function" || !freigabeAn(drole)) return null;
  return <div style={{ marginBottom: 10 }}><button type="button" className="btn-ghost sm" data-anker="stammdaten.planspiel_freigabe" onClick={() => onZiel({ view: FREIGABE_ANSICHT })}>{tt(FREIGABE_TITEL)}</button></div>;
}
