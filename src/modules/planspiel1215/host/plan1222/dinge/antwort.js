// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LA RÉPONSE D'UNE PERSONNE À SA SCHICHT (audit du Chef 22.12, §3 : « 7,5 Std. noch nicht bestätigt ·
//  Frist überschritten »). PUR. Une confirmation en retard n'est PAS une perte : le poste est tenu, la réponse manque.
//  Rien de nouveau n'est jugé ici : l'état vient de lib/schichtKern.js (wochenStatusOhnePaie), l'heure d'envoi de state:wa, le délai de
//  bestaetigung/rueck.js (BESTAETIGUNG_FRIST_H, 24 Std. nach dem Versand), jamais plus tard que le début de la Schicht.
//  → antwort { art, gesendet, frist, beginn, ende } (instants en ms ; null = pas lu ou pas envoyé)
//    art : ja | nein | abwesend | wartet | spaet | ungesendet | unsicher | geaendert | unbekannt
// ============================================================
import { namensSchluessel } from "../../../../../lib/format.js";
import { zahl, txt, tagPlus, NG, datum } from "./_form.js";

export const ANTWORT = Object.freeze({
  ja: "bestätigt", nein: "abgesagt", abwesend: "abwesend gemeldet", wartet: "Antwort steht noch aus", spaet: "Frist überschritten", ungesendet: "Plan noch nicht gesendet",
  unsicher: "unsicher gemeldet", geaendert: "Plan geändert, neu bestätigen", unbekannt: `Antwort ${NG}`,
});
/** Un refus ou une absence accordée libère le poste ; un retard, jamais. */
export const istFrei = (art) => art === "nein" || art === "abwesend";
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const ms = (x) => { const t = typeof x === "string" && x ? new Date(x).getTime() : NaN; return Number.isFinite(t) ? t : null; };

// ---- l'heure de pendule à Berlin, quel que soit le fuseau de la machine ----
const TEILE = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const berlin = (t) => { const o = Object.fromEntries(TEILE.formatToParts(new Date(t)).map((p) => [p.type, p.value])); return { iso: `${o.year}-${o.month}-${o.day}`, zeit: `${o.hour}:${o.minute}`, utc: Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute) }; };
export function berlinMs(iso, minute) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(txt(iso)) || zahl(minute) == null) return null;
  const tag = tagPlus(iso, Math.floor(minute / 1440)), soll = Date.parse(`${tag}T00:00:00Z`) + (minute % 1440) * 60000;
  let t = soll; for (let i = 0; i < 2; i += 1) t += soll - berlin(t).utc;
  return t;
}
/** « 05:48 » le jour même, sinon « 19.12.2026, 10:26 ». */
export function zeitpunkt(t, bezug = null) { if (zahl(t) == null) return NG; const b = berlin(t); return b.iso === bezug ? b.zeit : `${datum(b.iso)}, ${b.zeit}`; }
export const uhr = (hm) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(hm)); return m ? +m[1] * 60 + +m[2] : null; };

/** Quand le plan est parti vers cette personne : la clé par nom, sinon celle par maId ; undefined = l'envoi n'a pas été lu. */
export function gesendetAm(wa, tag, name, maId) {
  if (!istObj(wa)) return undefined;
  const a = ms(wa[`${tag}_${namensSchluessel(name || "")}`]), v = txt(maId) ? wa[`${tag}#${txt(maId)}`] : null, b = istObj(v) && Array.isArray(v.s) && v.s.length ? ms(v.am) : null;
  return a ?? b;
}

export function antwortVon({ status = null, abwesend = false, gesendet, beginn = null, ende = null, jetzt, fristH } = {}) {
  const st = status && txt(status.st), kopf = { gesendet: gesendet ?? null, beginn, ende, frist: null };
  if (abwesend) return { ...kopf, art: "abwesend" };   // le motif ne sort pas : seulement « abwesend »
  if (!st || (st !== "bestaetigt" && !["offen", "pendeln", "geaendert", "abgelehnt"].includes(st))) return { ...kopf, art: "unbekannt" };
  if (st === "bestaetigt") return { ...kopf, art: "ja" };
  if (st === "abgelehnt") return { ...kopf, art: "nein" };
  if (gesendet != null && zahl(fristH) != null) kopf.frist = beginn == null ? gesendet + fristH * 3600000 : Math.min(gesendet + fristH * 3600000, beginn);
  if (st === "pendeln") return { ...kopf, art: "unsicher" };
  if (st === "geaendert" || status.neueVersion) return { ...kopf, art: "geaendert" };
  if (gesendet === undefined) return { ...kopf, art: "unbekannt" };
  if (gesendet === null) return { ...kopf, art: "ungesendet" };
  return { ...kopf, art: kopf.frist != null && jetzt > kopf.frist ? "spaet" : "wartet" };
}
