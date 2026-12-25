// ============================================================
//  JUMEAU-3 (25.12.2026) — EIN LEISTUNGSNACHWEIS, SOFORT ZU SEHEN : « Nachweis ansehen » in der Stadt (lib/zwilling/loesen/u-nachweise-tueren.js).
//  Dieselbe Ansicht wie im LN-Management (DateiVorschau) und derselbe Weg zur Datei (dateiOeffnenGeste). Nichts wird geschrieben.
// ============================================================
import { createRoot } from "react-dom/client";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { dateiOeffnenGeste } from "../../../components/dateiAnsicht.js";

const FEHLT = "Die Datei lässt sich gerade nicht öffnen.";
/** @param blaetter [{ id, name }] ; eins nach dem anderen. → "" wenn mindestens eins zu sehen war, sonst der Grund */
export async function lnBlattZeigen(blaetter, d = globalThis.document) {
  let gesehen = 0; if (!d) return FEHLT;
  for (const b of blaetter) {
    const file = await dateiOeffnenGeste(b.id, b.name); if (!file) continue; gesehen += 1;
    await new Promise((fertig) => { const ort = d.createElement("div"); d.body.appendChild(ort); const root = createRoot(ort), zu = () => { fertig(); setTimeout(() => { root.unmount(); ort.remove(); }, 0); }; root.render(<DateiVorschau file={file} name={b.name} onClose={zu} />); });
  }
  return gesehen ? "" : FEHLT;
}
