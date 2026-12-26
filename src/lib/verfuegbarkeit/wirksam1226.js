// ============================================================
//  WER IST DA? · FÜR DIE RECHNUNGEN (JUMEAU-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226 ; Auftrag: AUFTRAG-VERFUEGBARKEIT-1226.md) — PUR: kein React, kein Netz.
//  Die Regel steht in regel1226.js, nur dort. Hier liegt, was die Einsatzleitung für die Woche gesagt hat (werDaSetzen), und die Rechnungen des Zwillings lesen es:
//  Nur ein Wort der Einsatzleitung (oder ein Austritt) ändert etwas. Ohne Wort gilt die Liste der Mitarbeiter, genau wie zuvor (zweiter Zusatz des Chefs, 26.12. 17:23) ; « nicht geprüft » ist nur ein Wort neben der Zahl.
//  Schlüssel aus oder nichts gelesen: dieselbe Karte, derselbe Gegenstand. Hier wird nichts geschrieben und niemand gesperrt.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { dayDate, isoDay } from "../dates.js";
import { werIstDa } from "./regel1226.js";

export const WER_DA_SCHALTER = "plan:verfuegbarkeit_woche_1226";
export const werDaAn = () => { try { return schalterAn(WER_DA_SCHALTER) === true; } catch { return false; } };
const L = (x) => (Array.isArray(x) ? x : []), objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x), txt = (x) => String(x ?? "").trim();
const ISO = /^\d{4}-\d\d-\d\d$/, plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

let STAND = null, NR = 0, GELESEN = null; const HOERER = new Set();
/** Was gelesen ist: { zeilen, geprueft } ; null = nicht gelesen. Mit `von` und `bis` (Montage) ersetzt es nur diese Wochen, die anderen bleiben.
 *  Ruft A4 bei jeder Lesung, Geste, Rücknahme und Nachricht der Datenbank, laden1226.js für die Rechnungen, und der Server vor seiner Rechnung. */
export function werDaSetzen(x) {
  if (objekt(x) && !x.selbst && Array.isArray(x.zeilen) && ISO.test(x.von || "") && ISO.test(x.bis || "")) GELESEN = { von: x.von, bis: x.bis, am: Date.now() };
  if (!objekt(x) || !Array.isArray(x.zeilen)) { if (!STAND) return false; STAND = null; return melden(); }
  let zeilen = x.zeilen, geprueft = L(x.geprueft);
  if (STAND && ISO.test(x.von || "") && ISO.test(x.bis || "")) {
    const drin = (w) => w >= x.von && w <= x.bis, neu = new Set(zeilen.map(ort)), letzte = new Map(); for (const z of STAND.zeilen) { const id = txt(z && z.ma_id), w = txt(z && z.woche); if (w < x.von && !(letzte.get(id) > w)) letzte.set(id, w); }
    // das letzte « weg » von vorher kommt immer mit: ein zurückgenommenes darf nicht stehen bleiben. Steht danach schon etwas Neueres (« wieder da »), hat der Server es nur deshalb nicht geschickt: dann bleibt es (SMART-2)
    zeilen = [...STAND.zeilen.filter((z) => !drin(txt(z.woche)) && !neu.has(ort(z)) && !(z.stand === "weg" && txt(z.woche) < x.von && letzte.get(txt(z.ma_id)) === txt(z.woche))), ...zeilen]; geprueft = [...STAND.geprueft.filter((g) => !drin(txt(g && g.woche).slice(0, 10))), ...geprueft];
  }
  if (STAND && gleich(STAND.zeilen, zeilen) && gleich(STAND.geprueft, geprueft)) return false;   // dasselbe noch einmal gelesen: niemand rechnet neu
  STAND = { zeilen, geprueft, je: null }; return melden();
}
/** Hat der Wirt des Büros diese Wochen gerade erst gelesen (jede Minute, und bei jeder Klingel) ? Dann fragt niemand ein zweites Mal. Die eigene Lesung zählt hier nicht: im Worker soll jede Klingel neu lesen. */
export const werDaFrisch = (von, bis, ms = 75000) => !!(werDaStand() && GELESEN && GELESEN.von <= von && GELESEN.bis >= bis && Date.now() - GELESEN.am < ms);
/** Einzelne Zeilen nach einer Geste oder « Rückgängig » (`vorher`, so wie der Server es gab ; stand null nimmt die Zeile weg). */
export function werDaZeilen(neue) { const l = L(neue).filter((z) => z && z.ma_id && z.woche), weg = new Set(l.map(ort)); if (!l.length) return false; STAND = { zeilen: [...(STAND ? STAND.zeilen : []).filter((z) => !weg.has(ort(z))), ...l.filter((z) => z.stand)], geprueft: STAND ? STAND.geprueft : [], je: null }; return melden(); }
const gleich = (a, b) => a.length === b.length && JSON.stringify(a.map((x) => JSON.stringify(x)).sort()) === JSON.stringify(b.map((x) => JSON.stringify(x)).sort());
const ort = (z) => `${txt(z && z.ma_id)}|${txt(z && z.woche).slice(0, 10)}`, melden = () => { NR += 1; for (const f of [...HOERER]) { try { f(); } catch (e) { console.warn("[wer-da]", e && e.message); } } return true; };
export const werDaStand = () => (werDaAn() ? STAND : null);
export const werDaNr = () => (werDaAn() ? NR : 0);
export function werDaAbo(f) { HOERER.add(f); return () => { HOERER.delete(f); }; }

