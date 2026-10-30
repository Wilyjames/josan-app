// ============================================================
//  30.10.2026 · K1-AZK — DIE EINSTELLUNGEN DES ARBEITSZEITKONTOS (REGEL).
//  Inhaber, wörtlich : « n'oublie pas les Einstellungen du AZK, avec le
//  Grundlohn usw. » Der Lohnmanager stellt sie selbst ein, je Mitarbeiter und
//  als Standard für alle, jeweils « gültig ab » einem Monat.
//
//  WAS ES SCHON GAB (und hier NICHT nachgebaut wird) :
//   · der Stundenlohn je MA : `sd.loehne` (state:lohnsaetze + Tabelle
//     lohn_stundensaetze, Schirm « Stundenlöhne » ; Speichern repariert auf
//     fix/stundenlohn-individuell) ;
//   · die Wochenstunden des STUNDENKONTOS je MA : `sd.vertragsWochenstunden`
//     (vertragsWochen.js) — sie wirken nur auf die Anzeige des Stundenkontos ;
//   · die Tagesreferenz des ÜZ-Zuschlags : `referenzStunden` der Regel vom
//     Typ `ueberstunden` (feat/lohn-zuschlaege-selbst) — ein GELDsatz ;
//   · die manuelle AZK-Korrektur : azk.js (`state:azkkorrektur`).
//
//  DAS MAGAZIN : `state:azkeinstellungen`, eine LISTE append-only wie die
//  Korrekturen : `{ id, ziel: "standard" | maId, name, ab: "AAAA-MM",
//  werte: { feld: wert | null }, grund, akteur, ts, zurueckgenommen }`.
//  Eine Rücknahme MARKIERT die Zeile, sie löscht nichts. `null` in `werte`
//  heißt : ab diesem Monat wieder der Rückfall (beim MA : der Standard ; beim
//  Standard : das heutige Verhalten).
//
//  WELCHER WERT GILT (je Feld) : die jüngste nicht zurückgenommene Zeile des
//  MA mit `ab` ≤ Monat, die das Feld nennt ; sonst die des Standards ; sonst
//  NICHTS — und ohne Wert rechnet alles wie vor dieser Datei.
//
//  WAS DIE RECHNUNG DARAUS NIMMT (nachweis.js, nur der Baustellen-Nachweis —
//  der Büro-Nachweis hat sein eigenes Soll, n°143) :
//   · Soll : Wochenstunden, sonst Tagesreferenz × Arbeitstage ; Monat =
//     Woche × 52 ÷ 12 (die Umrechnung, die vertragsWochen.js schon kennt,
//     dort ×12÷52). Ohne diese drei Felder : der Vertrag, wie heute.
//   · Startsaldo : der Vormonat des Monats `ab` — die Kette steigt nicht
//     tiefer. Ein von Hand gesetzter Vormonat (state:nachweis) geht vor.
//   · Ober-/Untergrenze : nur ein MERKMAL am Saldo (keine Kappung — offene
//     Inhaber-Frage).
//   · Übertrag Monat/Jahr, Überstunden : nur das heutige Verhalten ist
//     wählbar (voll übertragen ; Abbau über das AZK, n°282). Andere Regeln
//     warten auf den Inhaber.
//   · Grundlohn-Art und Monatslohn : gespeichert und angezeigt ; das Geld
//     rechnet weiter mit dem Stundenlohn (offene Inhaber-Frage).
//  Bank : src/modules/lohn/__tests__/k1-azk-einstellungen.test.js
// ============================================================

export const AZK_EINSTELLUNGEN_KEY = "state:azkeinstellungen";
export const ZIEL_STANDARD = "standard";
export const TAGESREFERENZ_STANDARD = 8;
export const ARBEITSTAGE_STANDARD = 5;

const MONAT_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
export const monatOk = (m) => MONAT_RE.test(String(m || ""));
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const zahl = (x) => {
  if (typeof x === "number") return x;
  const s = String(x == null ? "" : x).trim().replace(",", ".");
  return s === "" ? NaN : Number(s);
};

/** Die Felder, ihre Prüfung und ihre Bedeutung. `nurMa` : nicht als Standard. */
export const AZK_FELDER = Object.freeze({
  lohnArt: { label: "Grundlohn", art: "wahl", werte: ["stunde", "monat"] },
  monatslohn: { label: "Monatslohn (€)", art: "zahl", min: 0.01, max: 100000 },
  tagesreferenz: { label: "Tagesreferenz (h)", art: "zahl", min: 0.5, max: 24 },
  arbeitstage: { label: "Arbeitstage je Woche", art: "ganz", min: 1, max: 7 },
  wochenstunden: { label: "Wochenstunden (h)", art: "zahl", min: 1, max: 168 },
  startSaldo: { label: "AZK-Startsaldo (h)", art: "zahl", min: -9999, max: 9999, nurMa: true },
  obergrenze: { label: "Obergrenze (h)", art: "zahl", min: -9999, max: 9999 },
  untergrenze: { label: "Untergrenze (h)", art: "zahl", min: -9999, max: 9999 },
  // Nur das heutige Verhalten ist wählbar — die anderen Regeln sind Inhaber-Fragen (RENDU K1-AZK).
  uebertragMonat: { label: "Übertrag zum Monatsende", art: "wahl", werte: ["voll"] },
  uebertragJahr: { label: "Übertrag zum Jahresende", art: "wahl", werte: ["voll"] },
  ueberstunden: { label: "Überstunden", art: "wahl", werte: ["abbau"] },
});
export const WAHL_TEXT = { stunde: "Stundenlohn", monat: "Monatslohn", voll: "voll übertragen", abbau: "Abbau über das AZK (keine Auszahlung)" };

