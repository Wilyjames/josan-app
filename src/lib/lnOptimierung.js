// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG — DIE SIEBEN VORSCHLÄGE AUS DEM REJEU DER 117 NACHWEISE 2026.
//
//  Coordinateur A (Branche a/lohn-optimierung-0911). Proprietaire hat am 09.11.2026 abends entschieden (« Die Schalter ») ;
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
//   ⑦ VMA_AUSSENDIENST_EUR     — Q7 : 8 € (Proprietaire ; `sd.vmaAussendienstEur`) je Tag mit Code 999, als Außendienst markiert
//                                (`e.aussendienst === true` oder `sd.aussendienst[maId]` = Liste « YYYY-MM-DD »
//                                bzw. « immer ») ; statt des Baustellen-VMA — nie doppelt, auch unter 8 h. 0 = aus.
//
//  Rein : weder Magazin noch Netz. Kein Import aus lib/lohn.js (lohn.js und vertrag.js lesen diese Datei).
// ============================================================
import { clean, parseHM, rund2 } from "./format.js";
import { lohnEinstellungWert, monatVonDatum } from "./lohnEinstellungenWirkung.js"; /* P1 P49 (lohn:einstellungen, AUS = les constantes) : F1 Minijob-Grenze, A9 FZ ganze Schicht */ import { lnTag, lnAbgleichGilt, lnOptAb, LN_OPT_AB } from "./lnAbgleich.js"; import { schalterAn as fzSchalterAn } from "./schalterKarte.js"; import { funktionsCode, funktionsLabel } from "./funktionen.js"; import { lohnEntscheidAn, LOHN_ENTSCHEIDE_SCHALTER } from "./lohnEntscheide1111.js";   // T47 : lohn:feiertag_stundengenau, lu dans app_config au moment du calcul   // 11.11.2026 : die Entscheide hinter Schaltern (AUS)   // ⑧ (11.11.2026) : die Lohngruppe ist ein Code des Katalogs

export const LN_OPTIMIERUNG_AB = LN_OPT_AB;

// ---------- Die Schalter ----------
//  09.11.2026 (abends) · ANTWORTEN PROPRIETAIRES AUF DAS QCM : ① A + je Mitarbeiter einstellbar ; ② A ; ③ B (die Pause der
//  App bleibt — PAUSE_AUS_SCHICHTMODELL aus, der Code bleibt) ; ④ B (NZ 23–06 ohne Deckel — NZ_MAX_6H aus) ; ⑤ A ;
//  ⑥ Werkstudent A ; ⑦ VMA Außendienst 8 € (nicht 25), global einstellbar (`sd.vmaAussendienstEur`).
export const AZK_STANDARD_VORTRAGEN = true;
export const AZK_MODUS_JE_MA = true;
export const MINIJOB_REST_INS_AZK = true;
export const PAUSE_AUS_SCHICHTMODELL = false;
export const NZ_MAX_6H = false;
export const FZ_GANZE_SCHICHT = true;
export const WERKSTUDENT_OHNE_ZULAGEN = true;
export const VMA_AUSSENDIENST_EUR = 8;

// ---------- Die Zahlen dazu ----------
export const MINIJOB_GRENZE_EUR = 603;   // 2026
/** Die gesetzliche Grenze, sobald sie sich ändert (« gültig ab » JJJJ-MM). 2027 : Mindestlohn 14,60 € × 130 / 3, aufgerundet (§ 8 Abs. 1a SGB IV ; Minijob-Zentrale, gelesen am 26.12.2026). Schlüssel lohn:minijob_grenze_2027_1226. */
export const MINIJOB_GRENZE_GESETZ = Object.freeze([Object.freeze({ ab: "2027-01", eur: 633 })]);
export const MINIJOB_2027_SCHALTER = "lohn:minijob_grenze_2027_1226";
export function minijobGrenzeGesetz(monat) {
  const m = monatVonDatum(monat); if (!m) return MINIJOB_GRENZE_EUR; try { if (fzSchalterAn(MINIJOB_2027_SCHALTER) !== true) return MINIJOB_GRENZE_EUR; } catch { return MINIJOB_GRENZE_EUR; }
  return MINIJOB_GRENZE_GESETZ.filter((x) => x.ab <= m).reduce((_, x) => x.eur, MINIJOB_GRENZE_EUR);
}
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
export const AZK_MODI = Object.freeze(["vortragen", "auszahlen"]);
/** Der AZK-Modus EINES Mitarbeiters (Proprietaire, 09.11.2026 : « réglable par Mitarbeiter, défaut vortragen ») :
 *  `sd.azkModus[maId]` (der Schirm Lohn › AZK schreibt dort), sonst `ma.azkModus` ; "" = Standard. */
