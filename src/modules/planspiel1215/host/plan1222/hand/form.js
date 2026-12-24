// PLAN 1222 · HAND — petites formes communes (pur). « nicht gelesen » se dit, jamais un faux 0 ; dates TT.MM.JJJJ.
import { tagVon } from "../../../../v2/kern/zeit.js";
import { dayDate, isoDay } from "../../../../../lib/dates.js";

export const txt = (v) => String(v == null ? "" : v).trim();
export const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
export const datum = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : txt(iso) || "offen"; };
/** Le nom d'une semaine à l'écran : « 21.12-27.12.26 » (week.tag) → « Woche 21.12. bis 27.12.2026 » ; une autre forme reste telle quelle. */
export const wocheText = (t) => { const m = /^(\d{1,2}\.\d{1,2})\.?-(\d{1,2}\.\d{1,2})\.(\d{2})(\d{2})?$/.exec(txt(t).replace(/\s/g, "")); return m ? `Woche ${m[1]}. bis ${m[2]}.${m[4] ? m[3] + m[4] : `20${m[3]}`}` : txt(t) || "nicht gelesen"; };
export const TAGE = Object.freeze(["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]);
export const isoVon = (d) => (d instanceof Date && !Number.isNaN(d.getTime()) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : txt(d).slice(0, 10));
/** Le jour d'une semaine : `monday` = "TT.MM.JJJJ", "JJJJ-MM-TT" ou l'instant que l'app garde (« 2026-12-20T23:00:00.000Z » = lundi 21 à Berlin). */
export function tagIso(monday, tag) {
  if (monday instanceof Date) { const x = dayDate(monday, Number(tag)); return x ? isoDay(x) : ""; }   // le plan ouvert tient son lundi en Date : le calcul de l'app
  const roh = txt(monday), t = /^\d{4}-\d{2}-\d{2}T/.test(roh) && !Number.isNaN(Date.parse(roh)) ? tagVon(Math.floor(Date.parse(roh) / 60000)) : roh, m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t), j = /^(\d{4})-(\d{2})-(\d{2})/.exec(t), n = Number(tag);
  if ((!m && !j) || !Number.isInteger(n)) return "";
  const d = m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1] + n)) : new Date(Date.UTC(+j[1], +j[2] - 1, +j[3] + n));
  return d.toISOString().slice(0, 10);
}
/** Un refus de l'app, en clair : la phrase arrive telle quelle à l'écran. */
export class HandNein extends Error { constructor(text) { super(text || "Die App hat das abgelehnt."); this.name = "HandNein"; } }
/** Abgeschickt, aber ohne Antwort : ni « erledigt » ni « nichts geändert ». */
export class HandUnklar extends HandNein { constructor(text) { super(text || "Der Server hat das Speichern nicht bestätigt. Bitte den Plan neu laden und prüfen."); this.stand = "nicht_bestaetigt"; } }
/** La chaîne rend { art: "fehlgeschlagen", fehler } sans lever. Quand sa PORTE est tombée (et non : l'app a refusé), le « non » n'est pas sûr :
 *  l'erreur garde alors sa forme brute, et hand/index.js demande au serveur ce qu'il en est (24.12, réponse perdue : le plan était écrit, l'écran disait « Nichts wurde geändert »). */
const TOR_FIEL = new Set(["tor_fehler", "plan_nicht_gespeichert", "meldung_nicht_zurueck", "aufgabe_nicht_zurueck"]);
export const gescheitert = (f, sonst = "") => { const text = txt(f && f.text) || sonst; return f && TOR_FIEL.has(f.code) ? new Error(text || "Das Speichern ging nicht.") : new HandNein(text); };
export const neinWenn = (r) => { if (r && r.refus) throw new HandNein(r.refus.text); return r; };
export const RUECK_GRUND = "Im Digitalen Zwilling zurückgenommen";

/**
 * Le jugement de l'app (App.jsx planTuerDarf : (nom, Date, fonction) → { erlaubt, gruende }) pour une personne : { ok: true|false|null, text }.
 * null = pas jugé (semaine non affichée, sources pas lues, ou deux personnes du même nom) : jamais « passt ». Le motif d'une absence reste dehors.
 */
export function eingeplantUrteil(f, { name, maId = "", datum: tag, funktion = "" }, weekTag) {
  const leer = { ok: null, text: "" };
  if (!f || typeof f.darf !== "function" || !f.week || f.week.tag !== weekTag || !tag) return leer;
  const gleiche = (((f.stammdaten || {}).mitarbeiter) || []).filter((m) => m && gleich(m.name, name));
  if (gleiche.length !== 1 || (txt(maId) && txt(gleiche[0].id) !== txt(maId))) return leer;
  const [j, m, d] = tag.split("-").map(Number), r = f.darf(gleiche[0].name, new Date(j, m - 1, d), txt(funktion));
  if (!r || typeof r.erlaubt !== "boolean") return leer;
  return { ok: r.erlaubt, text: r.erlaubt ? "" : [...new Set((r.gruende || []).map((g) => (/^(ABWESEND|abwesend)$/.test(txt(g.code)) || /krank|urlaub/i.test(txt(g.text)) ? "abwesend" : txt(g.text))).filter(Boolean))].join(", ") };
}
