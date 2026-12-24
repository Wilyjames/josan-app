// ============================================================
//  EINE LESUNG FÜR DIESE SITZUNG GEMERKT (Z1, 24.12.2026) — clé planspiel:vorbereiten_1224 (AUS : nichts gemerkt, nichts gezeigt).
//  Die Seite zeigt sie sofort und liest gleich neu ; älter als HALTBAR_MS zählt sie nicht. Nur im Speicher, je Konto und Profil. Ein Fehler wird nie gemerkt.
//  Ohne Abhängigkeit: wer eine Seite baut, holt sie sich hier (zwillingNeu/steuerung/Host.jsx).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";

export const HALTBAR_MS = 30 * 60000;
const L = new Map(), an = () => { try { return schalterAn("planspiel:vorbereiten_1224") === true; } catch { return false; } };
const wer = () => { try { const k = window.storage.kontoId(), p = (verlaufAkteur() || {}).drole; return k && p ? `${k}|${p}` : null; } catch { return null; } };
export const _gemerktVergessen = () => L.clear();
export function merken(seite, wert, { jetzt = Date.now(), w = wer() } = {}) {
  if (!w || !an() || !wert || wert.fehler) return wert;
  for (const [k, x] of L) if (x.w !== w) L.delete(k);   // ein anderes Konto: nichts vom vorigen bleibt liegen
  L.set(seite, { w, wert, am: jetzt }); return wert;
}
export function gemerkt(seite, { jetzt = Date.now(), w = wer() } = {}) { const x = L.get(seite); return x && w && an() && x.w === w && jetzt - x.am < HALTBAR_MS ? x.wert : null; }
