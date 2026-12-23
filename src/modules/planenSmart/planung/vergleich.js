// S6-PLANEN (V5 §7.4.5) — comparer : la charge du MOIS (pas seulement de la semaine) et les variantes gardées. PUR, sauf la petite mémoire de session.
// `monatsMinuten` est la carte que le classement lit déjà (App `monthH`) : tous les mois que touche la semaine affichée, sous le nom normalisé.
import { namensSchluessel } from "../../../lib/format.js";
import { fairness } from "../../../lib/planung/wochenLots.js";
import { dayDate, monthKey } from "../../../lib/dates.js";

export function monatsLast({ week = null, vorschlag = null, monatsMinuten = null } = {}) {
  const f = fairness({ week, vorschlag });
  if (!f.gemessen || !monatsMinuten || !Object.keys(monatsMinuten).length) return null;
  const personen = f.personen.map((p) => { const vorher = +monatsMinuten[namensSchluessel(p.name)] || 0; return { name: p.name, vorher, nachher: vorher + (p.nachher - p.vorher) }; });
  if (personen.length < 2) return null;
  const rand = (k) => { const s = [...personen].sort((a, b) => a[k] - b[k] || a.name.localeCompare(b.name)), min = s[0], max = s[s.length - 1]; return { min: { name: min.name, minuten: min[k] }, max: { name: max.name, minuten: max[k] }, spanne: max[k] - min[k] }; };
  const monate = [...new Set([monthKey(dayDate(week.monday, 0)), monthKey(dayDate(week.monday, 6))])];
  return { monate, vorher: rand("vorher"), nachher: rand("nachher"), personen: personen.length };
}

/** L'empreinte du plan : un plan changé depuis rend les chiffres gardés vieux, et l'écran le dit. */
export const planAbdruck = (week) => JSON.stringify(((week && week.blocks) || []).map((b) => [b && b.titles, ((b && b.days) || []).map((d) => [d && d.uhrzeit, d && d.status]), ((b && b.pers) || []).map((p) => ((p && p.perDay) || []).map((z) => [z && z.funktion, z && z.gemeldet, z && z.abgerechnet]))]));
const MERKEN_MAX = 4, gemerkt = new Map();
export const gemerkteVarianten = (tag) => gemerkt.get(tag) || [];
export function varianteMerken(week, x, jetztMs) {
  const alt = gemerkteVarianten(week.tag), id = `${x.strategie}|${jetztMs}`;
  gemerkt.set(week.tag, [{ id, strategie: x.strategie, zahlen: x.zahlen, machbar: !!x.vorschlag.machbarGelesen, um: jetztMs, abdruck: planAbdruck(week) }, ...alt].slice(0, MERKEN_MAX));
  return gemerkteVarianten(week.tag);
}
export function varianteVergessen(tag, id) { gemerkt.set(tag, gemerkteVarianten(tag).filter((x) => x.id !== id)); return gemerkteVarianten(tag); }
