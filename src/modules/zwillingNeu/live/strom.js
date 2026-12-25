// ============================================================
//  LIVE · 25.12.2026 (ZWILLING-SMART-2 ; ordre du Chef, 15:30 : « voir tout ce qui se passe en temps réel dans l'application, sur tous les profils, même au niveau des métadonnées »). Clé zwilling:live_1225.
//  PUR : eine Zeile des Verlaufs → eine Zeile des Stroms, Filter und Kopf. Der Kopf ist eine Uhrzeit : null = jetzt ; sonst steht das Bild dort (Pause, Zurückziehen, Abspielen sind dasselbe),
//  und was danach kam, wird gezählt, nie verworfen. Woher die Zeilen kommen : quelle.js (heute der Verlauf ; Z1 liefert später denselben Aufbau schneller).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { bezugText } from "../../../lib/konsequenzen.js";
import { aktionLabel } from "../../verlauf/aktionen.js";
import { bereichKanon, bereichName } from "../../verlauf/bereiche.js";
import { rolleWort, werName } from "../../verlauf/wer.js";

export const LIVE_SCHALTER = "zwilling:live_1225";
export const liveAn = () => { try { return schalterAn(LIVE_SCHALTER) === true; } catch { return false; } };

/** Bereich → Schirm der App und Haus der Stadt. Ohne Eintrag : kein Knopf, der ins Leere führt. */
export const ORT = Object.freeze({
  planung: ["plan", "wochenplan"], bestaetigung: ["unbest", "wochenplan"], durchfuehrung: ["durchfuehrung", "wochenplan"], einsatzsteuerung: ["plan", "wochenplan"], ln: ["ln", "berichte"], material: ["material", "material"],
  fuhrpark: ["fzliste", "fuhrpark"], kraftstoff: ["fuel", "kraftstoff"], fahrgemeinschaft: ["fahrgemeinschaft", "fuhrpark"], unterkunft: ["unterkunft", "unterkunft"], lohn: ["lohnauto", "lohn"], antraege: ["antr", "verwaltung"],
  verwaltung: ["stamm", "verwaltung"], stammdaten: ["stamm", "verwaltung"], projekte: ["projekte", "wochenplan"], koordination: ["koord", null], notation: ["notation", null], audit: ["abweichungen", "qm"], statistik: ["statkosten", null],
});
const wort = (v) => (v == null ? "" : typeof v === "object" ? String(v.name || v.text || v.email || v.id || JSON.stringify(v)) : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : x == null || x === "" ? [] : [x]);
const gleich = (x) => x;

