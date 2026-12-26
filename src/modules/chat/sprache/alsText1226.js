// 26.12.2026 (ZWILLING-SMART-4, Auftrag von COORD) — EINE SPRACHNACHRICHT ALS TEXT LESEN (clé chat:sprache_als_text_1226, AUS).
//  Dieselbe Tür wie Wilys Ohr : ohrServer.js → wily-hoeren. Hinaus geht nur der Ton, kein Name, kein Chat ; auf dem Server bleibt nichts, und auch hier steht der Text nur, solange die Seite offen ist.
//  Die Tür nimmt 30 Sekunden : eine längere Nachricht wird an einer leisen Stelle geteilt. Fehlt ein Teil, gibt es keinen halben Text.
import { schalterAn } from "../../../lib/schalterKarte.js";
import { erlaubt, erlauben } from "../../../lib/stimme/erlaubnis1225.js";
import { SMART_SCHALTER, smartSchalterAn } from "../../smart/schalter.js";

export const ALS_TEXT_SCHALTER = "chat:sprache_als_text_1226", ALS_TEXT_KEY = "josan:chat:sprache_als_text", TAKT = 16000, TEIL_S = 28;
const speicher = () => { try { return globalThis.localStorage || null; } catch { return null; } };
export const alsTextAn = () => schalterAn(ALS_TEXT_SCHALTER) && schalterAn("josan:ohr_server_1225") && !smartSchalterAn(SMART_SCHALTER.KEIN_MODELL);
/** Einmal je Gerät gefragt : der Ton einer Nachricht geht hinaus. Eigene Zustimmung, nicht die fürs Mikrofon. */
export const alsTextErlaubt = (s = speicher()) => erlaubt(s, ALS_TEXT_KEY) === true;
export const alsTextErlauben = (s = speicher()) => erlauben(s, ALS_TEXT_KEY, true);

/** Jede Abtastrate → 16 kHz, mono : der Mittelwert der Werte, die in einen Schritt fallen. */
export function aufTakt(d, von, nach = TAKT) {
  if (von === nach) return d; const f = von / nach, n = Math.floor(d.length / f), aus = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = Math.floor(i * f), z = Math.max(a + 1, Math.min(d.length, Math.floor((i + 1) * f))); let s = 0; for (let k = a; k < z; k++) s += d[k]; aus[i] = s / (z - a); }
  return aus;
}
/** Höchstens 28 s je Stück ; geschnitten wird in den letzten 6 s davor, wo es am leisesten ist. Kein Wert geht verloren, keiner kommt doppelt. */
export function teilen(ton, takt = TAKT, teilS = TEIL_S) {
  const aus = [], max = teilS * takt, w = Math.round(takt / 10); let a = 0;
  while (ton.length - a > max) { let best = a + max, leise = Infinity; for (let i = a + max - 6 * takt; i + w <= a + max; i += w) { let s = 0; for (let k = i; k < i + w; k++) s += ton[k] * ton[k]; if (s < leise) { leise = s; best = i + (w >> 1); } } aus.push(ton.subarray(a, best)); a = best; }
  aus.push(ton.subarray(a)); return aus;
}
async function tonAus(blob) {
  const w = globalThis, K = w.OfflineAudioContext || w.webkitOfflineAudioContext, roh = await blob.arrayBuffer(); let k; try { k = new K(1, 1, TAKT); } catch { k = new K(1, 1, 44100); }   // ältere iPhones können 16 kHz nicht
  const b = await new Promise((ok, nein) => { const p = k.decodeAudioData(roh, ok, nein); if (p && p.then) p.then(ok, nein); }), n = b.numberOfChannels, m = new Float32Array(b.length);
  for (let c = 0; c < n; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) m[i] += d[i] / n; }
  return aufTakt(m, b.sampleRate);
}
/** → der Text, "" (nichts zu hören) oder null (geht gerade nicht). */
export async function alsText({ blob, wandeln = tonAus, hoeren = null, frist = 15000 }) {
  if (!alsTextAn()) return null; const h = hoeren || (await import("../../assistent/ohrServer.js")).ohrHoeren, aus = [];
  for (const ton of teilen(await wandeln(blob))) { const t = await h({ ton, frist }); if (t === null) return null; if (t) aus.push(t); }
  return aus.join(" ").trim();
}
