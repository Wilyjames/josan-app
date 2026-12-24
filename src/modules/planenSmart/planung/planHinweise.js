// A1 SMART (24.12.2026, V5 §7.4.7 « Il prévient dans le plan ») — la coque calcule déjà les phrases du plan (lib/smart/beifahrerPlan.js) et les trajets à revoir
// (modules/fahrgemeinschaft/menue.js), mais elles n'arrivaient qu'à la bande tout en bas de l'écran. Ici : le dépôt que la coque remplit, et le tri pour « Zu tun ».
// Aucun fait n'est établi ici ; ce que « Zu tun » dit déjà (Posten offen, Nachweis refusé par la porte) ne se dit pas deux fois.
import { PLAN_REGEL } from "../../../lib/smart/beifahrerPlan.js";
import { LUECKE } from "../../../lib/schichtVollstaendig.js";
import { lueckeWort } from "../../einsatzsteuerung/karteGruende1223.js";
import { tageKurz } from "../../../lib/tageKurz1224.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { ohneVertagte } from "../../../lib/kompass.js";
import { SPERRE } from "../../einsatzsteuerung/logic.js";

let STAND = Object.freeze({ tag: null, saetze: undefined, fahrten: undefined }); const HOERER = new Set();
/** Appelé par la coque à son rendu : même contenu, rien ; autre contenu, les lecteurs sont prévenus après le rendu. */
export function wochenHinweiseMelden({ week = null, planSaetze: saetze, fahrten } = {}) {
  const tag = week ? week.tag : null; if (STAND.tag === tag && STAND.saetze === saetze && STAND.fahrten === fahrten) return;
  STAND = Object.freeze({ tag, saetze, fahrten }); if (HOERER.size) queueMicrotask(() => HOERER.forEach((f) => f()));
}
export const planHinweiseStand = () => STAND;
export const planHinweiseHoeren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };

const klein = (v) => String(v == null ? "" : v).trim().toLowerCase();
const RANG = { rot: 0, orange: 1, info: 2 };
/** Déjà dans « Zu tun » sous « Posten offen ». */
const SCHON_OFFEN = new Set([LUECKE.NAME_ZUR_FUNKTION.code, LUECKE.PERSONAL.code, LUECKE.SOLL.code]);
/** Une Baustelle, tous ses Kästen : « Treffpunkt fehlt » ; ce qui ne manque que certains jours porte ses jours : « Uhrzeit (Fr) ». */
function fehltText(schichten, t) {
  const je = new Map(); for (const s of schichten) for (const c of s.codes) { const w = lueckeWort(c); if (!je.has(w)) je.set(w, new Set()); je.get(w).add(s); }
  const teile = [...je].sort((a, b) => b[1].size - a[1].size).map(([w, s]) => (s.size === schichten.length ? t(w) : `${t(w)} (${tageKurz([...s].map((x) => x.d), t)})`));
  return `${teile.join(", ")} ${t(teile.length > 1 ? "fehlen" : "fehlt")}`;
}
const std = (min) => String(Math.round((min / 60) * 10) / 10).replace(".", ",");

/**
 * Les lignes à montrer : une par règle et par personne (ou par Baustelle), ses jours réunis, le plus grave d'abord.
 * @returns {Array<{id:string,schwere:string,wer:string,wo:string,tage:string,text:string,zusatz:string,ursache:string|null,bi:number|null,glieder:object[]}>}
 */
