// ============================================================
//  05.11.2026 · AZK — DER MONATSENTSCHEID DES LOHNMANAGERS (REGEL, rein).
//
//  Inhaber (Proprietaire, 05.11.2026, wörtlich) : « B : on garde ta règle, les heures AZK sont payées le mois
//  suivant. mais il y a des exceptions.. les AZK n'entrent en jeu que si le mitarbeiter a moins travaillé le
//  mois correspondant.. sinon il continue d'être reporté... tu dois créer une fonctionnalité où le
//  lohnmanager décide mois après mois » · « prend également en compte le azk abbau et aufbau, ils doivent
//  pouvoir le décider ».
//
//  DIE REGELN (der Vorschlag, ohne Entscheid) :
//   ① AUFBAU : der Aufbau des Monats M wird in M einbehalten und in M+1 ausgezahlt (Lohnart 1008) —
//     `azkImKontoAb` steht im Standard auf « aus » (lib/lnAbgleich.js) ; per Stammdaten wieder einschaltbar,
//     dann lautet der Vorschlag « vortragen ».
//   ② ABBAU : nur in einem Monat UNTER dem Soll (Ist < Soll) wird aus dem Konto ausgeglichen, höchstens
//     bis zum Saldo ; in einem Monat mit Ist ≥ Soll wird nichts entnommen — der Saldo wird vorgetragen.
//
//  DER ENTSCHEID (je Mitarbeiter, je WIRKUNGSMONAT — dem Monat, in dem das Geld fließt) :
//   · `vormonatAufbau` — wie viele Stunden des im Vormonat einbehaltenen Aufbaus in DIESEM Monat ausgezahlt
//     werden : "auszahlen" (alle) · "vortragen" (0, sie bleiben im Konto, bezahlbar) · Zahl (Teil, gedeckelt
//     am einbehaltenen Aufbau) · null = Vorschlag (Regel ①).
//     Der Schirm zeigt diesen Entscheid im Monat M als « Aufbau dieses Monats → Auszahlung im Folgemonat »
//     und im Monat M+1 als « Aufbau des Vormonats » — EINE Zeile, gespeichert unter M+1.
//   · `abbau` — wie viele Stunden in DIESEM Monat aus dem Konto bezahlt werden : "ausgleichen" (das Defizit
//     Soll − Ist) · "vortragen" (0) · Zahl (Teil ; auch in einem Monat ≥ Soll) · null = Vorschlag (Regel ②).
//     Die Kette deckelt weiter : Abbau ≤ Saldo, NEU ≥ 0 ; Geld nur für den bezahlbaren Teil (azkFolgemonat.js) ;
//     der Einbehalt bleibt gedeckelt (azkEinbehaltGedeckelt, Brutto nie < 0).
//
//  DAS MAGAZIN : dieselbe Liste wie die AZK-Einstellungen (`state:azkeinstellungen`, append-only, Recht
//  « lohn », Server-Matrix 20261031099860) — Zeilen `{ art: "monatsentscheid", ziel: maId, name, monat,
//  werte: { vormonatAufbau?, abbau? }, grund, akteur, ts }`. Ohne `ab` : die Leser der Einstellungen
//  (azkEinstellungAm, azkStartpunkte) sehen sie nicht. Je Feld gilt die jüngste Zeile des Monats.
//  Ein GESCHLOSSENER Wirkungsmonat friert den Entscheid ein (die Porte verweigert) ; wieder geöffnet, änderbar.
// ============================================================

