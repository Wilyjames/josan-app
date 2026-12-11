// ============================================================
//  11.12.2026 · HOTFIX — le champ « Eintritt » de la ligne Mitarbeiter, sous
//  read_from["stammdaten:eintritt_fix_1211"] = "an" (voir eintritt.js et
//  docs/schalter/stammdaten-eintritt-fix-1211.md). Le même DatumFeld, les mêmes
//  droits, le même `upd` ; seulement un brouillon local tant que le champ a la
//  main, pour que la frappe de l'année ne soit plus effacée par la valeur rangée.
// ============================================================
import { useState } from "react";
import DatumFeld from "../../components/DatumFeld.jsx";
import { eintrittBeimVerlassen, eintrittMax, eintrittSchritt } from "./eintritt.js";

export default function EintrittFeld({ wert, heute, disabled, schreiben, melden, className }) {
  const [entwurf, setEntwurf] = useState(null);
  const gespeichert = wert || "";
  return (
    <DatumFeld className={className} disabled={disabled} value={entwurf != null ? entwurf : gespeichert} max={eintrittMax(heute)}
      onChange={(e) => { const s = eintrittSchritt(e.target.value, heute); setEntwurf(s.entwurf);
        if (s.fehler) melden(s.fehler); if (s.schreiben != null) schreiben(s.schreiben); }}
      onBlur={() => { const leer = eintrittBeimVerlassen(entwurf, gespeichert); setEntwurf(null); if (leer != null) schreiben(leer); }} />
  );
}
