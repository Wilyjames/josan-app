// ============================================================
//  24.12.2026 · ZWILLING-SMART-2, sur constat de la coordination en production : une personne inscrite chaque jour à la même heure sur DEUX Baustellen, et l'écran disait
//  « Doppelschicht » puis « Konflikte 0 ». La règle n'est pas nouvelle : lib/woche.js#ruheVerstoesse nomme déjà un chevauchement (`ueberschneidung`). Ici elle est seulement lue par
//  jour et par personne, pour que l'Assistent la compte, que la Tagesübersicht la dise en rouge et que le Zwilling propose une solution.
//  Un conflit = la même personne, deux Schichten qui se chevauchent, deux Baustellen. Deux fonctions sur la même Baustelle, ou deux Schichten qui se suivent : rien.
//  CLÉ NEUVE, ÉTEINTE : wochenplan:zwei_orte_1224 (docs/schalter/wochenplan-zwei-orte-1224.md). AUS : listes vides, l'écran d'hier. PUR.
// ============================================================
import { ruheVerstoesse } from "../woche.js";
import { clean, namensSchluessel, gleicherName, parseHM } from "../format.js";
import { berlinTag, dayDate, isoDay } from "../dates.js";
import { tageKurz } from "../tageKurz1224.js";
import { schalterAn } from "../schalterKarte.js";

export const ZWEI_ORTE = "wochenplan:zwei_orte_1224";
let forciert = null;
export function zweiOrteAn() { if (forciert !== null) return forciert; try { return schalterAn(ZWEI_ORTE) === true; } catch { return false; } }
/** Banc seulement. */
export function zweiOrteSetzen(an) { forciert = an == null ? null : !!an; }

export const ZWEI_ORTE_TEXT = "Zur selben Zeit auf zwei Baustellen";
const zeit = (e) => [clean(e.von), clean(e.bis)].filter(Boolean).join("–");
const kern = (e) => ({ id: `${e.weekTag}|${e.block}|${e.tag}`, weekTag: e.weekTag, block: e.block, tag: e.tag, pi: e.pi, baustelle: clean(e.baustelle), zeit: zeit(e), funktion: clean(e.funktion) });
const andererOrt = (a, b) => !!clean(a.baustelle) && !!clean(b.baustelle) && clean(a.baustelle).toLowerCase() !== clean(b.baustelle).toLowerCase();
const dieselbe = (a, b) => (a.maId && b.maId ? String(a.maId) === String(b.maId) : gleicherName(a.name, b.name));

/** Les conflits qui touchent la semaine `week`. → [{ name, maId, d, datum, a, b }] ; `d` : le jour de la deuxième Schicht dans cette semaine (ou de la première, si la deuxième est ailleurs). */
export function zweiOrteDerWoche({ week, weeks = null, immer = false } = {}) {   // `immer` : le bouton du Zwilling, qui a sa propre clé
  if ((!immer && !zweiOrteAn()) || !week || !Array.isArray(week.blocks) || !week.monday) return [];
  const alle = Array.isArray(weeks) && weeks.some((w) => w && w.tag === week.tag) ? weeks.map((w) => (w && w.tag === week.tag ? week : w)).filter(Boolean) : [week];
  return ruheVerstoesse({ weeks: alle }).filter((v) => v.ueberschneidung && andererOrt(v.vonE, v.zuE) && dieselbe(v.vonE, v.zuE) && (v.vonE.weekTag === week.tag || v.zuE.weekTag === week.tag)).map((v) => {
    const d = v.zuE.weekTag === week.tag ? v.zuE.tag : v.vonE.tag;
    return { name: clean(v.zuE.name), maId: clean(v.zuE.maId || v.vonE.maId), d, datum: isoDay(dayDate(week.monday, d)) || "", a: kern(v.vonE), b: kern(v.zuE) };
  }).sort((x, y) => x.d - y.d || x.b.block - y.b.block);
}

/** Ceux qui se règlent encore : la deuxième Schicht n'a pas commencé. `nur` { name, maId } : une seule personne. */
export function zweiOrteKommend({ week, nur = null, jetzt = null, immer = false } = {}) {
  const l = zweiOrteDerWoche({ week, immer }).filter((k) => !nur || dieselbe(k, nur)); if (!l.length) return l;
  const n = jetzt || new Date(), tag = berlinTag(n), uhr = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(n);
  return l.filter((k) => k.datum > tag || (k.datum === tag && k.b.zeit.split("–")[0].padStart(5, "0") > uhr));
}
/** Pour « Zu tun » : un conflit = un point, à la deuxième Schicht. `art` est celui d'un refus de la porte : la ligne a donc « Ersatz vorschlagen ». */
export function zweiOrtePunkte({ week, weeks = null, art, t = (x) => x } = {}) {
  return zweiOrteDerWoche({ week, weeks }).filter((k) => k.b.weekTag === week.tag).map((k) => ({ art, zweiOrte: true, bi: k.b.block, pi: k.b.pi, d: k.d, datum: k.datum, name: k.name, funktion: k.b.funktion, baustelle: k.b.baustelle,
    grund: `${t("zur selben Zeit auf")} ${k.a.baustelle} (${k.a.zeit})`, gruende: [] }));
}

/** Une personne, les deux mêmes Kästen, tous ses jours : un seul cas à régler. */
export function zweiOrteGruppen(konflikte) {
  const je = new Map();
  for (const k of konflikte || []) { const s = [k.maId || namensSchluessel(k.name), k.a.weekTag, k.a.block, k.b.weekTag, k.b.block].join("|"), g = je.get(s); if (g) g.liste.push(k); else je.set(s, { id: s, name: k.name, maId: k.maId, a: k.a, b: k.b, liste: [k] }); }
  return [...je.values()];
}

/** Dans une liste de Schichten d'une personne (computeWeek().doppel[].list) : deux qui se chevauchent sur deux Baustellen ? */
export function zweiOrteInListe(list) {
  if (!zweiOrteAn()) return false;
  const l = (Array.isArray(list) ? list : []).map((e) => { const a = parseHM(e.von || ""), b = parseHM(e.bis || ""); return a == null || b == null ? null : { e, a, b: b <= a ? b + 1440 : b }; }).filter(Boolean);
  return l.some((x, i) => l.slice(i + 1).some((y) => x.a < y.b && y.a < x.b && andererOrt(x.e, y.e) && dieselbe(x.e, y.e)));
}
/** La ligne de la Tagesübersicht (App.jsx) : la phrase et le rouge, ou rien (la Doppelschicht d'hier). `nach` : les Baustellen. */
export function zweiOrteWarnung(d, { rot, tagWort = "", nach = "" } = {}) {
  return d && zweiOrteInListe(d.list) ? { t: `${ZWEI_ORTE_TEXT}: ${d.name} am ${tagWort}${nach}`, c: rot } : {};
}
export const zweiOrteTage = (gruppe, t = (x) => x) => tageKurz(gruppe.liste.map((k) => k.d), t);
