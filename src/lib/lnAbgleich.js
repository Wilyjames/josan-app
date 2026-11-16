// ============================================================
//  04.11.2026 · LN-ABGLEICH — DER STICHTAG DER REGELN AUS DEN LOHNNACHWEISEN.
//
//  Abgleich der Paie mit den Lohnnachweisen der Firma (Stundenzettel-
//  Zusammenstellung, Lohnkosten-Block). Entscheide des Inhabers :
//   · « tte les regle c est ab 01.09 » — jede Regel des Abgleichs gilt für
//     Schichten / Monate AB dem 01.09.2026 ;
//   · « Aligne tt les reglage selon le documents ».
//
//  Jede Regel hat ihren eigenen Stichtag in den Stammdaten (ein Feld
//  « YYYY-MM-DD »), sonst den gemeinsamen `sd.lnAbgleichAb`, sonst den
//  Standard `LN_ABGLEICH_AB`. Ein Tag, der sich nicht lesen lässt, fällt
//  unter die neue Regel (wie D1, wie `zuschlagBasisAb`).
//
//  Die Felder (alle optional) :
//    zuschlagBasisAb    — %-Zuschläge auf den Grundlohn (lib/lohn.js)
//    zuschlagRegelnAb   — NZ 23–06 · FZ 100 % · ÜZ 25 % über 8 h · SZ 0–24 h
//    pauseZuschlagAb    — die ganze Pause aus dem Nacht-/Sonntags-/Feiertagsteil
//    pausenregelAb      — Pause 30 min bis 9 h brutto (45 erst darüber)
//    vmaAb              — VMA 8 € je Baustellentag ≥ 8 h, ausgezahlt
//    feiertagBezahltAb  — Feiertag nicht gearbeitet : 8 h für Vollzeit, nie Minijob
//    azkFolgemonatAb    — AZK : Aufbau im Folgemonat bezahlt, Abbau nur aus Saldo, NEU ≥ 0
//
//  Rein : weder Magazin noch Netz. Kein Import aus lib/lohn.js (vertrag.js
//  und nachweis.js lesen diese Datei, lohn.js liest vertrag.js).
// ============================================================
import { clean } from "./format.js";
import { lohnEinstellungWert } from "./lohnEinstellungenWirkung.js"; /* P1 P49 (lohn:einstellungen, AUS = les constantes) */ import { isoDay, revDate } from "./dates.js"; import { lohnEntscheidAn, LOHN_ENTSCHEIDE_SCHALTER } from "./lohnEntscheide1111.js";   // 11.11.2026 · Entscheide des Inhabers, hinter Schaltern (AUS)

export const LN_ABGLEICH_AB = "2026-09-01";
export const LN_ABGLEICH_FELDER = Object.freeze(["zuschlagBasisAb", "zuschlagRegelnAb", "pauseZuschlagAb",
  "pausenregelAb", "vmaAb", "feiertagBezahltAb", "azkFolgemonatAb",
  // 05.11.2026 · LN-KONFORMITÄT (Inhaber : « tout réaligné selon et UNIQUEMENT selon les documents ») —
  // aus dem Rejeu aller Lohnnachweise 2025/2026 (Stand der Regeln : docs/LN-ABGLEICH/KONFORMITAET.md) :
  //   zuschlagVertragAb      — Geringfügig und Teilzeit : keine Zuschläge (ÜZ/NZ/SZ/FZ) — in keinem Nachweis
  //   vmaVertragAb           — VMA nur Vollzeit und Werkstudent (nie Geringfügig, nie Teilzeit)
  //   pause6hAb              — bis 6 h brutto keine Pause (30 min erst über 6 h)
  //   pauseNachMitternachtAb — über Mitternacht : die Pause liegt nach 00:00 ; ein Zuschlagsfenster verliert sie
  //                            nur aus seinem Teil nach Mitternacht (Sonntag 20:00–05:45, 45 min : SZ 4 h, NZ 6 h)
  //   azkImKontoAb           — AZK-Aufbau bleibt im Konto (keine Auszahlung im Folgemonat) ; Geld nur als Abbau.
  //                            05.11.2026 · ENTSCHEID DES INHABERS (« B : on garde ta règle, les heures AZK sont payées
  //                            le mois suivant ») : im Standard « aus » (LN_FELD_STANDARD) — der Aufbau wird im Folgemonat
  //                            ausgezahlt (1008) ; per Stammdaten-Feld wieder einschaltbar. Der Lohnmanager entscheidet je
  //                            Monat und Mitarbeiter (modules/lohn/azkMonatsentscheidRegel.js).
  //   mindestAusAb           — keine 8-h-Mindestvergütung (die Nachweise zahlen 2-h-Schichten mit 2 h)
  "zuschlagVertragAb", "vmaVertragAb", "pause6hAb", "pauseNachMitternachtAb", "azkImKontoAb", "mindestAusAb"]);

