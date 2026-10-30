// ============================================================
//  30.10.2026 · W1-d Geld Büro (Audit 16-H1, 16-H2, 16-H3) — DIE
//  PLAUSIBILITÄT VOR DEM GELD.
//
//  16-H1 · Eine Stundenzahl war nur nach unten begrenzt
//  (`Math.max(0, +stunden)`): 75 statt 7,5 h, oder vertauschte von/bis
//  (17:00–09:00 → über Mitternacht ≈ 15 h netto), wurden ohne Rückfrage
//  gebucht, und „Alle Einträge des Monats validieren“ machte sie zahlbar.
//  Jetzt: über 12 h netto lehnt die Porte ab (ArbZG § 3, Höchstgrenze mit
//  Ausgleich 10 h — 12 h lässt Bereitschafts-/Sonderfälle noch zu); über 10 h
//  und „bis vor von“ (über Mitternacht?) fragt der Schirm nach.
//
//  16-H2 · Ein zweiter Eintrag für denselben MA am selben Tag wurde still
//  addiert. Jetzt fragt der Schirm: „Für diesen Tag sind schon x h erfasst“,
//  und bei überlappenden von/bis deutlicher. Die Porte selbst lehnt das NICHT
//  ab: zwei Büro-Zeitfenster am Tag sind erlaubt (didem-13 ⑥, zwei Envois =
//  zwei Zeilen). Ob Überlappung hart abgelehnt wird, entscheidet der Inhaber.
//
//  16-H3 · `grundlohnAm` gibt ohne Satz 0, `bueroDatevZeilen` überspringt
//  Beträge ≤ 0: ein Stundenlohn-MA mit validierten Stunden, aber ohne
//  (datierten) Grundlohn, fehlte STILL in der DATEV-Büro-Datei. Jetzt eine
//  Prüfliste wie `datevPnrPrueflisteBuero`: der Export wird verweigert, mit
//  Liste und Sprung in die Stundenlöhne.
//
//  Alles hier ist rein (keine Lesung, kein Schreiben): Schirm, Porte und
//  Bank fragen dieselbe Stelle.
// ============================================================
import { tt } from "../../i18n.js";
import { netMinutes, grundlohnAm } from "../../lib/lohn.js";
import { gleicherName } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js";

/** Ab hier fragt der Schirm nach (ArbZG § 3 Satz 1: 8 h, verlängerbar auf 10 h). */
export const BUERO_STUNDEN_RUECKFRAGE = 10;
/** Darüber bucht die Porte nicht. */
export const BUERO_STUNDEN_MAX = 12;

const fh = (h) => String(Math.round((+h || 0) * 100) / 100).replace(".", ",");
const minuten = (hm) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hm || "").trim());
  return m ? (+m[1]) * 60 + (+m[2]) : null;
};

/** Die Nettostunden, genau wie `eintragen` sie bildet. */
export function bueroNetto({ von = "", bis = "", stunden = null } = {}) {
  return stunden != null && stunden !== ""
    ? Math.max(0, +stunden || 0)
    : Math.round((netMinutes(von, bis) / 60) * 100) / 100;
}

/** Die harte Grenze der Porte — wirft über `BUERO_STUNDEN_MAX`. */
export function bueroStundenGrenze(net) {
  if (+net > BUERO_STUNDEN_MAX)
    throw new Error(`${fh(net)} h ${tt("an einem Tag sind nicht möglich")} — ${tt("höchstens")} ${BUERO_STUNDEN_MAX} h. ${tt("Bitte Stundenzahl oder von/bis prüfen.")}`);
}

/** QCM W1D.1 (30.10.2026, Inhaber a: « Refuser au serveur ») — der lebende
 *  Eintrag desselben MA am selben Tag, dessen von/bis sich mit `kandidat`
 *  überschneidet (Mitternacht wie in `bueroRueckfragen`), sonst null. Ohne
 *  von/bis (nur Stundenzahl) gibt es nichts zu überschneiden. Der Server
 *  (Migration 20261031142900) urteilt mit derselben Regel. */
