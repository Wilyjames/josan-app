// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG — DIE SIEBEN VORSCHLÄGE AUS DEM REJEU DER 117 NACHWEISE 2026.
//
//  Coordinateur A (Branche a/lohn-optimierung-0911). Wilfrid hat die Fragen Q1–Q7 noch NICHT entschieden :
//  jede Regel steht hier hinter EINER benannten Konstante (der Vorschlag von A als Standard) — eine Konstante
//  auf `false` (bzw. 0) = die heutige Rechnung, sonst nichts umzuschreiben.
//
//  DATIERT : jede Regel gilt erst für Schichten / Monate AB dem 01.12.2026 (`LN_OPT_AB`, lib/lnAbgleich.js) —
//  ein eigenes Stammdaten-Feld (`sd.<feld>`, « YYYY-MM-DD » oder « aus ») verschiebt den Stichtag. September,
//  Oktober und November bleiben auf das Byte, was sie sind. Ein Tag, der sich NICHT lesen lässt, bleibt bei
//  der alten Rechnung (anders als der LN-Abgleich : hier wird nichts geraten). Prüfwelten mit
//  `setLnAbgleichStandard("aus")` / `setLnKonformitaetStandard("aus")` und Stammdaten mit
//  `lnAbgleichAb: "aus"` behalten die alte Rechnung.
//
//   ① AZK_STANDARD_VORTRAGEN   — Q1 : der Aufbau wird im Folgemonat NICHT mehr von selbst ausgezahlt (1008),
//                                er bleibt im Konto ; « auszahlen » bleibt ein Monatsentscheid des Lohnmanagers.
//   ② MINIJOB_REST_INS_AZK     — Q2/Q10 : Geringfügig — das Brutto (ohne VMA) ist an der Minijob-Grenze
//                                (603 €, `sd.minijobGrenze`) gedeckelt ; der Rest geht als Stunden ins AZK,
//                                bezahlbar, nie verloren.
//   ③ PAUSE_AUS_SCHICHTMODELL  — Q3 : die Pause des Schichtmodells (06–18 / 18–06 ohne Pause, 21:00–07:45 und
//                                22:00–08:45 mit 45 min ; `sd.schichtPausen`) oder die des Plans (« 21:00-07:45 P45 »
//                                in der Uhrzeit-Zelle) ; sonst die Pausenregel wie heute. Die ArbZG-Warnungen
//                                rechnen weiter auf den Netto-Minuten : sie sehen die 12 h.
//   ④ NZ_MAX_6H                — Q4 : Nachtzuschlag höchstens 6 h je Schicht ; die Pause geht nur ab, wenn die
//                                Schicht über Mitternacht geht (und nur vom Teil danach) — eine Frühschicht
//                                04:00–14:45 behält ihre 2 h.
//   ⑤ FZ_GANZE_SCHICHT         — Q5 : die GANZE Netto-Schicht, die AN einem Feiertag beginnt, trägt FZ ; eine
//                                Schicht vom Vorabend nicht. (SZ bleibt anteilig am Sonntag.)
//   ⑥ WERKSTUDENT_OHNE_ZULAGEN — Q6 : Werkstudent ohne Zuschläge und ohne VMA ; die Vertragsart
//                                « werkstudent_80_mz » (Feld `mitZulagen`) schaltet sie wieder ein.
//   ⑦ VMA_AUSSENDIENST_EUR     — Q7 : 25 € je Tag mit Code 999, der als Außendienst markiert ist
//                                (`e.aussendienst === true` oder `sd.aussendienst[maId]` = Liste « YYYY-MM-DD »
//                                bzw. « immer ») ; statt der 8 € — nie doppelt. 0 = aus.
//
//  Rein : weder Magazin noch Netz. Kein Import aus lib/lohn.js (lohn.js und vertrag.js lesen diese Datei).
// ============================================================
import { clean, parseHM, rund2 } from "./format.js";
import { lnTag, lnAbgleichGilt, lnOptAb, LN_OPT_AB } from "./lnAbgleich.js";

export const LN_OPTIMIERUNG_AB = LN_OPT_AB;

// ---------- Die Schalter (Vorschlag von A) ----------
export const AZK_STANDARD_VORTRAGEN = true;
export const MINIJOB_REST_INS_AZK = true;
export const PAUSE_AUS_SCHICHTMODELL = true;
export const NZ_MAX_6H = true;
export const FZ_GANZE_SCHICHT = true;
export const WERKSTUDENT_OHNE_ZULAGEN = true;
export const VMA_AUSSENDIENST_EUR = 25;