export function azkModusVon(sd, ma) {
  const karte = sd && sd.azkModus && typeof sd.azkModus === "object" ? sd.azkModus : null;
  const roh = (karte && ma && ma.id != null ? karte[ma.id] : null) ?? (ma ? ma.azkModus : null);
  const m = clean(roh == null ? "" : roh).toLowerCase();
  return AZK_MODI.includes(m) ? m : "";
}
/** Bleibt der Aufbau des Vormonats in diesem Monat im Konto (Vorschlag 0 statt « alles auszahlen ») ?
 *  Vor dem 01.12.2026 : wie bisher. Ab dann : der Modus des Mitarbeiters ; ohne ihn `sd.azkImKontoAb`
 *  (gesetzt) ; sonst « vortragen ». */
export function azkImKontoGilt(sd, monat, ma = null) {
  const alt = lnAbgleichGilt(sd, "azkImKontoAb", monat);
  if (!lnOptGilt(sd, "azkVortragenAb", monat)) return alt;
  const modus = AZK_MODUS_JE_MA ? azkModusVon(sd, ma) : "";
  if (modus) return modus === "vortragen";
  if (alt) return true;
  if (sd && clean(sd.azkImKontoAb == null ? "" : sd.azkImKontoAb) !== "") return false;
  return AZK_STANDARD_VORTRAGEN;
}
/** Der Schreiber des Schirms : `sd.azkModus[maId]` setzen ("" = zurück zum Standard). Rend die neuen Stammdaten. */
export function azkModusSetzen(sd, maId, modus) {
  const m = AZK_MODI.includes(modus) ? modus : "";
  const karte = { ...((sd && sd.azkModus) || {}) };
  if (m) karte[maId] = m; else delete karte[maId];
  const neu = { ...(sd || {}) };
  if (Object.keys(karte).length) neu.azkModus = karte; else delete neu.azkModus;
  return neu;
}

