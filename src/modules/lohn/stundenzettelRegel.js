// ============================================================
//  11.11.2026 · LOHN-ALGO-OKT — DIE REGEL DES STUNDENZETTELS (« Stundenzettel – Zusammenstellung »).
//
//  Auftrag des Inhabers (11.11.2026) : « Avec l'algorithme Lohn de l'app, a-t-on le même résultat ?
//  Testez TOUTES les données … posez l'algorithme excellent qui résout le problème du Lohn. »
//
//  Rejeu aller Stundenzettel 2025/2026 (Oktober zuerst) gegen die App : die Excel-Blätter RECHNEN fast
//  nichts — nur Std. = (bis − von − Pause) × 24 und die Summen. Das Kopf-Feld (Stunden je Lohngruppe,
//  Krank/Urlaub/Feiertag/UP, AZK) und die Spalten ÜZ/NZ/SZ/FZ/VMA werden von Hand getippt. Dieses Modul
//  ist die Regel, die diese Handeingaben REPRODUZIERT, wo sie sich einig sind — und es benennt jede
//  Eingabe, die ihr widerspricht, mit Beweis (`stundenzettelPruefen`), statt sie zu kopieren.
//
//  Rein : weder Magazin noch Netz noch Uhr. Es ersetzt NICHT die Lohnrechnung der App (lib/lohn.js,
//  logic.js, nachweis.js) : es ist die Referenz, gegen die sie und der Stundenzettel geprüft werden.
//  Wo die Lohnrechnung der App heute anders rechnet, steht es in `ABWEICHUNG_APP` (Code und Schalter).
//
//  EINSTELLBAR (Auftrag 11.11. : keine Entscheidung des Inhabers still umkehren) : der STANDARD der Rechnung
//  (`REGELN_STANDARD` = `APP_REGELN`) ist das heutige Verhalten der Produktion ; `STUNDENZETTEL_REGELN` ist die
//  Regel der Blätter. Jede Regel, die eine Entscheidung berührt, ist ein Schalter MIT Stichtag (`…Ab`, « YYYY-MM-DD »,
//  null = immer) ; `regelnAusStammdaten(sd)` liest dieselben Schalter und Stichtage wie die Lohnrechnung der App
//  (lib/lnOptimierung.js, lib/lnAbgleich.js `lnOptAb`). Je Person : `vertrag.mitZulagen`, `.aussendienst`, `.azkSoll`,
//  `.extern`, `.lohngruppeAbrechnung`. Die PRÜFUNG (`stundenzettelPruefen`) misst gegen die Regel der Blätter.
// ============================================================
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";
import { lnOptAb, LN_AUS } from "../../lib/lnAbgleich.js";
import { PAUSE_AUS_SCHICHTMODELL, NZ_MAX_6H, FZ_GANZE_SCHICHT, WERKSTUDENT_OHNE_ZULAGEN, MINIJOB_REST_INS_AZK, vmaAussendienstEur } from "../../lib/lnOptimierung.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const KATALOG = new Set(FUNKTIONS_KATALOG.map((f) => String(f.code)));
export const BUERO_CODE = "999";

