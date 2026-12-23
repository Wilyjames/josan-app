// ============================================================
//  Z1 · fix 5 (13.12.2026) — BESTÄTIGUNG : LES CONFIRMATIONS À RISQUE EN TÊTE (concept ch. 6, Planung).
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  « Repère d'avance les confirmations à risque d'après les habitudes de réponse. Signale avant le lundi les Schichten
//  qui ne tiendront pas. » Tout part de ce que l'app garde déjà :
//   · les lignes du board (unbestaetigteZeilen : offen/pendeln/geändert/abgelehnt, Frist, relances de la semaine) ;
//   · les réponses des semaines PASSÉES (state:conf2 : par semaine et par personne, l'état et l'heure de chaque réponse) ;
//   · l'heure d'envoi du plan de chaque semaine (state:wa).
//  Des règles lisibles, chacune écrite en clair dans « gruende » ; un point inconnu ne compte pas (pas de passé = pas de
//  risque inventé, et la ligne le dit). Aucune donnée de santé (le motif d'un refus n'est pas lu), aucun montant.
// ============================================================
import { namensSchluessel } from "../../../lib/format.js";
import { dayDate, revDate } from "../../../lib/dates.js";

export const RISIKO_WOCHEN = 8;          // les huit dernières semaines passées
const SPAET_H = 24;                      // une réponse arrivée plus de 24 h après l'envoi du plan est « spät »
const NAH_H = 72;                        // une Schicht qui commence dans moins de trois jours
export const RISIKO_RANG = Object.freeze({ hoch: 2, mittel: 1, niedrig: 0 });
export const RISIKO_WORT = Object.freeze({ hoch: "Risiko hoch", mittel: "Risiko mittel", niedrig: "kein erkennbares Risiko" });

const ms = (x) => { const d = x ? new Date(x) : null; return d && !Number.isNaN(d.getTime()) ? d.getTime() : NaN; };

/** La fin d'une semaine à partir de son `tag` (« 2026-11-02 » = lundi ISO, ou « 13.07-19.07.26 »), en ms ; NaN sinon. */
export function wochenEnde(tag) {
  const t = String(tag || "");
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3] + 6, 23, 59);
  m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$/.exec(t);
  if (m) return Date.UTC(2000 + +m[5], +m[4] - 1, +m[3], 23, 59);
  return NaN;
}

/**
 * Les habitudes de réponse d'une personne sur les semaines passées (avant `vorMs`).
 * → { wochen, antworten, abgelehnt, unsicher, mitVersand, spaet }  (wochen = 0 : aucun passé connu)
 */
export function antwortGewohnheit({ conf2, waState = {}, name, maId = null, vorMs }) {
  const nk = namensSchluessel(name || "");
  const id = String(maId || "").trim();
  const out = { wochen: 0, antworten: 0, abgelehnt: 0, unsicher: 0, mitVersand: 0, spaet: 0 };
  if (!conf2 || typeof conf2 !== "object" || !nk || !Number.isFinite(vorMs)) return out;
  const wochen = [];
  for (const [k, v] of Object.entries(conf2)) {
    const i = k.indexOf("_");
    if (i <= 0 || !v || typeof v !== "object") continue;
    const rest = k.slice(i + 1);
    if (rest !== nk && !(id && rest === id) && namensSchluessel(v.name || "") !== nk) continue;
    const tag = k.slice(0, i);
    const ende = wochenEnde(tag);
    if (!Number.isFinite(ende) || ende >= vorMs) continue;
    wochen.push({ tag, ende, v });
  }
  wochen.sort((a, b) => b.ende - a.ende);
  for (const { tag, v } of wochen.slice(0, RISIKO_WOCHEN)) {
    const s = v.schichten && typeof v.schichten === "object" ? Object.values(v.schichten) : [];
    if (!s.length) continue;
    out.wochen++;
    const gesendet = ms(waState[`${tag}_${nk}`]);
    for (const x of s) {
      if (!x || !x.st) continue;
      out.antworten++;
      if (x.st === "abgelehnt") out.abgelehnt++;
      if (x.st === "pendeln") out.unsicher++;
      const am = ms(x.ts);
      if (Number.isFinite(gesendet) && Number.isFinite(am) && am >= gesendet) {
        out.mitVersand++;
        if (am - gesendet > SPAET_H * 3600000) out.spaet++;
      }
    }
  }
  return out;
}

