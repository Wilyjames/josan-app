// 25.12.2026 — FONCTIONS-2 (josan:ohr_server_1225) : mit Netz hört Wily auf unserem Server zu (Edge Function wily-hoeren → Cloudflare Workers AI) ;
// ohne Netz, zu spät (OHR_WARTET_MS) oder bei einem Fehler hört das Gerät wie bisher. Der Ton geht nur hinaus, wenn die Person es auf diesem Gerät erlaubt hat.
import { schalterAn } from "../../lib/schalterKarte.js";
import { erlaubt, erlauben } from "../../lib/stimme/erlaubnis1225.js";
import { SMART_SCHALTER, smartSchalterAn } from "../smart/schalter.js";
import { flussAn } from "../../lib/stimme/gespraech1225.js";
import { befehl, mitKomma } from "../../lib/stimme/hausSprache.js";

export const OHR_SERVER_SCHALTER = "josan:ohr_server_1225", OHR_SERVER_KEY = "josan:assistent:ohr_server", OHR_SERVER_NEIN = "josan:assistent:ohr_server_nein";
//  Gemessen am echten Server (TEST, 26.12.2026, 40 Anfragen) : Antwort nach 1,0 bis 6,5 s, in Frankfurt im Mittel etwa 2,3 s. Mit 3 s ging jeder dritte Satz verloren, und nach zweien schwieg der Server eine Minute. Nur wer unsicher gehört wurde, wartet so lange.
//  Allein (der Motor des Geräts ist noch nicht da) etwas länger als die Grenze der Funktion selbst (8 s).
export const OHR_FUNKTION = "wily-hoeren", OHR_WARTET_MS = 7000, OHR_ALLEIN_MS = 8500, HIER_ZUERST_MS = 400, OHR_MAX_S = 30, OHR_TAKT = 16000;
/** So lange steht der gehörte Satz im Feld, bevor er abgeht ; wer hineintippt, hält ihn an. */
export const OHR_LESEN_MS = 1200;

/** CH13 : « smart.kein_modell » schaltet jedes Modell auf dem Server ab, auch dieses Ohr. */
export const ohrServerAn = () => schalterAn(OHR_SERVER_SCHALTER) && !smartSchalterAn(SMART_SCHALTER.KEIN_MODELL);
/** Noch nie entschieden ? Dann wird gefragt, auch wer dem Hören auf dem Gerät schon zugestimmt hat. */
export const ohrFrageOffen = (speicher) => ohrServerAn() && erlaubt(speicher, OHR_SERVER_KEY) !== true && erlaubt(speicher, OHR_SERVER_NEIN) !== true;
export function ohrEntscheiden(speicher, ja) { erlauben(speicher, OHR_SERVER_NEIN, !ja); return erlauben(speicher, OHR_SERVER_KEY, ja); }

let ausBis = 0, inFolge = 0, voll = false;
/** Nur für Bänke. */
export const ohrZuruecksetzen = () => { ausBis = 0; inFolge = 0; ganz = false; voll = false; };
/** Das Kontingent des Servers ist leer (429) : bis er wieder darf, hört nur das Gerät, und der Schirm sagt es. */
export const ohrVoll = () => voll && Date.now() < ausBis;
export const OHR_VOLL_SATZ = "Wily hört gerade nur auf diesem Gerät zu. Sprich bitte langsam und deutlich.";
/** Darf und kann diese Aufnahme zum Server ? */
export function ohrBereit(speicher, w = typeof window === "undefined" ? null : window) {
  return ohrServerAn() && erlaubt(speicher, OHR_SERVER_KEY) === true && Date.now() >= ausBis && !(w && w.navigator && w.navigator.onLine === false);
}