/** Die Regel der Stundenzettel (Oktober 2026), Parameter für Parameter. */
export const STUNDENZETTEL_REGELN = Object.freeze({
  // Pause : die GESCHRIEBENE Pause gilt (auch 0:00) ; ohne Eintrag die Pausenregel der App (brutto > 6 h → 30,
  // > 9 h → 45, ≥ 10 h → 60). Belegt : 12-h-Schichten 06–18 / 18–06 ohne Pause, 21:00–07:45 mit 45 min.
  pauseGeschriebenGilt: true, pauseGeschriebenGiltAb: null,
  // Leere Pause-Zelle : die Formel des Blattes rechnet mit 0 (12-h-Schichten 06–18 / 18–06 ohne Eintrag = 12 h).
  // « regel » : die Pausenregel unten. ENTSCHEID_OFFEN (ArbZG § 4 verlangt über 9 h 45 min).
  pauseLeer: "null",
  pausenregel: Object.freeze([{ ueber: 6 * 60, min: 30 }, { ueber: 9 * 60, min: 45 }, { ab: 10 * 60, min: 60 }]),
  // Zeit : Uhrzeit (die Nacht der Zeitumstellung zählt wie jede andere). ENTSCHEID_OFFEN : die App zählt gelebte Minuten.
  uhrzeit: true, uhrzeitAb: null,
  uezAbMin: 8 * 60,                       // ÜZ : Netto über 8 h, je Schicht
  nachtVon: 23 * 60, nachtBis: 6 * 60,    // NZ-Fenster 23:00–06:00
  nachtMaxMin: 6 * 60,                    // NZ höchstens 6 h je Schicht (ENTSCHEID_OFFEN : App-Schalter NZ_MAX_6H aus) —
  nachtMaxAb: "2026-04-01",               // … in den Blättern ab April 2026 (Januar–Februar ohne Deckel, ab April mit ; Zählung im lokalen Rapport)
  pauseNachMitternacht: true, pauseNachMitternachtAb: null,   // über Mitternacht liegt die Pause NACH 00:00 (NZ verliert sie nur dort)
  fzGanzeSchicht: true, fzGanzeSchichtAb: null,   // FZ : die ganze Netto-Schicht, die AN einem Feiertag beginnt ; die Vornacht nichts
                                          // (aus : FZ = die Minuten AM Feiertag, an Mitternacht geteilt — Regel der App vor 01.12.)
  vmaEuro: 8, vmaAbMin: 8 * 60,           // VMA : 8 € je Tag mit ≥ 8 h netto (Summe der Schichten des Tages)
  vmaAussendienstEuro: 25, vmaAussendienstEuroAb: null,   // Code 999 im Außendienst (Parameter je Person) : 25 € je Tag (ENTSCHEID_OFFEN : App 8 € ab 01.12.)
  werkstudentOhneZulagenAb: null,         // Werkstudent : Zulagen nur « mit Zulagen » (je Person) ; vor dem Stichtag : alle Werkstudenten mit Zulagen
  minijobRest: "verfaellt",               // Minijob über dem Forfait : « verfaellt » (Blätter) · « azk » (App ② ab Stichtag) · « bezahlt »
  minijobRestAb: null,
  azkSollVollzeit: 168,                   // AZK nur Vollzeit : Soll 168 h ; Aufbau bleibt im Konto ; Abbau ≤ Saldo ; NEU ≥ 0
  azkAufbauVortragen: true, azkAufbauVortragenAb: null,   // ENTSCHEID_OFFEN : App (Entscheid 05.11.) zahlt den Aufbau im Folgemonat aus
  feiertage: Object.freeze(["2026-01-01", "2026-04-03", "2026-04-06", "2026-05-01", "2026-05-14", "2026-05-25",
    "2026-06-04", "2026-10-03", "2026-12-25", "2026-12-26"]),   // Hessen 2026 MIT Fronleichnam (04.06 : FZ im Stundenzettel bezahlt)
});

const FEIERTAGE_APP_2026 = Object.freeze(STUNDENZETTEL_REGELN.feiertage.filter((d) => d !== "2026-06-04"));
/** Das heutige Verhalten der PRODUKTION (11.11.2026, Monat Oktober) — der STANDARD. Jede Abweichung zu den Blättern
 *  ist eine Entscheidung des Inhabers oder ein Schalter mit Stichtag 01.12.2026 (lib/lnOptimierung.js) :
 *  Pause nach der Pausenregel (③ aus, 09.11.) · kein NZ-Deckel (④ aus, 09.11.) · Pause aus dem ganzen Zuschlagsteil ·
 *  FZ an Mitternacht geteilt bis 30.11. · AZK-Aufbau im Folgemonat bezahlt bis 30.11. (05.11.) · Außendienst 8 € ab 01.12. ·
 *  Werkstudent ohne Zulagen ab 01.12. · Minijob-Rest ins AZK ab 01.12. · gelebte Minuten (Zeitumstellung) · ohne Fronleichnam. */
export const APP_REGELN = Object.freeze({
  ...STUNDENZETTEL_REGELN,
  pauseGeschriebenGilt: false, pauseLeer: "regel",
  uhrzeit: false,
  nachtMaxMin: null, nachtMaxAb: null,
  pauseNachMitternacht: false,
  fzGanzeSchichtAb: "2026-12-01",
  azkAufbauVortragenAb: "2026-12-01",
  vmaAussendienstEuro: 8, vmaAussendienstEuroAb: "2026-12-01",
  werkstudentOhneZulagenAb: "2026-12-01",
  minijobRest: "azk", minijobRestAb: "2026-12-01",
  feiertage: FEIERTAGE_APP_2026,
});
/** Der Standard der Rechnung : die Produktion. Die Regel der Blätter ist eine OPTION (`STUNDENZETTEL_REGELN`). */
export const REGELN_STANDARD = APP_REGELN;

/** Gilt die Regel `name` am Tag `datum` ? Schalter an UND Stichtag (`name + "Ab"`) erreicht (null = immer). */
export function regelGilt(regeln, name, datum) {
  if (!regeln[name]) return false;
  const ab = regeln[`${name}Ab`];
  return !ab || !datum || String(datum).slice(0, 10) >= String(ab).slice(0, 10);
}

/** Die Schalter der Stammdaten, wie die Lohnrechnung der App sie liest (lib/lnOptimierung.js + `lnOptAb`).
 *  Ohne Stammdaten = `APP_REGELN` (Banc). Code-Schalter « aus » (PAUSE_AUS_SCHICHTMODELL, NZ_MAX_6H) bleiben aus,
 *  was immer die Stammdaten sagen : sie umzustellen ist eine Entscheidung des Inhabers (lib/, nicht dieses Modul). */
