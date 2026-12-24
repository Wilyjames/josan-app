// ============================================================
//  ZIEL → PLAN · WIE ZULETZT GEBRAUCHT (ZWILLING-SMART-4, T6, 24.12.2026). PUR.
//  Ce que le chantier a VRAIMENT demandé la dernière fois qu'il a tourné : combien de personnes par Schicht ont été abgerechnet,
//  quels jours, à quelles heures. Lu dans les semaines déjà chargées, rien d'autre. Sert à corriger les hypothèses du plan suivant
//  (« 12 statt 10 Leute, wie zuletzt gebraucht »). Jamais une personne : seulement des nombres, des jours, des heures.
//  Décision COORD 24.12 : apprendre les hypothèses, pas de classement de personnes.
// ============================================================
import { isoWoche, plusTage } from "../v2/kern/index.js";
import { wocheEntpacken } from "../v2/ziel/lesen/wocheEntpacken.js";
import { montagVon } from "./uebernehmen.js";

const txt = (v) => (v == null ? "" : String(v)).trim(), L = (x) => (Array.isArray(x) ? x : []);
/** La valeur la plus fréquente ; à égalité, la plus grande (on ne propose pas moins que ce qui a été demandé). */
const haeufigste = (l, groesser = (a, b) => (a > b ? 1 : a < b ? -1 : 0)) => {
  const m = new Map(); for (const x of l) m.set(x, (m.get(x) || 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || groesser(b[0], a[0]))[0]?.[0] ?? null;
};

/**
 * @returns null (jamais tourné dans les semaines chargées) ou
 *          { montag, kw, personen, tage: [index], von, bis, schichten } de la DERNIÈRE semaine passée où ce chantier a des Schichten abgerechnet.
 */
export function gebrauchtAus(weeks, baustelle, heute) {
  const name = txt(baustelle); if (!name) return null;
  const wochen = L(weeks).map(wocheEntpacken).filter(Boolean).map((w) => ({ w, mo: montagVon(w) })).filter((x) => x.mo && x.mo < heute).sort((a, b) => b.mo.localeCompare(a.mo));
  for (const { w, mo } of wochen) {
    const jeTag = [];
    for (const b of L(w.blocks)) for (let d = 0; d < 7; d++) {
      if (txt(L(b && b.titles)[d]) !== name || plusTage(mo, d) >= heute) continue;
      const n = L(b.pers).filter((p) => txt(p && p.perDay && p.perDay[d] && p.perDay[d].abgerechnet)).length;
      if (n) jeTag.push({ d, n, uhr: txt(L(b.days)[d] && b.days[d].uhrzeit) });
    }
    if (!jeTag.length) continue;
    const uhr = haeufigste(jeTag.map((x) => x.uhr).filter((u) => /^\d{2}:\d{2}-\d{2}:\d{2}$/.test(u)));
    return { montag: mo, kw: isoWoche(mo).woche, personen: haeufigste(jeTag.map((x) => x.n)), tage: [...new Set(jeTag.map((x) => x.d))].sort((a, b) => a - b),
      von: uhr ? uhr.slice(0, 5) : null, bis: uhr ? uhr.slice(6) : null, schichten: jeTag.length };
  }
  return null;
}

/**
 * Le matériel que ce chantier a porté la dernière fois qu'il a tourné : par article, la quantité la plus fréquente par jour.
 * @returns null (jamais tourné, ou sans matériel) ou { montag, kw, artikel: [{ artikelId, name, menge, einheit }] } — jamais un destinataire.
 */
export function materialGebrauchtAus(weeks, baustelle, heute) {
  const g = gebrauchtAus(weeks, baustelle, heute); if (!g) return null;
  const w = L(weeks).map(wocheEntpacken).filter(Boolean).find((x) => montagVon(x) === g.montag), name = txt(baustelle), je = new Map();
  for (const b of L(w && w.blocks)) for (const m of L(b && b.mat)) {
    const d = Number(m && m.tag); if (!m || !txt(m.name) || !g.tage.includes(d) || txt(L(b.titles)[d]) !== name) continue;
    const k = txt(m.artikelId) || txt(m.name).toLowerCase(), e = je.get(k) || { artikelId: txt(m.artikelId), name: txt(m.name), einheit: txt(m.einheit), mengen: [] };
    e.mengen.push(txt(m.menge)); je.set(k, e);
  }
  const artikel = [...je.values()].map((e) => ({ artikelId: e.artikelId, name: e.name, einheit: e.einheit, menge: haeufigste(e.mengen, (a, b) => (Number(a) || 0) - (Number(b) || 0)) })).filter((a) => txt(a.menge)).sort((a, b) => a.name.localeCompare(b.name));
  return artikel.length ? { montag: g.montag, kw: g.kw, artikel } : null;
}

const TAG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
/** « Montag bis Donnerstag », « Montag, Mittwoch », « Montag ». */
export function tageText(idx) {
  const t = L(idx); if (!t.length) return "";
  const amStueck = t.every((d, i) => i === 0 || d === t[i - 1] + 1);
  return t.length > 2 && amStueck ? `${TAG[t[0]]} bis ${TAG[t[t.length - 1]]}` : t.map((d) => TAG[d]).join(", ");
}

/**
 * Les hypothèses corrigées par ce qui a tourné. `gesagt` : ce que la personne a dit elle-même (jamais écrasé) ; `plan` : ce que le plan lu donnerait.
 * @returns { team, tage, von, bis, gelernt: [{ feld, vorher, nachher, text, gilt }] } — `gilt` faux : dit, pas appliqué.
 */
export function hypothesenLernen(g, { gesagt = {}, plan = {} } = {}) {
  const aus = { personen: plan.personen ?? null, tage: plan.tage || null, von: plan.von || null, bis: plan.bis || null, gelernt: [] };
  if (!g) return aus;
  const wann = `KW ${g.kw}`;
  if (g.personen != null) {
    if (gesagt.personen != null) { if (gesagt.personen !== g.personen) aus.gelernt.push({ feld: "team", vorher: gesagt.personen, nachher: g.personen, gilt: false, text: `Zuletzt wirklich gebraucht: ${g.personen} Leute je Schicht (${wann}). Du hast ${gesagt.personen} gesagt, das gilt.` }); }
    else if (plan.personen !== g.personen) { aus.personen = g.personen; aus.gelernt.push({ feld: "team", vorher: plan.personen ?? null, nachher: g.personen, gilt: true, text: `Gelernt: ${g.personen}${plan.personen != null ? ` statt ${plan.personen}` : ""} Leute je Schicht, wie zuletzt gebraucht (${wann}).` }); }
  }
  if (g.tage.length && !gesagt.tage && String(g.tage) !== String(plan.tage || [])) { aus.tage = g.tage; aus.gelernt.push({ feld: "tage", vorher: plan.tage || null, nachher: g.tage, gilt: true, text: `Gelernt: ${tageText(g.tage)}${plan.tage ? ` statt ${tageText(plan.tage)}` : ""}, wie zuletzt gelaufen (${wann}).` }); }
  if (g.von && g.bis && !gesagt.zeit && (g.von !== plan.von || g.bis !== plan.bis)) { aus.von = g.von; aus.bis = g.bis; aus.gelernt.push({ feld: "zeit", vorher: plan.von ? `${plan.von}–${plan.bis}` : null, nachher: `${g.von}–${g.bis}`, gilt: true, text: `Gelernt: ${g.von}–${g.bis} Uhr${plan.von ? ` statt ${plan.von}–${plan.bis} Uhr` : ""}, wie zuletzt gelaufen (${wann}).` }); }
  return aus;
}
