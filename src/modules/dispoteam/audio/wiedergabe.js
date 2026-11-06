// ============================================================
//  06.11.2026 · DISPO-TEAM — LECTURE : UNE SEULE À LA FOIS DANS LE FIL.
//  Chaque élément <audio> (bulles ET lecteur de réécoute) s'inscrit ; dès
//  qu'il joue (événement « play », y compris par ses commandes natives),
//  les autres sont mis en pause. Sans React, testable avec un faux élément.
// ============================================================
export const GESCHWINDIGKEITEN = [1, 1.5, 2];
const angemeldet = new Set();
// L'ORDRE des départs. L'événement « play » part en file (tâche suivante) : deux play() dans la
// même tâche voyaient chacun l'autre jouer et se mettaient en pause mutuellement. Chaque départ
// reçoit donc un numéro AU MOMENT DE L'APPEL (play() est enveloppé à l'inscription) ; un départ par
// les commandes natives du navigateur (sans appel à play()) le reçoit à son événement. Le plus
// récent gagne, et un seul élément joue.
const stand = new WeakMap();   // el → { nr, perAufruf }
let zaehler = 0;

function andereAnhalten(el) {
  for (const a of angemeldet) { if (a !== el && !a.paused) { try { a.pause(); } catch { /* rien */ } } }
}
const nummer = (a) => (stand.get(a) || { nr: 0 }).nr;
export function anmelden(el) {
  if (!el) return () => {};
  const eigen = Object.prototype.hasOwnProperty.call(el, "play"), vorher = el.play;
  if (typeof vorher === "function") {
    el.play = function (...args) {
      stand.set(el, { nr: ++zaehler, perAufruf: true });
      const r = vorher.apply(el, args);
      // play() refusé (autoplay, iOS hors geste) : aucun événement « play » ne viendra consommer ce
      // numéro — on le libère, pour qu'une reprise native plus tard soit numérotée à son événement.
      if (r && typeof r.catch === "function") r.catch(() => { const s = stand.get(el); if (s && el.paused) s.perAufruf = false; });
      return r;
    };
  }
  const beimSpielen = () => {
    const s = stand.get(el);
    if (!s || !s.perAufruf) stand.set(el, { nr: ++zaehler, perAufruf: false });   // commande native : départ maintenant
    else s.perAufruf = false;
    if (el.paused) return;
    const meins = nummer(el);
    for (const a of angemeldet) {
      if (a !== el && !a.paused && nummer(a) > meins) { try { el.pause(); } catch { /* rien */ } return; }   // un plus récent joue : je cède
    }
    andereAnhalten(el);
  };
  angemeldet.add(el);
  if (el.addEventListener) el.addEventListener("play", beimSpielen);
  return () => {
    angemeldet.delete(el);
    if (el.removeEventListener) el.removeEventListener("play", beimSpielen);
    if (typeof vorher === "function") { if (eigen) el.play = vorher; else delete el.play; }
    stand.delete(el);   // réinscrit plus tard : aucun numéro périmé
  };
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
export function geschwindigkeitSetzen(el, v) { if (el) { try { el.playbackRate = v; } catch { /* rien */ } } }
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