export function regelnAusStammdaten(sd = {}) {
  const ab = (f) => lnOptAb(sd, f);
  const eur = vmaAussendienstEur(sd);
  return Object.freeze({
    ...APP_REGELN,
    pauseGeschriebenGilt: !!PAUSE_AUS_SCHICHTMODELL, pauseGeschriebenGiltAb: PAUSE_AUS_SCHICHTMODELL ? ab("pauseSchichtmodellAb") : null,
    nachtMaxMin: NZ_MAX_6H ? 6 * 60 : null, nachtMaxAb: NZ_MAX_6H ? ab("nachtDeckelAb") : null,
    pauseNachMitternacht: !!NZ_MAX_6H, pauseNachMitternachtAb: NZ_MAX_6H ? ab("nachtDeckelAb") : null,
    fzGanzeSchicht: !!FZ_GANZE_SCHICHT, fzGanzeSchichtAb: ab("feiertagGanzeSchichtAb"),
    azkAufbauVortragenAb: ab("azkVortragenAb"),
    vmaAussendienstEuro: eur, vmaAussendienstEuroAb: ab("vmaAussendienstAb"),
    werkstudentOhneZulagenAb: WERKSTUDENT_OHNE_ZULAGEN ? ab("werkstudentOhneZulagenAb") : LN_AUS,
    minijobRest: MINIJOB_REST_INS_AZK ? "azk" : "bezahlt", minijobRestAb: ab("minijobDeckelAb"),
  });
}

/** Die Entscheidungen, die der Inhaber treffen muss — die Regel oben folgt dem Stundenzettel. */
export const ENTSCHEID_OFFEN = Object.freeze([
  "pauseLeer", "vmaAussendienstEuro", "szSamstagNacht", "azkAufbauVortragen", "uhrzeit", "nachtMaxMin", "pauseGeschriebenGilt", "feiertage", "minijobForfait", "werkstudentZulagen",
]);

/** Was die Lohnrechnung der App heute im Oktober 2026 anders macht, und wo. */
export const ABWEICHUNG_APP = Object.freeze({
  pause: "lib/lohn.js#netMinutes / pauseFuerSchicht — die geschriebene Pause wird nur mit lib/lnOptimierung.js PAUSE_AUS_SCHICHTMODELL gelesen (aus, Entscheid ③ B vom 09.11.)",
  nachtMax: "lib/lnOptimierung.js NZ_MAX_6H = false (Entscheid ④ B vom 09.11.)",
  fzGanzeSchicht: "lib/lnOptimierung.js FZ_GANZE_SCHICHT — erst ab LN_OPT_AB 01.12.2026 (Stammdaten-Feld feiertagGanzeSchichtAb)",
  werkstudent: "lib/lnOptimierung.js WERKSTUDENT_OHNE_ZULAGEN — erst ab 01.12.2026 (Feld werkstudentOhneZulagenAb)",
  azkVortragen: "lib/lnOptimierung.js azkImKontoGilt — « vortragen » erst ab 01.12.2026 (Feld azkVortragenAb) ; davor Auszahlung im Folgemonat (Entscheid 05.11.)",
  uhrzeit: "lib/lohn.js#netMinutes / gelebteMinuten — gelebte Minuten (Nacht 24.→25.10.2026 : 1 h mehr)",
  fronleichnam: "lib/lohn.js ZUSCHLAG_DEF.feiertage 2026 ohne 04.06.",
});

// ---------- Vertrag ----------
/** Der Vertrag aus dem Text « Stand – Arbeitsvertrag » (Zelle Q3) und dem Forfait des Kopfes.
 *  « Geringfügig Beschäftigt (Sipo 40 h, Sakra 36 h) » nennt BEIDE Volumen : das Forfait des Kopfes (36/40) entscheidet,
 *  sonst die Funktion der Zeilen (`code` : 100 → 40 h, 150/175 → 36 h). */
export function vertragAusStundenzettel(text, kopfSumme = null, code = null) {
  const s = String(text == null ? "" : text).toLowerCase();
  if (!s.trim()) return null;
  if (/werk\s*s?\s*stud/.test(s)) return { art: "werkstudent", soll: 80 };
  if (/geringf|minijob/.test(s)) {
    const k = +kopfSumme || 0, beide = /36|sakra/.test(s) && /40|sipo/.test(s);
    // Sipo (Funktion 100) = 40 h, Sakra (150/175) = 36 h ; das Forfait des Kopfes geht vor.
    const v = Math.abs(k - 36) < 0.01 ? 36 : Math.abs(k - 40) < 0.01 ? 40 : beide ? (/^(150|175)$/.test(String(code)) ? 36 : 40) : /36|sakra/.test(s) ? 36 : 40;
    return { art: "minijob", soll: v };
  }
  if (/teilzeit/.test(s)) return { art: "teilzeit", soll: /100/.test(s) ? 100 : 80 };
  if (/vollzeit/.test(s)) return { art: "vollzeit", soll: 168 };
  return null;
}
/** Zuschläge (ÜZ/NZ/SZ/FZ) und VMA : Vollzeit ; Werkstudent nur « mit Zulagen » (Parameter je Person) — vor dem Stichtag
 *  `werkstudentOhneZulagenAb` (App : 01.12.2026) alle Werkstudenten. Extern (`vertrag.extern`) : nie. */
