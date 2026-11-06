// ============================================================
//  06.11.2026 · DISPO-TEAM — LECTURE : UNE SEULE À LA FOIS DANS LE FIL.
//  Chaque bulle inscrit son élément <audio> ; quand l'un joue, les autres
//  sont mis en pause. Sans React, testable avec un faux élément.
// ============================================================
export const GESCHWINDIGKEITEN = [1, 1.5, 2];
const angemeldet = new Set();

export function anmelden(el) { angemeldet.add(el); return () => angemeldet.delete(el); }
export function angemeldetZahl() { return angemeldet.size; }

export function spielen(el) {
  for (const a of angemeldet) { if (a !== el && !a.paused) { try { a.pause(); } catch { /* rien */ } } }
  const r = el.play && el.play();
  return r && typeof r.then === "function" ? r.catch(() => {}) : Promise.resolve();
}
export function umschalten(el) { if (el.paused) return spielen(el); el.pause(); return Promise.resolve(); }

export function springen(el, anteil, dauerMs) {
  const d = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : (Number(dauerMs) || 0) / 1000;
  const a = Math.min(1, Math.max(0, Number(anteil) || 0));
  try { el.currentTime = a * d; } catch { /* pas encore chargé */ }
  return a * d;
}
export function naechsteGeschwindigkeit(v) {
  const i = GESCHWINDIGKEITEN.indexOf(v);
  return GESCHWINDIGKEITEN[(i + 1) % GESCHWINDIGKEITEN.length];
}
export function geschwindigkeitText(v) { return String(v).replace(".", ",") + "×"; }
