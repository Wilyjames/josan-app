// ============================================================
//  r363.6 · 31.10.2026 — K1-CSS-AUDIT-2 (O1) : EIN TEXTFELD, DESSEN
//  PLATZHALTER SICH DER BREITE FÜGT. Für Felder in Listen (eine Zeile je
//  Eintrag), wo kein Hook stehen kann : das <input> bleibt ein <input>, alle
//  Eigenschaften gehen durch ; `kurz` ersetzt den Platzhalter, wo er nicht
//  ins Feld passt (lib/feldPassung.js, usePasstPlatzhalter).
// ============================================================
import { usePasstPlatzhalter } from "../lib/feldPassung.js";

export default function PassendesFeld({ placeholder, kurz, ...rest }) {
  const [feld, ph, titel] = usePasstPlatzhalter(placeholder, kurz);
  return <input {...rest} ref={feld} placeholder={ph} title={rest.title || titel} />;
}