export const mitZulagen = (vertrag, datum = null, regeln = null) => !!vertrag && !vertrag.extern && (vertrag.art === "vollzeit"
  || (vertrag.art === "werkstudent" && (!!vertrag.mitZulagen || (!!regeln && !!regeln.werkstudentOhneZulagenAb && !!datum
    && String(datum).slice(0, 10) < String(regeln.werkstudentOhneZulagenAb)))));

// ---------- Zeit ----------
export function hm(x) {
  const m = /^\s*(\d{1,2})[:.](\d{2})/.exec(String(x == null ? "" : x));
  if (!m) return null;
  const v = +m[1] * 60 + +m[2];
  return +m[2] <= 59 && v <= 1440 ? v : null;
}
const wochentag = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();   // 0 = Sonntag
const naechsterTag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };

/** Die Pause einer Schicht : geschrieben (auch 0) oder die Pausenregel. */
export function pauseMinuten(bruttoMin, geschrieben, regeln = REGELN_STANDARD, datum = null) {
  const leer = geschrieben == null || geschrieben === "" || !Number.isFinite(+geschrieben);
  const gilt = regelGilt(regeln, "pauseGeschriebenGilt", datum);
  if (gilt && !leer) return Math.max(0, +geschrieben);
  if (gilt && leer && regeln.pauseLeer === "null") return 0;
  let p = 0;
  for (const r of regeln.pausenregel) if (r.ueber != null ? bruttoMin > r.ueber : bruttoMin >= r.ab) p = r.min;
  return p;
}

/** Der Funktionscode einer Zeile « als » : drei Ziffern des Katalogs, 999 = Büro, sonst null. */
export function zeilenCode(als) {
  const m = /^\s*(\d{3})/.exec(String(als == null ? "" : als));
  if (!m) return null;
  return KATALOG.has(m[1]) || m[1] === BUERO_CODE ? m[1] : null;
}
const KATEGORIE = { U: "urlaub", URLAUB: "urlaub", K: "krank", KRANK: "krank", F: "feiertag", FT: "feiertag", FEIERTAG: "feiertag", UP: "up" };
/** Die Art einer Tageszeile : Kategorie (U/K/F/UP), Schicht, oder nichts. */
export function zeilenArt(z) {
  const a = String(z.als == null ? "" : z.als).trim().toUpperCase();
  if (KATEGORIE[a]) return KATEGORIE[a];
  const b = String(z.baustelle == null ? "" : z.baustelle).trim().toUpperCase();
  if (!a && KATEGORIE[b]) return KATEGORIE[b];
  if (a || (hm(z.von) != null && hm(z.bis) != null)) return "schicht";
  return null;
}

/** EINE Schicht : Netto, ÜZ, NZ, SZ, FZ (Stunden), nach der Regel des Stundenzettels. */
export function schichtRechnen({ datum, von, bis, pause = null, zulagen = true }, regeln = REGELN_STANDARD) {
  const a = hm(von), b = hm(bis);
  if (a == null || b == null || a === b) return { gueltig: false, netMin: 0, pauseMin: 0, std: 0, uez: 0, nz: 0, sz: 0, fz: 0 };
  const brutto = b > a ? b - a : b + 1440 - a;
  const p = Math.min(brutto, pauseMinuten(brutto, pause, regeln, datum));
  // Zeitumstellung : Uhrzeit (Blätter) oder gelebte Minuten (App) — eine Schicht über 02:00–03:00 der Umstellungsnacht.
  const dst = regelGilt(regeln, "uhrzeit", datum) ? 0 : zeitumstellungMinuten(datum, a, brutto);
  const net = brutto - p + dst;
  const ueberMitternacht = a + brutto > 1440;
  const fey = new Set(regeln.feiertage);
  // Minuten je Tag (0 = Beginntag, 1 = Folgetag) im Fenster ; die Pause liegt NACH Mitternacht, wenn die Schicht sie überquert.
  let nacht = [0, 0], sonntag = [0, 0], feiertag = [0, 0];
  const tag1 = naechsterTag(datum);
  for (let i = 0; i < brutto; i++) {
    const t = a + i, folge = t >= 1440 ? 1 : 0, u = t % 1440;
    if (u >= regeln.nachtVon || u < regeln.nachtBis) nacht[folge]++;
    if (wochentag(folge ? tag1 : datum) === 0) sonntag[folge]++;
    if (fey.has(folge ? tag1 : datum)) feiertag[folge]++;
  }
  nacht[1] += dst > 0 ? dst : 0;   // die geschenkte Stunde (Oktober) liegt in der Nacht
  // Pause : nach Mitternacht (Blätter) — oder aus dem ganzen Zuschlagsteil (App, Feld pauseZuschlagAb).
  const nachMitternacht = regelGilt(regeln, "pauseNachMitternacht", datum);
  const abzug = ([vor, nach], pauseAuchOhneMitternacht) => !nachMitternacht ? Math.max(0, vor + nach - p) : ueberMitternacht
    ? vor + Math.max(0, nach - p) : (pauseAuchOhneMitternacht ? Math.max(0, vor - p) : vor);
  const deckel = regeln.nachtMaxMin == null || (regeln.nachtMaxAb && datum < regeln.nachtMaxAb) ? Infinity : regeln.nachtMaxMin;
  const nzMin = Math.min(deckel, Math.min(net, abzug(nacht, false)));
  const szMin = Math.min(net, abzug(sonntag, true));
  const fzMin = regelGilt(regeln, "fzGanzeSchicht", datum) ? (fey.has(datum) ? net : 0) : Math.min(net, abzug(feiertag, true));
  const z = zulagen ? 1 : 0;
  return { gueltig: true, bruttoMin: brutto, pauseMin: p, netMin: net, std: R2(net / 60),
    uez: z * R2(Math.max(0, net - regeln.uezAbMin) / 60), nz: z * R2(nzMin / 60), sz: z * R2(szMin / 60), fz: z * R2(fzMin / 60) };
}

