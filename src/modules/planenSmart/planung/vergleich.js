// S6-PLANEN (V5 §7.4.5) — comparer : la charge du MOIS (pas seulement de la semaine) et les variantes gardées. PUR, sauf la mémoire de cet appareil.
// `monatsMinuten` est la carte que le classement lit déjà (App `monthH`) : tous les mois que touche la semaine affichée, sous le nom normalisé.
import { namensSchluessel } from "../../../lib/format.js";
import { fairness } from "../../../lib/planung/wochenLots.js";
import { dayDate, monthKey } from "../../../lib/dates.js";
import { anzeigeStand, anzeigeSchreiben } from "../../../lib/geraete-konto.js";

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
const plan = (week) => JSON.stringify(((week && week.blocks) || []).map((b) => [b && b.titles, ((b && b.days) || []).map((d) => [d && d.uhrzeit, d && d.status]), ((b && b.pers) || []).map((p) => ((p && p.perDay) || []).map((z) => [z && z.funktion, z && z.gemeldet, z && z.abgerechnet]))]));
/** Une empreinte courte (FNV-1a) et non le plan : ce qui reste sur l'appareil ne porte aucun nom. */
export const planAbdruck = (week) => { let h = 0x811c9dc5; for (const c of plan(week)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
// A1 SMART (24.12.2026) — « garder les variantes » : rangées par compte sur cet appareil (lib/geraete-konto.js), elles survivent à la fermeture de l'app.
// Des nombres seulement : ni nom, ni montant. Sans magasin (navigation privée, banc) : la mémoire de session, comme avant.
const MERKEN_MAX = 4, WOCHEN_MAX = 8, FELD = "planVarianten", gemerkt = new Map();
const magasin = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const heil = (x) => !!x && typeof x === "object" && typeof x.id === "string" && !!x.zahlen && typeof x.zahlen === "object" && Number.isFinite(x.um);
function alles() { const m = magasin(); if (!m) return null; const o = anzeigeStand(m)[FELD]; return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }
export const gemerkteVarianten = (tag) => { const o = alles(), l = o && o[tag]; return gemerkt.get(tag) || (Array.isArray(l) ? l.filter(heil) : []); };
/** → vrai si l'appareil l'a gardée ; faux : seulement jusqu'à la fermeture. */
export const variantenBleiben = (tag) => { const o = alles(); return !gemerkt.has(tag) && !!(o && Array.isArray(o[tag])); };
function ablegen(tag, liste) {
  const m = magasin(), ok = !!m && anzeigeSchreiben(m, (o) => {
    const alt = o[FELD] && typeof o[FELD] === "object" && !Array.isArray(o[FELD]) ? { ...o[FELD] } : {}; delete alt[tag]; if (liste.length) { alt[tag] = liste; }
    const tags = Object.keys(alt); for (const t of tags.slice(0, Math.max(0, tags.length - WOCHEN_MAX))) delete alt[t];
    return { ...o, [FELD]: alt };
  });
  if (ok) gemerkt.delete(tag); else gemerkt.set(tag, liste);
}
export function varianteMerken(week, x, jetztMs) {
  const alt = gemerkteVarianten(week.tag), id = `${x.strategie}|${jetztMs}`;
  ablegen(week.tag, [{ id, strategie: x.strategie, zahlen: x.zahlen, machbar: !!x.vorschlag.machbarGelesen, um: jetztMs, abdruck: planAbdruck(week) }, ...alt].slice(0, MERKEN_MAX));
  return gemerkteVarianten(week.tag);
}
export function varianteVergessen(tag, id) { ablegen(tag, gemerkteVarianten(tag).filter((x) => x.id !== id)); return gemerkteVarianten(tag); }