/** Float32, 16 kHz, mono → WAV 16 Bit, base64. */
export function wavBase64(ton) {
  const b = new Uint8Array(44 + ton.length * 2), v = new DataView(b.buffer), t = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
  t(0, "RIFF"); v.setUint32(4, 36 + ton.length * 2, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, OHR_TAKT, true); v.setUint32(28, OHR_TAKT * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, "data"); v.setUint32(40, ton.length * 2, true);
  for (let i = 0; i < ton.length; i++) { const x = Math.max(-1, Math.min(1, ton[i])); v.setInt16(44 + i * 2, x < 0 ? x * 32768 : x * 32767, true); }
  return base64(b);
}
/** Stille vor und nach dem Satz geht nicht mit : weniger zu senden, weniger Kontingent. Im Lärm bleibt der Ton ganz. */
export function ohneStille(ton, takt = OHR_TAKT) {
  const n = Math.round(takt / 10), e = []; for (let i = 0; i < ton.length; i += n) { let s = 0; const b = Math.min(ton.length, i + n); for (let k = i; k < b; k++) s += ton[k] * ton[k]; e.push(Math.sqrt(s / (b - i))); }
  const hoch = Math.max(0, ...e), leise = Math.max(0.0015, hoch * 0.04); if (hoch < 0.004) return ton; const a = e.findIndex((x) => x > leise), z = e.length - 1 - e.slice().reverse().findIndex((x) => x > leise);
  return ton.subarray(Math.max(0, (a - 3) * n), Math.min(ton.length, (z + 5) * n));
}
const SCHRITT = [7]; while (SCHRITT.length < 89) { const x = SCHRITT.at(-1); SCHRITT.push(SCHRITT.length < 10 ? x + 1 : Math.min(32767, Math.floor(x * 1.1 + 0.5))); } const RUECK = [-1, -1, -1, -1, 2, 4, 6, 8];
/** Vier Bit je Abtastwert statt sechzehn (ADPCM) : ein Viertel der Bytes, für ein schwaches Netz. Gegenstück in wily-hoeren (`auspacken`), mit derselben Rechnung. */
export function packen(ton) {
  const aus = new Uint8Array(Math.ceil(ton.length / 2)); let v = 0, i = 0;
  for (let k = 0; k < ton.length; k++) {
    const x = Math.round(Math.max(-1, Math.min(1, ton[k])) * 32767), s = SCHRITT[i]; let d = x - v, c = 0; if (d < 0) { c = 8; d = -d; } let g = s >> 3, h = s; if (d >= h) { c |= 4; d -= h; g += h; } h >>= 1; if (d >= h) { c |= 2; d -= h; g += h; } h >>= 1; if (d >= h) { c |= 1; g += h; }
    v = Math.max(-32768, Math.min(32767, c & 8 ? v - g : v + g)); i = Math.max(0, Math.min(88, i + RUECK[c & 7])); aus[k >> 1] |= k & 1 ? c << 4 : c;
  }
  return aus;
}
function base64(b) { let s = ""; for (let i = 0; i < b.length; i += 8190) s += btoa(String.fromCharCode.apply(null, b.subarray(i, i + 8190))); return s; }   // 8190 geht durch 3 : die Stücke fügen sich ohne Füllzeichen
/** Wie sicher der Server war (mittlerer Logarithmus der Wahrscheinlichkeit) : darunter geraten, dazwischen unsicher. */
export const GERATEN = -1, UNSICHER = -0.6;
let zuletzt = { text: "", guete: null };
/** Derselbe Satz dreimal und öfter : so klingt es, wenn Whisper im Lärm hängen bleibt ; das hat niemand gesagt. */
const leier = (t) => { const s = t.split(/[.!?]+/).map((x) => x.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim()).filter(Boolean); return s.length > 2 && s.slice(1, -1).every((x) => x === s[0]) && s[0].startsWith(s.at(-1)); };
/** Hat der Server beim letzten Satz nur geraten ? */
export const ohrGeraten = () => zuletzt.guete !== null && zuletzt.guete < GERATEN;
let ganz = false;   // der Server kennt das Gepackte noch nicht : bis zum nächsten Öffnen geht die ganze WAV hinaus
const standardAufruf = async (body, signal) => { const { supabase } = await import("../../supabase.js"); return supabase && supabase.functions ? supabase.functions.invoke(OHR_FUNKTION, { body, signal }) : { error: { status: 0 } }; };

