// 25.12.2026 — FONCTIONS-2 (josan:ohr_server_1225) : mit Netz hört Wily auf unserem Server zu (Edge Function wily-hoeren → Cloudflare Workers AI) ;
// ohne Netz, nach 3 s oder bei einem Fehler hört das Gerät wie bisher. Der Ton geht nur hinaus, wenn die Person es auf diesem Gerät erlaubt hat.
import { schalterAn } from "../../lib/schalterKarte.js";
import { erlaubt, erlauben } from "../../lib/stimme/erlaubnis1225.js";
import { SMART_SCHALTER, smartSchalterAn } from "../smart/schalter.js";

export const OHR_SERVER_SCHALTER = "josan:ohr_server_1225", OHR_SERVER_KEY = "josan:assistent:ohr_server", OHR_SERVER_NEIN = "josan:assistent:ohr_server_nein";
export const OHR_FUNKTION = "wily-hoeren", OHR_WARTET_MS = 3000, OHR_MAX_S = 30, OHR_TAKT = 16000;
/** So lange steht der gehörte Satz im Feld, bevor er abgeht ; wer hineintippt, hält ihn an. */
export const OHR_LESEN_MS = 1200;

/** CH13 : « smart.kein_modell » schaltet jedes Modell auf dem Server ab, auch dieses Ohr. */
export const ohrServerAn = () => schalterAn(OHR_SERVER_SCHALTER) && !smartSchalterAn(SMART_SCHALTER.KEIN_MODELL);
/** Noch nie entschieden ? Dann wird gefragt, auch wer dem Hören auf dem Gerät schon zugestimmt hat. */
export const ohrFrageOffen = (speicher) => ohrServerAn() && erlaubt(speicher, OHR_SERVER_KEY) !== true && erlaubt(speicher, OHR_SERVER_NEIN) !== true;
export function ohrEntscheiden(speicher, ja) { erlauben(speicher, OHR_SERVER_NEIN, !ja); return erlauben(speicher, OHR_SERVER_KEY, ja); }

let ausBis = 0, inFolge = 0;
/** Nur für Bänke. */
export const ohrZuruecksetzen = () => { ausBis = 0; inFolge = 0; };
/** Darf und kann diese Aufnahme zum Server ? */
export function ohrBereit(speicher, w = typeof window === "undefined" ? null : window) {
  return ohrServerAn() && erlaubt(speicher, OHR_SERVER_KEY) === true && Date.now() >= ausBis && !(w && w.navigator && w.navigator.onLine === false);
}

/** Float32, 16 kHz, mono → WAV 16 Bit, base64. */
export function wavBase64(ton) {
  const b = new Uint8Array(44 + ton.length * 2), v = new DataView(b.buffer), t = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
  t(0, "RIFF"); v.setUint32(4, 36 + ton.length * 2, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, OHR_TAKT, true); v.setUint32(28, OHR_TAKT * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, "data"); v.setUint32(40, ton.length * 2, true);
  for (let i = 0; i < ton.length; i++) { const x = Math.max(-1, Math.min(1, ton[i])); v.setInt16(44 + i * 2, x < 0 ? x * 32768 : x * 32767, true); }
  let s = ""; for (let i = 0; i < b.length; i += 8190) s += btoa(String.fromCharCode.apply(null, b.subarray(i, i + 8190)));   // 8190 geht durch 3 : die Stücke fügen sich ohne Füllzeichen
  return s;
}
const standardAufruf = async (body, signal) => { const { supabase } = await import("../../supabase.js"); return supabase && supabase.functions ? supabase.functions.invoke(OHR_FUNKTION, { body, signal }) : { error: { status: 0 } }; };

/** → der gehörte Text, "" (nichts gesagt) oder null (Server nicht da : das Gerät hört selbst). `namen` : { personen, orte }, nur was dieser Schirm zeigt ; Baustellen zuerst. */
//  sprache « de » : dieses Ohr hört nur für Deutsch. Ohne die Angabe hielt Whisper Deutsch mit französischem Klang für Französisch und schrieb Französisch.
export async function ohrHoeren({ ton, namen = null, aufruf = standardAufruf, frist = OHR_WARTET_MS }) {
  if (!ohrServerAn()) return null;
  if (!ton || !ton.length || ton.length > OHR_MAX_S * OHR_TAKT) return null;
  const ctl = new AbortController(); let uhr = null, r;
  const orte = (namen && (namen.baustellen || namen.orte)) || [], personen = (namen && namen.personen) || [];
  try {
    r = await Promise.race([Promise.resolve().then(() => aufruf({ ton: wavBase64(ton), namen: [...orte, ...personen].slice(0, 200), sprache: "de" }, ctl.signal)), new Promise((ok) => { uhr = setTimeout(() => { ctl.abort(); ok({ error: { status: 408 } }); }, frist); })]);
  } catch { r = { error: { status: 0 } }; } finally { clearTimeout(uhr); }
  if (r && !r.error && r.data && typeof r.data.text === "string") { inFolge = 0; return r.data.text.trim(); }
  const status = (r && r.error && (r.error.status || (r.error.context && r.error.context.status))) || 0;
  //  Nicht eingerichtet, kein Recht, Kontingent leer : zehn Minuten nicht mehr fragen. Zweimal hintereinander zu langsam : eine Minute.
  inFolge += 1; if ([401, 403, 404, 429, 503].includes(status)) ausBis = Date.now() + 600_000; else if (inFolge >= 2) ausBis = Date.now() + 60_000;
  return null;
}

/** Hört am Ton allein, wann jemand gesprochen hat und fertig ist : für Geräte, deren eigener Motor noch nicht geladen ist. → « spricht », « fertig » oder null. */
export function pausenHoerer({ stilleS = 1.3 } = {}) {
  let boden = 0.01, laut = 0, still = 0, sprach = false;
  return (d, takt) => {
    let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; const p = Math.sqrt(s / Math.max(1, d.length)), dauer = d.length / takt;
    if (p > Math.max(0.012, boden * 3)) { laut += dauer; still = 0; if (laut >= 0.25) sprach = true; } else { still += dauer; boden = boden * 0.95 + p * 0.05; if (!sprach && still > 0.5) laut = 0; }
    return sprach ? (still >= stilleS ? "fertig" : "spricht") : null;
  };
}
