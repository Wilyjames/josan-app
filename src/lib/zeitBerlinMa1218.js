// ============================================================
//  V2-MZ · LOT 2 (18.12, ordre COORD, constats D1) — L'HEURE DE BERLIN, EXPLICITE, POUR DEUX ÉCRANS DE TERRAIN.
//  Clé fix:zeit_berlin_ma_1218 (AUS : aucun appelant ne passe ici, chaque fonction d'hier rend ce qu'elle rendait).
//  Constat D1 : durchfuehrung/logic.js `istFaellig` pose la fin de Schicht par setHours (l'heure du POSTE), et
//  ma-design/MaHeute.jsx affiche l'heure et le jour sans timeZone et décide « Ab morgen » par getDay() du poste.
//  Un poste réglé en UTC (ou ailleurs) disait donc « fällig » une ou deux heures trop tôt ou trop tard, et un dimanche
//  soir à Berlin pouvait déjà être lundi (ou encore samedi). Clé AN : tout se compte en Europe/Berlin, par les portes de
//  dates.js (berlinTag, berlinTagPlus, berlinInstant : Intl, jamais un décalage écrit à la main).
//  Pur, aucune lecture, aucune écriture, aucune paie.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { berlinTag, berlinTagPlus, berlinInstant, berlinTeile, revDate } from "./dates.js";

export const ZEIT_BERLIN_MA = "fix:zeit_berlin_ma_1218";
export const zeitBerlinMaAn = () => { try { return schalterAn(ZEIT_BERLIN_MA) === true; } catch { return false; } };

const BERLIN = "Europe/Berlin";
const HHMM = /^(\d{1,2})[:.](\d{2})$/;
const NUR_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
const txt = (x) => (x == null ? "" : String(x).trim());

/** Le lundi d'une semaine en jour de Berlin « AAAA-MM-JJ » : un jour nu se garde tel quel ; un instant (la forme
 *  toISOString que la maison stocke parfois) se lit au jour de Berlin auquel il appartient. */
export function montagBerlin(monday) {
  if (typeof monday === "string" && NUR_TAG.test(monday.trim())) return monday.trim();
  const d = revDate(monday);
  return d && !isNaN(d) ? berlinTag(d) : "";
}

/** L'INSTANT où la Schicht `einsatz` ({ tag, von, bis }) se termine, à Berlin ; null si le jour est illisible.
 *  Même règle que istFaellig : fin ≤ début → le lendemain ; sans heure de fin, 23:59:59.999 du jour. */
export function schichtEndeBerlin(einsatz, monday) {
  const m0 = montagBerlin(monday);
  const t = Number(einsatz && einsatz.tag);
  if (!m0 || !Number.isFinite(t)) return null;
  const tag = berlinTagPlus(m0, t);
  const j = NUR_TAG.exec(tag);
  if (!j) return null;
  const bis = HHMM.exec(txt(einsatz.bis));
  if (!bis) return berlinInstant(+j[1], +j[2], +j[3], 23, 59, 59, 999);
  const von = HHMM.exec(txt(einsatz.von));
  const nacht = von && (+bis[1] * 60 + +bis[2]) <= (+von[1] * 60 + +von[2]);
  return berlinInstant(+j[1], +j[2], +j[3] + (nacht ? 1 : 0), +bis[1], +bis[2], 0, 0);
}

/** istFaellig à l'heure de Berlin : la Schicht est terminée quand `jetzt` atteint sa fin murale de Berlin. */
export function istFaelligBerlin(einsatz, monday, jetzt = new Date()) {
  const ende = schichtEndeBerlin(einsatz, monday);
  const j = revDate(jetzt);
  if (!ende || !j || isNaN(j)) return false;
  return j.getTime() >= ende.getTime();
}

/** « 07:42 » à Berlin pour un instant ; "" s'il est illisible (même contrat que `uhr` de MaHeute). */
export function uhrBerlin(iso) {
  const d = iso ? new Date(iso) : null;
  return d && !isNaN(d) ? d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: BERLIN }) : "";
}

/** « Mo., 14.12. » à Berlin pour un instant (le jour où l'on est à Berlin). */
export function kurzTagBerlin(d) {
  return d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: BERLIN });
}

/** Dimanche à Berlin ? (getDay() du poste sinon). */
export function sonntagBerlin(jetzt) {
  return new Intl.DateTimeFormat("en-US", { timeZone: BERLIN, weekday: "short" }).format(jetzt) === "Sun";
}

/** Demain à Berlin, comme une Date LOCALE à midi portant les chiffres du jour de Berlin (forme que wocheMoSo et startKw
 *  lisent par getFullYear/getMonth/getDate : midi, pour qu'aucun décalage ne franchisse la frontière du jour). */
export function morgenBerlin(jetzt) {
  const m = NUR_TAG.exec(berlinTagPlus(berlinTag(jetzt), 1));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0, 0) : null;
}

/** « Diese Woche » (maHeute/logic.js wocheMoSo) : l'instant `jetzt` rendu comme une Date LOCALE à midi portant les chiffres
 *  du jour de Berlin — la semaine lundi–dimanche de Berlin, quel que soit le fuseau du poste ; null si illisible. */
export function berlinLokalMittag(jetzt) {
  const m = NUR_TAG.exec(berlinTag(jetzt));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0, 0) : null;
}

/** Le jour de Berlin « AAAA-MM-JJ » d'une Schicht (`tag` 0–6 depuis le lundi de sa semaine) ; "" si illisible. */
export function schichtTagBerlin(monday, tag) {
  const m0 = montagBerlin(monday);
  const t = Number(tag);
  return m0 && Number.isFinite(t) ? berlinTagPlus(m0, t) : "";
}

/** MA-TELEFON 24.12.2026 — l'instant rendu comme une Date LOCALE qui porte le jour ET l'heure de Berlin : une Schicht de nuit se juge à l'heure de Berlin,
 *  même sur un téléphone réglé ailleurs. Téléphone à l'heure de Berlin, clé AUS ou instant illisible : le même objet. */
export function berlinWand(jetzt) {
  const d = jetzt instanceof Date ? jetzt : new Date(jetzt);
  if (!zeitBerlinMaAn() || isNaN(d)) return d;
  const b = berlinTeile(d);
  if (!b || (b.jahr === d.getFullYear() && b.monat === d.getMonth() + 1 && b.tag === d.getDate() && b.stunde === d.getHours() && b.minute === d.getMinutes())) return d;
  return new Date(b.jahr, b.monat - 1, b.tag, b.stunde, b.minute, b.sekunde);
}
