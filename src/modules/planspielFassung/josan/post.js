// ============================================================
//  JOSAN UND ZWILLING, EIN KOPF · DIE POST ZWISCHEN BEIDEN (S7-EINS, 23.12.2026) — en mémoire, une fois, peu de temps. Aucun stockage.
//   · ville → Josan : le cas ouvert quand la personne a touché « Frage an Josan » (josan-frage porte `fall`) ;
//   · Josan → ville : ce que la ville doit ouvrir. anschluss.js l'envoie quand la page est là.
// ============================================================
import { dossierAn, dossierRein, DOSSIER_FRIST_MS } from "./dossierPost.js"
import { sacheRein } from "../../../lib/vierApps/sache.js"
export const FALL_FRIST_MS = 10 * 60000, ZIEL_FRIST_MS = 90000, ZIEL_ART = 'josan-ziel', ZIEL_DA = 'josan-ziel-da'
const T = (x, n) => (typeof x === 'string' && x.trim() && x.length <= n ? x.trim() : null)
let fall = null, ziel = null

/** Un cas nommé par la page : { id, titel }, ou null (jamais autre chose que deux textes courts). */
export function fallAus(d) { const f = d && d.fall, id = f && typeof f === 'object' && typeof f.id === 'string' && /^[a-z0-9][a-z0-9._:-]{0,119}$/i.test(f.id) ? f.id : null; return id ? { id, titel: T(f.titel, 200) || '' } : null }
export function fallLegen(f, jetzt = Date.now()) { fall = f ? { f, seit: jetzt, neu: true } : null }
/** Le cas apporté ; il reste pour la conversation qui suit, dix minutes au plus. */
export function fallNehmen(jetzt = Date.now()) { if (fall && jetzt - fall.seit > FALL_FRIST_MS) fall = null; return fall ? fall.f : null }
/** Le cas apporté, pour la première question seulement : la réponse en parle une fois, pas à chaque phrase qui suit. */
export function fallZeigen(jetzt = Date.now()) { const f = fallNehmen(jetzt); if (!f || !fall.neu) return null; fall.neu = false; return f }

/** Ce que la ville sait ouvrir : { fall, zeig? } | { ausfall: { wie, name } } | { haus, raum? } | { modus: 'simulation' } (le bouton « Simulation » de « Start », 24.12. ; une page plus ancienne l'accuse et reste sur « Jetzt »). Autre chose : null. */
export function zielRein(z) {
  if (!z || typeof z !== 'object') return null
  if (z.dossier) { const d = dossierAn() ? dossierRein(z.dossier) : null; return d ? { dossier: d } : null }   // le même dossier que Smart et Wily (dossierPost.js)
  if (z.sache) { const s = sacheRein(z.sache), haus = typeof z.haus === 'string' && /^[a-z0-9._]{1,40}$/i.test(z.haus) ? z.haus : null; return s ? { sache: s, ...(haus ? { haus } : {}), ...(['smart', 'team', 'wily'].includes(z.von) ? { von: z.von } : {}) } : null }   // SMART-3 26.12 (zwilling:vier_apps_1226) : dieselbe Sache, derselbe Tag ; eine Seite, die `sache` noch nicht kennt, öffnet ihr Haus
  const f = fallAus({ fall: { id: z.fall } }); if (f) return { fall: f.id, ...(z.zeig === true ? { zeig: true } : {}) }   // zeig (stadtSprechen, T1) : la ville montre aussi la chaîne de ce qui en dépend
  if (z.ausfall && ['person', 'fahrzeug'].includes(z.ausfall.wie) && T(z.ausfall.name, 200)) return { ausfall: { wie: z.ausfall.wie, name: T(z.ausfall.name, 200) } }
  if (z.modus === 'simulation') return { modus: 'simulation' }
  if (Number.isInteger(z.motor) && z.motor >= 0 && z.motor <= 8) return { motor: z.motor }   // un des neuf moteurs (motorNamen1225.js)
  return typeof z.haus === 'string' && /^[a-z0-9._]{1,40}$/i.test(z.haus) ? { haus: z.haus, ...(T(z.raum, 80) ? { raum: T(z.raum, 80) } : {}) } : null
}
export function zielLegen(z, jetzt = Date.now()) { const r = zielRein(z); ziel = r ? { z: r, seit: jetzt } : null; return !!r }
export function zielSehen(jetzt = Date.now()) {
  if (ziel && ziel.z.dossier) return jetzt - ziel.seit > DOSSIER_FRIST_MS ? { ...ziel.z, spaet: true } : ziel.z   // un dossier ne se perd jamais en silence : trop vieux, la ville le propose au lieu de l'ouvrir
  if (ziel && jetzt - ziel.seit > ZIEL_FRIST_MS) ziel = null; return ziel ? ziel.z : null
}
/** La Machbarkeit et la limite, calculées pendant que la ville se charge : elles rejoignent CE dossier s'il n'est pas encore parti. */
export function dossierNachtragen(id, mehr) { const d = ziel && ziel.z.dossier; if (!d || d.id !== id) return false; const neu = dossierRein({ ...d, ...mehr }); if (!neu) return false; ziel = { ...ziel, z: { ...ziel.z, dossier: neu } }; return true; }
export function zielErledigt() { ziel = null }

// « MACH DAS » DANS LA VILLE (T1, 24.12.2026, clé josan:loesung_knopf_1224) : Wily y a proposé un ordre (« Ja, … ») ; le oui tapé dans sa fenêtre pose tout de suite la carte
// de CET ordre dans l'assistant. La carte attend encore son propre « Ja » : rien n'est écrit d'ici. Une autre phrase remplit le champ, comme avant.
const VORSCHLAG_MS = 10 * 60000, OUI = /^(?:ja|jawohl|jep|ja bitte|ja gerne?|gerne?|ok|okay|(?:(?:ja|ok|okay) )?mach(?: das| es)?(?: bitte)?|genau|passt|einverstanden)$/iu;
const rein = (t) => String(t || "").replace(/\s*,\s*/g, " ").replace(/\s+/g, " ").trim().replace(/[.!]+$/, "");
export const istOui = (t) => OUI.test(rein(t));
let vorschlag = null;
/** La réponse que la ville vient de recevoir : son premier « Ja, … », ou plus rien. */
export function vorschlagMerken(antwort, jetzt = Date.now()) { const v = ((antwort && antwort.fragen) || []).find((f) => f && /^Ja\b/u.test(f.text) && f.frage); vorschlag = v ? { satz: v.frage, seit: jetzt } : null; }
/** L'ordre que cette phrase accepte, ou "" ; il ne sert qu'une fois. */
export function vorschlagNehmen(text, jetzt = Date.now()) {
  const v = vorschlag, k = rein(text); if (!v || jetzt - v.seit > VORSCHLAG_MS || !(k === v.satz || OUI.test(k))) return "";
  vorschlag = null; return v.satz;
}
