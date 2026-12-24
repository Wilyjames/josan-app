// A2-TERRAIN · 23.12.2026 (ordre du Chef de 18:59, lot 2) — les parties 4, 6 et 7 du Quality Manager, à la même forme que qmLeitwerk.js (QM-FORM.md) :
// { teil, name, gelesen, zahl, ue, faelle, leer }. PUR : la ville et l'app donnent ce qu'elles ont lu ; null = pas lu, jamais 0. Aucun seuil inventé : l'écran compte des jours et des dossiers.
import { blockDays } from "../../lib/woche.js";
import { dayDate, isoDay, berlinTag, isoWeek } from "../../lib/dates.js";
import { MAILLON_STAND, ketteFuer } from "../../lib/audit/auditMappe.js";
import { nkStatus } from "../../lib/audit/nichtkonformitaeten.js";
import { tageZwischen } from "../../lib/audit/kennzahlen.js";
import { KONTROLLE_VORLAGE_ID } from "../../lib/kontrolle.js";
import { Z_ENTWURF, Z_ZU_ERGAENZEN } from "../../lib/dokument/objekt.js";
import { baustellenAusWochen, wochenBefunde } from "./mappeQuellen.js";
import { nkWiederholung } from "./qmLeitwerk.js";
import { VOR, ZURUECK } from "../zwillingRegler/q6/zeitraum.js";

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim(), klein = (x) => s(x).toLowerCase().replace(/\s+/g, " ");
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const montagVon = (iso) => plus(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
/** Les semaines que la ville et l'app lisent toutes les deux (la fenêtre du Leitstand : 12 semaines avant, 4 après). Sans elle, l'app comptait aussi des semaines que la ville n'a pas. */
const imFenster = (weeks, heute) => { const mo = montagVon(heute), ab = plus(mo, -7 * ZURUECK), bis = plus(mo, 7 * VOR); return L(weeks).filter((w) => { const m = w && w.monday && isoDay(dayDate(w.monday, 0)); return !m || (m >= ab && m <= bis); }); };
/** « Seit KW 26 » : la première semaine comptée, dite partout où l'on affirme qu'il manque quelque chose. */
const seitWoche = (weeks) => { const m = L(weeks).map((w) => w && w.monday && isoDay(dayDate(w.monday, 0))).filter(Boolean).sort()[0]; return m ? `Seit KW ${isoWeek(new Date(`${m}T12:00:00`))}` : "Bisher"; };
const teil = (nr, name, leer, faelle) => ({ teil: nr, name, gelesen: Array.isArray(faelle), zahl: faelle ? faelle.length : null, ue: faelle ? faelle.filter((f) => f.ueberfaellig).length : null, faelle: faelle || null, leer });
const fall = (x) => ({ wen: null, objekt: null, sid: null, tag: null, seit: null, bis: null, ueberfaellig: false, warum: null, sonst: null, wer: "qm", stueck: 1, schwere: "orange", ...x });

/** Les jours de travail d'une Baustelle dans les semaines lues ; un jour storniert ou en Ausfall n'est pas un jour de travail. */
function tageJeBaustelle(weeks) {
  const je = new Map();
  for (const w of L(weeks)) if (w && w.blocks) for (const x of blockDays(w)) {
    if (/^(Storniert|Ausfall)/i.test(s(x.status))) continue;
    const d = dayDate(w.monday, x.tag), k = klein(x.name); if (!d || !k) continue;
    if (!je.has(k)) je.set(k, { name: s(x.name), tage: [] });
    je.get(k).tage.push({ iso: isoDay(d), kasten: `${w.tag}|${x.block}`, key: `${w.tag}|${x.block}|${x.tag}` });
  }
  for (const b of je.values()) b.tage.sort((a, c) => a.iso.localeCompare(c.iso));
  return je;
}

/**
 * 4 · Kontrollen auf der Baustelle : une Baustelle où l'on travaille cette semaine ou plus tard, avec des jours finis que personne n'a contrôlés depuis la dernière Kontrolle.
 * @param elkontrolle state:elkontrolle ; @param dokumente les têtes (Vorlage Baustellenkontrolle, finies). L'un des deux manque, ou une semaine : pas lu, car « keine Kontrolle » serait une affirmation.
 */
export function qmKontrollen({ weeks = null, elkontrolle = null, dokumente = null, wochenFehlend = 0, heute }) {
  const NAME = "Kontrollen auf der Baustelle", LEER = "Jeder beendete Schicht-Tag dieser Baustellen ist kontrolliert.";
  if (!Array.isArray(weeks) || wochenFehlend > 0 || !elkontrolle || typeof elkontrolle !== "object" || !Array.isArray(dokumente)) return teil(4, NAME, LEER, null);
  const sicht = imFenster(weeks, heute);
  const fertig = new Map(), woche = montagVon(heute);
  for (const d of dokumente) if (d && d.vorlage === KONTROLLE_VORLAGE_ID && ![Z_ENTWURF, Z_ZU_ERGAENZEN].includes(d.zustand || Z_ENTWURF)) {
    const bis = s(d.zeitraum && (d.zeitraum.bis || d.zeitraum.von)).slice(0, 10), k = s(d.baustelle); if (bis && k && bis > (fertig.get(k) || "")) fertig.set(k, bis);
  }
  const faelle = [];
  for (const [k, b] of tageJeBaustelle(sicht)) {
    if (!b.tage.some((t) => t.iso >= woche)) continue;   // plus personne n'y travaille
    const vorbei = b.tage.filter((t) => t.iso < heute), da = (t) => ["bestaetigt", "abgeschlossen"].includes((elkontrolle[t.key] || {}).status);
    const letzte = [...vorbei.filter(da).map((t) => t.iso), ...b.tage.map((t) => fertig.get(t.kasten)).filter((x) => x && x <= heute)].sort().pop() || null;
    const offen = [...new Set(vorbei.filter((t) => !letzte || t.iso > letzte).map((t) => t.iso))]; if (!offen.length) continue;
    const n = offen.length, naechste = b.tage.find((t) => t.iso >= heute), bogen = naechste || b.tage[b.tage.length - 1], jetzt = bogen.iso === heute;   // le Bogen s'ouvre pour la Schicht d'aujourd'hui, sinon la prochaine, sinon la dernière
    faelle.push(fall({ id: `kontrolle:${k}`, regel: "kontrolle_faellig", teil: 4, art: letzte ? "Seit der letzten Kontrolle gearbeitet" : "Keine Kontrolle eingetragen", was: `${n} ${n === 1 ? "Schicht-Tag" : "Schicht-Tage"} ohne Kontrolle`, wo: b.name, tag: naechste ? naechste.iso : null, seit: offen[0],
      warum: `${n} ${n === 1 ? "Schicht-Tag" : "Schicht-Tage"} ohne Kontrolle. ${letzte ? `Letzte Kontrolle: ${letzte.split("-").reverse().join(".")}, vor ${tageZwischen(letzte, heute)} Tagen.` : `${seitWoche(sicht)} ist keine Kontrolle eingetragen.`}`,
      sonst: "Ein Mangel auf der Baustelle bleibt unbemerkt.", tun: jetzt ? "Kontrolle jetzt machen" : "Kontrolle vorbereiten", kontrolle: { kasten: bogen.kasten, tag: Number(bogen.key.split("|")[2]), jetzt }, ziel: { view: "postfach", anker: null }, stueck: n, quelle: "Wochenplan und Kontrollen", letzte }));
  }
  // jamais contrôlée d'abord, puis la plus ancienne Kontrolle, puis le plus de jours
  faelle.sort((a, b) => String(a.letzte || "").localeCompare(String(b.letzte || "")) || b.stueck - a.stueck || (a.id < b.id ? -1 : 1));
  return teil(4, NAME, LEER, faelle);
}

/** 6 · Audit bereit? : chaque Baustelle où l'on travaille cette semaine, avec les preuves que la Audit-Mappe trouve manquantes (mêmes fonctions : wochenBefunde, ketteFuer), jusqu'à hier : avant la fin de la Schicht, rien ne « fehlt ». `quellen` : mappeQuellenLaden(). */
export function qmAudit({ quellen = null, heute }) {
  const NAME = "Audit bereit?", LEER = "Für die Baustellen dieser Woche fehlt kein gemessener Nachweis.";
  if (!quellen || !Array.isArray(quellen.weeks)) return teil(6, NAME, LEER, null);
  const woche = montagVon(heute), weeks = imFenster(quellen.weeks, heute), dieseWoche = weeks.filter((w) => w && w.monday && isoDay(dayDate(w.monday, 0)) === woche), faelle = [];
  for (const b of baustellenAusWochen(dieseWoche) || []) {
    const kette = ketteFuer(b, wochenBefunde({ aNummer: b.aNummer, planSchluessel: b.planSchluessel || [], ...quellen, weeks, stichtag: plus(heute, -1), jetzt: new Date(`${heute}T12:00:00`) }));
    const fehlt = L(kette && kette.glieder).filter((m) => m.stand === MAILLON_STAND.FEHLT); if (!fehlt.length) continue;
    faelle.push(fall({ id: `audit:${klein(b.aNummer)}`, regel: "audit_luecke", teil: 6, art: "Nachweise fehlen fürs Audit", was: `${fehlt.length} ${fehlt.length === 1 ? "Nachweis fehlt" : "Nachweise fehlen"}`, wo: s(b.name) || s(b.aNummer), stueck: fehlt.length,
      warum: `${seitWoche(weeks)}: ` + fehlt.map((m) => `${m.wort}${m.hinweis ? ` (${m.hinweis})` : ""}`).join(" · "), sonst: "In einem Audit lässt sich diese Leistung nicht belegen.", tun: "Audit-Mappe vorbereiten", ziel: { view: "auditmappe", anker: null }, quelle: "Audit-Mappe" }));
  }
  faelle.sort((a, b) => b.stueck - a.stueck || (a.id < b.id ? -1 : 1));
  return teil(6, NAME, LEER, faelle);
}

/** 7 · Diese Woche in Zahlen : { teil, name, gelesen, zahlen:[{ name, wert, einheit, vorwoche }] } ; `wert: null` = noch nichts zu messen, mit `leer`. */
export function qmWoche({ abweichungen = null, heute }) {
  const name = "Diese Woche in Zahlen"; if (!Array.isArray(abweichungen)) return { teil: 7, name, gelesen: false, zahlen: null };
  const mo = montagVon(heute), vor = plus(mo, -7), in_ = (iso, a, b) => !!iso && iso >= a && iso < b, erfasst = (n) => berlinTag(n.erfasstAm), zu = (n) => (nkStatus(n) === "geschlossen" ? berlinTag(n.abschluss.am) : null);
  const l = abweichungen.filter(Boolean), zahl = (f) => [l.filter((n) => in_(f(n), mo, plus(mo, 7))).length, l.filter((n) => in_(f(n), vor, mo)).length];
  const [neu, neuVor] = zahl(erfasst), [fertig, fertigVor] = zahl(zu), dauer = l.filter((n) => in_(zu(n), mo, plus(mo, 7))).map((n) => tageZwischen(n.erfasstAm, n.abschluss.am)).filter((x) => x !== null);
  return { teil: 7, name, gelesen: true, zahlen: [
    { name: "Neue Abweichungen", wert: neu, einheit: neu === 1 ? "Abweichung" : "Abweichungen", vorwoche: neuVor },
    { name: "Geschlossene Abweichungen", wert: fertig, einheit: fertig === 1 ? "Abweichung" : "Abweichungen", vorwoche: fertigVor },
    { name: "Offene Abweichungen heute", wert: l.filter((n) => nkStatus(n) !== "geschlossen").length, einheit: "offen", vorwoche: null },
    { name: "Dauer bis zum Schließen", wert: dauer.length ? Math.round((dauer.reduce((a, x) => a + x, 0) / dauer.length) * 10) / 10 : null, einheit: "Tage im Schnitt", vorwoche: null, leer: "Diese Woche wurde noch keine Abweichung geschlossen." },
    { name: "Wiederholungen in 30 Tagen", wert: l.filter((n) => in_(erfasst(n), plus(heute, -30), plus(heute, 1)) && nkWiederholung(n, l) > 1).length, einheit: "Mal dieselbe Abweichung am selben Ort", vorwoche: null },
  ] };
}