/** → der gehörte Text, "" (nichts gesagt) oder null (Server nicht da : das Gerät hört selbst). Nur der Ton geht hinaus ; kein Name verlässt das Gerät. */
//  sprache « de » : dieses Ohr hört nur für Deutsch. Ohne die Angabe hielt Whisper Deutsch mit französischem Klang für Französisch und schrieb Französisch.
export async function ohrHoeren({ ton: alles, aufruf = standardAufruf, frist = OHR_WARTET_MS, signal = null }) {
  if (!ohrServerAn()) return null;
  if (!alles || !alles.length || alles.length > OHR_MAX_S * OHR_TAKT) return null; const ton = ohneStille(alles);
  const ctl = new AbortController(); let uhr = null, r; if (signal) signal.addEventListener("abort", () => ctl.abort());
  const senden = async () => { if (!ganz) { const a = await aufruf({ ton: base64(packen(ton)), art: "adpcm", werte: ton.length, sprache: "de" }, ctl.signal), st = a && a.error && (a.error.status || (a.error.context && a.error.context.status)); if (st !== 400) return a; ganz = true; } return aufruf({ ton: wavBase64(ton), sprache: "de" }, ctl.signal); };
  try {
    r = await Promise.race([Promise.resolve().then(senden), new Promise((ok) => { uhr = setTimeout(() => { ctl.abort(); ok({ error: { status: 408 } }); }, frist); })]);
  } catch { r = { error: { status: 0 } }; } finally { clearTimeout(uhr); }
  if (signal && signal.aborted) return null;   // das Gerät war sich sicher : keine Panne
  if (r && !r.error && r.data && typeof r.data.text === "string") {
    inFolge = 0; voll = false; const text = r.data.text.trim(), g = leier(text) ? -9 : typeof r.data.guete === "number" ? r.data.guete : null; zuletzt = { text, guete: g };
    return g !== null && g < GERATEN ? "" : text;   // geraten : aus Rauschen wurde « Ich bin krank » ; das hat niemand gesagt
  }
  const status = (r && r.error && (r.error.status || (r.error.context && r.error.context.status))) || 0;
  //  Nicht eingerichtet, kein Recht, Kontingent leer : zehn Minuten nicht mehr fragen. Zweimal hintereinander zu langsam : eine Minute.
  voll = status === 429; inFolge += 1; if ([401, 403, 404, 429, 503].includes(status)) ausBis = Date.now() + 600_000; else if (inFolge >= 2) ausBis = Date.now() + 60_000;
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

/** Wie viele Sekunden war es zuletzt nie still, gemessen am Lautesten dieser Aufnahme ? Ab LAERM_S ist es Dauerlärm (Baustelle, Motor) : `pausenHoerer` hört dann das Satzende nicht oder schneidet mitten im Satz ;
 *  sein « fertig » gilt nur, wenn es eben still war (RUHE_S). */
export const LAERM_S = 1.5, RUHE_S = 0.6;
export function laermHoerer() {
  let summe = 0, n = 0, hoch = 0, seit = 0;
  return (d, takt) => {
    for (let i = 0; i < d.length; i++) { summe += d[i] * d[i]; if (++n < takt / 10) continue; const p = Math.sqrt(summe / n); summe = 0; n = 0; hoch = Math.max(hoch, p); seit = p < Math.max(0.008, hoch * 0.12) ? 0 : seit + 0.1; }
    return seit;
  };
}
/** Im Dauerlärm sagt der Text, wann der Satz zu Ende ist : ab `AB_S` hört der Server zwischendurch mit, und kommt bei `MEHR_S` mehr Ton derselbe Text zurück, ist die Person fertig. */
export const PROBE = Object.freeze({ AB_S: 3, MEHR_S: 1.2, HOECHSTENS: 6 });

const glatt = (x) => String(x || "").toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim(), NEIN = /(?:^| )(?:nicht|nie|kein\p{L}*|ohne)(?= |$)/gu;
const buchstabenWeit = (a, b) => { let d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 0; i < a.length; i++) { const n = [i + 1]; for (let j = 0; j < b.length; j++) n.push(Math.min(d[j + 1] + 1, n[j] + 1, d[j] + (a[i] === b[j] ? 0 : 1))); d = n; } return d[b.length]; };
/** Im Lärm schreibt der Server denselben Satz bei jedem Hören ein wenig anders (« Van Compt … », « Van Compte … ») : gleich viele Wörter, dieselben Zahlen, dasselbe Nein, höchstens jeder fünfte Buchstabe anders. */
export const fastGleich = (a, b) => { const x = glatt(a), y = glatt(b); if (!x || !y) return false; const z = (t, r) => (t.match(r) || []).join(" "); return x.split(" ").length === y.split(" ").length && z(x, /\d+/g) === z(y, /\d+/g) && z(x, NEIN) === z(y, NEIN) && Math.abs(x.length - y.length) <= 2 && buchstabenWeit(x, y) <= 0.2 * Math.max(x.length, y.length); };
/** `texte` : was der Server nacheinander hörte, der neueste zuletzt. Seit zwei Malen nicht länger geworden : es spricht niemand mehr. */
export const waechstNicht = (texte) => { const [a, b, c] = texte.slice(-3).map((t) => glatt(t).length); return texte.length > 2 && a > 0 && b > 0 && c > 0 && Math.max(b, c) <= a + 4; };