const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** « aus » : der Abgleich ist ausgeschaltet — die Regel gilt an keinem Tag (alte Rechnung, wie vor dem 04.11.2026). */
export const LN_AUS = "9999-12-31";
const lesbar = (x) => { const s = clean(x == null ? "" : x); return s.toLowerCase() === "aus" ? LN_AUS : ISO.test(s) ? s : ""; };
let STANDARD = LN_ABGLEICH_AB;
/** Der Standard-Stichtag (ohne Feld in den Stammdaten). Für die kalibrierten Prüfwelten (vt2609, vt-lns, …) :
 *  `setLnAbgleichStandard("aus")` hält sie auf der Rechnung, auf der ihr Orakel geeicht ist ; `null` = 01.09.2026. */
export function setLnAbgleichStandard(ab) { STANDARD = lesbar(ab) || LN_ABGLEICH_AB; }
export const lnAbgleichStandard = () => STANDARD;

/** 05.11.2026 · LN-KONFORMITÄT — die sechs Regeln aus dem Rejeu der Nachweise (Felder unten in LN_ABGLEICH_FELDER). */
export const LN_KONFORMITAET_FELDER = Object.freeze(["zuschlagVertragAb", "vmaVertragAb", "pause6hAb", "pauseNachMitternachtAb", "azkImKontoAb", "mindestAusAb"]);
let KONFORMITAET_STANDARD = "";
/** Für die kalibrierten Prüfwelten, die VOR dem Rejeu geeicht sind (8-h-Boden, Minijob-Zuschläge, Aufbau im Folgemonat
 *  ausgezahlt …) : `setLnKonformitaetStandard("aus")` hält NUR diese sechs Regeln aus — vor `sd.lnAbgleichAb` ;
 *  ein eigenes Feld der Stammdaten geht weiter vor. `null` : wie die übrigen Regeln. */
export function setLnKonformitaetStandard(ab) { KONFORMITAET_STANDARD = lesbar(ab); }

/** 05.11.2026 · Der eigene Standard einzelner Felder (vor `sd.lnAbgleichAb`) : `azkImKontoAb` « aus » — Entscheid des
 *  Inhabers vom 05.11.2026 über die Dokumente (docs/LN-ABGLEICH/KONFORMITAET.md). */
export const LN_FELD_STANDARD = Object.freeze({ azkImKontoAb: "aus" });

/** Der Stichtag einer Regel : eigenes Feld → (Prüfwelten) → Feld-Standard → `sd.lnAbgleichAb` → Standard (01.09.2026). « aus » = nie. */
export function lnAbgleichAb(sd, feld) {
  const eigen = lesbar((feld && ({ zuschlagBasisAb: "stichtag.zuschlagBasisAb", pauseZuschlagAb: "stichtag.pauseZuschlagAb" })[feld] ? lohnEinstellungWert(({ zuschlagBasisAb: "stichtag.zuschlagBasisAb", pauseZuschlagAb: "stichtag.pauseZuschlagAb" })[feld], "9999-12", null) : null) || (sd && feld ? sd[feld] : ""));   // P1 P49 · A5/A11 : le Stichtag réglé (dernière version) passe avant sd ; AUS = null → la ligne d'avant
  if (eigen) return eigen;
  if (KONFORMITAET_STANDARD && LN_KONFORMITAET_FELDER.includes(feld)) return KONFORMITAET_STANDARD;
  if (feld && LN_FELD_STANDARD[feld]) return lesbar(LN_FELD_STANDARD[feld]);
  return lesbar(sd && sd.lnAbgleichAb) || STANDARD;
}

/** Der Tag (ISO) eines Datums / Monats ; ein Monat zählt mit seinem ersten Tag. */
export function lnTag(datum) {
  if (datum == null || datum === "") return "";
  if (typeof datum === "string") {
    const m = /^\s*(\d{4})-(\d{2})(?:-(\d{2}))?(?!T\d|-\d)/.exec(datum);   // audit 11.11 (mod-lib K5) : un INSTANT ISO (« …T22:00:00Z ») se lit au jour de la maison, plus bas — pas au jour UTC de son texte
    if (m) return `${m[1]}-${m[2]}-${m[3] || "01"}`;
  }
  const d = revDate(datum);
  return d ? isoDay(d) : "";
}

/** Gilt die Regel `feld` an diesem Tag / in diesem Monat ? Unlesbar = ja. */
export function lnAbgleichGilt(sd, feld, datum) {
  const t = lnTag(datum);
  return !t || t >= lnAbgleichAb(sd, feld);
}

