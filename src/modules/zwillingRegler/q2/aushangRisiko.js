// ============================================================
//  Z1 · Q2 (13.12.2026) — concept ch. 6, LN & Projekte « Anschläge : qui n'a pas lu, et quelles Schichten cela met en
//  risque » ; Terrain « ce qui n'est pas lu devient une condition rouge visible au bureau avant la Schicht »
//  (clé zwilling:q2_konzept_1213).
//  Pur (sauf `planFuerAushang`, la lecture du plan). Pour un Aushang en vigueur : chaque Mitarbeiter VISÉ qui n'a pas
//  signé (la liste vient de `offeneLeser`, logic.js — une seule règle de « qui doit lire ») et ses Schichten PLANIFIÉES
//  à venir, de aujourd'hui jusqu'à la fin de validité de l'Aushang, au plus 14 jours. Rien n'est bloqué, rien n'est écrit :
//  c'est une lecture qui dit de quoi prévenir, avant la Schicht.
// ============================================================
import { geplanteSchicht } from "../../../lib/woche.js"; import { weekEinsaetzeLage as weekEinsaetze } from "../../../lib/weekEinsaetzeLage.js";   // fix:v2_lage_schnell3_1220 (AUS : weekEinsaetze de woche.js)
import { dayDate, isoDay } from "../../../lib/dates.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const HORIZONT_TAGE = 14;

/** La fenêtre : [heute, min(gueltigBis, heute + 13)]. `gueltigBis` en « YYYY-MM-DD » (ou vide). */
export function risikoFenster(heute, gueltigBis = "") {
  const von = txt(heute).slice(0, 10);
  const max = plusTage(von, HORIZONT_TAGE - 1);
  const g = txt(gueltigBis).slice(0, 10);
  return { von, bis: /^\d{4}-\d{2}-\d{2}$/.test(g) && g < max ? g : max };
}

/**
 * @param offene  sortie de `offeneLeser` : [{ art: "ma"|"dispo", id, name }]
 * @param weeks   semaines du plan
 * @param fenster { von, bis } (jours ISO)
 * @returns { personen: [{ id, name, schichten: [{ iso, baustelle }] }], schichten, erste }
 *   personen : seulement les Mitarbeiter non signés qui ont au moins une Schicht dans la fenêtre, la plus proche d'abord ;
 *   schichten : leur total ; erste : le jour de la plus proche (null si aucune).
 */
export function schichtenInGefahr(offene = [], weeks = [], { von, bis } = {}) {
  const ma = (Array.isArray(offene) ? offene : []).filter((p) => p && p.art === "ma");
  if (!ma.length || !von || !bis) return { personen: [], schichten: 0, erste: null };
  const nachId = new Map(), nachName = new Map();
  for (const p of ma) { if (txt(p.id)) nachId.set(txt(p.id), p); if (norm(p.name)) nachName.set(norm(p.name), p); }
  const je = new Map();
  const gesehen = new Set();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday) continue;
    for (const e of weekEinsaetze(w)) {
      if (!geplanteSchicht(e) || txt(e.status) === "Storniert") continue;
      const d = dayDate(w.monday, e.tag);
      const iso = d ? isoDay(d) : "";
      if (!iso || iso < von || iso > bis) continue;
      const p = (txt(e.maId) && nachId.get(txt(e.maId))) || nachName.get(norm(e.name));
      if (!p) continue;
      const k = `${txt(p.id) || norm(p.name)}|${iso}|${txt(e.baustelle)}`;
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      const key = txt(p.id) || norm(p.name);
      if (!je.has(key)) je.set(key, { id: txt(p.id), name: txt(p.name), schichten: [] });
      je.get(key).schichten.push({ iso, baustelle: txt(e.baustelle) || "—" });
    }
  }
  const personen = [...je.values()].map((p) => ({ ...p, schichten: p.schichten.sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.baustelle.localeCompare(b.baustelle))) }))
    .sort((a, b) => (a.schichten[0].iso < b.schichten[0].iso ? -1 : a.schichten[0].iso > b.schichten[0].iso ? 1 : a.name.localeCompare(b.name, "de")));
  const schichten = personen.reduce((n, p) => n + p.schichten.length, 0);
  return { personen, schichten, erste: personen.length ? personen[0].schichten[0].iso : null };
}

/** « 15.12. » */
export const tagKurz = (iso) => { const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(txt(iso)); return m ? `${m[2]}.${m[1]}.` : txt(iso); };

/** Le plan de cette semaine et des deux suivantes (lecture seule). null si illisible. */
export async function planFuerAushang(heute) {
  const { planungRepository, wochenLesen } = await import("../../../data/repositories/planung.js");
  const von = plusTage(txt(heute).slice(0, 10), -7), bis = plusTage(txt(heute).slice(0, 10), HORIZONT_TAGE);
  const { montagVon, montageZwischen, tagFuerMontag } = await import("../stundenKetteLaden.js");
  const idx = await planungRepository.listWeeks();
  if (!Array.isArray(idx)) return null;
  const gesucht = new Set(montageZwischen(montagVon(von), montagVon(bis)).map(tagFuerMontag).filter(Boolean));
  const treffer = idx.filter((t) => gesucht.has(t));
  if (!treffer.length) return [];
  const alle = (await wochenLesen(treffer)).filter(Boolean);
  return alle.filter((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; const iso = m ? isoDay(m) : ""; return iso >= von && iso <= bis; });
}
