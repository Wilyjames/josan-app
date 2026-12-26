// 26.12.2026 · MA-TELEFON — das Schreibfeld der Team-Fäden wächst mit dem Text (1 bis 5 Zeilen, dann rollt es). Vorher eine einzige Zeile :
// ab dem vierten Wort sah der Mitarbeiter bei 360 px nicht mehr, was er schreibt. « Enter » sendet weiter wie zuvor (onKeyDown, oder das Formular). Aussehen : lib/komm12-ma-premium.css §22.
import { useLayoutEffect, useRef } from "react";

export const HOECHSTENS = 136;   // 5 Zeilen zu 22 px + Rand : die Leiste bleibt auch über der Tastatur ganz zu sehen
/** Die Höhe zum Inhalt ; leer = die Höhe aus dem CSS. */
export function wachsen(el, value) { if (!el || !el.style) return; el.style.height = ""; if (!value) return; el.style.height = "auto"; const h = el.scrollHeight; el.style.height = h ? `${Math.min(h, HOECHSTENS)}px` : ""; }

export default function NachrichtFeld({ ref = null, value = "", onKeyDown = null, ...rest }) {
  const eigen = useRef(null);
  useLayoutEffect(() => { wachsen(eigen.current, value); }, [value]);
  const setzen = (el) => { eigen.current = el; if (typeof ref === "function") ref(el); else if (ref) ref.current = el; };
  const taste = onKeyDown || ((e) => { if (e.key !== "Enter" || e.shiftKey || !e.currentTarget.form) return; e.preventDefault(); e.currentTarget.form.requestSubmit(); });
  return <textarea rows={1} {...rest} ref={setzen} className="mx-nfeld" value={value} onKeyDown={taste} />;
}
