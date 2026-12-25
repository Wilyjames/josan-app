// TEAM IN DER STADT · DIE ZEILE UNTER DEM NAMEN UND DER ORT DER SPALTE (JUMEAU-2, 25.12.2026). PUR. Nur was gelesen ist : ohne Zeit keine Zeit, ohne Nachricht kein Satz über eine Nachricht.
import { DROLE_LABEL } from "../../../lib/roles.js";
import { faden as fadenMit, gelesenVom, em } from "../../dispoteam/logic.js";
const uhr = (ts) => { const t = new Date(ts); return Number.isNaN(t.getTime()) ? "" : t.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }); };
/** « Einsatzleitung, Teamleiter und Fuhrpark sind dabei » ; schmal oder ab vier Diensten nur die Zahl */
export function dabei(dienste, breit = true, wort = (d) => DROLE_LABEL[d] || "") {
  const l = [...new Set((dienste || []).map(wort).filter(Boolean))]; if (!l.length) return "";
  if (l.length === 1) return `${l[0]} ist dabei`;
  return breit && l.length < 4 ? `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]} sind dabei` : `${["", "", "Zwei", "Drei", "Vier", "Fünf", "Sechs"][l.length] || l.length} Dienste sind dabei`;
}
/** Zu zweit : meine letzte Nachricht, gelesen oder nicht. Hat zuletzt der andere geschrieben, steht seine Uhrzeit da. */
export function briefStand(msgs, ich, adresse) {
  const wer = { email: em(adresse) }, l = fadenMit(msgs, ich, wer).filter((m) => em(m.from) !== "system" && !m.zurueckgezogen), m = l[l.length - 1]; if (!m) return "Noch keine Nachricht";
  const meine = [ich.email, ich.kontoId].map(em).filter(Boolean).some((x) => x === em(m.from) || x === em(m.fromId)); if (!meine) { const u = uhr(m.ts); return u ? `Schrieb dir um ${u}\u00a0Uhr` : ""; }
  if (!gelesenVom(m, wer)) return "Deine letzte Nachricht ist noch nicht gelesen";
  const am = Object.entries(m.gelesenAm || {}).find(([k]) => em(k) === wer.email), u = am ? uhr(am[1]) : ""; return u ? `Gelesen um ${u}\u00a0Uhr` : "Deine letzte Nachricht ist gelesen";
}
/** Die rechte Spalte der Seite, in Punkten dieses Fensters ; am Telefon ein Blatt auf zwei Dritteln. @returns { links, oben, breite, hoehe, blatt } */
export function ort({ b, h, seite = null, flaeche = null, neben = 720 }) {
  if (b <= neben) { const oben = Math.round(h * 0.34); return { links: 0, oben, breite: b, hoehe: h - oben, blatt: true }; }
  const o = flaeche ? Math.min(Math.max(0, Math.round(flaeche.top)), Math.round(h * 0.4)) : 0;
  if (seite && seite.width >= 300 && seite.width <= b * 0.6 && seite.height >= h * 0.5 && seite.left > b * 0.3) return { links: Math.floor(seite.left), oben: Math.max(0, Math.round(seite.top)), breite: b - Math.floor(seite.left), hoehe: h - Math.max(0, Math.round(seite.top)), blatt: false };
  const breite = Math.min(432, b); return { links: b - breite, oben: o, breite, hoehe: h - o, blatt: false };
}
/** Die Stadt steht in einem Rahmen im Rahmen (die Bühne hält sie, während sie sich neu aufbaut) : der sichtbare mit der Spalte darin, und wo er auf diesem Schirm beginnt. */
export function stadtIn(quelle, l = 0, o = 0) {
  const r = quelle.frameElement.getBoundingClientRect(), x = l + r.left, y = o + r.top, d = quelle.document; if (d.querySelector("#seite")) return r.width && quelle.getComputedStyle(quelle.frameElement).visibility !== "hidden" ? { d, x, y } : null;
  for (const f of d.querySelectorAll("iframe")) { const s = f.contentWindow && !f.className ? stadtIn(f.contentWindow, x, y) : null; if (s) return s; } return null;
}
/** Liest die Spalte in der Seite (gleiche Herkunft) ; ist sie nicht lesbar, gilt der feste Ort. */
export function ortLesen(quelle, neben, fenster = window) {
  const mass = { b: fenster.innerWidth, h: fenster.innerHeight, neben };
  try { const s = stadtIn(quelle), um = (e) => { if (!e) return null; const k = e.getBoundingClientRect(); return k.width ? { left: k.left + s.x, top: k.top + s.y, width: k.width, height: k.height } : null; }; return ort({ ...mass, seite: um(s.d.querySelector("#seite")), flaeche: um(s.d.querySelector("#flaeche")) }); } catch { return ort(mass); }
}
