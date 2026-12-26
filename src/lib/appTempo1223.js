// ============================================================
//  C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 : au téléphone, les chiffres de la Lage d'abord, le reste juste après.
//  Mesuré (h96c, banc scripts/c2-vitesse/start-telefon.mjs, 360×780, processeur ×4, clés de la prod) : l'app est visible à 3,3 s,
//  les chiffres de la Lage à 18,2 s. Entre les deux, toute la page (33 000 points de haut) est montée et calculée en même temps, et
//  les lectures du Leitstand attendent l'une derrière l'autre.
//  Clé CLIENT (perfSchalterAn, seul « an » allume). Fiche : docs/schalter/perf-app-tempo-1223.md. AUS (défaut) : l'ordre d'hier.
//  AN : ce qui est SOUS les chiffres se monte dès qu'ils sont là, une pièce par tâche (jamais tout d'un bloc) ; un premier
//  geste de la personne (défiler, toucher, clavier) ou HOECHSTENS_MS les fait monter sans attendre. Rien n'est retiré.
// ============================================================
import { perfSchalterAn } from "./imLeerlauf.js"; import { lageZeigt } from "./nachDerLage.js";

export const APP_TEMPO_SCHALTER = "perf:app_tempo_1223";
export const HOECHSTENS_MS = 9000;
const EREIGNISSE = ["scroll", "wheel", "pointerdown", "keydown", "touchstart"];
export const appTempoAn = () => perfSchalterAn(APP_TEMPO_SCHALTER) === true;

let offen = false, laeuft = false, lauscht = false, uhr = 0; const reihe = [];
const fenster = () => (typeof window !== "undefined" ? window : null);
// une pièce, puis la main au navigateur : il peint et répond au doigt avant la suivante
function weiter() {
  const f = reihe.shift(); if (!f) { laeuft = false; return; }
  try { f(); } catch { /* une pièce ne retient pas les suivantes */ }
  setTimeout(weiter, 0);
}
function los() { offen = true; if (uhr) { clearTimeout(uhr); uhr = 0; } const w = fenster(); if (lauscht && w) for (const e of EREIGNISSE) w.removeEventListener(e, los, true); lauscht = false; if (!laeuft) { laeuft = true; setTimeout(weiter, 0); } }

/** Les chiffres sont là (Leitstand, à sa première lecture) : l'image d'abord, la suite après. */
export function zahlenDa() { lageZeigt(); if (offen) return; const w = fenster(); if (w && typeof w.requestAnimationFrame === "function") w.requestAnimationFrame(() => setTimeout(los, 0)); else los(); }
/** Déjà ouvert (chiffres montrés une fois dans cette session) ? */
export const istOffen = () => offen;
/** `f` après les chiffres, à son tour ; rend l'arrêt. */
export function nachZahlen(f) {
  reihe.push(f);
  if (offen) { if (!laeuft) { laeuft = true; setTimeout(weiter, 0); } } else {
    const w = fenster(); if (!uhr) uhr = setTimeout(los, HOECHSTENS_MS);
    if (!lauscht && w) { lauscht = true; for (const e of EREIGNISSE) w.addEventListener(e, los, { capture: true, passive: true }); }
  }
  return () => { const i = reihe.indexOf(f); if (i >= 0) reihe.splice(i, 1); };
}
/** Pour les bancs. */
export function _tempoVergessen() { offen = false; laeuft = false; reihe.length = 0; if (uhr) clearTimeout(uhr); uhr = 0; const w = fenster(); if (lauscht && w) for (const e of EREIGNISSE) w.removeEventListener(e, los, true); lauscht = false; }
