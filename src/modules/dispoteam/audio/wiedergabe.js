// ============================================================
//  06.11.2026 · DISPO-TEAM — LECTURE : UNE SEULE À LA FOIS DANS LE FIL.
//  Chaque élément <audio> (bulles ET lecteur de réécoute) s'inscrit ; dès
//  qu'il joue (événement « play », y compris par ses commandes natives),
//  les autres sont mis en pause. Sans React, testable avec un faux élément.
// ============================================================
export const GESCHWINDIGKEITEN = [1, 1.5, 2];
const angemeldet = new Set();

function andereAnhalten(el) {
  for (const a of angemeldet) { if (a !== el && !a.paused) { try { a.pause(); } catch { /* rien */ } } }
}
export function anmelden(el) {
  if (!el) return () => {};
  const beimSpielen = () => andereAnhalten(el);
  angemeldet.add(el);
  if (el.addEventListener) el.addEventListener("play", beimSpielen);
  return () => { angemeldet.delete(el); if (el.removeEventListener) el.removeEventListener("play", beimSpielen); };
}
export function istAngemeldet(el) { return angemeldet.has(el); }

export function spielen(el) {
  andereAnhalten(el);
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

// La bulle branchée sur son élément : inscription, écouteurs, vitesse.
// Rend la fonction de démontage (tout retiré, élément en pause).
export function blaseVerbinden(el, { tempo = 1, onSpielt, onPosition, onFehler } = {}) {
  if (!el) return () => {};
  const ab = anmelden(el);
  try { el.playbackRate = tempo; } catch { /* rien */ }
  const an = () => onSpielt && onSpielt(true), aus = () => onSpielt && onSpielt(false);
  const zeit = () => onPosition && onPosition(Math.round((el.currentTime || 0) * 1000));
  const ende = () => { aus(); onPosition && onPosition(0); };
  const fehler = () => onFehler && onFehler();
  const paare = [["play", an], ["pause", aus], ["timeupdate", zeit], ["ended", ende], ["error", fehler]];
  for (const [n, f] of paare) el.addEventListener(n, f);
  return () => { ab(); try { el.pause(); } catch { /* rien */ } for (const [n, f] of paare) el.removeEventListener(n, f); };
}
