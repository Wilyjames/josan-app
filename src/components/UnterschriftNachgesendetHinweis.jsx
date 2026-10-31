// ============================================================
//  K1-BAU-SIGNATUR · 31.10.2026 (Diagnose #43 6549525164, Lücke 2) — EINE
//  NACHGESENDETE UNTERSCHRIFT, DIE DER SERVER NICHT TRÄGT, WIRD GESAGT.
//  Die Regel steht in `lib/dokument/unterschriftNachpruefen.js`. Dieser Streifen
//  zeigt nur die Liste der nicht übernommenen Unterschriften des Kontos, mit
//  dem deutschen Satz, bis die Person ihn ausblendet. Ohne Eintrag: nichts.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { C } from "../styles.js";
import {
  NACHGESENDET_NICHT_UEBERNOMMEN_TEXT, nichtUebernommeneNachgesendet, nichtUebernommenAusblenden, aufNichtUebernommen,
} from "../lib/dokument/unterschriftNachpruefen.js";

export default function UnterschriftNachgesendetHinweis() {
  const [liste, setListe] = useState(() => { try { return nichtUebernommeneNachgesendet(); } catch { return []; } });
  useEffect(() => aufNichtUebernommen(setListe), []);
  if (!Array.isArray(liste) || !liste.length) return null;
  const was = liste.map((e) => `${e.u && e.u.name ? e.u.name : "?"} (${tt("Zone")} ${e.u && e.u.zone ? e.u.zone : "?"})`).join(", ");
  return (
    <div className="off-leiste no-print" role="alert" data-testid="unterschrift-nachgesendet-hinweis" style={{ background: C.red }}>
      <span className="off-punkt" />
      <b>{liste.length === 1 ? tt("Unterschrift nicht übernommen") : `${liste.length} ${tt("Unterschriften nicht übernommen")}`}</b>
      <span>{was} — {tt(NACHGESENDET_NICHT_UEBERNOMMEN_TEXT)}</span>
      <button type="button" className="off-btn" onClick={() => nichtUebernommenAusblenden()}>{tt("Ausblenden")}</button>
    </div>
  );
}
