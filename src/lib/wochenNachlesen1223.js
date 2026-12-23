// ============================================================
//  K11 · 23.12.2026 — VIELE WOCHEN NACHLESEN HEISST : IN GRUPPEN. Clé perf:wochen_nachlesen_1223 (AUS par défaut).
//
//  Mesuré au banc (26 semaines, téléphone d'un Mitarbeiter) : après 70 s de coupure, les semaines que le tour de sécurité n'a pas pu
//  lire repartent une par une, en deux appels chacune : 53 appels en 0,6 s. Quarante appareils : environ 2 000 à la fois, au moment
//  où le serveur revient.
//
//  AN : dès GRUPPE_AB semaines, elles se lisent par vingt (wochenLesen, la lecture du démarrage), et la lecture isolée de leur copie
//  tombe : la relecture de l'écran la fait déjà. Une vague qui tombe → semaine par semaine, comme avant : une semaine illisible
//  n'arrête pas les autres. Les gardes de la frappe et de l'ordre des réponses ne changent pas (App.jsx).
//  Fiche : docs/schalter/perf-wochen-nachlesen-1223.md
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const WOCHEN_NACHLESEN_SCHALTER = "perf:wochen_nachlesen_1223";
export const GRUPPE_AB = 4, GRUPPE = 20;
export const wochenNachlesenAn = () => { try { return schalterAn(WOCHEN_NACHLESEN_SCHALTER) === true; } catch { return false; } };
const istWoche = (k) => /^plan:week:/.test(k);   // un motif, pas un texte : ce module ne LIT pas ces clés (echtzeit-karte.mjs)

const FERTIG = new Map();
/** readWeek({ basis:false }) prend ce que la vague vient de lire, une seule fois ; sinon `null` et il lit lui-même. */
export function vorgelesen(tag) { if (!FERTIG.has(tag)) return null; const w = FERTIG.get(tag); FERTIG.delete(tag); return { w }; }

/**
 * App.jsx, avant de relire `tag` : rend l'instant où sa lecture est partie. Trop peu de semaines, ou clé AUS : maintenant, et rien n'est lu ici.
 * `lesen(tags)` = wochenLesen(tags, { basis:false, werfen:true }) ; `tippt(tag)` : une semaine en cours de frappe ne part pas.
 */
export function wochenVorleser(tags, { lesen, tippt = () => false, jetzt = () => Date.now() } = {}) {
  if (!Array.isArray(tags) || tags.length < GRUPPE_AB || !wochenNachlesenAn()) return () => jetzt();
  const stand = new Map();   // tag → { am, w } ou null (lue seule)
  return async (tag) => {
    if (!stand.has(tag)) {
      const teil = tags.slice(tags.indexOf(tag)).filter((t) => t === tag || !tippt(t)).slice(0, GRUPPE), am = jetzt();
      let l = null; try { l = await lesen(teil); } catch { l = null; }
      const ok = Array.isArray(l) && l.length === teil.length;
      teil.forEach((t, i) => stand.set(t, ok && l[i] !== undefined ? { am, w: l[i] } : null));
    }
    const s = stand.get(tag); if (!s) return jetzt();
    FERTIG.set(tag, s.w); return s.am;
  };
}

/** leseFehlerErneut : les semaines que la relecture de l'écran lira de toute façon en vagues, donc pas une par une d'abord. */
export const spaeterInGruppen = (keys, relesenDa) => { const w = relesenDa && wochenNachlesenAn() ? keys.filter(istWoche) : []; return new Set(w.length >= GRUPPE_AB ? w : []); };
/** Pour les bancs. */
export const _vorgelesenLeeren = () => FERTIG.clear();
