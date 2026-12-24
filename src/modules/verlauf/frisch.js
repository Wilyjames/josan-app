// ============================================================
//  24.12.2026 · MA-1 — ZWEI GERÄTE, EIN VERLAUF.
//
//  Gemessen in der App : der Verlauf stand auf einem Gerät offen, ein zweites schrieb einen Eintrag ; nach 20 s war er auf
//  dem ersten noch nicht zu sehen, erst nach dem Schließen und Öffnen. Jetzt holt der offene Schirm das Neue vom Server :
//  alle 30 s, und sofort, wenn er wieder sichtbar wird oder das Netz zurückkommt, nur die Zeilen seit der letzten (ohne Zeile :
//  seit dem Öffnen). Das ganze Journal nur nach einer gefallenen Lesung : nach 30 s, 60 s, dann alle 120 s, und beim Tippen.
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
  if (!frisch.length) return liste;
  const r = [...frisch, ...(liste || [])].sort((a, b) => ms(b) - ms(a));
  if (liste && liste.unvollstaendig) Object.defineProperty(r, "unvollstaendig", { value: true, enumerable: false });   // zu lang für eine Lesung : das gilt weiter
  return r;
}

/** Gefallen heißt : nichts kam an. Eine abgeschnittene Lesung (mehr als 5000 Zeilen) kam an ; sie wird nicht immer wieder ganz gelesen. */
export const istGefallen = (liste) => !!(liste && liste.unvollstaendig && !liste.length);
/** Nach einer gefallenen Lesung wird immer seltener gefragt : 30 s, 60 s, dann alle 120 s. */
export const pauseMs = (versuch) => FRISCH_MS * Math.min(4, 2 ** Math.max(0, versuch));

/** `neuLesen()` liest alles : nur nach einer gefallenen Lesung oder wenn zu viel Neues kam. `mehr(zeilen)` bekommt die Zeilen seit der
 *  letzten ; ohne Zeile die seit dem Öffnen. `gefallen` : die letzte Lesung kam nicht an. `domaene` : nur dieser Teil des Verlaufs. */
export function useVerlaufFrisch({ liste, gefallen, bereit, neuLesen, mehr, domaene = null }) {
  const stand = useRef(null);
  useEffect(() => { stand.current = { liste, gefallen, bereit, neuLesen, mehr, domaene }; });
  useEffect(() => {
    if (verlaufModus() !== "tables") return undefined;
    const offenSeit = new Date(Date.now() - RAND_MS).toISOString();
    let da = true, laeuft = false, uhr = 0, versuch = 0;
    const sichtbar = () => document.visibilityState !== "hidden" && navigator.onLine !== false;
    const stellen = () => { clearTimeout(uhr); if (da) uhr = setTimeout(nachsehen, pauseMs(versuch)); };
    async function nachsehen() {
      const s = stand.current;
      if (laeuft) return;
      if (!s.bereit || !sichtbar()) { stellen(); return; }
      if (s.gefallen) { versuch += 1; s.neuLesen(); stellen(); return; }
      versuch = 0; laeuft = true;
      try { const r = await tabelleLesen({ ...(s.domaene ? { domaene: s.domaene } : {}), von: abWann(s.liste) || offenSeit, max: 500 }); if (da) { if (r.abgeschnitten) stand.current.neuLesen(); else stand.current.mehr(r.eintraege); } }
      catch { versuch = 1; /* der gezeigte Stand bleibt, der nächste Takt kommt später */ } finally { laeuft = false; stellen(); }
    }
    const wieder = () => { if (sichtbar()) { versuch = 0; nachsehen(); } };
    const tippen = () => { const s = stand.current; if (s.gefallen && s.bereit && versuch > 0) { versuch = 0; s.neuLesen(); stellen(); } };   // ein Tippen fragt sofort, danach wieder erst nach einer Pause
    stellen();
    document.addEventListener("visibilitychange", wieder); window.addEventListener("online", wieder); document.addEventListener("pointerdown", tippen);
    return () => { da = false; clearTimeout(uhr); document.removeEventListener("visibilitychange", wieder); window.removeEventListener("online", wieder); document.removeEventListener("pointerdown", tippen); };
  }, []);
}

/** Dasselbe für einen kleinen Verlauf in einem anderen Schirm : steht nur da, solange er offen ist, und zeigt selbst nichts. */
export function VerlaufFrisch(p) { useVerlaufFrisch(p); return null; }
