// ============================================================
//  18.12.2026 · stammdaten:ma_anlage_1218 (AUS) — das Feld « Geburtstag » der
//  Mitarbeiter-Zeile (siehe maAnlage.js), gebaut wie EintrittFeld.jsx : der
//  gleiche DatumFeld, die gleichen Rechte, das gleiche `upd` ; nur ein Entwurf,
//  solange das Feld die Hand hat. Geschrieben wird EIN vollständiges, gültiges
//  Datum — nicht mehr jede Ziffer des Jahres (0001 → 0019 → 0199 → 1992).
// ============================================================
import { useState } from "react";
import DatumFeld from "../../components/DatumFeld.jsx";
import { geburtstagBeimVerlassen, geburtstagSchritt } from "./maAnlage.js";

export default function GeburtstagFeld({ wert, heute, disabled, schreiben, melden, className }) {
  const [entwurf, setEntwurf] = useState(null);
  const gespeichert = wert || "";
  return (
    <DatumFeld className={className} disabled={disabled} value={entwurf != null ? entwurf : gespeichert} max={heute || undefined}
      onChange={(e) => { const s = geburtstagSchritt(e.target.value, heute); setEntwurf(s.entwurf);
        if (s.fehler) melden(s.fehler); if (s.schreiben != null && s.schreiben !== gespeichert) schreiben(s.schreiben); }}
      onBlur={() => { const leer = geburtstagBeimVerlassen(entwurf, gespeichert); setEntwurf(null); if (leer != null) schreiben(leer); }} />
  );
}