/** Le début d'une Schicht de la semaine (jour de `monday` + tag, heure `von`), en ms ; NaN si inconnu. */
export function schichtBeginn(e, monday) {
  const d = monday ? dayDate(monday, e && e.tag) : null;
  if (!d) return NaN;
  const m = /^(\d{1,2})[:.](\d{2})/.exec(String((e && (e.von || e.uhrzeit)) || ""));
  if (m) d.setHours(+m[1], +m[2], 0, 0); else d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Le risque d'une ligne du board : { stufe, punkte, gruende[] }. */
export function zeileRisiko(z, { conf2, waState, monday, jetzt = new Date() } = {}) {
  const gruende = [];
  let punkte = 0;
  const mo = revDate(monday);
  const vorMs = mo ? mo.getTime() : NaN;
  const offeneAbgelehnt = (z.abgelehnt || []).length;
  if (offeneAbgelehnt) { punkte += 3; gruende.push(`hat diese Woche ${offeneAbgelehnt === 1 ? "eine Schicht" : `${offeneAbgelehnt} Schichten`} abgelehnt — Ersatz nötig`); }
  if (z.ueberfaellig) { punkte += 2; gruende.push("Frist der Bestätigung abgelaufen, keine Antwort"); }
  const wartend = [...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || [])];
  const jetztMs = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const nah = wartend.filter((e) => { const b = schichtBeginn(e, monday); return Number.isFinite(b) && b >= jetztMs && b - jetztMs <= NAH_H * 3600000; }).length;
  if (nah) { punkte += 2; gruende.push(nah === 1 ? "eine Schicht beginnt in weniger als 3 Tagen, ohne Zusage" : `${nah} Schichten beginnen in weniger als 3 Tagen, ohne Zusage`); }
  const g = antwortGewohnheit({ conf2, waState, name: z.name, maId: z.maId, vorMs });
  if (!g.wochen) gruende.push("Keine Antworten aus früheren Wochen bekannt — die Gewohnheit wird nicht angenommen");
  else {
    if (g.antworten >= 4 && g.abgelehnt / g.antworten >= 0.25) { punkte += 2; gruende.push(`hat in den letzten ${g.wochen} Wochen ${g.abgelehnt} von ${g.antworten} Schichten abgelehnt`); }
    if (g.mitVersand >= 2 && g.spaet / g.mitVersand >= 0.5) { punkte += 1; gruende.push(`antwortet meist erst nach mehr als 24 Std. (${g.spaet} von ${g.mitVersand} Antworten)`); }
    if (g.unsicher >= 2) { punkte += 1; gruende.push(`war in den letzten ${g.wochen} Wochen ${g.unsicher}-mal unsicher`); }
  }
  const erinnert = (z.erinnerungen || []).length;
  if (erinnert >= 2) { punkte += 1; gruende.push(`diese Woche schon ${erinnert}-mal erinnert`); }
  const stufe = punkte >= 3 ? "hoch" : punkte >= 1 ? "mittel" : "niedrig";
  return { stufe, punkte, gruende, gewohnheit: g };
}

/**
 * L'image du risque pour le board : chaque ligne avec son risque, les lignes triées risque d'abord (ordre d'hier ensuite),
 * et les Schichten qui ne tiendront pas (refusées, ou en attente chez une personne à risque haut), par jour.
 */
export function risikoBild({ zeilen, conf2, waState = {}, monday, jetzt = new Date() } = {}) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const je = new Map();
  liste.forEach((z, i) => je.set(z, { ...zeileRisiko(z, { conf2, waState, monday, jetzt }), i }));
  const sortiert = [...liste].sort((a, b) => {
    const x = je.get(a), y = je.get(b);
    return (RISIKO_RANG[y.stufe] - RISIKO_RANG[x.stufe]) || (y.punkte - x.punkte) || (x.i - y.i);
  });
  const haeltNicht = [];
  for (const z of sortiert) {
    const r = je.get(z);
    for (const e of z.abgelehnt || []) haeltNicht.push({ name: z.name, e, grund: "abgelehnt" });
    if (r.stufe === "hoch") for (const e of [...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || [])]) haeltNicht.push({ name: z.name, e, grund: "ohne Zusage, Risiko hoch" });
  }
  // 23.12 : une Schicht déjà commencée ne se sauve plus — elle ne compte pas parmi celles qui « halten voraussichtlich nicht ».
  const jetztMs = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const vorbei = haeltNicht.filter((x) => schichtBeginn(x.e, monday) < jetztMs);
  for (const x of vorbei) haeltNicht.splice(haeltNicht.indexOf(x), 1);
  haeltNicht.sort((a, b) => (schichtBeginn(a.e, monday) || 0) - (schichtBeginn(b.e, monday) || 0) || (a.e.tag - b.e.tag));
  return {
    sortiert,
    risikoVon: (z) => je.get(z) || null,
    haeltNicht, vorbei: vorbei.length,
    zahl: { hoch: sortiert.filter((z) => je.get(z).stufe === "hoch").length, mittel: sortiert.filter((z) => je.get(z).stufe === "mittel").length },
  };
}

/** Les lignes du board, risque d'abord ; sans image (AUS) : le tableau reçu, tel quel. */
export const risikoReihe = (bild, zeilen) => (bild && Array.isArray(zeilen) ? bild.sortiert.filter((z) => zeilen.includes(z)) : zeilen);