// ============================================================
//  04.11.2026 · LN-ABGLEICH — MONATE, DIE SCHON NACH DER ALTEN REGEL AUSGEZAHLT SIND.
//
//  Befund der Koordination (prod, nur gelesen) : September und Oktober 2026 sind nach der ALTEN Regel
//  ausgezahlt, aber in der App OFFEN, ohne Abschluss-Photo. Ohne diese Liste rechnete die App sie neu, und
//  der November zahlte den nach der neuen Regel « einbehaltenen » AZK-Aufbau des Oktobers (1008) noch einmal.
//  Für einen Monat dieser Liste ist « bereits ausgezahlt » das Brutto je Person nach der ALTEN Regel
//  (LN-ABGLEICH aus, wie `--bezahlt-alt` der Vergleichstafel) ; der erste nicht ausgezahlte Monat danach
//  trägt den Ausgleich (1012/1013, modules/lohn/lohnAusgleich.js). Eine Abschluss-Photo geht vor.
//  Stammdaten `bereitsAusgezahltAlt` : Liste « YYYY-MM » (ersetzt die Konstante) oder « aus » (keine).
//
//  05.11.2026 · BERICHTIGUNG DES INHABERS (« rien n'a encore été versé de l'application ») : aus der App ist noch
//  KEIN Lohn ausgezahlt ; September und Oktober wurden außerhalb der App nach den Lohnnachweisen (= den neuen
//  Regeln) bezahlt. Standard daher : KEIN Monat — Sep./Okt./Nov. rechnen rein neu, kein Ausgleich, und der im
//  Oktober einbehaltene AZK-Aufbau wird im November genau einmal ausgezahlt (1008). Der Mechanismus bleibt als
//  Werkzeug : nur wenn `sd.bereitsAusgezahltAlt` eine Liste setzt.
// ============================================================
export const LN_BEREITS_AUSGEZAHLT_ALT = Object.freeze([]);
const MONAT = /^\d{4}-\d{2}$/;
/** Die Monate « nach der alten Regel ausgezahlt » : `sd.bereitsAusgezahltAlt` (Liste oder « a,b »), « aus » = keine,
 *  sonst die Konstante. Ist jede Regel des Abgleichs « aus », ändert die alte Regel nichts : keine. */
export function bereitsAusgezahltAltMonate(sd) {
  const roh = sd ? sd.bereitsAusgezahltAlt : undefined;
  if (typeof roh === "string" && clean(roh).toLowerCase() === "aus") return [];
  const liste = Array.isArray(roh) ? roh : (typeof roh === "string" && clean(roh) ? clean(roh).split(/[,;\s]+/) : LN_BEREITS_AUSGEZAHLT_ALT);
  if (liste.some((m) => String(m).toLowerCase() === "aus")) return [];
  if (LN_ABGLEICH_FELDER.every((f) => lnAbgleichAb(sd, f) === LN_AUS)) return [];
  return [...new Set(liste.map((m) => clean(m == null ? "" : m)).filter((m) => MONAT.test(m)))].sort();
}

/** Die Stammdaten der Rechnung « alt » : jeder Stichtag des Abgleichs auf « aus » (Vergleichstafel und « bereits ausgezahlt »). */
export function sdOhneAbgleich(sdRoh) {
  const aus = { lnAbgleichAb: "aus", lnAbgleichRegeln: "aus" };
  for (const f of LN_ABGLEICH_FELDER) aus[f] = "aus";
  for (const f of LN_OPT_FELDER) aus[f] = "aus";   // 09.11.2026 · LN-OPTIMIERUNG : die alte Rechnung kennt sie nicht
  // die eingespielten Versionen (falls schon gespeichert) gehören nicht zur alten Rechnung
  const z = sdRoh && sdRoh.zuschlaege;
  const regeln = z && Array.isArray(z.regeln) ? z.regeln.filter((r) => !(r && r.herkunft === "ln-abgleich")) : undefined;
  return { ...(sdRoh || {}), ...aus, ...(z ? { zuschlaege: { ...z, ...(regeln ? { regeln } : {}) } } : {}) };
}

// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG — DER STICHTAG DER SIEBEN VORSCHLÄGE VON A (lib/lnOptimierung.js).
//
//  Eigener Standard 01.12.2026 (die Monate bis November sind bezahlt oder in Arbeit : sie bleiben auf das Byte).
//  Eigenes Feld → « aus » wenn der Abgleich ausgeschaltet ist (sd.lnAbgleichAb « aus », Prüfwelten mit
//  setLnAbgleichStandard / setLnKonformitaetStandard « aus ») → 01.12.2026. NICHT in LN_ABGLEICH_FELDER :
//  der gemeinsame `sd.lnAbgleichAb` zieht sie nicht auf den 01.09.2026 vor.
//    azkVortragenAb           — ① Aufbau bleibt im Konto (Vorschlag « vortragen »)
//    minijobDeckelAb          — ② Minijob : Brutto an der Grenze, Rest ins AZK
//    pauseSchichtmodellAb     — ③ Pause des Schichtmodells / des Plans
//    nachtDeckelAb            — ④ NZ höchstens 6 h, Pause nur über Mitternacht
//    feiertagGanzeSchichtAb   — ⑤ FZ auf die ganze am Feiertag beginnende Schicht
//    werkstudentOhneZulagenAb — ⑥ Werkstudent ohne Zuschläge / VMA
//    vmaAussendienstAb        — ⑦ VMA Außendienst (8 €, Proprietaire) auf Code 999
// ============================================================
export const LN_OPT_AB = "2026-12-01";
export const LN_OPT_FELDER = Object.freeze(["azkVortragenAb", "minijobDeckelAb", "pauseSchichtmodellAb", "nachtDeckelAb",
  "feiertagGanzeSchichtAb", "werkstudentOhneZulagenAb", "vmaAussendienstAb", "uhrzeitStattGelebtAb", "lohngruppeVertragAb"]);   // 11.11.2026 · Entscheide des Inhabers : (C) uhrzeitStattGelebtAb = die Uhrzeit (bis − von − Pause), nicht die gelebte Zeit ; (F) lohngruppeVertragAb = die Lohngruppe des Vertrags (lnOptimierung.js ⑧) ; Feld-Standard und Schalter : LN_OPT_FELD_STANDARD / LN_OPT_FELD_SCHALTER am Dateiende
/** Der Stichtag eines Vorschlags : eigenes Feld → « aus » (Abgleich aus) → Feld-Standard (Schalter EIN, LN_OPT_FELD_STANDARD am Dateiende) → 01.12.2026. */
export function lnOptAb(sd, feld) {
  const eigen = lesbar(sd && feld ? sd[feld] : "");
  if (eigen) return eigen;
  if (STANDARD === LN_AUS || KONFORMITAET_STANDARD === LN_AUS || lesbar(sd && sd.lnAbgleichAb) === LN_AUS) return LN_AUS; if (feld && LN_OPT_FELD_STANDARD[feld] && lohnEntscheidAn(LN_OPT_FELD_SCHALTER[feld])) return LN_OPT_FELD_STANDARD[feld];   // 11.11.2026 · Entscheide (Schalter EIN)
  return LN_OPT_AB;
}

/** 11.11.2026 · ENTSCHEIDE DES INHABERS — der eigene Standard-Stichtag einzelner Vorschläge (vor LN_OPT_AB), NUR wenn
 *  sein Schalter EIN ist (lib/lohnEntscheide1111.js, Standard AUS = 01.12.2026 wie heute) :
 *   (A) NZ höchstens 6 h je Schicht ab 01.10.2026 · (B) AZK-Aufbau bleibt im Konto ab 01.09.2026 ·
 *   (C) Uhrzeit statt gelebter Zeit ab 01.10.2026 · (D) VMA Außendienst 999 ab 01.10.2026 ·
 *   (E) Werkstudent ohne Zulagen ab 01.10.2026 · (F) Lohngruppe des Vertrags ab 01.10.2026.
 *  Ein eigenes Feld der Stammdaten und « aus » (Abgleich aus) gehen weiter vor. */
export const LN_OPT_FELD_STANDARD = Object.freeze({
  azkVortragenAb: "2026-09-01", nachtDeckelAb: "2026-10-01", uhrzeitStattGelebtAb: "2026-10-01",
  vmaAussendienstAb: "2026-10-01", werkstudentOhneZulagenAb: "2026-10-01", lohngruppeVertragAb: "2026-10-01" });
/** Der Schalter, der den Feld-Standard einschaltet. */
export const LN_OPT_FELD_SCHALTER = Object.freeze({
  azkVortragenAb: LOHN_ENTSCHEIDE_SCHALTER.azkKonto, nachtDeckelAb: LOHN_ENTSCHEIDE_SCHALTER.nz6h,
  uhrzeitStattGelebtAb: LOHN_ENTSCHEIDE_SCHALTER.uhrzeit, vmaAussendienstAb: LOHN_ENTSCHEIDE_SCHALTER.vma999,
  werkstudentOhneZulagenAb: LOHN_ENTSCHEIDE_SCHALTER.werkstudent, lohngruppeVertragAb: LOHN_ENTSCHEIDE_SCHALTER.lohngruppe });