const jeVon = (S) => { if (!S.je) { S.je = new Map(); for (const z of S.zeilen) { const k = txt(z && z.ma_id); if (k) (S.je.get(k) || S.je.set(k, []).get(k)).push(z); } } return S.je; };
const austrittVon = (ma) => { const t = txt(ma && ma.austritt).slice(0, 10); return ISO.test(t) ? t : null; };
/** Die ganze Antwort der Regel für eine Person und einen Tag ; null: Schlüssel aus oder nicht gelesen. Urlaub und Krankheit prüfen die Rechnungen selbst, vorher. */
export function regelAm(ma, tag, maWort = null) {
  const S = werDaStand(), maId = txt(objekt(ma) ? ma.id : ma); if (!S || !maId || !ISO.test(tag || "")) return null;
  return werIstDa({ maId, tag, zeilen: jeVon(S).get(maId) || [], maWort: maWort || null, urlaub: false, krank: false, austritt: austrittVon(objekt(ma) ? ma : null) });
}
const VON_OBEN = new Set(["austritt", "weg", "leitung"]);
/** Nur das Wort, das über der Liste der Mitarbeiter steht: { wort: "ja" | "nein", text, … }. null: niemand hat etwas gesagt, also wie zuvor. */
export function wortAm(ma, tag, maWort = null) { const r = regelAm(ma, tag, maWort); return r && r.wort !== "offen" && VON_OBEN.has(r.quelle) ? r : null; }
/** Die Karte der Rechnungen { [maId]: { [JJJJ-MM-TT]: "ja" | "nein" } }, mit dem Wort der Einsatzleitung darüber. Hat niemand etwas gesagt: dieselbe Karte. */
export function verfWirksam(verf, mitarbeiter, tage) {
  if (!werDaStand()) return verf; let aus = null;
  for (const ma of L(mitarbeiter)) {
    const id = txt(ma && ma.id); if (!id) continue; const selbst = objekt(verf) && objekt(verf[id]) ? verf[id] : null; let neu = null;
    for (const t of tage) { const w = wortAm(ma, t, selbst ? txt(selbst[t]) : null); if (w) { neu = neu || { ...selbst }; neu[t] = w.wort; } }
    if (neu) { aus = aus || { ...(objekt(verf) ? verf : null) }; aus[id] = neu; }
  }
  return aus || verf;
}
/** Alle Tage der gelesenen Wochen. */
export const tageDer = (weeks) => { const s = new Set(); for (const w of L(weeks)) for (let i = 0; i < 7; i += 1) { const d = w && w.monday ? dayDate(w.monday, i) : null; if (d) s.add(isoDay(d)); } return [...s].sort(); };

let MERK = new WeakMap();
/** Der Stand der App ({ weeks, sd, verf, … }) für die Rechnungen. Derselbe Gegenstand, solange sich nichts ändert. */
export function standWirksam(stand) {
  if (!stand || !werDaStand()) return stand; const m = MERK.get(stand); if (m && m.nr === NR) return m.wert;
  const verf = verfWirksam(stand.verf, stand.sd && stand.sd.mitarbeiter, tageDer(stand.weeks)), wert = verf === stand.verf ? stand : Object.freeze({ ...stand, verf }); MERK.set(stand, { nr: NR, wert }); return wert;
}
/** Wie viele dieser Woche (Montag) noch niemand geprüft hat, und ob die Woche als geprüft gilt und ob die Einsatzleitung für sie überhaupt etwas gesagt hat (`gesagt`). null: nicht gelesen. */
export function pruefStand(montag, mitarbeiter, verf = null) {
  const S = werDaStand(); if (!S) return null; const tage = [0, 1, 2, 3, 4, 5, 6].map((i) => plus(montag, i));
  const offen = L(mitarbeiter).filter((ma) => ma && ma.id && tage.every((t) => (regelAm(ma, t, txt(((objekt(verf) && verf[ma.id]) || {})[t])) || {}).wort === "offen")).length;
  const geprueft = S.geprueft.some((g) => txt(g && g.woche).slice(0, 10) === montag);
  return { offen, geprueft, gesagt: geprueft || L(mitarbeiter).some((ma) => { const w = ma && ma.id && regelAm(ma, montag); return !!w && (w.quelle === "leitung" || w.quelle === "weg"); }) };
}
/** Was mit einem Auftrag an einen Worker geht (er hat seinen eigenen Speicher) ; dort: werDaSetzen(werDa || null). */
export const werDaPaket = () => { const S = werDaStand(); return S ? { zeilen: S.zeilen, geprueft: S.geprueft } : null; };
/** Ein kurzes Zeichen für das, was die Einsatzleitung gesagt hat: "" = nichts ; undefined = Schlüssel aus oder nicht gelesen. Ändert es sich, darf ein Vorschlag nicht stehen bleiben (die Stadt tauscht dann von selbst). */
export function werDaMarke() {
  const S = werDaStand(); if (!S) return undefined; if (S.marke === undefined) { let h = 7; const t = S.zeilen.map((z) => [ort(z), z.stand, z.tage || ""].join("|")).sort().join(";"); for (let i = 0; i < t.length; i += 1) h = (h * 31 + t.charCodeAt(i)) >>> 0; S.marke = t ? h.toString(36) : ""; } return S.marke;
}
/** Nur Bänke. */
export function _werDaLeeren() { STAND = null; GELESEN = null; NR += 1; HOERER.clear(); MERK = new WeakMap(); }
