// ============================================================
//  25.12.2026 · K7 — PLATZ AUF DEM GERÄT (der Chef : das Mikrofon von Wily sagte « Speicher voll »).
//
//  Ursache, am Banc gemessen : 95 % von localStorage sind Kopien von Serverwerten (`spiegel:…` aus storage.js :
//  Zusagen, Durchführung, Ist-Zeiten, Anwesenheit, Nachweise, jede geöffnete Woche). Sie wachsen mit jeder Woche,
//  und niemand räumte sie weg. War alles voll, fand nichts anderes mehr Platz : Erlaubnis, Entwurf, Warteschlange.
//  Und eine Kopie, die nicht mehr passte, ließ die ALTE stehen, mit der Version der neuen.
//
//  Jetzt :
//   ① eine große Kopie (ab GROSS_AB Zeichen) liegt in IndexedDB, nicht mehr in localStorage ;
//   ② alle kleinen zusammen halten HOECHSTENS ein ; die älteste zieht nach IndexedDB um ;
//   ③ passt eine andere Eingabe nicht (Warteschlange, Entwurf, Erlaubnis), machen Kopien ihr Platz, die ältesten zuerst.
//  Nur Kopien weichen. `ausstand:*`, Entwürfe, Einstellungen und Sitzungen fasst dieses Modul nie an.
//
//  Der Zettel `spiegelstand:idb:<Schlüssel>` in localStorage nennt die gültige Kopie in IndexedDB. Ohne passenden Zettel
//  gilt sie nicht : spiegelVergessen() löscht die Zettel beim Abmelden sofort, die Werte gleich danach.
//  Rückweg ohne neue Fassung : app_config.read_from["speicher:platz_1225"] = "aus".
// ============================================================
import { readFromKarte } from "./schalterKarte.js";
import { istSpeicherVoll } from "./sitzungsmagazin.js";

export const PLATZ_SCHALTER = "speicher:platz_1225";
export const GROSS_AB = 100000;          // Zeichen
export const HOECHSTENS = 1500000;       // alle kleinen Kopien zusammen ; Safari hat rund 2,6 Mio. Zeichen, Chrome 5 Mio.
export const ZU_GROSS = 4000000;         // passte noch nie : keine Kopie
const P = "spiegel:", STAND = "spiegelstand:", ZETTEL = "spiegelstand:idb:", DB_NAME = "josan-spiegel", FACH = "werte";

export const platzAn = () => { try { return readFromKarte()[PLATZ_SCHALTER] !== "aus"; } catch { return true; } };
const ls = () => { try { return globalThis.localStorage || null; } catch { return null; } };

// ---------- IndexedDB ----------
let fabrik = () => {
  if (typeof indexedDB === "undefined" || !indexedDB) return null;
  let db = null;
  const auf = () => db || (db = new Promise((ok, nein) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(FACH)) r.result.createObjectStore(FACH); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); };
    r.onerror = () => { db = null; nein(r.error); };
  }));
  const tun = async (art, f) => { const d = await auf(); return new Promise((ok, nein) => { const tx = d.transaction(FACH, art), q = f(tx.objectStore(FACH)); tx.oncomplete = () => ok(q && q.result); tx.onerror = tx.onabort = () => nein(tx.error || new Error("abort")); }); };
  return { setzen: (k, v) => tun("readwrite", (s) => s.put(v, k)), lesen: (k) => tun("readonly", (s) => s.get(k)), weg: (k) => tun("readwrite", (s) => s.delete(k)), leeren: () => tun("readwrite", (s) => s.clear()) };
};
let lager;   // undefined : noch nicht gefragt · null : gibt es hier nicht
const idb = () => { if (lager === undefined) { try { lager = fabrik(); } catch { lager = null; } } return lager; };
let kette = Promise.resolve();
const nach = (f) => (kette = kette.then(f, f).catch(() => {}));

// ---------- die großen Kopien ----------
const HIER = new Map();   // Schlüssel → { id, json } : dieselbe Kopie, sofort lesbar
let zaehler = 0, summe = null;
const zettel = (k) => { try { return ls().getItem(ZETTEL + k); } catch { return null; } };
const zettelWeg = (k, id) => { try { if (!id || zettel(k) === id) ls().removeItem(ZETTEL + k); } catch { /* kein Speicher */ } };

function grossLegen(k, json) {
  const l = idb(); if (!l || json.length > ZU_GROSS) return false;
  const id = `${Date.now().toString(36)}-${(zaehler += 1)}-${Math.random().toString(36).slice(2, 8)}`;
  try { if (!mitPlatz(ls(), () => roh(ls(), ZETTEL + k, id))) return false; } catch { return false; }
  HIER.set(k, { id, json });
  nach(async () => { if (zettel(k) !== id) return; try { await l.setzen(k, { id, json }); } catch { if (zettel(k) !== id) return; zettelWeg(k); HIER.delete(k); lager = null; kopieAblegen(k, json); } });   // IndexedDB verweigert (privates Fenster) : ab jetzt wieder localStorage
  return true;
}
/** Die große Kopie, wenn sie schon in der Hand liegt : Text oder undefined. */
export function grossLesen(k) { const h = HIER.get(k); return h && zettel(k) === h.id ? h.json : undefined; }
/** Liegt eine große Kopie in IndexedDB, die noch zu holen ist ? */
export const grossFehlt = (k) => zettel(k) != null && grossLesen(k) === undefined;
export async function grossHolen(k) {
  const l = idb(), id = zettel(k); if (!l || !id) return undefined;
  try { await kette; const x = await l.lesen(k); if (!x || x.id !== id || typeof x.json !== "string" || zettel(k) !== id) return undefined; HIER.set(k, { id, json: x.json }); return x.json; } catch { return undefined; }
}

