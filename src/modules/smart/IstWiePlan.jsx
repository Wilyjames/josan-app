// A1 (24.12.2026) — die gemeldeten Ist-Zeiten, die genau dem Plan entsprechen : eine ruhige Zeile darüber. Jede steht offen da mit ihren eigenen Knöpfen, wie am 17.12. (25.12.: nicht mehr eingeklappt).
// `an` false : die Zeilen stehen offen da (Abweichungen). Nur Anzeige.
import React from "react";
import { tt } from "../../i18n.js";

export default function IstWiePlan({ an = false, zahl = 0, children }) {
  if (!an) return <>{children}</>;
  if (!zahl) return null;
  return (
    <div data-ist-wie-plan>
      <p className="fns" style={{ margin: 0, padding: "10px 0" }}>
        <b>{zahl}</b> {tt(zahl === 1 ? "Ist-Zeit genau wie geplant" : "Ist-Zeiten genau wie geplant")}
      </p>
      {children}
    </div>
  );
}