// ---------- Die Zahlen dazu ----------
export const MINIJOB_GRENZE_EUR = 603;
export const NZ_MAX_STUNDEN = 6;
export const VMA_AUSSENDIENST_CODE = "999";
/** Die Schichtmodelle der Nachweise mit IHRER Pause (Minuten), Schlüssel « HH:MM-HH:MM ». */
export const SCHICHTMODELL_PAUSEN = Object.freeze({ "06:00-18:00": 0, "18:00-06:00": 0, "21:00-07:45": 45, "22:00-08:45": 45 });
/** ⑥ Die Vertragsart, die einem Werkstudenten Zuschläge und VMA zurückgibt (vertrag.js hängt sie an VERTRAGSARTEN). */
export const VERTRAG_WERKSTUDENT_MIT_ZULAGEN = Object.freeze({ id: "werkstudent_80_mz", label: "Werkstudent 80 h · mit Zuschlägen und VMA", stunden: 80, zuschlaege: true, mitZulagen: true });

/** Gilt die Regel `feld` (Stichtag `lnOptAb`) an diesem Tag / in diesem Monat ? Unlesbar = NEIN. */
export function lnOptGilt(sd, feld, datum) {
  if (datum == null || datum === "") return false;
  const t = lnTag(datum);
  return !!t && t >= lnOptAb(sd, feld);
}

// ---------- ① AZK ----------
/** Bleibt der Aufbau des Vormonats in diesem Monat im Konto (Vorschlag 0 statt « alles auszahlen ») ?
 *  `sd.azkImKontoAb` (Stammdaten, gesetzt) entscheidet allein ; sonst ab dem 01.12.2026 « vortragen ». */
export function azkImKontoGilt(sd, monat) {
  if (lnAbgleichGilt(sd, "azkImKontoAb", monat)) return true;
  if (sd && clean(sd.azkImKontoAb == null ? "" : sd.azkImKontoAb) !== "") return false;
  return AZK_STANDARD_VORTRAGEN && lnOptGilt(sd, "azkVortragenAb", monat);
}

