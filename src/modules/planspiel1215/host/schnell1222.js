// ============================================================
//  C2-VITESSE · 22.12.2026 — perf:planspiel_schnell_1222 : la ville du Planspiel lit PLUS VITE, les mêmes données.
//  Mesuré (h92, banc scripts/c2-vitesse-ps, semaine complète d'ABNAHME) : la ville est peinte en ≈ 0,5 s, ses lectures finissent
//  à 3,3–4,7 s. appDatenLaden attendait la première vague, PUIS une par une : autopilot_stufen_lesen, le Stamm de
//  « Einstellen », le fil « Seit », les noms des Baustellen, les Stammdaten des intérieurs. Et le Steuerpult demandait une
//  2e fois netz_zwilling_verlauf(28), la lecture la plus lourde, pendant que la ville l'attendait encore.
//  AN :
//   ① vorabStarten : ces lectures partent AVEC la première vague ; appDatenLaden les reprend à leur place (vorabNehmen) ;
//   ② teilen : une même lecture EN VOL est attendue par les deux demandeurs (chacun sa copie) ; finie, elle n'est plus partagée ;
//   ③ la ville (p3-karte.js#takt) lit toutes les positions des points AVANT d'écrire (window.PL_SCHNELL_1222).
//  Les mêmes fonctions, les mêmes droits, les mêmes arguments. Une erreur n'est jamais partagée ni gardée : le demandeur relit.
//  AUS (défaut) : vorabStarten → null, vorabNehmen et teilen appellent fn() : l'ordre d'hier.
// ============================================================
import { perfSchalterAn } from "../../../lib/imLeerlauf.js";

export const PLANSPIEL_SCHNELL_SCHALTER = "perf:planspiel_schnell_1222";
let forciert = null;
/** Banc seulement : true/false force, null rend la main à la carte des clés. */
export function schnellSetzen(an) { forciert = an == null ? null : !!an; }
export const schnellAn = () => (forciert !== null ? forciert : perfSchalterAn(PLANSPIEL_SCHNELL_SCHALTER));
if (typeof window !== "undefined") window.PL_SCHNELL_1222 = schnellAn;

/** ① Lance les lectures d'après ({ nom: fn }) tout de suite. AUS : null. Une valeur `null`/`false` à la place de fn = pas à lire. */
export function vorabStarten(lesungen) {
  if (!schnellAn()) return null;
  const aus = new Map();
  for (const [nom, fn] of Object.entries(lesungen || {})) {
    if (typeof fn !== "function") continue;
    const p = Promise.resolve().then(fn); p.catch(() => {});
    aus.set(nom, p);
  }
  return aus;
}
/** La lecture `nom` partie d'avance (une seule fois), sinon fn(). Tombée : fn(), relue pour soi. */
export async function vorabNehmen(vorab, nom, fn, gut = null) {
  const p = vorab ? vorab.get(nom) : null;
  if (!p) return fn();
  vorab.delete(nom);
  let w; try { w = await p; } catch { return fn(); }
  return gut && !gut(w) ? fn() : w;   // réponse d'avance inutilisable (vide, refusée) : relue à sa place d'hier
}
/** Pour leitstandLesen (`vorziehen`) : { nehmen(nom, fn, gut) }. AUS : null. */
export function leitstandVorziehen(lesungen) {
  const v = vorabStarten(lesungen);
  return v ? { nehmen: (nom, fn, gut) => vorabNehmen(v, nom, fn, gut) } : null;
}

const kopie = (v) => (v == null || typeof v !== "object" ? v : typeof structuredClone === "function" ? structuredClone(v) : JSON.parse(JSON.stringify(v)));
const imFlug = new Map();   // nom → { wer, p }
/** ② Une même lecture en vol, pour le même compte : attendue ensemble. Finie ou tombée : oubliée. */
export function teilen(nom, wer, fn) {
  if (!schnellAn()) return fn();
  const e = imFlug.get(nom);
  if (e && e.wer === wer) return e.p.then(kopie, () => fn());
  const p = Promise.resolve().then(fn);
  const neu = { wer, p }; imFlug.set(nom, neu);
  const weg = () => { if (imFlug.get(nom) === neu) imFlug.delete(nom); };
  p.then(weg, weg);
  return p;
}
/** Le compte de la session (window.storage.kontoId, src/supabase.js) : une lecture en vol ne sert jamais un autre compte. */
export const werLiest = () => { try { return window.storage.kontoId() || null; } catch { return null; } };
