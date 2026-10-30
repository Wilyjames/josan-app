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

const FEHLER = new Map();          // key → { key, am, status, roh }
const HOERER = new Set();
const VON_UNS_IM_BAND = new Set();
let leser = null;

const grund = (key) => String(key || "").replace(/^demo:/, "");
const melden = () => { const l = leseFehlerListe(); for (const f of HOERER) { try { f(l); } catch { /* ein Hörer bricht nichts */ } } };
const online = () => { try { return typeof navigator === "undefined" || navigator.onLine !== false; } catch { return true; } };

/** Eine Lesung von `key` ist gefallen. Der Originaltext bleibt für die Diagnose. */
export function leseFehlerMelden(key, e) {
  const k = grund(key);
  if (!k) return;
  const neu = !FEHLER.has(k);
  FEHLER.set(k, { key: k, am: Date.now(), status: Number(e && e.status) || 0, roh: String((e && e.message) || e || "") });
  // K1-FEHLERTEXTE : eine Familie (`praefix*`, aus `sGetPraefix`) hat keinen lesbaren Namen fürs Band ; ihr Schirm zeigt den Fehler selbst.
  if (online() && !k.endsWith("*") && !VON_UNS_IM_BAND.has(k)) { VON_UNS_IM_BAND.add(k); try { quelleFehltMelden(k); } catch { /* Band fehlt */ } }
  if (neu) melden();
}

/** Eine Lesung von `key` ist gelungen : der Fehler ist vorbei. */
export function leseFehlerFrei(key) {
  const k = grund(key);
  if (VON_UNS_IM_BAND.delete(k)) { try { quelleWiederDa(k); } catch { /* Band fehlt */ } }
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
  const alle = leseFehlerListe().map((f) => f.key).filter(passt);
  // K1-FEHLERTEXTE-2 : `abfrage:<Name>` ist kein Speicher-Schlüssel — die Abfragen selbst werden neu geholt.
  const abfragen = alle.filter(istAbfrage);
  const ziel = alle.filter((k) => !istAbfrage(k));
  if (abfrageRelesen && abfragen.length) { try { await abfrageRelesen(abfragen); } catch { /* der Stand bleibt sichtbar */ } }
  if (leser) await Promise.all(ziel.map((k) => Promise.resolve().then(() => leser(k, null)).catch(() => null)));
  if (relesen && ziel.length) { try { await relesen(ziel); } catch { /* der Stand bleibt sichtbar */ } }
  if (typeof danach === "function") { try { await danach(ziel); } catch { /* der Schirm entscheidet */ } }
  return leseFehlerListe().some((f) => passt(f.key));
}

// ============================================================
//  K1-FEHLERTEXTE-2 (30.10) — ABFRAGEN IM KANAL. Eine react-query-Abfrage mit
//  `meta.lesefehler` (ein deutscher Name) meldet sich hier als `abfrage:<Name>`
//  (data/queryClient.js). Das Band nennt sie beim Namen (kollisionsText.js).
// ============================================================
export const ABFRAGE_PRAEFIX = "abfrage:";
const istAbfrage = (k) => k.startsWith(ABFRAGE_PRAEFIX);
let abfrageRelesen = null;
/** `data/queryClient.js` setzt hier das Neuholen der Abfragen ein (kein Importkreis). */
export function leseFehlerAbfrageSetzen(fn) { abfrageRelesen = typeof fn === "function" ? fn : null; }
/** Ein Wechsel der Identität oder Quelle leert den Cache : seine gefallenen Abfragen gelten nicht mehr. */
export function leseFehlerAbfragenVergessen() { for (const k of [...FEHLER.keys()]) if (istAbfrage(k)) leseFehlerFrei(k); }

/** Nur für Bänke. */
export function _leseFehlerVergessen() {
  for (const k of VON_UNS_IM_BAND) { try { quelleWiederDa(k); } catch { /* */ } }
  VON_UNS_IM_BAND.clear(); FEHLER.clear(); melden();
}

/** K1-FEHLERTEXTE (30.10) : die Quelle des Wochenplans (Übersicht + jede Woche) — für « Keine Woche / keine Einsätze ». */
export const PLAN_QUELLE = Object.freeze(["plan:index", "plan:week:*"]);
