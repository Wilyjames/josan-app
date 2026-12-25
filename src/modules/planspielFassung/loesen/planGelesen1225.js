// JUMEAU-1 (25.12.2026) · Après un appui réussi, l'app dit elle-même à la maison quelles semaines du plan ont changé, comme zwillingFolgen/inzwischen.js.
//   Sans cela, une sonnette manquée de la base laisse la ville sur l'ancien état (« Gelöst » en bas, « 22,5 Std. offen » en haut). Lecture seule : rien n'est écrit ici.
import { GELESEN } from "../../zwillingFolgen/inzwischen.js";
import { berlinTag } from "../../../lib/dates.js";
import { wochenTag } from "../direkt/profile/woche.js";

const TAG = /^\d{4}-\d\d-\d\d$/;
const montag = (tag) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
/** Les semaines du plan dont parlent ces choses : la date de la Schicht dans l'id (son lundi), sinon le jour de la chose ; « schicht:1-4 » seul est de la semaine en cours. Une autre chose sans jour n'en nomme aucune. */
export function planKeys(dinge, heute = berlinTag(new Date())) {
  const s = new Set(); for (const d of Array.isArray(dinge) ? dinge : []) { const m = /^(?:ohne-sakra|sakra|schicht|ln):(\d{4}-\d\d-\d\d):/.exec(String((d && d.id) || "")), t = m ? m[1] : d && TAG.test(d.tag || "") ? d.tag : /^(?:ohne-sakra|sakra|schicht|ln):\d+-\d/.test(String((d && d.id) || "")) ? heute : ""; if (t && !Number.isNaN(Date.parse(t))) s.add(`plan:week:${wochenTag(montag(t))}`); }
  return [...s];
}
export function planGelesen(keys, fenster = typeof window === "undefined" ? null : window) { if (!fenster || !keys || !keys.length) return; try { fenster.dispatchEvent(new CustomEvent(GELESEN, { detail: { keys } })); } catch { /* personne n'écoute */ } }
