// ============================================================
//  24.12.2026 · MA-1 — ZWEI GERÄTE, EIN VERLAUF.
//
//  Gemessen in der App : der Verlauf stand auf einem Gerät offen, ein zweites schrieb einen Eintrag ; nach 20 s war er auf
//  dem ersten noch nicht zu sehen, erst nach dem Schließen und Öffnen. Jetzt holt der offene Schirm das Neue vom Server :
//  alle 30 s nur die Zeilen seit der letzten (nicht das ganze Journal), und ganz neu, wenn der Schirm wieder sichtbar
//  wird oder das Netz zurückkommt. Nach einer gefallenen Lesung wird alle 30 s ganz neu gelesen, bis sie gelingt.
//  Nur Lesen. Nur wenn die Tabelle die Quelle ist (`verlaufModus() === "tables"`) ; sonst alles wie vorher.
// ============================================================
import { useEffect, useRef } from "react";
import { tabelleLesen, verlaufModus } from "../../lib/verlaufTabelle.js";

export const FRISCH_MS = 30000;
/** So weit zurück wird mitgelesen : die Uhr eines anderen Geräts kann nachgehen. */
export const RAND_MS = 5 * 60000;
const ms = (e) => Date.parse(e && e.ts) || 0;

/** Ab wann neu gelesen wird : die jüngste gezeigte Zeile, weniger der Rand. Ohne Zeile : null. */
export function abWann(liste) {
  const neueste = Math.max(0, ...(liste || []).slice(0, 50).map(ms));
  return neueste ? new Date(neueste - RAND_MS).toISOString() : null;
}

/** Die neuen Zeilen dazu, jede einmal, die jüngste zuerst. Nichts Neues : dieselbe Liste. */
export function dazu(liste, neu) {
  const da = new Set((liste || []).map((e) => e && e.id)), frisch = (neu || []).filter((e) => e && e.id && !da.has(e.id));
  return frisch.length ? [...frisch, ...(liste || [])].sort((a, b) => ms(b) - ms(a)) : liste;
}

/** `neuLesen()` liest alles ; `mehr(zeilen)` bekommt die Zeilen seit der letzten. `gefallen` : die letzte Lesung kam nicht an. */
export function useVerlaufFrisch({ liste, gefallen, bereit, neuLesen, mehr }) {
  const stand = useRef(null);
  useEffect(() => { stand.current = { liste, gefallen, bereit, neuLesen, mehr }; });
  useEffect(() => {
    if (verlaufModus() !== "tables") return undefined;
    let da = true, laeuft = false;
    const sichtbar = () => document.visibilityState !== "hidden" && navigator.onLine !== false;
    const nachsehen = async () => {
      const s = stand.current;
      if (laeuft || !s.bereit || !sichtbar()) return;
      const von = s.gefallen ? null : abWann(s.liste);
      if (!von) { s.neuLesen(); return; }
      laeuft = true;
      try { const r = await tabelleLesen({ von, max: 500 }); if (da) { if (r.abgeschnitten) stand.current.neuLesen(); else stand.current.mehr(r.eintraege); } }
      catch { /* der gezeigte Stand bleibt, der nächste Takt fragt wieder */ } finally { laeuft = false; }
    };
    const wieder = () => { if (stand.current.bereit && sichtbar()) stand.current.neuLesen(); };
    const uhr = setInterval(nachsehen, FRISCH_MS);
    document.addEventListener("visibilitychange", wieder); window.addEventListener("online", wieder);
    return () => { da = false; clearInterval(uhr); document.removeEventListener("visibilitychange", wieder); window.removeEventListener("online", wieder); };
  }, []);
}
