// ============================================================
//  25.12.2026 · MA-TELEFON — DER LETZTE STAND BLEIBT SICHTBAR, WENN DAS NETZ SCHWACH IST.
//  Schlüssel `netz:letzter_stand_1225` (STANDARD AUS). Fiche : docs/schalter/netz-letzter-stand-1225.md.
//
//  Gemessen (Telefon 412 px, Seite neu geladen, Netz weg) : « Ganzes Team », « Alle Mitarbeiter » und die Gruppen waren leer, mit Schloss und
//  « gerade nicht lesbar » ; eine Woche ohne Kopie fehlte. Der Server war gesund, nur die Strecke nicht.
//
//  Hier liegt, was dieses Konto zuletzt vom Server bekommen hat (IndexedDB), und eine Regel für jede Lesung :
//   · Antwort da : sie gilt und wird behalten. « Nichts für dich » (null) oder ein Nein des Servers : die Kopie geht weg.
//   · Kein Wort vom Server (kein Netz, Störung) : die Kopie, mit ihrer Uhrzeit. Ohne Kopie : der Fehler wie bisher.
//   · Nach `WARTE_MS` ohne Antwort zeigt der Schirm schon die Kopie ; kommt die Antwort später, liest er sofort neu, ohne zweiten Ruf.
//   · Solange etwas fehlt, wird in Abständen neu gelesen, und gleich, wenn das Netz zurück ist.
//  Je Konto : was einem anderen gehört, wird nie gegeben und beim Lesen gelöscht. Beim Abmelden geht alles (kopfBasisVergessen).
//  Ohne React (planung.js liest dieses Modul) ; die Hooks stehen in letzterStandHook1225.js.
//  Banc : __tests__/letzter-stand-1225.test.js
// ============================================================
import { schalterAn, schalterWertGemerkt } from "./schalterKarte.js";
import { istNetzAusfall, istPanne } from "./netzAusfall.js";

export const LETZTER_STAND_SCHALTER = "netz:letzter_stand_1225";
export const WARTE_MS = 2500, FRIST_MS = 45000, FRISCH_MS = 8000, ALTER_MS = 30 * 86400000;
export const NOCHMAL_MS = Object.freeze([5000, 10000, 20000, 40000, 60000]);
/** Ohne Netz geöffnet ist die Schalterkarte selbst noch nicht da : dann gilt der zuletzt gelesene Wert (backendFlag.js#GEMERKTE_SCHALTER). */
export const letzterStandAn = () => { try { return schalterAn(LETZTER_STAND_SCHALTER) === true || schalterWertGemerkt(LETZTER_STAND_SCHALTER) === "an"; } catch { return false; } };
/** Der Server hat nichts entschieden : kein Netz oder Störung. Ein Nein (Recht, Regel) ist eine Antwort. */
export const nichtsGehoert = (e) => istNetzAusfall(e) || istPanne(e);

// ---------- das Lager ----------
const DB_NAME = "josan-letzter-stand", FACH = "stand";
function idbLager() {
  if (typeof indexedDB === "undefined" || !indexedDB) return null; let db = null;
  const auf = () => db || (db = new Promise((ok, nein) => { const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(FACH)) r.result.createObjectStore(FACH); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); }; r.onerror = () => { db = null; nein(r.error); }; }));
  const tun = async (art, f) => { const d = await auf(); return new Promise((ok, nein) => { const tx = d.transaction(FACH, art), q = f(tx.objectStore(FACH)); tx.oncomplete = () => ok(q && q.result); tx.onerror = tx.onabort = () => nein(tx.error || new Error("abort")); }); };
  return { lesen: (k) => tun("readonly", (s) => s.get(k)), schreiben: (k, v) => tun("readwrite", (s) => s.put(v, k)), weg: (k) => tun("readwrite", (s) => s.delete(k)), leeren: () => tun("readwrite", (s) => s.clear()) };
}
let lager, generation = 0;
const magazin = () => { if (lager === undefined) { try { lager = idbLager(); } catch { lager = null; } } return lager; };

/** Wem dieses Gerät gerade gehört. Ohne Netz erneuert sich ein abgelaufener Schlüssel nicht, und window.storage.kontoId() kennt niemanden (storage.js wird hier nicht geladen : Worker) ; die abgelegte
 *  Sitzung nennt ihn noch (nach dem Abmelden ist sie weg). Ihr Inhalt dient hier nur, die Kopie dem richtigen Konto zu geben. */
export function kontoHier() {
  try { const k = window.storage.kontoId(); if (typeof k === "string" && k) return k; } catch { /* noch keiner */ }
  try { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (n && /^sb-.+-auth-token$/.test(n)) { const s = JSON.parse(localStorage.getItem(n)); return (s && s.user && s.user.id) || null; } } } catch { /* in Stücken oder unlesbar : niemand */ }
  return null;
}

/** Behält `wert` für dieses Konto. Wirft nie. */
export async function standMerken(art, wert, jetzt = Date.now()) {
  const m = magazin(), konto = kontoHier(), gen = generation; if (!m || !konto || wert == null) return false;
  try { await m.schreiben(art, { konto, am: jetzt, wert }); if (gen !== generation) await m.weg(art); return true; } catch { return false; }
}
/** → { am, wert } oder null. */
export async function standHolen(art, jetzt = Date.now()) {
  const m = magazin(), konto = kontoHier(); if (!m || !konto) return null;
  try { const x = await m.lesen(art); if (!x) return null;
    if (x.konto !== konto) { await m.leeren(); return null; }
    if (!(jetzt - x.am <= ALTER_MS)) { await m.weg(art); return null; }
    return { am: x.am, wert: x.wert }; } catch { return null; }
}
const standWeg = (art) => { const m = magazin(); if (m) Promise.resolve().then(() => m.weg(art)).catch(() => {}); };

