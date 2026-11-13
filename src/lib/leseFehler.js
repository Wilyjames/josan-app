// ============================================================
//  30.10.2026 · K4-L-FEHLERTEXTE (Audit G6, 37-2) — EIN LESEFEHLER IST KEINE
//  LEERE LISTE.
//
//  `sGet` wirft nie : fällt eine Lesung (Netz, Zeitüberschreitung 408, 5xx,
//  Absage), gibt es den Spiegel oder den Standardwert `[]` zurück. Das bleibt
//  so (sehr viele Aufrufer verlassen sich darauf). Neu ist nur, dass `sGet`
//  den Ausfall HIER meldet und eine gelungene Lesung ihn wieder löscht.
//  Schirme fragen diesen Stand ab (`leseFehlerFuer`, `aufLeseFehler`, der
//  Hook in `components/LeseFehler.jsx`) und zeigen statt « Keine Einträge »
//  den Fehler mit « Erneut laden ».
//
//  Zusätzlich speist der Ausfall das vorhandene Band « Quelle fehlt »
//  (`kvEigen.js#quelleFehltMelden`, OfflineLeiste) — nur online : offline
//  sagt das Band « Offline » es schon. Gelöscht wird dort nur, was DIESES
//  Modul gemeldet hat ; eine leere Projektion (kvEigen selbst) bleibt stehen.
//
//  Kein Import von `storage.js` (Kreis) : `storage.js` reicht seinen Leser
//  über `leseFehlerLeserSetzen` herein.
// ============================================================
import { quelleFehltMelden, quelleWiederDa } from "./kvEigen.js";
import { lesungGefallenMerken } from "./lesungGefallen.js";   // LENTEUR T2 (M-1bis) : le signal collant

const FEHLER = new Map();          // key → { key, am, status, roh }
const HOERER = new Set();
const VON_UNS_IM_BAND = new Set();
let leser = null;

// ============================================================
//  HOTFIX 10.11.2026 (Wilfrid, Prod, Telefon) — « QUELLE FEHLT » AUF « PROFIL
//  WÄHLEN ». Die Startwelle (ladeplan.js#BOOT_ZUSTAND) läuft, BEVOR ein Profil
//  gewählt ist — die Profilwahl wartet sogar auf ihre Daten (App.jsx, Router :
//  `if(!data)return`). Fiel sie (Netz, 408, 5xx ; ein 401 geht nie hierher),
//  stand das Band schon auf der Profilwahl, und nichts las diese Schlüssel
//  dort je wieder : keine Bildschirmdaten, nur ein alter Ausfall.
//  DIE REGEL : solange die App ein Profil ERWARTET und keines da ist
//  (`ohneProfil`, gesetzt von lib/leseFehlerProfil.js), wird ein Ausfall
//  gemerkt (FEHLER bleibt : die Schirme sehen ihn) und NICHT ans Band gegeben.
//  Kommt das Profil (`leseFehlerProfilDa`), werden genau diese Schlüssel neu
//  gelesen : gelingt es, ist nichts zu sagen ; fällt es wieder, sagt das Band
//  es — mit Profil gehört JEDER Ausfall sofort ans Band, wie vorher.
//  Ohne `ohneProfil` (Bänke, Werkzeuge) : alles wie vorher.
//  Bank : src/__tests__/hotfix-1011-quelle-fehlt-vor-profil.test.js
// ============================================================
const VOR_PROFIL = new Set();
let ohneProfil = () => false;
const profilFehlt = () => { try { return !!ohneProfil(); } catch { return false; } };
const insBand = (k) => { if (!online() || VON_UNS_IM_BAND.has(k)) return; VON_UNS_IM_BAND.add(k); try { quelleFehltMelden(k); } catch { /* Band fehlt */ } nachlesenPlanen(k); };

