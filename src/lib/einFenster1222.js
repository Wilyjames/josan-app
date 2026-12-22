// ============================================================
//  PLAN 1222 · STUNDE (22.12.2026, recette 13.5) — UNE SEULE FENÊTRE pour la Kette der Stunde, sur tous les écrans.
//  Clé `fix:ein_fenster_1222` (AUS par défaut ; fiche docs/schalter/fix-ein-fenster-1222.md). AUS : chaque écran garde sa fenêtre d'hier.
//  LA RÈGLE : la semaine en cours, du lundi à MAINTENANT. Une Schicht compte dès que son heure de fin est passée (Berlin) : le
//  matin, les heures du jour ne sont donc pas « perdues » (décision du Propriétaire du 14.12, hotfix:anzeige_1214) ; sans heure
//  de fin lisible, elle compte quand son jour est clos. Le lundi : la semaine d'avant, entière (même décision, zeitraumHotfix).
//  UNE Schicht appartient au jour où elle COMMENCE, avec toutes ses minutes (jamais coupée à minuit, au dimanche ni au changement
//  d'heure) ; l'heure de fin se lit à la montre de Berlin. Une fenêtre close (semaine passée, historique écrit) n'est jamais filtrée ;
//  le lundi, la nuit du dimanche ne compte qu'à 06:00. PUR ; l'heure est réglable par les bancs.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { zeitraumHotfix } from "./hotfixAnzeige1214.js"; export { WOCHE_SATZ_1222 } from "./hotfixAnzeige1214.js";
import { berlinTag, berlinTagPlus, berlinTeile, dayDate, isoDay } from "./dates.js";

export const EIN_FENSTER_SCHALTER = "fix:ein_fenster_1222";
export function einFensterAn() { try { return schalterAn(EIN_FENSTER_SCHALTER) === true; } catch { return false; } }

const zwei = (n) => String(n).padStart(2, "0");
let uhr = () => new Date();
/** Bancs seulement : une autre horloge ; sans argument, l'heure réelle. */
export function _uhrSetzen(f) { uhr = f || (() => new Date()); }

const MIN = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(s == null ? "" : s).trim()); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
/** Le moment de fin à Berlin, en texte triable « AAAA-MM-JJ HH:MM » ; null sans heure de fin. */
export function endeText(iso, von, bis) {
  const v = MIN(von), b = MIN(bis);
  if (b == null) return null;
  const tag = v != null && b <= v ? berlinTagPlus(iso, 1) : iso;   // une fin avant le début : le lendemain (comme conceptReste/plan.js#schichtEnde)
  return `${tag} ${zwei(Math.floor(b / 60))}:${zwei(b % 60)}`;
}

/** → (iso, von, bis) → vrai si la Schicht n'est pas encore finie ; null = rien à filtrer (clé AUS, ou fenêtre finie avant hier soir). */
export function offenPruefer(fensterBis) {
  if (!fensterBis || !einFensterAn()) return null;
  const j = uhr(), heute = berlinTag(j), t = berlinTeile(j);
  const bis = String(fensterBis).slice(0, 10);
  if (!t || (heute !== bis && heute !== berlinTagPlus(bis, 1))) return null;   // la fenêtre finie hier : sa dernière nuit (22:00–06:00) court peut-être encore
  const jetzt = `${heute} ${zwei(t.stunde)}:${zwei(t.minute)}`;
  return (iso, von, bis) => { const e = endeText(iso, von, bis); return e == null ? iso >= heute : e > jetzt; };
}

const montag = (iso) => { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); return berlinTagPlus(iso, -((d.getUTCDay() + 6) % 7)); };
/** La position de départ commune : « woche », le lundi « vorwoche ». Clé AUS : `alt`. */
export const startZeitraum = (heute, alt = "woche") => (einFensterAn() ? zeitraumHotfix("woche", heute) : alt);
/** Clé AN : { montag, bis } de la fenêtre commune ; AUS ou date illisible : null (l'appelant garde la sienne). */
export function einFenster(heute) {
  const h = String(heute || "").slice(0, 10);
  if (!einFensterAn() || !/^\d{4}-\d{2}-\d{2}$/.test(h)) return null;
  const mo = montag(h);
  return startZeitraum(h) === "vorwoche" ? { montag: berlinTagPlus(mo, -7), bis: berlinTagPlus(mo, -1) } : { montag: mo, bis: h };
}
/** Le lundi (ISO) d'une semaine du plan. */
export const montagDer = (w) => { const d = w && w.monday ? dayDate(w.monday, 0) : null; return d ? isoDay(d) : ""; };
/** Les semaines de la fenêtre commune ; clé AUS : le même tableau. */
export function wochenEinFenster(weeks, heute, montagIso = montagDer) {
  const f = einFenster(heute);
  return f && Array.isArray(weeks) ? weeks.filter((w) => montagIso(w) === f.montag) : weeks;
}
export const BIS_JETZT = "bis jetzt";
const dm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
/** « 21.12.–22.12., bis jetzt » ou « 14.12.–20.12., ganze Woche » ; "" clé AUS. */
export function tageText(heute) {
  const f = einFenster(heute);
  if (!f) return "";
  const offen = f.bis === String(heute).slice(0, 10);
  return `${dm(f.montag)}${f.bis === f.montag ? "" : `–${dm(f.bis)}`}, ${offen ? BIS_JETZT : "ganze Woche"}`;
}
/** « KW 53, 28.12.–03.01., ganze Woche » : la semaine d'un chiffre qui ne parle pas de la fenêtre commune. */
export function wochenTage(mo) {
  const h = String(mo || "").slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(h)) return "";
  const don = new Date(`${berlinTagPlus(h, 3)}T12:00:00Z`), kw = 1 + Math.floor((don - Date.UTC(don.getUTCFullYear(), 0, 1)) / 86400000 / 7);
  return `KW ${kw}, ${dm(h)}–${dm(berlinTagPlus(h, 6))}, ganze Woche`;
}