/** Minuten, die eine Schicht durch die Zeitumstellung gewinnt (+60, letzter Sonntag im Oktober) oder verliert (−60, März),
 *  wenn sie 02:00 → 03:00 des Umstellungssonntags überdeckt (gelebte Minuten). */
export function zeitumstellungMinuten(datum, a, brutto) {
  const letzterSonntag = (j, m) => { const d = new Date(Date.UTC(j, m, 0, 12)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.toISOString().slice(0, 10); };
  const j = +String(datum).slice(0, 4);
  if (!j) return 0;
  for (const [tag, wert] of [[letzterSonntag(j, 10), 60], [letzterSonntag(j, 3), -60]]) {
    const start = tag === datum ? 120 : tag === naechsterTag(datum) ? 1440 + 120 : null;
    if (start != null && a <= start && a + brutto >= start + 60) return wert;
  }
  return 0;
}

/** EIN Monat des Stundenzettels : die Tageszeilen → Zeilen, Zähler, Summen, AZK.
 *  `tage` : [{ datum, als, von, bis, pauseMin, std, baustelle }] ; `vertrag` : vertragAusStundenzettel(...) (+ mitZulagen) ;
 *  `azkVormonat` : der Saldo des Vormonats. */
export function stundenzettelRechnen({ monat, tage = [], vertrag = null, azkVormonat = 0 } = {}, regeln = REGELN_STANDARD) {
  const zul = mitZulagen(vertrag, `${monat}-01`, regeln);
  const zeilen = [];
  for (const t of tage) {
    const datum = String(t.datum || "").slice(0, 10);
    if (!datum.startsWith(String(monat))) continue;
    const art = zeilenArt(t);
    if (!art) continue;
    if (art === "schicht") {
      const code = zeilenCode(t.als);
      const buero = code === BUERO_CODE;
      const s = schichtRechnen({ datum, von: t.von, bis: t.bis, pause: t.pauseMin, zulagen: zul && !buero }, regeln);
      zeilen.push({ art, datum, code, buero, ...s, vma: 0 });
    } else {
      const std = t.std != null && t.std !== "" && Number.isFinite(+t.std) ? +t.std : 8;
      zeilen.push({ art, datum, code: null, std: R2(std), netMin: Math.round(std * 60), uez: 0, nz: 0, sz: 0, fz: 0, vma: 0 });
    }
  }
  // VMA : ein Tag, die Summe seiner Baustellen-Schichten ≥ 8 h netto, eine Zeile trägt ihn.
  if (vertrag && vertrag.aussendienst && regelGilt(regeln, "vmaAussendienstEuro", `${monat}-01`)) for (const z of zeilen) if (z.art === "schicht" && z.buero && z.gueltig && !zeilen.some((y) => y !== z && y.datum === z.datum && y.buero && y.vma)) z.vma = regeln.vmaAussendienstEuro;
  if (zul) {
    const jeTag = new Map();
    for (const z of zeilen) if (z.art === "schicht" && !z.buero && z.gueltig) { const l = jeTag.get(z.datum) || []; l.push(z); jeTag.set(z.datum, l); }
    for (const l of jeTag.values()) if (l.reduce((s, z) => s + z.netMin, 0) >= regeln.vmaAbMin) l[0].vma = regeln.vmaEuro;
  }
  const summe = (f, filt = () => true) => R2(zeilen.filter(filt).reduce((s, z) => s + (+z[f] || 0), 0));
  const funktionen = {};
  for (const z of zeilen) if (z.art === "schicht") { const k = (vertrag && vertrag.lohngruppeAbrechnung && !z.buero ? String(vertrag.lohngruppeAbrechnung) : z.code) || "ohne"; funktionen[k] = R2((funktionen[k] || 0) + z.std); }
  const kategorien = { krank: summe("std", (z) => z.art === "krank"), urlaub: summe("std", (z) => z.art === "urlaub"),
    feiertag: summe("std", (z) => z.art === "feiertag"), up: summe("std", (z) => z.art === "up") };
  const std = summe("std");
  const ergebnis = { monat, zeilen, funktionen, kategorien, std, uez: summe("uez"), nz: summe("nz"), sz: summe("sz"), fz: summe("fz"), vma: summe("vma") };
  const nurBuero = zeilen.some((z) => z.art === "schicht") && zeilen.every((z) => z.art !== "schicht" || z.buero);
  ergebnis.azk = nurBuero ? { gefuehrt: false, soll: null, aufbau: 0, abbau: 0, vormonat: R2(+azkVormonat || 0), neu: R2(+azkVormonat || 0), grund: "Büro (999) ohne Büro-Soll" }
    : azkRechnen({ vertrag, ist: std, vormonat: azkVormonat, monat }, regeln);
  ergebnis.abgerechnet = abgerechneteStunden({ vertrag, ist: std, monat }, regeln);
  return ergebnis;
}

/** AZK des Stundenzettels — Vollzeit (Soll 168), oder ein Vertrag mit eigenem Konto (`vertrag.azkSoll`, Parameter je Person :
 *  « Werksstudent mit 80 (168) » mit Konto) ; die Blätter führen für Minijob/Werkstudent/Teilzeit sonst kein Konto.
 *  Aufbau = Ist − Soll (bleibt im Konto) ; Abbau = min(Soll − Ist, Saldo) ; NEU = Vormonat + Aufbau − Abbau ≥ 0. */
export function azkRechnen({ vertrag, ist, vormonat = 0, monat = null }, regeln = REGELN_STANDARD) {
  const vm = R2(+vormonat || 0);
  const konto = vertrag && !vertrag.extern && (vertrag.art === "vollzeit" || +vertrag.azkSoll > 0);
  if (!konto) return { gefuehrt: false, soll: null, aufbau: 0, abbau: 0, vormonat: vm, neu: vm };
  const soll = +vertrag.azkSoll || (vertrag.art === "vollzeit" ? +vertrag.soll || regeln.azkSollVollzeit : regeln.azkSollVollzeit), diff = R2(ist - soll);
  const aufbau = diff > 0 ? diff : 0;
  const abbau = diff < 0 ? R2(Math.min(-diff, Math.max(0, vm))) : 0;
  const auszahlung = regelGilt(regeln, "azkAufbauVortragen", monat ? `${monat}-01` : null) ? 0 : null;   // null : der Folgemonat zahlt aus (Regel der App) — hier nicht gerechnet
  return { gefuehrt: true, soll, aufbau, abbau, vormonat: vm, neu: R2(vm + aufbau - abbau), ...(auszahlung == null ? { auszahlungFolgemonat: aufbau } : {}) };
}

/** Die bezahlten Stunden des Monats (Kopf « Ges. Lohn ») : Minijob = min(Ist, Forfait) — ENTSCHEID_OFFEN « minijobForfait » :
 *  die Blätter verlieren den Rest (« verfaellt ») ; die App (LN-Opt ②, ab Stichtag) legt ihn ins AZK (« azk ») ; davor bezahlt sie
 *  die gearbeiteten Stunden (« bezahlt »). `rest` : die Stunden über dem Forfait, `restWohin` : ihr Verbleib. */
export function abgerechneteStunden({ vertrag, ist, monat = null }, regeln = REGELN_STANDARD) {
  if (vertrag && vertrag.art === "minijob") {
    const rest = R2(Math.max(0, ist - vertrag.soll));
    const wohin = regelGilt(regeln, "minijobRest", monat ? `${monat}-01` : null) ? regeln.minijobRest : "bezahlt";
    return { stunden: wohin === "bezahlt" ? R2(ist) : R2(Math.min(ist, vertrag.soll)), rest, restWohin: rest ? wohin : null };
  }
  return { stunden: R2(ist), rest: 0, restWohin: null };
}

// ============================================================
//  DIE PRÜFUNG — jede Eingabe, die der Regel widerspricht, mit ihrem Beweis. Nie kopiert.
// ============================================================
export const FEHLER = Object.freeze({
  STD_HAND: "Std. von Hand ≠ bis − von − Pause",
  OHNE_UHRZEIT: "Stunden ohne Uhrzeit (von/bis fehlt oder von = bis)",
  ZULAGE_FEHLT: "Zuschlag/VMA nicht eingetragen, die Regel gibt ihn",
  ZULAGE_ABWEICHEND: "Zuschlag/VMA anders eingetragen als die Regel",
  ZULAGE_OHNE_RECHT: "Zuschlag/VMA eingetragen, der Vertrag gibt keinen",
  KOPF_NICHT_SUMME: "Kopf (Lohngruppe) ≠ Summe der Tageszeilen",
  KOPF_LEER: "Kopf leer, Tageszeilen mit Stunden",
  AZK_KETTE: "AZK NEU ≠ Vormonat + Aufbau − Abbau",
  AZK_VORMONAT: "AZK Vormonat ≠ NEU des Vormonats",
});
const FELDER = ["uez", "nz", "sz", "fz", "vma"];
const zahl = (x) => (x == null || x === "" || !Number.isFinite(+x) ? 0 : +x);
/** Der Schlüssel « derselben Schicht » : Uhrzeiten, Pause, Wochentag des Beginns und des Folgetags, Feiertag. */
export const schichtSchluessel = (t, regeln = STUNDENZETTEL_REGELN) => {
  const fey = new Set(regeln.feiertage), d1 = naechsterTag(t.datum);
  return [hm(t.von), hm(t.bis), t.pauseMin == null ? "" : +t.pauseMin, wochentag(t.datum), wochentag(d1), fey.has(t.datum) ? "F" : "", fey.has(d1) ? "F" : ""].join("|");
};

/** Prüft EINEN Monat des Stundenzettels gegen die Regel.
 *  `excel` : { monat, tage, kopf: { funktionen, krank, urlaub, feiertag, up, azkAufbau, azkAbbau, azkVormonat, azkNeu } } ;
 *  `belege` (optional) : Map schichtSchluessel → { feld: Map(wert → anzahl) } aus ALLEN Blättern — der Beweis, dass das Excel
 *  dieselbe Schicht anderswo nach der Regel einträgt. Rend { ergebnis, fehler[] }. */
export function stundenzettelPruefen(excel, { vertrag = null, azkVormonatVorher = null, belege = null } = {}, regeln = STUNDENZETTEL_REGELN) {
  const kopf = excel.kopf || {};
  const ergebnis = stundenzettelRechnen({ monat: excel.monat, tage: excel.tage || [], vertrag, azkVormonat: zahl(kopf.azkVormonat) }, regeln);
  const fehler = [];
  const zul = mitZulagen(vertrag, `${excel.monat}-01`, regeln);
  // Zeilen mit Stunden, aber ohne Funktion und ohne Uhrzeit : die Regel kann sie nicht rechnen.
  for (const t of excel.tage || []) if (String(t.datum || "").startsWith(excel.monat) && !zeilenArt(t) && zahl(t.std) > 0)
    fehler.push({ art: "OHNE_UHRZEIT", datum: t.datum, feld: "std", excel: zahl(t.std), regel: 0, beweis: "weder Funktion noch von/bis" });
  // Zeilen : jede Schicht mit ihrer Rechnung.
  const schichten = (excel.tage || []).filter((t) => String(t.datum || "").startsWith(excel.monat) && zeilenArt(t) === "schicht");
  for (const t of schichten) {
    const code = zeilenCode(t.als), buero = code === BUERO_CODE;
    const s = schichtRechnen({ datum: t.datum, von: t.von, bis: t.bis, pause: t.pauseMin, zulagen: zul && !buero }, regeln);
    if (!s.gueltig) { if (zahl(t.std) > 0) fehler.push({ art: "OHNE_UHRZEIT", datum: t.datum, feld: "std", excel: zahl(t.std), regel: 0, beweis: `von ${t.von || "—"} bis ${t.bis || "—"}` }); continue; }
    if (t.std != null && t.std !== "" && Math.abs(zahl(t.std) - s.std) > 0.005)
      fehler.push({ art: "STD_HAND", datum: t.datum, feld: "std", excel: zahl(t.std), regel: s.std, beweis: `${t.von}–${t.bis}, Pause ${s.pauseMin} min = ${s.std} h` });
    const regelZ = { uez: s.uez, nz: s.nz, sz: s.sz, fz: s.fz };
    for (const f of ["uez", "nz", "sz", "fz"]) {
      const e = zahl(t[f]), r = regelZ[f];
      if (Math.abs(e - r) <= 0.005) continue;
      const art = !zul && e > 0 ? "ZULAGE_OHNE_RECHT" : e === 0 ? "ZULAGE_FEHLT" : "ZULAGE_ABWEICHEND";
      const samstagNacht = f === "sz" && wochentag(t.datum) === 6 && hm(t.bis) < hm(t.von);   // ENTSCHEID_OFFEN « szSamstagNacht »
      fehler.push({ art, datum: t.datum, feld: f, excel: e, regel: r, beweis: beleg(belege, schichtSchluessel(t, regeln), f, r), ...(samstagNacht ? { entscheid: "szSamstagNacht" } : {}) });
    }
  }
  // VMA : je Tag.
  const vmaExcel = new Map(), vmaRegel = new Map();
  for (const t of schichten) vmaExcel.set(t.datum, (vmaExcel.get(t.datum) || 0) + zahl(t.vma));
  for (const z of ergebnis.zeilen) if (z.art === "schicht") vmaRegel.set(z.datum, (vmaRegel.get(z.datum) || 0) + z.vma);
  for (const [datum, e] of vmaExcel) {
    const r = vmaRegel.get(datum) || 0;
    if (Math.abs(e - r) <= 0.005) continue;
    const t = schichten.find((x) => x.datum === datum);
    const art = !zul && e > 0 ? "ZULAGE_OHNE_RECHT" : e === 0 ? "ZULAGE_FEHLT" : "ZULAGE_ABWEICHEND";
    fehler.push({ art, datum, feld: "vma", excel: e, regel: r, beweis: beleg(belege, t ? schichtSchluessel(t, regeln) : "", "vma", r) });
  }
  // Kopf : Lohngruppen gegen die Zeilen (Funktion der Zeile, Stunden nach der Regel).
  const kopfF = { ...(kopf.funktionen || {}) };   // VERLAUF n°3 (14.11) : le second champ du Kopf n'était écrit par personne, le registre ne le demande pas — garde mort retiré
  const kopfSumme = R2(Object.values(kopfF).reduce((s, v) => s + zahl(v), 0));
  const zeilenSumme = R2(Object.entries(ergebnis.funktionen).reduce((s, [, v]) => s + v, 0));
  if (kopfSumme === 0 && zeilenSumme > 0) fehler.push({ art: "KOPF_LEER", datum: null, feld: "funktionen", excel: 0, regel: zeilenSumme, beweis: "kein Wert im Kopf (C4…I7)" });
  else for (const c of new Set([...Object.keys(kopfF), ...Object.keys(ergebnis.funktionen)])) {
    const e = zahl(kopfF[c]), r = ergebnis.funktionen[c] || 0;
    if (Math.abs(e - r) > 0.005 && (e || r)) fehler.push({ art: "KOPF_NICHT_SUMME", datum: null, feld: `funktion.${c}`, excel: e, regel: r,
      beweis: vertrag && vertrag.art === "minijob" && Math.abs(kopfSumme - vertrag.soll) < 0.01 ? `Minijob-Forfait ${vertrag.soll} h im Kopf` : "Summe der Tageszeilen dieses Codes" });
  }
  // Kopf : Krank / Urlaub / Feiertag / UP gegen die Kategorie-Zeilen.
  for (const f of ["krank", "urlaub", "feiertag", "up"]) {
    const e = zahl(kopf[f]), r = ergebnis.kategorien[f];
    if (Math.abs(e - r) > 0.005) fehler.push({ art: "KOPF_NICHT_SUMME", datum: null, feld: f, excel: e, regel: r, beweis: `Summe der Zeilen « ${f} »` });
  }
  // AZK : die Kette des Blattes selbst.
  const auf = Math.abs(zahl(kopf.azkAufbau)), ab = Math.abs(zahl(kopf.azkAbbau)), vm = zahl(kopf.azkVormonat);
  if (kopf.azkNeu != null && kopf.azkNeu !== "" && Math.abs(vm + auf - ab - zahl(kopf.azkNeu)) > 0.005)
    fehler.push({ art: "AZK_KETTE", datum: null, feld: "azk.neu", excel: zahl(kopf.azkNeu), regel: R2(vm + auf - ab), beweis: `${vm} + ${auf} − ${ab}` });
  if (azkVormonatVorher != null && kopf.azkVormonat != null && kopf.azkVormonat !== "" && Math.abs(vm - zahl(azkVormonatVorher)) > 0.005)
    fehler.push({ art: "AZK_VORMONAT", datum: null, feld: "azk.vormonat", excel: vm, regel: zahl(azkVormonatVorher), beweis: "NEU des Vormonats" });
  return { ergebnis, fehler };
}

/** Der Beleg : wie oft das Excel DIESELBE Schicht anderswo mit dem Wert der Regel trägt. */
function beleg(belege, schluessel, feld, regelWert) {
  if (!belege || !schluessel) return null;
  const m = belege.get(schluessel); const w = m && m[feld];
  if (!w) return null;
  let gleich = 0, alle = 0;
  for (const [wert, n] of w) { alle += n; if (Math.abs(+wert - regelWert) <= 0.005) gleich += n; }
  return { gleicheSchicht: alle, mitRegelwert: gleich };
}
/** Die Belege aus allen Blättern : schichtSchluessel → { uez|nz|sz|fz|vma : Map(wert → anzahl) }, nur Schichten mit Zulagen-Recht. */
export function belegeSammeln(monate, regeln = STUNDENZETTEL_REGELN) {
  const out = new Map();
  for (const { excel, vertrag } of monate) {
    if (!mitZulagen(vertrag)) continue;
    for (const t of excel.tage || []) {
      if (zeilenArt(t) !== "schicht" || zeilenCode(t.als) === BUERO_CODE || hm(t.von) == null || hm(t.bis) == null) continue;
      const k = schichtSchluessel(t, regeln); const e = out.get(k) || {};
      for (const f of FELDER) { const m = e[f] || new Map(); const w = R2(zahl(t[f])); m.set(w, (m.get(w) || 0) + 1); e[f] = m; }
      out.set(k, e);
    }
  }
  return out;
}