import { azkImKontoGilt } from "../../lib/lnOptimierung.js"; import { schalterAn } from "../../lib/schalterKarte.js"; import { berlinTag } from "../../lib/dates.js";   // audit 10.11 Lohn M3
export const AZK_ENTSCHEID_ART = "monatsentscheid";
export const ENTSCHEID_FELDER = Object.freeze(["vormonatAufbau", "abbau"]);
export const AUFBAU_WAHL = Object.freeze(["auszahlen", "vortragen"]);
export const ABBAU_WAHL = Object.freeze(["ausgleichen", "vortragen"]);
export const ENTSCHEID_TEXT = Object.freeze({
  auszahlen: "Auszahlen im Folgemonat", vortragen: "Auf AZK-Konto vortragen",
  ausgleichen: "Aus AZK-Konto ausgleichen", abbauVortragen: "Nicht ausgleichen (vortragen)",
});
// AUDIT 10.11.2026 · LOHN M3 — le texte de l'AZK-Entscheid annonçait l'ancienne règle
// (« Aufbau wird im Folgemonat ausgezahlt ») pour tous les mois, Décembre et après
// compris. La règle réelle (Proprietaire 09.11, ①) : à partir du 12.2026 le Aufbau reste au
// compte (vortragen) par défaut ; il n'est payé (1008) que pour le Mitarbeiter réglé sur
// « Auszahlen » (Lohn › AZK-Einstellungen). Le texte se lit dans la MÊME règle que le
// Vorschlag de chaque ligne (`azkImKontoGilt`, lib/lnOptimierung.js), pour le Folgemonat.
export const AZK_VORSCHLAG_ALT = "Vorschlag nach den Regeln: Aufbau wird im Folgemonat ausgezahlt (Lohnart 1008); aus dem AZK-Konto wird nur in einem Monat unter dem Soll ausgeglichen, sonst wird der Saldo vorgetragen. Der Lohnmanager entscheidet je Monat und Mitarbeiter; Abbau höchstens bis zum Saldo, Konto nie unter 0.";
export const AZK_VORSCHLAG_VORTRAGEN = "Vorschlag nach den Regeln: Aufbau bleibt im AZK-Konto (vortragen) — ausgezahlt im Folgemonat (Lohnart 1008) nur für Mitarbeiter, bei denen „Auszahlen“ eingestellt ist (Lohn › AZK-Einstellungen); aus dem AZK-Konto wird nur in einem Monat unter dem Soll ausgeglichen, sonst wird der Saldo vorgetragen. Der Lohnmanager entscheidet je Monat und Mitarbeiter; Abbau höchstens bis zum Saldo, Konto nie unter 0.";
export const azkVorschlagText = (sd, monat) => (azkImKontoGilt(sd, monatVerschieben(monat, 1), null) ? AZK_VORSCHLAG_VORTRAGEN : AZK_VORSCHLAG_ALT);
export const ENT_MONAT_FEHLT = "Der Monat fehlt (JJJJ-MM)";
export const ENT_MA_FEHLT = "Mitarbeiter fehlt";
export const ENT_LEER = "Kein Entscheid eingetragen";

const MONAT_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const zahl = (x) => {
  if (typeof x === "number") return x;
  const s = String(x == null ? "" : x).trim().replace(",", ".");
  return s === "" ? NaN : Number(s);
};

