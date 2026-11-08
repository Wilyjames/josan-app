// ============================================================
//  K1-BAU-SIGNATUR · 31.10.2026 (Diagnose #43 6549525164, Lücke 2) — AUCH
//  EINE NACHGESENDETE UNTERSCHRIFT GILT ERST, WENN DER SERVER SIE TRÄGT.
//
//  BEFUND. `uebernahmePruefen` (unterschriftUebernommen.js) prüft nur online:
//  steht die Schreibung von `state:dokumente` noch in der Warteschlange, prüft
//  sie nicht. Beim Nachsenden (storage.js, `dokumenteNachspielen`) kann die
//  MA-Wache (trg_15) die Unterschrift noch immer still entfernen — und
//  niemand sah es.
//
//  DIE REGEL. Hing die Schreibung beim Unterschreiben in der Warteschlange,
//  merkt sich das Gerät die Unterschrift (Dokument, Zone, Name, Zeit,
//  Ereignis — nie das Bild). Ist `state:dokumente` nachgesendet
//  (`aufRejeu`), liest das Gerät die Liste EINMAL frisch vom Server. Trägt sie
//  die Unterschrift: erledigt. Fehlt sie: sie kommt in die Liste der nicht
//  übernommenen Unterschriften, und der Hinweis
//  (`UnterschriftNachgesendetHinweis.jsx`) sagt es mit einem deutschen Satz,
//  bis die Person ihn ausblendet. Ein Lesefehler entscheidet nichts: der
//  Eintrag bleibt gemerkt bis zum nächsten Nachsenden.
//  Je Konto getrennt (`kontoAktuell`). Kein Recht, keine Migration.
// ============================================================
import { aufRejeu, aufSchreiben, ausstehendeSchreibungen, kontoAktuell } from "../storage.js";
import { mussPruefen, traegtUnterschrift } from "./unterschriftUebernommen.js";

export const NACHGESENDET_NICHT_UEBERNOMMEN_TEXT =
  "Eine nachgesendete Unterschrift wurde vom Server nicht übernommen und ist NICHT gespeichert. "
  + "Bitte das Dokument öffnen und erneut senden (neu unterschreiben).";

const MERK = "unterschrift:nachpruefen";
const NEIN = "unterschrift:nicht-uebernommen";
const DOK = "state:dokumente";
const txt = (v) => String(v == null ? "" : v).trim();
const konto = () => { try { return txt(kontoAktuell()) || "-"; } catch { return "-"; } };
const ls = () => (typeof localStorage !== "undefined" ? localStorage : null);

function lesen(name) {
  try { const o = JSON.parse((ls() && ls().getItem(name)) || "{}"); return o && typeof o === "object" ? o : {}; } catch { return {}; }
}
function liste(name) { const l = lesen(name)[konto()]; return Array.isArray(l) ? l : []; }
function schreiben(name, l) {
  try { const o = lesen(name); o[konto()] = l; if (ls()) ls().setItem(name, JSON.stringify(o)); } catch { /* voll : nichts zu tun */ }
}
const schluessel = (e) => [e.id, e.u && e.u.zone, e.u && e.u.name, e.u && e.u.zeit, e.u && e.u.ereignisId].map(txt).join("|");
const hoerer = new Set();
const melden = () => { const l = nichtUebernommeneNachgesendet(); for (const f of [...hoerer]) { try { f(l); } catch { /* Zeuge */ } } };

/** Beim Unterschreiben, wenn die Schreibung in der Warteschlange hängt. */
export function nachpruefenVormerken({ id, u, person = null, kundenModus = null } = {}) {
  if (!txt(id) || !u || !mussPruefen({ person, kundenModus })) return false;
  const e = { id: txt(id), u: { zone: txt(u.zone), name: txt(u.name), zeit: txt(u.zeit), ereignisId: txt(u.ereignisId) }, ...(person && person.ohneAkte ? { ohneAkte: true } : {}) };
  const l = liste(MERK).filter((x) => schluessel(x) !== schluessel(e));
  schreiben(MERK, [...l, e]);
  taktStarten();
  return true;
}

/** Die gemerkten, noch nicht nachgeprüften Unterschriften dieses Kontos. */
export function gemerkteNachpruefungen() { return liste(MERK); }

/** Die nachgesendeten Unterschriften, die der Server NICHT trägt. */
export function nichtUebernommeneNachgesendet() { return liste(NEIN); }

/** Die Person hat den Hinweis gelesen und blendet ihn aus. */
export function nichtUebernommenAusblenden() { schreiben(NEIN, []); melden(); }

export function aufNichtUebernommen(fn) { hoerer.add(fn); return () => hoerer.delete(fn); }

