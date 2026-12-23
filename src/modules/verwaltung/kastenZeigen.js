// C2-BAUSTELLE-GANZ, 23.12.2026 — DER UNTERLAGENKASTEN KOMMT INS BILD.
// « Erneuerung prüfen », « Falk … öffnen », eine Zeile der Übersicht : alle wählten die Person richtig, aber der Kasten
// steht mehrere Bildschirme tiefer und niemand führte hin. Wer klickte, sah nichts passieren.
// Hier : nach dem Rendern den Kasten an den oberen Rand holen und den Fokus hineinsetzen. Kein Kasten im Bild
// (anderes Modul, jsdom) : nichts.
import { useCallback, useEffect, useRef } from "react";

export const KASTEN_ANKER = '[data-anker="verwaltung.unterlagenkasten"]';

export function kastenInsBild(doc = typeof document === "undefined" ? null : document) {
  const el = doc && doc.querySelector(KASTEN_ANKER);
  if (!el) return false;
  try {
    el.style.scrollMarginTop = "5rem";
    el.scrollIntoView({ block: "start", behavior: "auto" });
  } catch { /* alter Browser oder jsdom */ }
  try { el.setAttribute("tabindex", "-1"); el.style.outline = "none"; el.focus({ preventScroll: true }); } catch { /* ohne Fokus */ }
  return true;
}

/** Wählt die Person UND zeigt ihren Kasten. `suchPerson.kasten` : der Ruf kommt vom Zwilling, nicht aus der Suche
 *  (die Suche springt schon selbst auf die Zeile der Übersicht). */
export function useKastenZeigen(setMaId, suchPerson = null) {
  const uhr = useRef(null);
  const spaeter = useCallback(() => {
    if (uhr.current) clearTimeout(uhr.current);
    uhr.current = setTimeout(() => { uhr.current = null; kastenInsBild(); }, 80);
  }, []);
  useEffect(() => () => { if (uhr.current) clearTimeout(uhr.current); }, []);
  const t = suchPerson && suchPerson.kasten ? suchPerson.t : null;
  useEffect(() => { if (t) spaeter(); }, [t, spaeter]);
  return useCallback((id) => { setMaId(id); if (id) spaeter(); }, [setMaId, spaeter]);
}
