// MA-3 · 23.12.2026 — « Panne » in Team › Schnell melden : sobald das Fahrzeug gelesen ist, öffnet sich die Meldung. Ohne Fahrzeug
// steht die Karte « Fahrzeug » da und sagt es. Es entsteht kein zweiter Weg : `los` ist der Knopf « Panne melden ».
import { useEffect } from "react";
import { schnellStartNehmen } from "../../lib/schnellStart.js";
export default function PanneSofort({ bereit = false, fahrzeug = null, los }) {
  useEffect(() => {
    if (!bereit || !schnellStartNehmen("panne")) return;
    const hin = () => { const k = document.getElementById("pf-fz"); if (k && k.scrollIntoView) k.scrollIntoView({ block: "center" }); };
    hin(); [300, 900].forEach((ms) => setTimeout(hin, ms));   // die Karten darüber wachsen noch, während sie laden
    if (fahrzeug) los(fahrzeug);
  });
  return null;
}
