// PLANSPIEL 1222 · wenn/frisch.js — la simulation part du plan de MAINTENANT : relu à l'ouverture (au plus une fois par minute), après un « Übernehmen »,
// et quand la ville vient de lire une semaine différente. Lecture pure (v2/anschluss/wocheSelbst1221.js) ; un échec ne change rien.
import { appStand } from "../../../../v2/anschluss/appStand.js";
import { wocheFrisch } from "../../../../v2/anschluss/wocheSelbst1221.js";
import { beiLesung } from "../bild/lesung.js";

export const ALTER_MS = 60000;
/** La ville (app._q.leitstand.weeks) et l'état partagé disent-ils la même semaine ? null = pas comparable. */
export function wocheAnders(stadt, stand) {
  if (!Array.isArray(stadt) || !stand || !Array.isArray(stand.weeks)) return null;
  const je = new Map(stand.weeks.map((w) => [w && w.tag, w])); let verglichen = 0;
  for (const w of stadt) { const x = w && je.get(w.tag); if (!x) continue; verglichen += 1; if (x !== w && JSON.stringify(x.blocks) !== JSON.stringify(w.blocks)) return true; }
  return verglichen ? false : null;
}
let zuletzt = -Infinity;
/** `sofort` : le plan vient d'être changé. Relit le plan, puis Fuhrpark, Unterkünfte et Material. */
export async function frischHolen({ sofort = false, jetzt = Date.now(), plan = wocheFrisch, rest = () => import("../../../../v2/anschluss/QuellenBand.jsx").then((m) => m.zusatzAnstossen({ sofort: true })) } = {}) {
  if (!sofort && jetzt - zuletzt < ALTER_MS) return false;
  zuletzt = jetzt;
  const [a] = await Promise.all([Promise.resolve(plan()).catch(() => false), Promise.resolve().then(rest).catch(() => null)]);
  return a === true;
}
/** Tant que « Wenn? » est ouvert. → fonction d'arrêt. */
export function frischHalten(app) {
  let vor = app._q && app._q.leitstand ? app._q.leitstand.weeks : null; frischHolen();
  return beiLesung(() => { const w = app._q && app._q.leitstand ? app._q.leitstand.weeks : null; if (w === vor) return; vor = w; if (wocheAnders(w, appStand())) frischHolen({ sofort: true }); });
}
export function _frischLeeren() { zuletzt = -Infinity; }