// ---------- was gerade aus der Kopie kommt, und was ganz fehlt ----------
const kopien = new Map(), leer = new Set(), frisch = new Map(), unterwegs = new Map(), hoerer = new Set(), leser = new Set();
let takt = 0, versuch = 0, uhr = null;
const sagen = () => { takt += 1; for (const f of [...hoerer]) { try { f(); } catch { /* ein Hörer bricht nichts */ } } };
export const standAbonnieren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export const standTakt = () => takt;
/** Seit wann (ms) der Schirm `art` aus der Kopie zeigt ; null : frisch gelesen. */
export const standVom = (art) => kopien.get(art) || null;
/** Nicht gelesen, und keine Kopie da. */
export const standFehlt = (art) => leer.has(art);
/** `f(arten)` liest diese Fäden neu (Set). */
export const aufNachlesen = (f) => { leser.add(f); return () => { leser.delete(f); }; };
const rufen = (arten) => { for (const f of [...leser]) { try { f(arten); } catch { /* ein Leser bricht nichts */ } } };
const da = (art) => { if (kopien.delete(art) | leer.delete(art)) sagen(); if (!kopien.size && !leer.size) { versuch = 0; if (uhr) clearTimeout(uhr); uhr = null; } };
const online = () => typeof navigator === "undefined" || navigator.onLine !== false, sichtbar = () => typeof document === "undefined" || document.visibilityState !== "hidden";
function nochmal(ms = NOCHMAL_MS[Math.min(versuch, NOCHMAL_MS.length - 1)]) {
  if (uhr || !(kopien.size || leer.size)) return;
  uhr = setTimeout(() => { uhr = null; versuch += 1; if (online() && sichtbar() && !unterwegs.size) rufen(new Set([...kopien.keys(), ...leer])); nochmal(); }, ms);
  if (uhr && typeof uhr.unref === "function") uhr.unref();
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("online", () => { if (uhr) clearTimeout(uhr); uhr = null; versuch = 0; nochmal(1500); });

const LANG = Symbol("lang");
/** Liest `lesen()` ; schweigt der Server, kommt die Kopie. Aus : `lesen()` allein, wie bisher. */
export async function mitLetztemStand(art, lesen, { warte = WARTE_MS, frist = FRIST_MS, an = letzterStandAn } = {}) {
  if (!an()) return lesen();
  const f = frisch.get(art); if (f) { frisch.delete(art); if (Date.now() < f.bis) return f.wert; }
  const gen = generation; let ende, kurz;
  unterwegs.set(art, (unterwegs.get(art) || 0) + 1);
  const echt = Promise.race([Promise.resolve().then(lesen), new Promise((_, nein) => { ende = setTimeout(() => nein(Object.assign(new Error("Lesen hat nicht geantwortet: " + art), { frist: true })), frist); })])
    .finally(() => { clearTimeout(ende); const n = unterwegs.get(art) - 1; if (n > 0) unterwegs.set(art, n); else unterwegs.delete(art); })
    .then((wert) => { if (gen === generation) { if (wert == null) standWeg(art); else standMerken(art, wert); da(art); } return { wert }; });
  const gefallen = async (e) => {
    if (!nichtsGehoert(e)) { standWeg(art); da(art); throw e; }
    const k = await standHolen(art); if (k) { leer.delete(art); kopien.set(art, k.am); } else { kopien.delete(art); leer.add(art); }
    sagen(); nochmal(); if (!k) throw e; return k.wert;
  };
  try {
    const r = await Promise.race([echt, new Promise((ok) => { kurz = setTimeout(() => ok(LANG), warte); })]);
    if (r !== LANG) return r.wert;
    const k = await standHolen(art); if (!k) return (await echt).wert;
    kopien.set(art, k.am); sagen(); nochmal();
    echt.then((x) => { if (gen !== generation) return; frisch.set(art, { wert: x.wert, bis: Date.now() + FRISCH_MS }); rufen(new Set([art])); }, (e) => { if (!nichtsGehoert(e)) { standWeg(art); da(art); rufen(new Set([art])); } });
    return k.wert;
  } catch (e) { return gefallen(e); } finally { clearTimeout(kurz); }
}

/** « heute, 12:03 » · « gestern, 12:03 » · « 21.12., 12:03 ». */
export function standZeit(am, jetzt = Date.now()) {
  if (!am) return ""; const tag = (x) => new Date(x).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" });
  const uhrzeit = new Date(am).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
  return `${tag(am) === tag(jetzt) ? "heute" : tag(am) === tag(jetzt - 86400000) ? "gestern" : tag(am)}, ${uhrzeit}`;
}

/** Abmelden, anderes Konto : nichts bleibt, und was noch unterwegs ist, wird nicht mehr abgelegt. */
export function letzterStandVergessen() {
  generation += 1; kopien.clear(); leer.clear(); frisch.clear(); versuch = 0; if (uhr) clearTimeout(uhr); uhr = null; sagen();
  const m = magazin(); return m ? Promise.resolve().then(() => m.leeren()).then(() => true, () => false) : Promise.resolve(false);
}
/** Für die Proben : ein Lager { lesen, schreiben, weg, leeren }, null = keines, undefined = das des Browsers. */
export function _standLager(l) { lager = l; kopien.clear(); leer.clear(); frisch.clear(); unterwegs.clear(); versuch = 0; if (uhr) clearTimeout(uhr); uhr = null; }