// ---------- die kleinen Kopien in localStorage ----------
const alleKleinen = (s) => { const aus = []; for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k && k.startsWith(P)) aus.push(k); } return aus; };
const laenge = (s, k) => { const v = s.getItem(k); return v == null ? 0 : v.length + k.length; };
const alter = (s, k) => { try { return +JSON.parse(s.getItem(STAND + k.slice(P.length)) || "null").am || 0; } catch { return 0; } };
const summeLesen = (s) => { if (summe === null) summe = alleKleinen(s).reduce((n, k) => n + laenge(s, k), 0); return summe; };
/** Eine Kopie verlässt localStorage ; sie zieht um, wo es IndexedDB gibt. */
function umziehen(s, k) {
  const json = s.getItem(k); s.removeItem(k); if (json == null) return; if (summe !== null) summe = Math.max(0, summe - json.length - k.length);
  const kurz = k.slice(P.length); if (kurz.startsWith("zn:")) return;   // gemerkt.js liest nur localStorage : dort rechnet sie sich neu
  if (!grossLegen(kurz, json)) try { s.removeItem(STAND + kurz); } catch { /* nichts */ }
}
const nachAlter = (s, ausser) => alleKleinen(s).filter((k) => k !== ausser).map((k) => [alter(s, k), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const roh = (s, k, v) => (nativ ? nativ.call(s, k, v) : s.setItem(k, v));
/** Versucht `tun` ; ist kein Platz, weichen Kopien, die ältesten zuerst. Rend true, wenn es gelang. */
function mitPlatz(s, tun, ausser) {
  try { tun(); return true; } catch (e) { if (!istSpeicherVoll(e)) throw e; }
  for (const k of nachAlter(s, ausser)) { umziehen(s, k); try { tun(); return true; } catch (e) { if (!istSpeicherVoll(e)) throw e; } }
  return false;
}
/** storage.js#spiegel : legt die Kopie von `k` ab. Eine alte Kopie bleibt nie neben einer neueren Version stehen. */
export function kopieAblegen(k, json) {
  const s = ls(); if (!s) return; const voll = P + k, alt = laenge(s, voll); summeLesen(s);
  const entfernen = () => { try { s.removeItem(voll); } catch { /* gesperrt */ } summe = Math.max(0, summe - alt); };
  if (json.length >= GROSS_AB && idb()) { entfernen(); if (!grossLegen(k, json)) { zettelWeg(k); HIER.delete(k); } return; }
  if (zettel(k) != null) { zettelWeg(k); HIER.delete(k); }
  const neu = json.length + voll.length; if (alt) entfernen();
  if (idb()) for (const x of summe + neu > HOECHSTENS ? nachAlter(s, voll) : []) { if (summe + neu <= HOECHSTENS) break; umziehen(s, x); }
  if (mitPlatz(s, () => roh(s, voll, json), voll)) summe += neu; else try { s.removeItem(STAND + k); } catch { /* nichts */ }   // ohne Kopie auch keine Version, wie sitzungsmagazin.js
}
/** Einmal je Seite, bei der ersten Lesung : ein schon volles Gerät wird wieder frei. */
export function platzRaeumen() {
  const s = ls(); if (!s || !platzAn() || !idb()) return 0; let n = 0;
  try { summe = null; summeLesen(s); for (const k of alleKleinen(s)) if (laenge(s, k) >= GROSS_AB) { umziehen(s, k); n += 1; }
    if (summe > HOECHSTENS) for (const k of nachAlter(s)) { if (summe <= HOECHSTENS) break; umziehen(s, k); n += 1; } } catch { /* gesperrt : wie vorher */ }
  return n;
}
/** Abmelden, anderes Konto : die Zettel hat spiegelVergessen schon gelöscht. */
export function grossVergessen() { HIER.clear(); summe = null; const l = idb(); if (l) nach(async () => { await l.leeren(); }); }

// ---------- ③ alle anderen Schreiber ----------
let nativ = null;
/** Einmal beim Start (main.jsx) : ein volles localStorage nimmt jede andere Eingabe trotzdem an, solange Kopien weichen können. */
export function platzWacheInstallieren(Klasse = globalThis.Storage) {
  if (nativ || !Klasse || !Klasse.prototype) return false;
  const eigen = Klasse.prototype.setItem;
  Klasse.prototype.setItem = function setItem(k, v) {
    try { return eigen.call(this, k, v); }
    catch (e) { if (!istSpeicherVoll(e) || this !== ls() || String(k).startsWith(P) || !platzAn() || !mitPlatz(this, () => eigen.call(this, k, v))) throw e; }
    return undefined;
  };
  nativ = eigen; return true;
}
/** Nur für die Prüfungen. */
export function _platzFuerBank({ backend } = {}) { fabrik = () => backend || null; lager = undefined; HIER.clear(); summe = null; kette = Promise.resolve(); }
export const _platzFertig = () => kette;