// ============================================================
//  HOTFIX 13.11.2026 (Prod, Telefon, Mitarbeiter, Plan) — « QUELLE FEHLT :
//  plan:praesenz:…, state:warueck, state:planungsfaelle, state:erinner ».
//  Gemessen : die vier Zeilen sind da ; ein Mitarbeiter liest sie nie (RLS,
//  kv_tabellen_lesen sagt « verweigert », die Part ist null) — eine GELUNGENE
//  Lesung macht daraus « abwesend », kein Band. Das Band kam von EINER
//  gefallenen Lesung (Netz/Frist beim Start, Bündel : alle Schlüssel des
//  Bündels fallen zusammen). Diese Schlüssel liest danach kein Schirm des
//  Mitarbeiters neu : der alte Ausfall blieb stehen, bis zum Neustart.
//  DIE REGEL : ein Schlüssel, der ans Band geht, wird von selbst neu gelesen
//  (nach 15 s, 60 s, 180 s ; nur online, nur solange er im Band steht).
//  Gelingt es, löscht `leseFehlerFrei` das Band ; fällt es wieder, bleibt
//  es — dann ist es wahr. Kein Recht wird geöffnet oder genommen.
//  Bank : src/__tests__/hotfix-1311-quelle-fehlt-nachlesen.test.js
// ============================================================
export const NACHLESEN_MS = Object.freeze([15000, 60000, 180000]);
const NACHLESEN = new Map();   // key → { versuch, uhr }
function nachlesenPlanen(k) {
  if (NACHLESEN.has(k) && NACHLESEN.get(k).uhr) return;
  const versuch = NACHLESEN.has(k) ? NACHLESEN.get(k).versuch : 0;
  if (versuch >= NACHLESEN_MS.length) return;
  const uhr = setTimeout(async () => {
    const e = NACHLESEN.get(k); if (!e) return; e.uhr = null; e.versuch = versuch + 1;
    if (!VON_UNS_IM_BAND.has(k)) { NACHLESEN.delete(k); return; }
    if (online() && leser) { try { await leser(k, null); } catch { /* der Stand entscheidet */ } }
    if (VON_UNS_IM_BAND.has(k)) nachlesenPlanen(k); else NACHLESEN.delete(k);
  }, NACHLESEN_MS[versuch]);
  NACHLESEN.set(k, { versuch, uhr });
}
const nachlesenVergessen = (k) => { const e = NACHLESEN.get(k); if (e && e.uhr) clearTimeout(e.uhr); NACHLESEN.delete(k); };
/** lib/leseFehlerProfil.js setzt hier « kein Profil, aber eines erwartet » ein (kein Importkreis über verlauf.js). */
export function leseFehlerProfilFrageSetzen(fn) { ohneProfil = typeof fn === "function" ? fn : () => false; }
/** Die Ausfälle, die vor dem Profil gemerkt und noch nicht ans Band gegeben wurden. */
export const leseFehlerVorProfil = () => [...VOR_PROFIL];
/** Das Profil ist da : die vorher gefallenen Schlüssel neu lesen ; was danach noch fällt, sagt das Band. */
export async function leseFehlerProfilDa() {
  if (!VOR_PROFIL.size || profilFehlt()) return;
  const ziel = [...VOR_PROFIL]; VOR_PROFIL.clear();
  try { await leseFehlerErneut(ziel); } catch { /* der Stand unten entscheidet */ }
  for (const k of ziel) {
    if (!FEHLER.has(k)) continue;              // neu gelesen : vorbei
    if (profilFehlt()) VOR_PROFIL.add(k); else insBand(k);
  }
}

const grund = (key) => String(key || "").replace(/^demo:/, "");
const melden = () => { const l = leseFehlerListe(); for (const f of HOERER) { try { f(l); } catch { /* ein Hörer bricht nichts */ } } };
const online = () => { try { return typeof navigator === "undefined" || navigator.onLine !== false; } catch { return true; } };