/** Whisper sagt einen kurzen Satz manchmal zweimal (« Welche Fahrzeuge sind frei? Welche Fahrzeuge sind frei ») : einmal genügt. */
export function einmal(t) {
  const s = String(t || "").trim(), m = s.match(/^(.{8,}?[.!?])\s+(.+)$/); if (!m) return s; const k = (x) => x.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim(), a = k(m[1]), b = k(m[2]);
  return a && (b === a || b.startsWith(a + " ") && einmal(m[2]) === m[1] || a.startsWith(b)) ? m[1] : s;
}
let gebaut = { schluessel: null, fern: null, haus: null, worte: null };
/** Die Namen und Sätze dieses Hauses, einmal gebaut (etwa 0,1 s) : schon während die Person spricht. */
export async function fernBereit(namen = null, geraet = null) {
  const [{ fernBauen }, { ohrHaus }] = await Promise.all([import("../../lib/stimme/fernSatz1225.js"), import("../../lib/stimme/ohrHaus1225.js")]);
  const schluessel = JSON.stringify(namen || {}), worte = geraet && typeof geraet.vokabeln === "function" ? await geraet.vokabeln().catch(() => null) : null;
  if (!gebaut.fern || gebaut.schluessel !== schluessel || gebaut.worte !== worte) { const haus = ohrHaus(namen); gebaut = { schluessel, worte, haus, fern: fernBauen(haus, namen || {}, worte ? (x) => worte.has(x) : null) }; }
  return gebaut;
}
export const OHR_LESER_SCHALTER = "josan:ohr_leser_1226", ohrLeserAn = () => schalterAn(OHR_LESER_SCHALTER) === true;
/** Der Leser von Wily hilft dem Ohr (lib/stimme/anfangWort1226.js) ; null : aus, oder er ist nicht da. */
async function leserHier(namen) {
  if (!ohrLeserAn()) return null; const [w, { trainiertLaden }] = await Promise.all([import("../../lib/stimme/anfangWort1226.js"), import("./trainiert1225.js")]), m = await trainiertLaden(); if (!m || typeof m.klassen !== "function") return null;
  return { ...w, liest: (s) => m.klassen(s, { drole: namen ? "buero" : null })[0] || null, gleich: m.gleich };
}
/** Ein Name des Plans, nur ähnlich gehört (lib/stimme/namenNah1226.js) : Wily fragt mit dem richtigen Namen. Alles bleibt auf dem Gerät. */
async function nameHier(u, { T, unsicher, namen }) {
  if (!ohrLeserAn() || !namen || !(namen.personen || []).length) return u; const [w, { klein }] = await Promise.all([import("../../lib/stimme/namenNah1226.js"), import("../../lib/stimme/fernSatz1225.js")]);
  gebaut.namen ||= w.namenModell(gebaut.haus, gebaut.worte); return w.namenFragen(u, { text: T, klein: klein(T), modell: gebaut.namen, unsicher });
}
/** Der Text des Servers, HIER gerichtet : mit den Namen und Sätzen, die dieses Gerät schon kennt, und mit dem, was es selbst gehört hat (`v`). → { text, mehr }, { schlecht } (beide Ohren hörten Verschiedenes, keines einen Satz) oder null. */
export async function fernRichten({ t, v = null, namen = null, geraet = null }) {
  const [{ fern, haus }, { textAufbereiten, ordreRichten }, { kernSchreiben }] = await Promise.all([fernBereit(namen, geraet), import("./stimmeGeraet.js"), import("../../lib/stimme/kernSatz1226.js")]);
  const T = einmal(t), sag = (x) => kernSchreiben(mitKomma(ordreRichten(textAufbereiten(befehl(haus.liste.zurueck(x)))))), u0 = fern.zusammen(T, v), unsicher = u0.unsicher || (!!u0.server && zuletzt.guete !== null && zuletzt.guete < UNSICHER && zuletzt.text === String(t).trim());
  const u = await nameHier(u0, { T, unsicher, namen }).catch(() => u0);
  const l = (unsicher && !u.vomGeraet) || u.art === "frage" ? await leserHier(namen).catch(() => null) : null;
  const hier = (x) => (l && unsicher && !u.vomGeraet && l.anfangRichten(x, { ...l, kennt: gebaut.worte ? (y) => gebaut.worte.has(y) : null })) || x;   // « Von kommt mein Lohn » → « Wann kommt mein Lohn »
  if (u.art === "gut") return { text: hier(u.vomGeraet ? v.text : u.server ? ordreRichten(T) : sag(u.text)), mehr: { server: true, ...(unsicher ? { unsicher: true } : {}), ...(u.server && !flussAn() ? {} : { sofort: true }) } };
  if (u.art === "frage" && l && l.ohneFrage(T, { ...l, auswahl: u.meinst, hier: v && v.text, namen: [...((namen && namen.personen) || []), ...((namen && namen.baustellen) || [])] })) return { text: ordreRichten(T), mehr: { server: true, unsicher: true } };   // sehr sicher verstanden : keine Rückfrage ; der Satz steht im Feld, bevor er abgeht
  if (u.art === "frage") { const l = u.meinst.map((x) => (x === T ? T : sag(x))); return { text: l[0], mehr: { gleich: { meinst: l, gehoert: u.gehoert === true, schlecht: u.schlecht === true } } }; }
  return u.art === "schlecht" ? { schlecht: true } : null;
}