/** Der Monat davor / danach (« JJJJ-MM »). */
export function monatVerschieben(monat, um) {
  const [j, m] = String(monat || "").split("-").map(Number);
  if (!Number.isFinite(j) || !Number.isFinite(m)) return "";
  const d = new Date(Date.UTC(j, m - 1 + um, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export const istEntscheid = (e) => !!e && e.art === AZK_ENTSCHEID_ART;

/** Einen Wert prüfen : `{ wert }` (normalisiert ; null = Vorschlag) oder `{ fehler }`. */
export function entscheidWertPruefen(feld, roh) {
  if (!ENTSCHEID_FELDER.includes(feld)) return { fehler: `Unbekanntes Feld: ${feld}` };
  if (roh === null) return { wert: null };
  const wahl = feld === "abbau" ? ABBAU_WAHL : AUFBAU_WAHL;
  if (typeof roh === "string" && wahl.includes(roh)) return { wert: roh };
  const n = zahl(roh);
  const label = feld === "abbau" ? "AZK-Abbau (h)" : "AZK-Aufbau Auszahlung (h)";
  if (!Number.isFinite(n)) return { fehler: `${label}: keine Zahl` };
  if (n < 0 || n > 999) return { fehler: `${label}: zwischen 0 und 999` };
  return { wert: R2(n) };
}

/** Die Eingabe prüfen, ohne Speicher : `{ werte }` oder `{ fehler: [..] }`. */
export function entscheidPruefen({ maId, monat, werte } = {}) {
  const fehler = [];
  if (maId == null || String(maId).trim() === "") fehler.push(ENT_MA_FEHLT);
  if (!MONAT_RE.test(String(monat || ""))) fehler.push(ENT_MONAT_FEHLT);
  const norm = {};
  for (const [f, roh] of Object.entries(werte || {})) {
    if (roh === undefined || roh === "") continue;
    const r = entscheidWertPruefen(f, roh);
    if (r.fehler) fehler.push(r.fehler); else norm[f] = r.wert;
  }
  if (!Object.keys(norm).length) fehler.push(ENT_LEER);
  return fehler.length ? { fehler } : { werte: norm };
}

/** Der geltende Entscheid eines MA im Wirkungsmonat : `{ vormonatAufbau, abbau, verlauf }` — je Feld
 *  `{ wert, eintrag }` der jüngsten Zeile, die das Feld nennt (null-Wert = zurück zum Vorschlag → `null`). */
export function azkMonatsentscheidAm(liste, monat, maId) {
  const zeilen = (Array.isArray(liste) ? liste : [])
    .filter((e) => istEntscheid(e) && !e.zurueckgenommen && e.monat === monat && maId != null && String(e.ziel) === String(maId) && e.werte && typeof e.werte === "object")
    .sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  const out = { vormonatAufbau: null, abbau: null, verlauf: zeilen };
  for (const f of ENTSCHEID_FELDER) {
    const z = zeilen.filter((e) => Object.prototype.hasOwnProperty.call(e.werte, f));
    const letzte = z[z.length - 1];
    if (letzte && letzte.werte[f] != null) out[f] = { wert: letzte.werte[f], eintrag: { akteur: letzte.akteur || "", ts: letzte.ts || "", grund: letzte.grund || "" } };
  }
  return out;
}

/** Die Liste OHNE die Entscheide eines Monats (für den Vorschlag des Schirms). */
export const ohneEntscheideDesMonats = (liste, monat) => (Array.isArray(liste) ? liste : []).filter((e) => !(istEntscheid(e) && e.monat === monat));

/** ① Die Stunden des Vormonats-Aufbaus, die im Monat ausgezahlt werden. `verfuegbar` : der einbehaltene Aufbau
 *  des Vormonats ; `vorschlag` : was die Regel zahlt (alles, oder 0 wenn `azkImKontoAb` gilt). */
export function aufbauAuszahlungStunden(wert, verfuegbar, vorschlag = verfuegbar) {
  const v = R2(Math.max(0, +verfuegbar || 0));
  if (wert == null) return R2(Math.max(0, Math.min(v, +vorschlag || 0)));
  if (wert === "auszahlen") return v;
  if (wert === "vortragen") return 0;
  return R2(Math.max(0, Math.min(v, +wert || 0)));
}

/** ② Die Stunden, die der Monat aus dem Konto nehmen SOLL (vor der Deckelung am Saldo). `defizit` : Soll − Ist. */
export function abbauStunden(wert, defizit) {
  const d = R2(Math.max(0, +defizit || 0));
  if (wert == null || wert === "ausgleichen") return d;
  if (wert === "vortragen") return 0;
  return R2(Math.max(0, +wert || 0));
}

/** 24.12.2026 (Z4) — WANN DER ABBAU VORGESCHLAGEN WIRD, STELLT DER LOHNMANAGER EIN (Inhaber, 24.12. : « l'azk c'est le lohnmanager qui le einstellen »).
 *  Feld `abbauVorschlag` der AZK-Einstellungen, als Standard oder je Person, ab einem Monat : „sofort“ (auch ohne Eintrag : die App wartet nicht von sich aus),
 *  „monatsende“ (ein laufender Monat schlägt nichts vor), „nie“ (nur von Hand). Der Entscheid von Hand und die Schlussauszahlung beim Austritt gelten immer. */
export const AZK_ABBAU_MONATSENDE_SCHALTER = "lohn:azk_abbau_monatsende_1224";
export const abbauVorschlagAn = () => { try { return schalterAn(AZK_ABBAU_MONATSENDE_SCHALTER) === true; } catch { return false; } };
/** false | "monatsende" (der Monat läuft noch) | "nie" */
export const abbauWartet = (monat, art = null, heute = new Date()) => (!abbauVorschlagAn() ? false : art === "nie" ? "nie"
  : art === "monatsende" && MONAT_RE.test(String(monat || "")) && String(monat) >= berlinTag(heute).slice(0, 7) ? "monatsende" : false);

/** Für nachweis.js : den Entscheid auf das Konto des Monats legen, VOR azkFolgemonat. Setzt `azk.abbau`
 *  (Stunden, noch nicht am Saldo gedeckelt) und rend die Stunden des Vormonats-Aufbaus für die Auszahlung,
 *  dazu `info` (Vorschlag, Wahl, Autor) — nach azkFolgemonat mit `entscheidAbschliessen` vervollständigt. */
export function azkEntscheidAnwenden(azk, { liste = null, monat, maId = null, vormonatAufbau = 0, imKonto = false, vorschlagArt = null } = {}) {
  const e = azkMonatsentscheidAm(liste, monat, maId);
  const verfuegbar = R2(Math.max(0, +vormonatAufbau || 0));
  const aufVorschlag = imKonto ? 0 : verfuegbar;
  const auf = aufbauAuszahlungStunden(e.vormonatAufbau && e.vormonatAufbau.wert, verfuegbar, aufVorschlag);
  const defizit = R2(Math.max(0, +(azk && azk.abbau) || 0));
  const wartet = abbauWartet(monat, vorschlagArt), roh = wartet && !e.abbau ? 0 : abbauStunden(e.abbau && e.abbau.wert, defizit);
  if (azk) azk.abbau = roh;
  return { vormonatAufbau: auf, info: {
    vormonatAufbau: { verfuegbar, vorschlag: aufVorschlag, wert: e.vormonatAufbau ? e.vormonatAufbau.wert : null, eintrag: e.vormonatAufbau ? e.vormonatAufbau.eintrag : null },
    abbau: { defizit, vorschlagRoh: wartet ? 0 : defizit, ...(wartet ? { wartet } : {}), wert: e.abbau ? e.abbau.wert : null, eintrag: e.abbau ? e.abbau.eintrag : null },
    entschieden: !!(e.vormonatAufbau || e.abbau),
  } };
}

/** Nach azkFolgemonat : die gedeckelten Zahlen in die Info (Vorschlag ≤ Saldo, ausgezahlt, Abbau). */
export function entscheidAbschliessen(info, azk) {
  if (!info || !azk) return info;
  const saldoVor = R2((+azk.vormonat || 0) + (+azk.korrektur || 0));
  const vorschlagAbbau = info.abbau.wartet ? 0 : R2(Math.min(info.abbau.defizit, Math.max(0, saldoVor)));
  return { ...info, saldoVor,
    abbau: { ...info.abbau, vorschlag: vorschlagAbbau, stunden: R2(azk.abbau), bezahlt: R2(azk.abbauBezahlt) },
    vormonatAufbau: { ...info.vormonatAufbau, stunden: R2(azk.ausgezahlt) } };
}
