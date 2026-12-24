// A1 (24.12.2026) — die gemeldeten Ist-Zeiten, die genau dem Plan entsprechen : eine ruhige Zeile, die sich öffnet. Jede behält ihre eigenen Knöpfe.
// `an` false : die Zeilen stehen offen da (Abweichungen). Nur Anzeige.
import React from "react";
import { tt } from "../../i18n.js";

export default function IstWiePlan({ an = false, zahl = 0, children }) {
  if (!an) return <>{children}</>;
  if (!zahl) return null;
  return (
    <details data-ist-wie-plan>
      <summary className="fns" style={{ cursor: "pointer", padding: "10px 0", minHeight: 44, boxSizing: "border-box" }}>
        <b>{zahl}</b> {tt(zahl === 1 ? "Ist-Zeit genau wie geplant, wartet auf Ihr Ja" : "Ist-Zeiten genau wie geplant, warten auf Ihr Ja")}
      </summary>
      {children}
    </details>
  );
}