export function bueroUeberlappung(alt = [], { id = null, maId, datum, von = "", bis = "" } = {}) {
  const a = minuten(von), b = minuten(bis);
  if (a == null || b == null) return null;
  const ende = b <= a ? b + 1440 : b;
  return (alt || []).find((e) => {
    if (!e || e.geloescht || (id != null && e.id === id) || e.maId !== maId || e.datum !== datum) return false;
    const x = minuten(e.von), y = minuten(e.bis);
    if (x == null || y == null) return false;
    const yEnde = y <= x ? y + 1440 : y;
    return a < yEnde && x < ende;
  }) || null;
}

/** QCM W1D.1 — die Porte bucht keine Überschneidung (wirft, sonst nichts). */
export function bueroUeberlappungGrenze(alt, kandidat) {
  const u = bueroUeberlappung(alt, kandidat);
  if (u) throw new Error(`${kandidat.von}–${kandidat.bis} ${tt("überschneidet sich mit")} ${u.von}–${u.bis} ${tt("am selben Tag")} — ${tt("nicht gebucht")}.`);
}

/** QCM W1D.3 — die Baustellen, auf denen der MA an `datum` eingeplant ist
 *  (storniert/gelöscht zählt nicht, wie `einsatzTageVon`). `einsaetze` =
 *  allEinsaetze, der Name kommt aus den Stammdaten. Rend die Baustellen-Namen. */
export function bueroEinsaetzeAmTag(einsaetze = [], sd = null, maId, datum) {
  const ma = ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === maId);
  if (!ma || !ma.name || !datum) return [];
  const out = new Set();
  for (const e of einsaetze || []) {
    if (!e || !gleicherName(e.name, ma.name)) continue;
    if (e.wirk && !e.wirk.zaehlt) continue;
    const d = e.date instanceof Date ? e.date : dayDate(e.monday, e.tag);
    if (!d || isNaN(d) || isoDay(d) !== String(datum).slice(0, 10)) continue;
    out.add(String(e.baustelle || tt("Baustelle")));
  }
  return [...out];
}

/** Die Rückfragen vor dem Speichern. `alt` = lebende Einträge (`liste()`),
 *  `ohneId` = der Eintrag, der gerade korrigiert wird (zählt nicht doppelt).
 *  Rend `[{ code, text }]` — leer = nichts zu fragen. */
export function bueroRueckfragen({ alt = [], maId, datum, von = "", bis = "", stunden = null, ohneId = null, einsaetze = [], sd = null } = {}) {
  const fragen = [];
  // QCM W1D.3 (Inhaber a) : eine Baustelle am selben Tag — sonst zahlt man denselben Tag zweimal
  const plan = bueroEinsaetzeAmTag(einsaetze, sd, maId, datum);
  if (plan.length)
    fragen.push({ code: "einsatz",
      text: `${tt("Am selben Tag eingeplant")}: ${plan.join(", ")}. ${tt("Büro-Stunden trotzdem zusätzlich erfassen?")}` });
  const net = bueroNetto({ von, bis, stunden });
  const mitUhr = !(stunden != null && stunden !== "");
  const a = minuten(von), b = minuten(bis);
  if (mitUhr && a != null && b != null && b < a)
    fragen.push({ code: "mitternacht",
      text: `${tt("bis")} ${bis} ${tt("liegt vor")} ${tt("von")} ${von}: ${tt("über Mitternacht?")} (${fh(net)} h)` });
  if (net > BUERO_STUNDEN_RUECKFRAGE && net <= BUERO_STUNDEN_MAX)
    fragen.push({ code: "ueber10",
      text: `${fh(net)} h ${tt("an einem Tag")} — ${tt("mehr als")} ${BUERO_STUNDEN_RUECKFRAGE} h (ArbZG § 3).` });
  const amTag = (alt || []).filter((e) => e && !e.geloescht && e.id !== ohneId
    && e.maId === maId && e.datum === datum);
  if (amTag.length) {
    const schon = amTag.reduce((s, e) => s + (+e.stunden || 0), 0);
    fragen.push({ code: "doppelt",
      text: `${tt("Für diesen Tag sind schon")} ${fh(schon)} h ${tt("erfasst")} (${amTag.length} ${amTag.length === 1 ? tt("Eintrag") : tt("Einträge")}). ${tt("Zusammen")}: ${fh(schon + net)} h.` });
    if (mitUhr && a != null && b != null) {
      const ende = b <= a ? b + 1440 : b;
      const ueber = amTag.find((e) => {
        const x = minuten(e.von), y = minuten(e.bis);
        if (x == null || y == null) return false;
        const yEnde = y <= x ? y + 1440 : y;
        return a < yEnde && x < ende;
      });
      if (ueber)
        fragen.push({ code: "ueberlappung",
          text: `${von}–${bis} ${tt("überschneidet sich mit")} ${ueber.von}–${ueber.bis}.` });
    }
    if (net + schon > BUERO_STUNDEN_RUECKFRAGE && !fragen.some((f) => f.code === "ueber10"))
      fragen.push({ code: "ueber10",
        text: `${fh(schon + net)} h ${tt("an einem Tag")} — ${tt("mehr als")} ${BUERO_STUNDEN_RUECKFRAGE} h (ArbZG § 3).` });
  }
  return fragen;
}

