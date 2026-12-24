// ============================================================
//  24.12.2026 · KEINE FALSCHEN ALARME (Seite Personen) — « Tritt diese Person diese Schicht wirklich noch an? »
//
//  Der Plan sagt, wer VORGESEHEN ist. Vier Alarme (Pflicht vor dem Einsatz, Nachweis läuft ab, Schicht nicht bestätigt, Einweisung fehlt) fragten nur ihn.
//  Sie meldeten darum auch : eine Person, die die Firma verlassen hat ; eine Person mit genehmigter Abwesenheit an diesem Tag ; eine Schicht, die schon zu Ende ist.
//  Die Antwort steht hier einmal. Im Zweifel (Person nicht im Stamm, Daten nicht gelesen, Schicht ohne Ende) bleibt der Alarm stehen.
//
//  Der Host (legacy/App.jsx, über usePersonenLage1224.js) hinterlegt Anträge, Freigaben und Personal, die er ohnehin hält : keine Lesung mehr als gestern.
// ============================================================
import { berlinTag, dayDate, isoDay } from "../../lib/dates.js";
import { schichtEnde } from "../bestaetigung/logic.js";
import { abwesenheitsPruefer } from "./deckung.js";

const txt = (v) => String(v == null ? "" : v).trim();
const LEER = Object.freeze({ antraege: null, freigaben: null, mitarbeiter: null, msgs: null });
let stand = LEER;
const hoerer = new Set();

/** Was der Host gelesen hat. Gleiche Objekte → nichts geschieht. */
export function personenLageMelden({ antraege = null, freigaben = null, mitarbeiter = null, msgs = null } = {}) {
  if (stand.antraege === antraege && stand.freigaben === freigaben && stand.mitarbeiter === mitarbeiter && stand.msgs === msgs) return;
  stand = Object.freeze({ antraege, freigaben, mitarbeiter, msgs });
  for (const f of [...hoerer]) f();
}
export const personenLage = () => stand;
export const personenLageAbonnieren = (f) => { hoerer.add(f); return () => hoerer.delete(f); };

/** Hat die Person die Firma an diesem Tag schon verlassen ? Der Austrittstag selbst ist noch ein Arbeitstag. « Deaktiviert » ohne Datum gilt ab heute, nicht rückwirkend. */
export function istWegAm(ma, tagIso, heuteIso) {
  if (!ma || !tagIso) return false;
  const aus = txt(ma.austritt).slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(aus)) return tagIso > aus;
  return ma.aktiv === false && tagIso >= heuteIso;
}

/** Der Kalendertag der Schicht in Berlin, auch auf einem Gerät mit anderer Uhr. */
const tagVon = (e, monday) => { const d = monday && Number.isInteger(+e.tag) ? dayDate(monday, +e.tag) : null; return d ? isoDay(d) : ""; };

/** Ist die Schicht zu Ende ? Ohne lesbare Uhrzeit : erst am nächsten Tag. */
export function schichtVorbei(e, monday, jetzt = new Date()) {
  const en = schichtEnde(e, monday);
  if (en) return en.getTime() <= jetzt.getTime();
  const tag = tagVon(e, monday);
  return !!tag && tag < berlinTag(jetzt);
}

/**
 * Der Prüfer für eine Woche : (Einsatz) → Grund, warum die Person nicht antritt, sonst null.
 * `beendet: false` : eine beendete Schicht zählt weiter (die Bestätigung wird auch danach gebraucht, der Lohn wartet auf sie).
 */
export function nichtAntretenPruefer({ monday, jetzt = new Date(), lage = stand, beendet = true } = {}) {
  const abwesend = abwesenheitsPruefer({ antraege: lage.antraege || [], freigaben: lage.freigaben });
  const leute = Array.isArray(lage.mitarbeiter) ? lage.mitarbeiter : [], jeId = new Map(leute.filter((m) => m && txt(m.id)).map((m) => [txt(m.id), m]));
  const heute = berlinTag(jetzt);
  const person = (e) => {
    if (txt(e.maId)) return jeId.get(txt(e.maId)) || null;
    const n = txt(e.name).toLowerCase(), l = n ? leute.filter((m) => m && txt(m.name).toLowerCase() === n) : [];
    return l.length === 1 ? l[0] : null;   // zwei gleiche Namen : im Zweifel bleibt der Alarm
  };
  return (e) => {
    if (!e) return null;
    if (beendet && schichtVorbei(e, monday, jetzt)) return "beendet";
    const tag = tagVon(e, monday);
    if (istWegAm(person(e), tag, heute)) return "ausgetreten";
    return tag && abwesend({ maId: e.maId, name: e.name, datum: tag }) ? "abwesend" : null;
  };
}