/** Nach dem Nachsenden von `state:dokumente`: frisch lesen, vergleichen.
 *  `holen` liefert die Server-Liste (Standard: `window.storage.get(key, true)`).
 *  @returns {Promise<{geprueft:number, fehlen:Array}>} */
export async function nachgesendetPruefen(key = DOK, { holen = null } = {}) {
  const offen = liste(MERK);
  if (!offen.length) return { geprueft: 0, fehlen: [] };
  try { if (ausstehendeSchreibungen().some((x) => x && typeof x.key === "string" && x.key.endsWith(DOK))) return { geprueft: 0, fehlen: [], wartet: true }; }
  catch { /* Warteschlange unlesbar : wie leer */ }
  let server;
  try {
    const r = holen ? await holen(key) : await window.storage.get(key, true);
    // R60 N3 : keine Antwort ist kein « leer » — nur ein Schlüssel ohne Wert ist eine leere Liste.
    if (r == null) return { geprueft: 0, fehlen: [], lesefehler: true };
    server = Array.isArray(r) ? r : r.value != null ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : [];
  } catch { return { geprueft: 0, fehlen: [], lesefehler: true }; }   // Lesefehler : nichts entschieden, gemerkt bis zum nächsten Mal
  if (!Array.isArray(server)) return { geprueft: 0, fehlen: [], lesefehler: true };
  const fehlen = offen.filter((e) => { const d = server.find((x) => x && x.id === e.id); return !(d && traegtUnterschrift(d, e.u)); });
  schreiben(MERK, []);
  if (fehlen.length) {
    const alt = liste(NEIN);
    const neu = [...alt.filter((x) => !fehlen.some((f) => schluessel(f) === schluessel(x))), ...fehlen.map((f) => ({ ...f, am: new Date().toISOString() }))];
    schreiben(NEIN, neu);
    melden();
  }
  return { geprueft: offen.length, fehlen };
}

// WANN geprüft wird. Das Nachsenden hat mehrere Wege (Schlüssel-Rejeu mit
// `aufRejeu`, die Zeilen-Tür bei `schreib_zeile.dokumente` EIN ohne ihn) : die
// Prüfung hängt an keinem allein. Sie läuft beim Rejeu, bei jeder Schreibung
// von `state:dokumente`, beim Wieder-online und, solange etwas gemerkt ist, im
// Takt (`NACHPRUEF_TAKT_MS`). Sie liest nur, wenn die Warteschlange für
// `state:dokumente` leer ist — sonst wartet sie ; danach ist der Merkzettel leer
// und der Takt hält an. Kein Lesen ohne gemerkte Unterschrift.
export const NACHPRUEF_TAKT_MS = 5000;
// R60 N1 (#43 6550128702) : scheitert die Lesung, wird der Abstand verdoppelt
// (5 s → 10 → 20 → … höchstens 5 min) ; eine gelungene Lesung setzt ihn zurück.
export const NACHPRUEF_TAKT_MAX_MS = 300000;
let takt = null;
let laeuft = false;
let fehlerZahl = 0;
const leer = () => !liste(MERK).length;
/** Der Abstand bis zur nächsten Lesung im Takt (ms). */
export function nachpruefAbstand() { return Math.min(NACHPRUEF_TAKT_MS * 2 ** fehlerZahl, NACHPRUEF_TAKT_MAX_MS); }
const pruefenJetzt = async () => {
  if (laeuft) return undefined;
  if (leer()) { taktHalten(); fehlerZahl = 0; return undefined; }
  laeuft = true;
  try {
    const r = await nachgesendetPruefen(DOK);
    if (r && r.lesefehler) fehlerZahl = Math.min(fehlerZahl + 1, 16); else if (r && r.geprueft) fehlerZahl = 0;
    return r;
  } finally { laeuft = false; if (leer()) { taktHalten(); fehlerZahl = 0; } }
};
function planen() {
  if (takt || typeof setTimeout !== "function") return;
  takt = setTimeout(async () => { takt = null; await pruefenJetzt(); if (!leer()) planen(); }, nachpruefAbstand());
  if (takt && typeof takt.unref === "function") takt.unref();
}
function taktStarten() { planen(); }
function taktHalten() { if (takt) { clearTimeout(takt); takt = null; } }

aufRejeu((key) => (typeof key === "string" && key.endsWith(DOK) ? pruefenJetzt() : undefined));
aufSchreiben((key) => { if (typeof key === "string" && key.endsWith(DOK) && !leer()) setTimeout(pruefenJetzt, 0); });
try { if (typeof window !== "undefined" && window && typeof window.addEventListener === "function") window.addEventListener("online", () => { pruefenJetzt(); }); } catch { /* ohne Fenster */ }
if (!leer()) taktStarten();   // nach dem Neuladen : was vor dem Schließen gemerkt war