/** 16-H3 · DIE PRÜFLISTE „OHNE STUNDENLOHN“. `lohn` = `bueroLohnMonat(...)`,
 *  `eintraege` = lebende Büro-Einträge. Wer validierte Stunden im
 *  Stundenlohn hat, an deren Tag aber kein Grundlohn gilt, ginge ohne
 *  (oder mit zu kleinem) Betrag in die Datei.
 *  Rend `[{ maId, name, stunden, text, ziel }]` — leer = die Datei darf raus. */
export function bueroOhneSatzPruefliste(lohn, eintraege, sd, monat) {
  const mas = (sd && sd.mitarbeiter) || [];
  const je = new Map();
  for (const e of eintraege || []) {
    if (!e || e.geloescht || !e.geprueft || String(e.datum || "").slice(0, 7) !== monat) continue;
    const k = lohn && lohn[e.maId];
    if (!k || k.fix) continue;   // nicht abgerechnet (EXT-15) oder Fixgehalt: kein Stundensatz nötig
    if (grundlohnAm(sd, e.maId, e.datum) > 0) continue;
    je.set(e.maId, Math.round(((je.get(e.maId) || 0) + (+e.stunden || 0)) * 100) / 100);
  }
  return [...je.entries()].map(([maId, stunden]) => {
    const name = (mas.find((m) => m && m.id === maId) || {}).name || maId;
    return { maId, name, stunden,
      text: `${name} — ${fh(stunden)} h ${tt("validiert, aber ohne Stundenlohn")}`,
      ziel: { view: "loehne", name } };
  }).sort((x, y) => String(x.name).localeCompare(String(y.name), "de"));
}

/** Der Refus, gleiche Form wie `datevPnrVerweigern`. Rend immer `false`. */
export async function bueroOhneSatzVerweigern(liste, { frage = null, oeffne = null, toast = null } = {}) {
  const details = liste.map((x) => x.text).join("\n");
  if (typeof frage === "function") {
    const ja = await frage({ titel: tt("DATEV-Export — keine Datei"),
      text: `${liste.length} ${tt("MA mit Stunden, aber ohne Stundenlohn. Ohne Satz fehlten sie in der Datei. Bitte in den Stundenlöhnen eintragen:")}`,
      details, okLabel: tt("Zur Akte") + ": " + liste[0].name });
    if (ja && typeof oeffne === "function") oeffne(liste[0].ziel);
  } else if (typeof toast === "function") toast(tt("DATEV-Export — keine Datei") + ": " + details, "warn");
  return false;
}