// ---------- ② Minijob ----------
export const istGeringfuegig = (ma) => /^geringfuegig/.test(String((ma && ma.vertrag) || ""));
export function minijobGrenze(sd) {
  const n = Number(String((sd && sd.minijobGrenze) ?? "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : MINIJOB_GRENZE_EUR;
}
export function minijobDeckelGilt(sd, ma, monat) {
  return MINIJOB_REST_INS_AZK && istGeringfuegig(ma) && lnOptGilt(sd, "minijobDeckelAb", monat);
}
/** Deckelt das Brutto eines Minijob-Monats an der Grenze — NACH azkFolgemonat (mutiert `azk`, Stunden).
 *  `ohneAzk` : das Brutto des Monats ohne AZK-Geld und ohne VMA (€). Der Überschuss verlässt das Geld in
 *  dieser Reihenfolge : erst der ausgezahlte Vormonats-Aufbau, dann der bezahlte Abbau, zuletzt wird mehr
 *  einbehalten (Aufbau) — jede Stunde bleibt im Konto, bezahlbar. Rend die Spur `azk.minijob` oder null. */
export function minijobDeckeln(azk, { grenze = MINIJOB_GRENZE_EUR, grundlohn = 0, ohneAzk = 0 } = {}) {
  const g = +grundlohn;
  if (!azk || !(g > 0) || !(+grenze > 0)) return null;
  const R2 = (x) => Math.round((+x || 0) * 100) / 100;
  const geld = (h) => rund2((+h || 0) * g);
  const ein = () => (azk.einbehalten != null ? azk.einbehalten : azk.aufbau);
  const brutto = () => rund2(+ohneAzk + geld(azk.abbauBezahlt) + geld(azk.ausgezahlt) - geld(ein()));
  const vorher = brutto();
  if (vorher <= +grenze) return null;
  let verschoben = 0;
  const schieben = (h) => {
    let r = R2(h);
    const a1 = R2(Math.min(r, +azk.ausgezahlt || 0));
    if (a1 > 0) { azk.ausgezahlt = R2(azk.ausgezahlt - a1); r = R2(r - a1); }
    const a2 = R2(Math.min(r, +azk.abbauBezahlt || 0));
    if (a2 > 0) { azk.abbauBezahlt = R2(azk.abbauBezahlt - a2); azk.abbau = R2((+azk.abbau || 0) - a2); r = R2(r - a2); }
    if (r > 0) { azk.aufbau = R2((+azk.aufbau || 0) + r); if (azk.einbehalten != null) azk.einbehalten = R2(azk.einbehalten + r); }
    azk.neu = R2((+azk.neu || 0) + h); azk.bezahlbar = R2((+azk.bezahlbar || 0) + h);
    verschoben = R2(verschoben + h);
  };
  schieben(Math.max(0.01, Math.ceil(((vorher - grenze) / g) * 100 - 1e-9) / 100));
  for (let i = 0; i < 100 && brutto() > +grenze; i++) schieben(0.01);
  if (azk.aufbauEuro != null) azk.aufbauEuro = geld(azk.aufbau);
  azk.minijob = { grenze: +grenze, bruttoVorher: vorher, brutto: brutto(), stunden: verschoben,
    grund: "Minijob-Grenze : das Brutto ist gedeckelt, der Rest bleibt als Stunden im AZK (bezahlbar)" };
  return azk.minijob;
}

// ---------- ③ Pause des Schichtmodells ----------
const hm = (min) => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const schluessel = (von, bis) => { const a = parseHM(von), b = parseHM(bis); return a == null || b == null ? "" : `${hm(a)}-${hm(b)}`; };
/** Die Pause, die der PLAN trägt : eine Zahl (Minuten) oder die Uhrzeit-Zelle « 21:00-07:45 P45 » / « … Pause 45 ». */
export function planPauseAus(quelle) {
  if (typeof quelle === "number") return Number.isFinite(quelle) && quelle >= 0 ? Math.round(quelle) : null;
  const m = /(?:^|[\s(,;/])(?:p|pause)\s*[:=]?\s*(\d{1,3})\s*(?:min\.?|['′])?\s*\)?\s*$/i.exec(clean(quelle == null ? "" : quelle));
  return m ? Number(m[1]) : null;
}
/** Die Modelltafel : der Standard, überschrieben von `sd.schichtPausen` ({ « HH:MM-HH:MM » : Minuten } ; null/"" entfernt). */
export function schichtPausenTafel(sd) {
  const roh = sd && sd.schichtPausen;
  if (!roh || typeof roh !== "object") return SCHICHTMODELL_PAUSEN;
  const out = { ...SCHICHTMODELL_PAUSEN };
  for (const [k, v] of Object.entries(roh)) {
    const [von, bis] = String(k).split(/\s*[-–]\s*/); const key = schluessel(von, bis);
    if (!key) continue;
    if (v == null || v === "") { delete out[key]; continue; }
    const n = Number(String(v).replace(",", "."));
    if (Number.isFinite(n) && n >= 0) out[key] = Math.round(n);
  }
  return out;
}
/** Die Pause (Minuten) des Plans oder des Modells für von–bis, oder null (dann die Pausenregel). */
export function schichtmodellPauseMin(von, bis, { quelle = null, tafel = null } = {}) {
  if (!schluessel(von, bis)) return null;
  const eigen = planPauseAus(quelle);
  if (eigen != null) return eigen;
  const t = tafel || SCHICHTMODELL_PAUSEN;
  const v = t[schluessel(von, bis)];
  return v == null ? null : v;
}

// ---------- ④ ⑤ Nacht und Feiertag (aus zuschlaegeFuer, je Regel) ----------
/** Die Stunden einer Regel nach den neuen Regeln, sonst `alt`. `ctx` : m, mNach (Minuten im Fenster, davon nach
 *  Mitternacht), mitternacht, pauseMin, net (Minuten), fey (Set), startTag (ISO des ersten gelebten Tages), fensterLos. */
export function zuschlagStundenOpt(sd, r, base, ctx, alt) {
  if (!r || !ctx) return alt;
  if (r.typ === "nacht" && NZ_MAX_6H && lnOptGilt(sd, "nachtDeckelAb", base)) {
    if (!(ctx.m > 0)) return 0;
    const roh = ctx.mitternacht ? (ctx.m - ctx.mNach) + Math.max(0, ctx.mNach - (+ctx.pauseMin || 0)) : ctx.m;
    return Math.max(0, Math.min(+ctx.net || 0, NZ_MAX_STUNDEN * 60, roh)) / 60;
  }
  if (r.typ === "feiertag" && FZ_GANZE_SCHICHT && ctx.fensterLos && lnOptGilt(sd, "feiertagGanzeSchichtAb", base)) {
    return ctx.fey && ctx.startTag && ctx.fey.has(ctx.startTag) ? Math.max(0, +ctx.net || 0) / 60 : 0;
  }
  return alt;
}

// ---------- ⑥ Werkstudent ----------
/** Werkstudent ohne Zuschläge / VMA an diesem Tag ? `vertragsartVon` : die Katalog-Lesung (vertrag.js). */
export function werkstudentOhneZulagen(ma, sd, datum, vertragsartVon = null) {
  if (!WERKSTUDENT_OHNE_ZULAGEN) return false;
  const id = String((ma && ma.vertrag) || "");
  if (!/^werkstudent/.test(id)) return false;
  const v = typeof vertragsartVon === "function" ? vertragsartVon(id) : null;
  if (v ? v.mitZulagen === true : id === VERTRAG_WERKSTUDENT_MIT_ZULAGEN.id) return false;
  return lnOptGilt(sd, "werkstudentOhneZulagenAb", datum);
}

// ---------- ⑦ VMA Außendienst ----------
export const istAussendienstCode = (fn) => { const s = String(fn == null ? "" : fn).trim(); return s.slice(0, 3) === VMA_AUSSENDIENST_CODE && !/^\d{4}/.test(s); };
/** Ist dieser Tag als Außendienst markiert ? Das Einsatz-Feld, sonst die Stammdaten-Karte `sd.aussendienst`. */
export function aussendienstMarkiert(sd, ma, e, tagIso) {
  if (e && e.aussendienst === true) return true;
  const karte = sd && sd.aussendienst;
  if (!karte || typeof karte !== "object" || !ma || ma.id == null) return false;
  const x = karte[ma.id];
  if (x === true || (typeof x === "string" && clean(x).toLowerCase() === "immer")) return true;
  return Array.isArray(x) && x.some((t) => String(t == null ? "" : t).slice(0, 10) === String(tagIso || "").slice(0, 10));
}
/** Der VMA-Satz des Tages für einen Außendienst-Einsatz (Code 999, markiert, ab Stichtag), sonst 0. */
export function vmaAussendienstSatz(sd, ma, e, tagIso, funktion = null) {
  if (!(VMA_AUSSENDIENST_EUR > 0)) return 0;
  if (!istAussendienstCode(funktion != null ? funktion : e && e.funktion)) return 0;
  if (!aussendienstMarkiert(sd, ma, e, tagIso) || !lnOptGilt(sd, "vmaAussendienstAb", tagIso)) return 0;
  return VMA_AUSSENDIENST_EUR;
}
/** Der Nachweis : die Tageszeilen eines markierten 999-Tages tragen den Außendienst-VMA (die erste Zeile des
 *  Tages, die übrigen 0), statt der 8 €. `erlaubt(tag)` : der Vertrag ; `zahlt(tag)` : Regime « auszahlung ». */
export function vmaAussendienstZeilen(zeilen, { sd, ma, erlaubt = () => true, zahlt = () => true } = {}) {
  if (!(VMA_AUSSENDIENST_EUR > 0) || !Array.isArray(zeilen)) return 0;
  const tage = new Map();
  for (const z of zeilen) if (z && z.art === "einsatz") { const l = tage.get(z.datum) || []; l.push(z); tage.set(z.datum, l); }
  let n = 0;
  for (const [tag, l] of tage) {
    const ad = l.some((z) => vmaAussendienstSatz(sd, ma, { aussendienst: z.aussendienst === true }, tag, z.buero === true ? VMA_AUSSENDIENST_CODE : z.code) > 0);   // `buero` : die Zeile des Codes 999 (mindestZeileIstBuero)
    if (!ad) continue;
    const satz = erlaubt(tag) ? VMA_AUSSENDIENST_EUR : 0;
    l.forEach((z, i) => { z.vma = i === 0 ? satz : 0; z.vmaZahlt = i === 0 && satz > 0 && !!zahlt(tag); z.vmaAussendienst = true; });
    n++;
  }
  return n;
}
/** Die VMA-Summe des Monats, wenn ein Außendienst-Tag dabei ist (die Tage tragen verschiedene Sätze) ; sonst null
 *  — dann bleibt die Linie « Tage × Satz » wie bisher, auf das Byte. */
export function vmaAussendienstSumme(zeilen, nurGezahlt = false) {
  if (!Array.isArray(zeilen) || !zeilen.some((z) => z && z.vmaAussendienst)) return null;
  return rund2(zeilen.reduce((s, z) => s + (z && z.vma && (!nurGezahlt || z.vmaZahlt) ? +z.vma : 0), 0));
}