/** Eine Lesung von `key` ist gefallen. Der Originaltext bleibt für die Diagnose. */
export function leseFehlerMelden(key, e) {
  const k = grund(key);
  if (!k) return;
  lesungGefallenMerken();
  const neu = !FEHLER.has(k);
  FEHLER.set(k, { key: k, am: Date.now(), status: Number(e && e.status) || 0, roh: String((e && e.message) || e || "") });
  if (online() && !VON_UNS_IM_BAND.has(k)) { if (profilFehlt()) VOR_PROFIL.add(k); else insBand(k); }   // HOTFIX 10.11 : vor dem Profil gemerkt, nicht gemeldet
  if (neu) melden();
}

/** Eine Lesung von `key` ist gelungen : der Fehler ist vorbei. */
export function leseFehlerFrei(key) {
  const k = grund(key);
  VOR_PROFIL.delete(k);
  if (VON_UNS_IM_BAND.delete(k)) { try { quelleWiederDa(k); } catch { /* Band fehlt */ } }
  if (!(NACHLESEN.get(k) || {}).uhr) NACHLESEN.delete(k);   // HOTFIX 13.11 : gelesen — kein Nachlesen mehr (ein laufender Versuch räumt selbst auf)
  if (FEHLER.delete(k)) melden();
}

export const leseFehlerListe = () => [...FEHLER.values()];

/** Der Fehler zu einem der Schlüssel (`string` oder Liste ; `*` am Ende = Familie), sonst `null`. */
export function leseFehlerFuer(keys) {
  const liste = (Array.isArray(keys) ? keys : [keys]).filter((k) => typeof k === "string" && k).map(grund);
  if (!liste.length || !FEHLER.size) return null;
  for (const f of FEHLER.values())
    if (liste.some((k) => (k.endsWith("*") ? f.key.startsWith(k.slice(0, -1)) : f.key === k))) return f;
  return null;
}

/** Hört auf Änderungen ; gibt die Abmeldung zurück. */
export function aufLeseFehler(f) { HOERER.add(f); return () => HOERER.delete(f); }

/** Die App setzt hier ihre gezielte Neulesung ein (`refresh({keys})`, App.jsx :
 *  Zustand UND Abfragen). Ohne sie entscheidet `danach` allein. */
let relesen = null;
export function leseFehlerRelesenSetzen(fn) { relesen = typeof fn === "function" ? fn : null; }

/** `storage.js` setzt hier `sGet` ein (kein Importkreis). */
export function leseFehlerLeserSetzen(fn) { leser = typeof fn === "function" ? fn : null; }

/** « Erneut laden » : die gefallenen Schlüssel neu lesen (eine gelungene Lesung
 *  löscht den Fehler) und `danach` aufrufen (z. B. die Abfragen invalidieren).
 *  Gibt zurück, ob danach noch ein Fehler für diese Schlüssel besteht. */
export async function leseFehlerErneut(keys, danach) {
  const muster = keys == null ? null : (Array.isArray(keys) ? keys : [keys]).filter((k) => typeof k === "string" && k).map(grund);
  const passt = (fk) => !muster || muster.some((g) => (g.endsWith("*") ? fk.startsWith(g.slice(0, -1)) : fk === g));
  const ziel = leseFehlerListe().map((f) => f.key).filter(passt);
  if (leser) await Promise.all(ziel.map((k) => Promise.resolve().then(() => leser(k, null)).catch(() => null)));
  if (relesen && ziel.length) { try { await relesen(ziel); } catch { /* der Stand bleibt sichtbar */ } }
  if (typeof danach === "function") { try { await danach(ziel); } catch { /* der Schirm entscheidet */ } }
  return leseFehlerListe().some((f) => passt(f.key));
}

/** Nur für Bänke. */
export function _leseFehlerVergessen() {
  for (const k of [...NACHLESEN.keys()]) nachlesenVergessen(k);   // HOTFIX 13.11
  for (const k of VON_UNS_IM_BAND) { try { quelleWiederDa(k); } catch { /* */ } }
  VON_UNS_IM_BAND.clear(); VOR_PROFIL.clear(); FEHLER.clear(); melden();
}
