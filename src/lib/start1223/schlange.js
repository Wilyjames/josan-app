// Z4 · 23.12.2026 — la file d'attente des calculs « après l'écran » (perf:app_start_spaeter_1223). Pure : ni React ni réseau. Voir spaeter.js.
import { schalterAn } from "../schalterKarte.js";

export const SPAETER_SCHALTER = "perf:app_start_spaeter_1223";
export const TRANCHE_MS = 30;
export const spaeterAn = () => { try { return schalterAn(SPAETER_SCHALTER) === true; } catch { return false; } };

const istGenerator = (x) => !!x && typeof x.next === "function" && typeof x[Symbol.iterator] === "function";
/** Le calcul entier, d'un trait. */
export function zuEnde(rechnen) {
  const r = rechnen(); if (!istGenerator(r)) return r;
  let s = r.next(); while (!s.done) s = r.next();
  return s.value;
}

const SCHLANGE = []; const FERTIG = []; let geplant = false, zuletzt = -Infinity;
const jetzt = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
function planen() {
  if (geplant) return; geplant = true;
  const los = () => { geplant = false; tranche(); };
  if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") window.requestIdleCallback(los, { timeout: 400 });
  else setTimeout(los, 0);
}
function tranche() {
  const bis = jetzt() + TRANCHE_MS;
  while (SCHLANGE.length && jetzt() < bis) {
    const a = SCHLANGE[0];
    if (a.ab) { SCHLANGE.shift(); continue; }
    try {
      if (!a.lauf) { const r = a.rechnen(); if (istGenerator(r)) a.lauf = r; else { SCHLANGE.shift(); FERTIG.push([a, r]); } }
      else { const s = a.lauf.next(); if (s.done) { SCHLANGE.shift(); FERTIG.push([a, s.value]); } }
    } catch (e) { SCHLANGE.shift(); FERTIG.push([a, undefined, e]); }
  }
  if (SCHLANGE.length) { planen(); return; }
  zuletzt = jetzt();
  for (const [a, wert, fehler] of FERTIG.splice(0)) if (!a.ab) a.melden(wert, fehler);   // tous ensemble : un seul nouveau rendu
}
/** Un calcul attend encore, ou vient d'être remis (le rendu qui le lit suit) : la publication de la file (zwillingZustand) attend, sinon
 *  elle partirait sans lui et la suivante ne vient qu'une minute plus tard. Clé AUS : rien n'est jamais rangé, toujours faux. */
export const NACHLAUF_MS = 300;
export const spaeterOffen = () => FERTIG.length > 0 || SCHLANGE.some((a) => !a.ab) || jetzt() - zuletzt < NACHLAUF_MS;
/** Range un calcul ; rend l'annulation. */
export function einreihen(rechnen, melden) {
  const a = { rechnen, melden, lauf: null, ab: false };
  SCHLANGE.push(a); planen();
  return () => { a.ab = true; };
}