/** Prüft EINEN Wert. Rend `{ wert }` (normalisiert, `null` = Rückfall) oder `{ fehler }`. */
export function feldPruefen(feld, roh, { ziel = ZIEL_STANDARD } = {}) {
  const d = AZK_FELDER[feld];
  if (!d) return { fehler: `Unbekanntes Feld: ${feld}` };
  if (d.nurMa && ziel === ZIEL_STANDARD) return { fehler: `${d.label} gilt nur je Mitarbeiter, nicht als Standard` };
  if (roh === null) return { wert: null };
  if (d.art === "wahl") {
    return d.werte.includes(roh) ? { wert: roh } : { fehler: `${d.label}: „${roh}“ ist nicht wählbar` };
  }
  const n = zahl(roh);
  if (!Number.isFinite(n)) return { fehler: `${d.label}: keine Zahl` };
  if (d.art === "ganz" && !Number.isInteger(n)) return { fehler: `${d.label}: ganze Zahl erwartet` };
  if (n < d.min || n > d.max) return { fehler: `${d.label}: zwischen ${d.min} und ${d.max}` };
  return { wert: R2(n) };
}

const aktivBis = (liste, monat) => (Array.isArray(liste) ? liste : [])
  .filter((e) => e && !e.zurueckgenommen && monatOk(e.ab) && (!monat || e.ab <= monat) && e.werte && typeof e.werte === "object")
  .sort((a, b) => a.ab.localeCompare(b.ab) || String(a.ts || "").localeCompare(String(b.ts || "")));

/** Die Zeilen, die für EIN Konto zählen : Standard + dieser MA. Der Büro-Nachweis
 *  bekommt keine (sein Soll kommt aus den Büro-Konditionen, n°143). */
export function azkEinstellungenFuer(alle, { maId, bereich } = {}) {
  if (bereich === "buero") return [];
  return (Array.isArray(alle) ? alle : [])
    .filter((e) => e && (e.ziel === ZIEL_STANDARD || (maId != null && String(e.ziel) === String(maId))));
}

/** Die im Monat geltenden Werte eines MA : `{ werte: {feld: wert}, quelle: {feld: {ziel, ab}} }`. */
export function azkEinstellungAm(liste, monat, maId = null) {
  const aktiv = aktivBis(liste, monat);
  const werte = {}, quelle = {};
  for (const feld of Object.keys(AZK_FELDER)) {
    if (feld === "startSaldo") continue;   // wirkt nur an SEINEM Monat : azkStartpunkte
    for (const ziel of [maId, ZIEL_STANDARD]) {
      if (ziel == null) continue;
      const z = aktiv.filter((e) => String(e.ziel) === String(ziel) && Object.prototype.hasOwnProperty.call(e.werte, feld));
      const letzte = z[z.length - 1];
      if (letzte && letzte.werte[feld] != null) { werte[feld] = letzte.werte[feld]; quelle[feld] = { ziel: ziel === ZIEL_STANDARD ? "standard" : "ma", ab: letzte.ab }; break; }
    }
  }
  return { werte, quelle, sollMonat: sollMonatAus(werte) };
}

/** Das Monats-Soll aus Wochenstunden bzw. Tagesreferenz × Arbeitstage ; `null` = keins eingestellt. */
export function sollMonatAus(werte = {}) {
  const w = +werte.wochenstunden > 0 ? +werte.wochenstunden
    : (werte.tagesreferenz != null || werte.arbeitstage != null)
      ? (+werte.tagesreferenz || TAGESREFERENZ_STANDARD) * (+werte.arbeitstage || ARBEITSTAGE_STANDARD)
      : null;
  return w == null ? null : R2((w * 52) / 12);
}

/** Die Startpunkte eines MA : Map `ab` → `{ wert, eintrag }` (jüngste Zeile je Monat ; `null` hebt auf). */
export function azkStartpunkte(liste, maId) {
  const out = new Map();
  for (const e of aktivBis(liste, null)) {
    if (maId == null || String(e.ziel) !== String(maId) || !Object.prototype.hasOwnProperty.call(e.werte, "startSaldo")) continue;
    if (e.werte.startSaldo == null) out.delete(e.ab); else out.set(e.ab, { wert: R2(e.werte.startSaldo), eintrag: e });
  }
  return out;
}

/** Die Merkmale am Saldo (Grenzen) und die geltenden Regeln — ändert `neu` NICHT. */
export function azkMerkmale(neu, werte = {}) {
  const out = {};
  if (werte.obergrenze != null) { out.obergrenze = werte.obergrenze; out.ueberObergrenze = R2(neu) > werte.obergrenze; }
  if (werte.untergrenze != null) { out.untergrenze = werte.untergrenze; out.unterUntergrenze = R2(neu) < werte.untergrenze; }
  return out;
}