// ---------- ② Minijob ----------
export const istGeringfuegig = (ma) => /^geringfuegig/.test(String((ma && ma.vertrag) || ""));
export function minijobGrenze(sd, monat) {   // P1 P49 : `monat` (JJJJ-MM ou date) — la Minijob-Grenze réglée « gültig ab » (F1) ; sans mois ou AUS = comme avant
  const e = lohnEinstellungWert("minijob.grenze", monat, NaN); const n = Number.isFinite(e) && e > 0 ? e : Number(String((sd && sd.minijobGrenze) ?? "").replace(",", "."));   // P1 P49 (relecture a2-droits) : une version illisible ou ≤ 0 retombe sur sd.minijobGrenze, puis 603 — jamais sur 603 en sautant sd
  return Number.isFinite(n) && n > 0 ? n : minijobGrenzeGesetz(monat);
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
export const NZ_OHNE_PAUSE_SCHALTER = "lohn:nz_ohne_pause_1117", NZ_OHNE_PAUSE_AB = "2026-10-01";
/** 17.11.2026 : gilt « NZ ohne Pausenabzug, höchstens 6 h » an diesem Tag ? Nur mit dem Schalter (AUS im Standard) und ab dem 01.10.2026 ; ein unlesbarer Tag : NEIN. */
export function nzOhnePauseGilt(datum) { if (!lohnEntscheidAn(NZ_OHNE_PAUSE_SCHALTER)) return false; const t = datum == null || datum === "" ? "" : lnTag(datum); return !!t && t >= NZ_OHNE_PAUSE_AB; }
export const FZ_GANZE_SCHICHT_OKT_SCHALTER = "lohn:fz_ganze_schicht_okt_1117", FZ_GANZE_SCHICHT_OKT_AB = "2026-10-01";
/** 17.11.2026 : gilt « FZ auf die ganze am Feiertag beginnende Schicht » an diesem Tag ? Nur mit dem Schalter (AUS im Standard) und ab dem 01.10.2026 ; ein unlesbarer Tag : NEIN. */
/* A4 (17.11.2026) : der Beginntag der Schicht ist der PLAN-Tag, nicht der erste gestempelte Tag — Schalter lohn:fz_beginn_plantag_1117, AUS = wie bisher */ export const FZ_BEGINN_PLANTAG_SCHALTER = "lohn:fz_beginn_plantag_1117"; export function fzBeginnTag(ctx, base) { const plan = base && lohnEntscheidAn(FZ_BEGINN_PLANTAG_SCHALTER) ? lnTag(base) : ""; return plan || (ctx && ctx.startTag) || ""; }
export function fzGanzeSchichtOktGilt(datum) { if (!lohnEntscheidAn(FZ_GANZE_SCHICHT_OKT_SCHALTER)) return false; const t = datum == null || datum === "" ? "" : lnTag(datum); return !!t && t >= FZ_GANZE_SCHICHT_OKT_AB; }
/** Die Stunden einer Regel nach den neuen Regeln, sonst `alt`. `ctx` : m, mNach (Minuten im Fenster, davon nach
 *  Mitternacht), mitternacht, pauseMin, net (Minuten), fey (Set), startTag (ISO des ersten gelebten Tages), fensterLos. */
export function zuschlagStundenOpt(sd, r, base, ctx, alt) {
  if (!r || !ctx) return alt;
  if (r.typ === "nacht" && nzOhnePauseGilt(base)) return ctx.m > 0 ? Math.max(0, Math.min(+ctx.net || 0, NZ_MAX_STUNDEN * 60, ctx.m)) / 60 : 0;   // 17.11.2026 · Inhaber (QCM) : « Pause non retirée du NZ » — die Stunden im Nachtfenster, höchstens 6 h, ohne Pausenabzug (20:00–05:00 P30 = 6 h) ; Schalter lohn:nz_ohne_pause_1117, AUS = wie bisher
  if (r.typ === "feiertag" && ctx.fensterLos && fzGanzeSchichtOktGilt(base)) return ctx.fey && fzBeginnTag(ctx, base) && ctx.fey.has(fzBeginnTag(ctx, base)) ? Math.max(0, +ctx.net || 0) / 60 : 0;   // 17.11.2026 · Inhaber (QCM) : die GANZE Schicht, die am Feiertag beginnt, trägt FZ, die vom Vorabend nichts — schon ab 01.10.2026 und VOR « stundengenau » (T47, 12.11) ; Schalter lohn:fz_ganze_schicht_okt_1117, AUS = wie bisher
  if (r.typ === "nacht" && NZ_MAX_6H && lnOptGilt(sd, "nachtDeckelAb", base)) {
    if (!(ctx.m > 0)) return 0;
    const roh = ctx.mitternacht ? (ctx.m - ctx.mNach) + Math.max(0, ctx.mNach - (+ctx.pauseMin || 0)) : ctx.m;
    return Math.max(0, Math.min(+ctx.net || 0, NZ_MAX_STUNDEN * 60, roh)) / 60;
  }
  if (r.typ === "nacht" && NZ_DECKEL_6H && lohnEntscheidAn(LOHN_ENTSCHEIDE_SCHALTER.nz6h) && lnOptGilt(sd, "nachtDeckelAb", base)) return Math.min(+alt || 0, NZ_MAX_STUNDEN); if (r.typ === "feiertag" && lohnEinstellungWert("fz.ganzeSchicht", base, FZ_GANZE_SCHICHT) && ctx.fensterLos && lnOptGilt(sd, "feiertagGanzeSchichtAb", base)) { if (feiertagStundengenau()) return alt;   // (A) 11.11.2026 : nur der Deckel, die Stunden (Pause inklusive) wie bisher   // T47 (propriétaire, correction 12.11 12:21Z) : AN, le FZ = les heures faites pendant un jour réglé férié, coupées à minuit, la pause retirée SELON LES RÉGLAGES de l'app (`alt` de zuschlaegeFuer) ; AUS, ⑤ à l'identique
    return ctx.fey && fzBeginnTag(ctx, base) && ctx.fey.has(fzBeginnTag(ctx, base)) ? Math.max(0, +ctx.net || 0) / 60 : 0;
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
/** Der Tagessatz Außendienst : `sd.vmaAussendienstEur` (Lohn › Konditionen), sonst VMA_AUSSENDIENST_EUR (8 €). 0 = aus. */
export function vmaAussendienstEur(sd) {
  const roh = sd ? sd.vmaAussendienstEur : null;
  if (roh != null && roh !== "") { const n = Number(String(roh).replace(",", ".")); if (Number.isFinite(n) && n >= 0 && n <= 100) return Math.round(n * 100) / 100; }
  return VMA_AUSSENDIENST_EUR;
}
export function vmaAussendienstEurSetzen(sd, wert) {
  const neu = { ...(sd || {}) };
  const s = String(wert == null ? "" : wert).trim().replace(",", ".");
  if (s === "") { delete neu.vmaAussendienstEur; return neu; }
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0 || n > 100) return null;
  neu.vmaAussendienstEur = Math.round(n * 100) / 100;
  return neu;
}
export const istAussendienstCode = (fn) => { const s = String(fn == null ? "" : fn).trim(); return s.slice(0, 3) === VMA_AUSSENDIENST_CODE && !/^\d{4}/.test(s); };
/** Ist dieser Tag als Außendienst markiert ? Das Einsatz-Feld, sonst die Stammdaten-Karte `sd.aussendienst`. */
export function aussendienstMarkiert(sd, ma, e, tagIso) {
  if (!AUSSENDIENST_MARKIERUNG) return false;
  if (e && e.aussendienst === true) return true;
  const karte = sd && sd.aussendienst;
  if (!karte || typeof karte !== "object" || !ma || ma.id == null) return false;
  const x = karte[ma.id];
  if (x === true || (typeof x === "string" && clean(x).toLowerCase() === "immer")) return true;
  return Array.isArray(x) && x.some((t) => String(t == null ? "" : t).slice(0, 10) === String(tagIso || "").slice(0, 10));
}
/** Der VMA-Satz des Tages für einen Außendienst-Einsatz (Code 999, markiert, ab Stichtag), sonst 0. */
export function vmaAussendienstSatz(sd, ma, e, tagIso, funktion = null) {
  const satz = vmaAussendienstEur(sd);
  if (!(satz > 0)) return 0;
  if (!istAussendienstCode(funktion != null ? funktion : e && e.funktion)) return 0;
  if (!aussendienstMarkiert(sd, ma, e, tagIso) || !lnOptGilt(sd, "vmaAussendienstAb", tagIso)) return 0;
  return satz;
}
/** Der Nachweis : die Tageszeilen eines markierten 999-Tages tragen den Außendienst-VMA (die erste Zeile des
 *  Tages, die übrigen 0), statt der 8 €. `erlaubt(tag)` : der Vertrag ; `zahlt(tag)` : Regime « auszahlung ». */
export function vmaAussendienstZeilen(zeilen, { sd, ma, erlaubt = () => true, zahlt = () => true } = {}) {
  const tagesSatz = vmaAussendienstEur(sd);
  if (!(tagesSatz > 0) || !Array.isArray(zeilen)) return 0;
  const tage = new Map();
  for (const z of zeilen) if (z && z.art === "einsatz") { const l = tage.get(z.datum) || []; l.push(z); tage.set(z.datum, l); }
  let n = 0;
  for (const [tag, l] of tage) {
    const ad = l.some((z) => vmaAussendienstSatz(sd, ma, { aussendienst: z.aussendienst === true }, tag, z.buero === true ? VMA_AUSSENDIENST_CODE : z.code) > 0);   // `buero` : die Zeile des Codes 999 (mindestZeileIstBuero)
    if (!ad) continue;
    const satz = erlaubt(tag) ? tagesSatz : 0;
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

// ---------- ⑦b Der Außendienst-Knopf (Proprietaire, Korrektur 09.11.2026) ----------
//  « un BOUTON pour marquer un jour Außendienst » : der Knopf in der Tageszeile des Nachweises (Baustelle UND Büro)
//  schreibt `sd.aussendienst[maId]` (Liste « YYYY-MM-DD »). AUSSENDIENST_MARKIERUNG = false : keine Markierung zählt
//  mehr (der VMA Außendienst fällt weg, die Tage rechnen wie bisher).
export const AUSSENDIENST_MARKIERUNG = true;
/** Die markierten Tage eines Mitarbeiters (Liste) ; « immer » / true = null (jeder Tag). */
export function aussendienstTage(sd, maId) {
  const x = sd && sd.aussendienst && typeof sd.aussendienst === "object" ? sd.aussendienst[maId] : null;
  if (x === true || (typeof x === "string" && clean(x).toLowerCase() === "immer")) return null;
  return Array.isArray(x) ? x.map((t) => String(t == null ? "" : t).slice(0, 10)).filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t)) : [];
}
/** Kann der Knopf an dieser Zeile stehen ? Ein 999-Tag (Baustelle : `buero` / Code 999) oder ein Büro-Tag, ab Stichtag. */
export function aussendienstKnopfZeile(sd, z) {
  if (!AUSSENDIENST_MARKIERUNG || !z || !z.datum) return false;
  const ok = (z.art === "einsatz" && (z.buero === true || istAussendienstCode(z.code))) || (z.art === "kategorie" && z.kategorie === "buero");
  return ok && lnOptGilt(sd, "vmaAussendienstAb", z.datum);
}
/** Schaltet den Tag um ; gibt die neuen Stammdaten zurück, oder null (« immer » : nichts umzuschalten). */
export function aussendienstUmschalten(sd, maId, tagIso) {
  const t = String(tagIso == null ? "" : tagIso).slice(0, 10);
  if (maId == null || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return null;
  const alt = aussendienstTage(sd, maId); if (alt == null) return null;
  const liste = alt.includes(t) ? alt.filter((x) => x !== t) : [...alt, t].sort();
  const karte = { ...((sd && sd.aussendienst && typeof sd.aussendienst === "object") ? sd.aussendienst : {}) };
  if (liste.length) karte[maId] = liste; else delete karte[maId];
  const neu = { ...(sd || {}) };
  if (Object.keys(karte).length) neu.aussendienst = karte; else delete neu.aussendienst;
  return neu;
}
/** Der Büro-Nachweis : die Büro-Zeile eines markierten Tages trägt den VMA Außendienst (eine je Tag) — ausser der
 *  Tag trägt ihn schon an einer Baustellen-Zeile (nie doppelt). */
export function vmaAussendienstBueroZeilen(zeilen, { sd, ma, erlaubt = () => true, zahlt = () => true } = {}) {
  const tagesSatz = vmaAussendienstEur(sd);
  if (!(tagesSatz > 0) || !Array.isArray(zeilen)) return 0;
  const gesehen = new Set(zeilen.filter((z) => z && z.art === "einsatz" && z.vmaAussendienst).map((z) => z.datum));
  let n = 0;
  for (const z of zeilen) {
    if (!z || z.art !== "kategorie" || z.kategorie !== "buero" || gesehen.has(z.datum)) continue;
    if (!(vmaAussendienstSatz(sd, ma, { aussendienst: z.aussendienst === true }, z.datum, VMA_AUSSENDIENST_CODE) > 0)) continue;
    gesehen.add(z.datum);
    const satz = erlaubt(z.datum) ? tagesSatz : 0;
    z.vma = satz; z.vmaZahlt = satz > 0 && !!zahlt(z.datum); z.vmaAussendienst = true; n++;
  }
  return n;
}

// ---------- T47 (12.11.2026, décision du propriétaire ; M1.ba-11) ----------
//  « Une heure faite pendant un jour réglé férié est une heure FZ ; la Schicht est coupée à minuit. »
//  AN : à la place de ⑤, le FZ = les heures faites pendant un jour de la liste réglée, coupées à minuit, la
//  pause retirée comme l'app le prévoit (`alt` = le calcul de `zuschlaegeFuer`, lohn.js:697-704, 738) — correction
//  du propriétaire du 12.11 12:21Z (elle remplace la ligne « pause non retirée » de 10:44Z). Le plancher de 8 h
//  (chantier) et les exceptions du Lohnmanager existent déjà dans lohn/logic.js (`mindestJeTag`, `lohnSonderfall`,
//  `LOHN_MANAGER_IST_VOR_BODEN`) : réutilisés, pas doublés. Même Stichtag que ⑤ (01.12.2026) : avant, rien ne change.
//  AUS (défaut) : ⑤ d'aujourd'hui, à l'identique. Taux inchangés.
//  Interrupteur : app_config read_from["lohn:feiertag_stundengenau"] === "an", lu À CHAQUE CALCUL ; absent,
//  autre valeur, carte illisible : AUS. Fiche : docs/schalter/lohn-feiertag-stundengenau.md.
export const FEIERTAG_STUNDENGENAU_SCHALTER = "lohn:feiertag_stundengenau";
var FEIERTAG_STUNDENGENAU;   // undefined = la carte app_config ; true/false = forcé par un banc
export function feiertagStundengenau() {
  if (FEIERTAG_STUNDENGENAU !== undefined) return FEIERTAG_STUNDENGENAU;
  try { return fzSchalterAn(FEIERTAG_STUNDENGENAU_SCHALTER) === true; } catch { return false; }
}
export function feiertagStundengenauSetzen(an) { FEIERTAG_STUNDENGENAU = an == null ? undefined : !!an; }
// ---------- ⑧ Die Lohngruppe des Vertrags (Entscheid des Inhabers, 11.11.2026 — F) ----------
//  Ab 01.10.2026 (`sd.lohngruppeVertragAb`, Standard LN_OPT_FELD_STANDARD) wird JEDE Baustellen-Stunde zum Satz der
//  Lohngruppe des Vertrags bezahlt (Grundlohn + Zusatz DIESES Codes, oder dessen expliziter Satz — lib/lohn.js#rateFor),
//  nicht zum Satz der Funktion der Schicht. Die Lohngruppe ist eine Einstellung JE PERSON : `sd.lohngruppeAbrechnung[maId]`
//  (Stammdaten-Karte, wie `sd.azkModus`), sonst `ma.lohngruppeAbrechnung`, sonst `ma.lohngruppe` (die des Vertrags).
//  « zeile » = je Person ausgeschaltet (die Funktion der Schicht, wie bisher). Ohne Lohngruppe : nichts ändert sich.
//  Das Büro (Code 999, eigener Lohn) behält seinen Code. Schalter `lohn:entscheide_1111_lohngruppe_vertrag` AUS (Standard)
//  oder LOHNGRUPPE_VERTRAG = false : die alte Rechnung, auf das Byte.
export const LOHNGRUPPE_VERTRAG = true;
export const LOHNGRUPPE_ZEILE = "zeile";
/** Die Lohngruppe der Abrechnung EINER Person ("" = keine ; « zeile » = ausgeschaltet). */
export function lohngruppeVertragVon(sd, ma) {
  const karte = sd && sd.lohngruppeAbrechnung && typeof sd.lohngruppeAbrechnung === "object" ? sd.lohngruppeAbrechnung : null;
  const roh = (karte && ma && ma.id != null ? karte[ma.id] : null) ?? (ma ? (ma.lohngruppeAbrechnung ?? ma.lohngruppe) : null);
  return clean(roh == null ? "" : roh);
}
/** Die Funktion, deren Satz die Stunde bezahlt : die Lohngruppe des Vertrags ab Stichtag, sonst `funktion`. */
export function satzFunktionAm(sd, ma, funktion, datum) {
  if (!LOHNGRUPPE_VERTRAG || !lohnEntscheidAn(LOHN_ENTSCHEIDE_SCHALTER.lohngruppe) || istAussendienstCode(funktion)) return funktion;
  const lg = lohngruppeVertragVon(sd, ma);
  if (!lg || lg.toLowerCase() === LOHNGRUPPE_ZEILE) return funktion;
  const c = funktionsCode(lg);   // nur ein Code des Katalogs (« 250 », « 250 BE ») — eine unlesbare Lohngruppe ändert nichts
  if (!c || istAussendienstCode(c)) return funktion;
  return lnOptGilt(sd, "lohngruppeVertragAb", datum) ? funktionsLabel(c) : funktion;
}
/** Der Nachweis (modules/lohn/nachweis.js) : `{ lohngruppe: code }`, wenn die Lohngruppe des Vertrags den Code der Zeile
 *  ersetzt (`satzFunktionAm`, dieselbe Eingabe `e.funktion` wie lib/lohn.js#lohnVoll), sonst `{}` — die Zeile von heute. */
export function lohngruppeZeile(sd, ma, funktion, code, datum) {
  const lg = satzFunktionAm(sd, ma, funktion, datum);
  if (lg === funktion) return {};
  const c = funktionsCode(lg);
  return c && String(c) !== String(code || "") ? { lohngruppe: c } : {};
}

//  11.11.2026 · ENTSCHEIDE DES INHABERS (m2/lohn-entscheide-1111) — eigene Stichtage je Regel (lib/lnAbgleich.js#LN_OPT_FELD_STANDARD) :
//  ① vortragen ab 01.09.2026 · ④ nur der 6-h-Deckel (NZ_DECKEL_6H) ab 01.10.2026 · ⑥ ab 01.10.2026 · ⑦ ab 01.10.2026 ·
//  ⑧ Lohngruppe des Vertrags ab 01.10.2026 · Zeitumstellung : Uhrzeit ab 01.10.2026 (lib/lohn.js#uhrzeitStattGelebtAb).
//  Jeder dieser Stichtage gilt NUR mit seinem Schalter EIN (lib/lohnEntscheide1111.js, Standard AUS = die Rechnung von heute).
//  ② ③ ⑤ bleiben beim 01.12.2026 (nicht entschieden).
/** 11.11.2026 · ENTSCHEID DES INHABERS (A), Schalter `lohn:entscheide_1111_nz6h` (AUS = kein Deckel, wie heute) : NZ höchstens 6 h je Schicht, ab 01.10.2026 (`sd.nachtDeckelAb`,
 *  Standard LN_OPT_FELD_STANDARD). NUR der Deckel : die Pause geht von den Nachtstunden ab wie bisher
 *  (NZ_MAX_6H bleibt aus — dessen « Pause nur nach Mitternacht » ist NICHT entschieden). */
export const NZ_DECKEL_6H = true;