export function hinweisZeilen({ week, saetze, fahrten, punkte = [], aufschuebe = null, jetzt = null, t = (x) => x } = {}) {
  if (!week || !Array.isArray(week.blocks)) return [];
  const heute = String(jetzt || new Date().toISOString()), je = new Map();
  const dazu = (key, neu, d, glied) => { const z = je.get(key); if (!z) { je.set(key, { ...neu, id: key, _t: new Set(d == null ? [] : [].concat(d)), glieder: [glied] }); return; }
    if (neu.luecken) z.luecken.push(...neu.luecken); [].concat(d == null ? [] : d).forEach((x) => z._t.add(x)); z.wo = [...new Set([...z.wo.split(", "), ...neu.wo.split(", ")])].filter(Boolean).join(", "); if (neu.zusatz && !z.zusatz.includes(neu.zusatz)) z.zusatz = z.zusatz ? `${z.zusatz}, ${neu.zusatz}` : neu.zusatz; z.glieder.push(glied); };
  const verweigert = (name, bi, d) => punkte.some((p) => p && p.art === "tuer" && klein(p.name) === klein(name) && p.bi === bi && p.d === d && (p.gruende || []).some((g) => g.code === SPERRE.DOKUMENT));
  for (const s of ohneVertagte(saetze, aufschuebe, heute).dran) {
    const m = /^wp-k-(\d+)-(\d+)$/.exec((s.aktion && s.aktion.anker) || ""); if (!m) continue;
    const bi = Number(m[1]), d = Number(m[2]);
    let tage = [d], zusatz = "", wo = s.baustelle || "", luecken = null;
    if (s.regel === PLAN_REGEL.NACHWEIS) { if (verweigert(s.person, bi, d)) continue; zusatz = (s.objekte || []).join(", "); }
    if (s.regel === PLAN_REGEL.UNVOLLSTAENDIG) { luecken = (s.tage || tage).map((x) => ({ d: x, codes: ((s.fehltJeTag && s.fehltJeTag[x]) || s.fehlt || []).filter((c) => !SCHON_OFFEN.has(c)) })).filter((x) => x.codes.length); if (!luecken.length) continue; tage = luecken.map((x) => x.d); }
    if (s.regel === PLAN_REGEL.RUHE || s.regel === PLAN_REGEL.TAG_PLAFOND) zusatz = `${std(s.gemessen)} ${t("Std.")}`;
    if (s.regel === PLAN_REGEL.DOPPELSCHICHT) wo = [...new Set(s.baustellen || [wo])].filter(Boolean).join(", ");
    if (s.regel === PLAN_REGEL.FAHRZEUG) zusatz = (s.objekte || []).join(", ");
    dazu([s.regel, s.text, s.person ? klein(s.person) : luecken && klein(wo) ? `ort:${klein(wo)}` : `k${bi}`].join("|"), { schwere: s.schwere, wer: s.person || "", wo, text: t(s.text), zusatz, ursache: s.ursache || null, bi, ...(luecken ? { luecken } : {}) }, tage, s);
  }
  for (const f of ohneVertagte(fahrten, aufschuebe, heute).dran) {
    const wochentage = [0, 1, 2, 3, 4, 5, 6], d = wochentage.find((x) => isoDay(dayDate(week.monday, x)) === f.tag), ohne = f.ohnePlatz || [];
    if (d == null || String(f.tag) < heute.slice(0, 10) || (!ohne.length && f.stand !== "fahrer_weg")) continue;   // une place libérée seule n'empêche personne de venir
    const bi = week.blocks.findIndex((b) => klein((b && b.titles && b.titles[d]) || "") === klein(f.baustelle));
    dazu(["fahrt", ohne.length ? "platz" : "fahrer", klein(f.baustelle), ohne.map(klein).sort().join("+")].join("|"), { schwere: "orange", wer: ohne.join(", "), wo: f.baustelle || "", text: ohne.length ? t("Ohne Platz in der Fahrgemeinschaft") : t("Der Fahrer der Fahrgemeinschaft ist nicht mehr eingeplant"),
      zusatz: f.treffpunkt || "", ursache: "Der Plan hat sich nach der Fahrgemeinschaft geändert.", bi: bi >= 0 ? bi : null }, d, f);
  }
  return [...je.values()].map(({ _t, luecken, ...z }) => ({ ...z, ...(luecken ? { schichten: luecken.length, zusatz: fehltText(luecken, t) } : {}), erster: Math.min(...(_t.size ? _t : [9])), tage: tageKurz([..._t], t) })).sort((a, b) => ((RANG[a.schwere] ?? 2) - (RANG[b.schwere] ?? 2)) || a.erster - b.erster || a.id.localeCompare(b.id));
}

/** Par sujet, dans l'ordre des lignes : la même phrase ne se lit qu'une fois. */
export function hinweisGruppen(zeilen) {
  const je = new Map(); for (const z of zeilen || []) { const g = je.get(z.text); if (g) g.zeilen.push(z); else je.set(z.text, { text: z.text, schwere: z.schwere, ursache: z.ursache, zeilen: [z] }); }
  return [...je.values()];
}