/** Eine Zeile des Verlaufs, schon für dieses Profil maskiert → { id, am (ms), konto, profil, modul, modulWort, was, sache, vorher, nachher, folgen, ok, grund, montag, bi, roh }. */
export function zeileVon(e, tt = gleich) {
  const am = Date.parse(e && e.ts); if (!e || e.id == null || !Number.isFinite(am)) return null; const d = e.details && typeof e.details === "object" && !Array.isArray(e.details) ? e.details : {}, r = e.ref && typeof e.ref === "object" ? e.ref : {};
  const profil = e.rolle ? tt(rolleWort(e.rolle)) : "", konto = werName(wort(e.akteur)) || tt("System"), modul = bereichKanon(e.domaene) || "app";
  return { id: String(e.id), am, konto, profil: konto === profil ? "" : profil, rolle: e.rolle || "", modul, modulWort: bereichName(modul, tt), aktion: e.aktion || "", was: aktionLabel(e.aktion, tt), sache: wort(bezugText(e)).replace(/^(\d{4})-(\d\d)-(\d\d)$/, "$3.$2.$1"), vorher: wort(e.vorher), nachher: wort(e.nachher),
    folgen: L(d.wirkung).map(wort).filter(Boolean), ok: e.aktion !== "zugriff_verweigert", grund: wort(e.grund), montag: wort(r.weekTag || d.weekTag), bi: Number.isInteger(r.bi) ? r.bi : null, roh: e };
}
/** Neue Zeilen dazu, jede einmal, die jüngste oben. Nichts Neues : dieselbe Liste. */
export function dazu(liste, neu) {
  const da = new Set(liste.map((z) => z.id)), frisch = neu.filter((z) => z && !da.has(z.id) && da.add(z.id)); if (!frisch.length) return liste;
  return [...liste, ...frisch].sort((a, b) => b.am - a.am || b.id.localeCompare(a.id));
}
export const LEER = Object.freeze({ rolle: "", modul: "", konto: "" });
export const passt = (z, f) => (!f.rolle || z.rolle === f.rolle) && (!f.modul || z.modul === f.modul) && (!f.konto || z.konto === f.konto);
/** Was am Kopf zu sehen ist, und wie viel danach kam. `ab` : davor gehört nichts mehr in das Bild (die letzten fünf Stunden). */
export function sicht(liste, f = LEER, kopf = null, ab = -Infinity) {
  const l = liste.filter((z) => z.am >= ab && passt(z, f)), da = kopf === null ? l : l.filter((z) => z.am <= kopf); return { zeilen: da, danach: l.length - da.length };
}
const NAH_MS = 5000;
/** Zehn gleiche Mitteilungen in einem Zug sind eine Zeile : dieselbe Person, dieselbe Aktion, direkt hintereinander. Die anderen stehen darin (`weitere`), keine geht verloren. */
export function buendeln(zeilen) {
  const aus = []; for (const z of zeilen) { const v = aus[aus.length - 1], l = v && (v.weitere[v.weitere.length - 1] || v); if (l && l.aktion === z.aktion && l.konto === z.konto && l.modul === z.modul && l.am - z.am <= NAH_MS) v.weitere.push(z); else aus.push({ ...z, weitere: [] }); }
  return aus;
}
// --- DIE LETZTEN FÜNF STUNDEN (Chef, 25.12.2026, 22:3x : « voir ce qui s'est passé les 5 dernières heures ») ---
export const FUENF_MS = 5 * 3600000, MIN = 60000;
/** « gerade eben », « vor 12 Min. », « vor 3 Std. » → [Wort, Zahl] ; der Satz entsteht am Bildschirm. */
export function vorWann(am, jetzt) { const m = Math.floor(Math.max(0, jetzt - am) / MIN); return m < 1 ? ["gerade eben", null] : m < 60 ? ["vor {n} Min.", m] : ["vor {n} Std.", Math.floor(m / 60)]; }
/** LES_MS : so lange steht eine neue Zeile, bevor es weitergeht ; eine Leere dauert höchstens SPRUNG_MS, wie lang sie auch war ; ab LEERE_MS wird sie genannt. */
export const LES_MS = 1800, SPRUNG_MS = 1200, LEERE_MS = 2 * MIN;
/**
 * ABSPIELEN OHNE LEERLAUF, ein Schritt. `s` = { k (Zeiger, ms), halt (Rest der Lesezeit), ziel, tempo, leer (die Leere, die gerade verging) } ; `zeiten` : wann etwas geschah, aufsteigend.
 * Jeder Vorgang wird angehalten, keiner übersprungen, auch wenn ein Schritt lange dauerte. → der neue Zustand ; am Ende k = ende.
 */
export function spielSchritt(s, dt, zeiten, ende) {
  if (s.halt > dt) return { ...s, halt: s.halt - dt };
  const rest = dt - (s.halt || 0), ziel = zeiten.find((t) => t > s.k && t <= ende) ?? ende, neu = s.ziel !== ziel || !s.tempo, luecke = ziel - s.k, tempo = neu ? luecke / Math.min(SPRUNG_MS, Math.max(200, luecke / 60)) : s.tempo, leer = neu ? (luecke >= LEERE_MS ? luecke : 0) : s.leer, k = s.k + tempo * rest;
  return k >= ziel ? { k: ziel, halt: ziel === ende ? 0 : LES_MS, ziel: null, tempo: 0, leer } : { k, halt: 0, ziel, tempo, leer };
}
/** Die Wahl der Filter : nur, was in den Zeilen vorkommt. → { rolle: [[wert, Wort]], modul, konto } */
export function wahlen(liste) {
  const m = { rolle: new Map(), modul: new Map(), konto: new Map() };
  for (const z of liste) { if (z.rolle) m.rolle.set(z.rolle, z.profil || z.konto); m.modul.set(z.modul, z.modulWort); m.konto.set(z.konto, z.konto); }
  return Object.fromEntries(Object.entries(m).map(([k, x]) => [k, [...x].sort((a, b) => a[1].localeCompare(b[1], "de"))]));
}
/** Die Metadaten in Worten und Werten, für « Details ». Technisches bleibt technisch, nichts wird weggelassen, was die Zeile trägt. */
export function metadaten(z) {
  const e = z.roh, d = e.details && typeof e.details === "object" && !Array.isArray(e.details) ? e.details : {}, t = (v) => (v && typeof v === "object" ? JSON.stringify(v) : String(v));
  return [["Zeitpunkt", new Date(z.am).toISOString()], ["Bereich", e.domaene], ["Aktion", e.aktion], ["Bezug", e.ref && t(e.ref)], ["Eintrag", e.id], ...Object.entries(d).filter(([k]) => k !== "wirkung").map(([k, v]) => [k, v == null ? "" : t(v)])].filter(([, v]) => v != null && v !== "");
}
