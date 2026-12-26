// ============================================================
//  24.12.2026 — DIE SPRACHERKENNUNG AUF DEM GERÄT (Befehl des Chefs, 13:19 :
//  « la reconnaissance meme de la voix n est tjrs pas effective »).
//
//  WAS FEHLTE. `stimme.js` hängt an `SpeechRecognition` des Browsers : nichts
//  auf dem installierten iPhone, nichts in Brave oder Firefox, « network »
//  anderswo. Hier steht ein Motor IN der App : Vosk (Kaldi in WebAssembly) in
//  einem Worker, kleines deutsches Modell, von UNSERER Seite geladen, erst
//  beim ersten Griff zum Mikrofon, danach auf dem Gerät behalten.
//  Entscheidung 56 bleibt wahr : kein Ton verlässt das Gerät.
//
//  ZWEI HÄLFTEN. `lib/stimme/geraet.js` (SRV2) lädt, prüft (SHA-256) und
//  behält Modell und Motor, und macht aus Abtastwerten Text ; es öffnet nie
//  ein Mikrofon. DIESE Datei öffnet das Mikrofon, gibt den Ton weiter, erkennt
//  das Satzende, macht den Text für Wily lesbar und wählt den Motor.
//
//  WORTLISTE : KEINE beim ersten Hören (beim zweiten schon, siehe STIMME_HAUS). Gemessen am 24.12. : Vosk verwirft jedes Wort, das sein
//  Wörterbuch nicht kennt (« Ignoring word missing in vocabulary : sandmark,
//  testmann, musterfeld … »), eine Liste rettet also keinen Namen ; und selbst
//  mit genau den 177 Wörtern der 40 Probesätze stimmen nur 9 Sätze statt 16.
//  Eine Frage an Wily ist frei : das ganze Vokabular bleibt offen.
//
//  GEMESSEN am 24.12. (40 Sätze von Josan, eine gute künstliche Stimme, sauber
//  und mit Baustellenlärm 10 dB unter der Stimme ; dazu 33 echte Stimmen) :
//  Vosk klein 25 % falsche Wörter (Lärm 27 %), 0,4 s je Satz, Wörter WÄHREND
//  des Sprechens ; Whisper base gleich gut, aber 3,5 s je Satz im Browser ohne
//  parallele Fäden ; Whisper small besser (15 %), aber 249 MB und 11 s. Namen
//  trifft keiner sicher : das richtet `lib/assistent/namen1224.js` (Z4).
//
//  DERSELBE VERTRAG wie `diktieren` in stimme.js : `onText(text, endgueltig)`,
//  `onEnde(grund)` mit denselben Gründen, Rückgabe `{ stop, verwerfen }`. Dazu
//  `onZustand(zustand, mehr)` für den Schirm : « laedt » (mehr.anteil 0..1),
//  « hoert », « fehler ». Schalter `josan:stimme_geraet_1224`, AUS = alles wie
//  vorher, aufs Byte. Der Browser-Motor bleibt der zweite Weg.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { dikatVerfuegbar, dikatErlaubt, diktieren, vorlesenVorbereiten } from "./stimme.js";
import * as GERAET from "../../lib/stimme/geraet.js";
import * as ZWEIT from "../../lib/stimme/zweit.js";
import { befehl, hausListe, mitKomma, sichereStuecke, sprachListe, zusammen } from "../../lib/stimme/hausSprache.js";
import { BERICHT_FACH, BERICHT_ORT, BERICHT_PERSON, BERICHT_SAETZE } from "../../lib/stimme/berichtSprache.js";
import { CHAT_SAETZE } from "../../lib/stimme/chatSprache.js"; import { derb } from "../../lib/stimme/gross.js"; import { rumaenischListe } from "../../lib/stimme/rumaenisch.js";
import { zahlenSchreiben } from "../../lib/stimme/zahlenSprachen.js";
import { ideen, maStimme } from "../../lib/assistent/maStimme1224.js";
import { HIER_ZUERST_MS, OHR_ALLEIN_MS, OHR_MAX_S, fernBereit, fernRichten, ohrBereit, ohrServerAn, ohrGeraten, ohrHoeren, pausenHoerer, laermHoerer, fastGleich, waechstNicht, LAERM_S, PROBE, RUHE_S } from "./ohrServer.js";
import { kernFuer, kernSchreiben } from "../../lib/stimme/kernSatz1226.js";
import { hausSatz, nameErgaenzen, nameGanz } from "../../lib/stimme/hausSatz.js";
import * as FLUSS from "../../lib/stimme/gespraech1225.js"; import { bereitAn } from "../../lib/stimme/bereit1225.js"; import { geraetVerfuegbar, tonVerfuegbar } from "../../lib/stimme/erlaubnis1225.js"; export { geraetVerfuegbar };

export const GERAET_SCHALTER = "josan:stimme_geraet_1224";
/** Sprachen, für die ein Modell auf dem Gerät liegt (lib/stimme/geraet-liste.js). */
export const SPRACHEN = Object.freeze(["de"]);
/** Schalter `josan:stimme_sprachen_1224` : auch Französisch, Englisch, Türkisch, Polnisch und Rumänisch hört der Motor auf dem Gerät, jede Sprache mit ihrem kleinen Modell, eines je Gerät. */
export const SPRACHEN_SCHALTER = "josan:stimme_sprachen_1224", MEHR_SPRACHEN = Object.freeze(["fr", "en", "tr", "pl", "ro"]);
const hoertSprache = (s) => { if (SPRACHEN.includes(s)) return true; try { return MEHR_SPRACHEN.includes(s) && schalterAn(SPRACHEN_SCHALTER) === true; } catch { return false; } };
/** 2 : Wily kennt jedes Wort und versteht den Satz ; 1 : er versteht ihn, obwohl ein Wort fremd ist ; 0 : gar nicht. */
export const sicherVerstanden = (t, sprache) => (!maStimme(t) ? 0 : ideen(t, sprache) ? 2 : 1);
/** Der gehörte Satz einer anderen Sprache : Ziffern, wo Josan Ziffern liest ; versteht Wily den Satz nur in Wörtern, bleiben die Wörter. */
export function textDerSprache(roh, sprache) {
  let t = String(roh || "").replace(/i\u0307/g, "i").replace(/\s+/g, " ").trim();
  if (sprache === "fr") t = t.replace(/(^| )(?:mes|mais) (?:épices|épis|épi|et pays)(?= |$)/gi, "$1mes EPI").replace(/(^| )suis of(?= |$)/gi, "$1suis off");   // « EPI » und « off » kennt das französische Modell nicht
  const z = zahlenSchreiben(t, sprache), x = z !== t && sicherVerstanden(z, sprache) < sicherVerstanden(t, sprache) ? t : z;
  return x ? x[0].toLocaleUpperCase(sprache) + x.slice(1) : "";
}
/** So lange wartet ein schon gesagter Satz auf den Motor des Geräts, wenn der Server ausfällt. */
export const NACH_MODELL_MS = 30000;
/** Stille nach dem Start, ohne ein einziges Wort : dann « no-speech ». */
export const STILLE_MS = 9000;
/** Vosk schließt einen Satz nach 20 s Ton von selbst, auch mitten im Wort. Ab so viel Ton gilt sein Satzende nicht als Pause :
 *  es wird weiter zugehört und angehängt ; erst wenn WEITER_MS lang kein neues Wort kommt, ist der Auftrag zu Ende. */
export const SCHNITT_S = 17, WEITER_MS = 1800;
/** Vosk hat Wörter gezeigt, schließt den Satz aber nie ab (es hat ihn verworfen) : so lange ohne ein neues Wort, dann gilt « Aufnahme beenden ». Sonst bliebe « Ich höre zu … » stehen. */
export const FEST_MS = 7000;
/** josan:stimme_bereit_1225 : liegt das Modell noch nicht da, schließt diese Stille den Satz (der Ton wartet) ; so oft und in diesem Abstand wird das Laden bei Netzfehlern wiederholt. */
export const WARTET_STILLE_S = 2, LADEN_NOCHMAL = 5, LADEN_ABSTAND_MS = 4000;
/** Ein Bericht : so lange darf man nachdenken, ohne dass das Diktat endet. */
export const FREI_MS = 4000;

const fenster = () => (typeof window === "undefined" ? null : window);
export const geraetAn = () => schalterAn(GERAET_SCHALTER);

/** Bietet der Schirm ein Mikrofon an ? Wie `dikatVerfuegbar`, plus der Motor auf dem Gerät unter dem Schalter. */
export function dikatVerfuegbarWahl(w = fenster()) {
  const browser = dikatVerfuegbar(w);
  if (browser === true || !geraetAn()) return browser;
  const g = geraetVerfuegbar(w);
  return g === null ? browser : g || nurServerOhr(w);
}
/** Dieses Gerät trägt den Motor nicht (iPhone vor iOS 16.4), aber es kann aufnehmen, und der Server hört Deutsch : dann hört der Server allein. */
export const nurServerOhr = (w = fenster()) => !!w && geraetAn() && geraetVerfuegbar(w) !== true && ohrServerAn() && tonVerfuegbar(w);

// ─── Der gehörte Text, für Josan lesbar ─────────────────────────────────────
//  Vosk schreibt klein, ohne Satzzeichen, Zahlen in Wörtern : « von sechs bis
//  vierzehn uhr ». Die Leser von Josan erwarten « 6 bis 14 Uhr ».
const EINER = { null: 0, eins: 1, ein: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9,
  zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19 };
const ZEHNER = { zwanzig: 20, dreißig: 30, dreissig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };
const MONATE = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];

/** Ein deutsches Zahlwort (0–999) als Zahl, sonst `null`. « ein » allein zählt NICHT (Artikel). */
export function zahlwort(wort) {
  const w = String(wort || "").toLowerCase();
  if (w === "ein" || w === "eine" || w === "einen" || w === "einem" || w === "einer") return null;
  if (w in EINER) return EINER[w];
  if (w in ZEHNER) return ZEHNER[w];
  let m = w.match(/^(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)und(zwanzig|dreißig|dreissig|vierzig|fünfzig|sechzig|siebzig|achtzig|neunzig)$/);
  if (m) return EINER[m[1]] + ZEHNER[m[2]];
  m = w.match(/^(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)?hundert(.*)$/);
  if (m) { const rest = m[2] ? zahlwort(m[2].replace(/^und/, "")) : 0; return rest === null ? null : (m[1] ? EINER[m[1]] : 1) * 100 + rest; }
  return null;
}

/** Ein Ordnungswort (« vierten », « achtundzwanzigste ») als Zahl 1–31, sonst `null`. */
export function ordnungswort(wort) {
  const w = String(wort || "").toLowerCase().replace(/(en|er|es|em|e)$/, "");
  const FEST = { erst: 1, zweit: 2, dritt: 3, siebt: 7, acht: 8 };
  if (w in FEST) return FEST[w];
  if (w.endsWith("st")) { const n = zahlwort(w.slice(0, -2)); if (n !== null && n >= 20 && n <= 31) return n; }
  if (w.endsWith("t")) { const n = zahlwort(w.slice(0, -1)); if (n !== null && n >= 1 && n < 20) return n; }
  return null;
}

/** « von sechs bis vierzehn uhr » → « von 6 bis 14 Uhr » ; « um halb sechs » → « um 5:30 Uhr » ;
 *  « vom vierten bis zum achten januar » → « vom 4. bis zum 8. Januar » ; erster Buchstabe groß. */
export function textAufbereiten(roh) {
  const w = String(roh || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const aus = [];
  const vorDatum = (i) => /^(am|vom|zum|den|dem|ab|bis|seit)$/.test((w[i - 1] || "").toLowerCase());
  for (let i = 0; i < w.length; i++) {
    const x = w[i], k = x.toLowerCase();
    if (k === "halb" && zahlwort(w[i + 1]) !== null && zahlwort(w[i + 1]) >= 1 && zahlwort(w[i + 1]) <= 12) {
      const h = zahlwort(w[i + 1]); aus.push(`${h === 1 ? 12 : h - 1}:30`); i++;
      if ((w[i + 1] || "").toLowerCase() !== "uhr") aus.push("Uhr");
      continue;
    }
    const o = ordnungswort(k);
    if (o !== null && zahlwort(k) === null && (MONATE.includes((w[i + 1] || "").toLowerCase()) || vorDatum(i))) { aus.push(o + "."); continue; }
    const z = zahlwort(k);
    if (z !== null) {
      // « sechs uhr dreißig » → « 6:30 Uhr »
      if ((w[i + 1] || "").toLowerCase() === "uhr" && zahlwort(w[i + 2]) !== null && zahlwort(w[i + 2]) < 60 && z <= 24) {
        aus.push(`${z}:${String(zahlwort(w[i + 2])).padStart(2, "0")}`, "Uhr"); i += 2; continue;
      }
      aus.push(String(z)); continue;
    }
    if (k === "uhr") { aus.push("Uhr"); continue; }
    if (MONATE.includes(k)) { aus.push(k[0].toUpperCase() + k.slice(1)); continue; }
    aus.push(x);
  }
  const t = aus.join(" ");
  return ordreRichten(t ? t[0].toUpperCase() + t.slice(1) : "");
}

/** Ein gesagter Befehl : « Plane … ein » wird oft als « Plan … ein » gehört (das e geht unter). Nur am Satzanfang und nur,
 *  wenn der Satz mit « ein » endet : dann war es der Befehl. Gilt für beide Hörer. */
export function ordreRichten(text) {
  const t = String(text || "").replace(/^ich (?:komme|kam|kamm|gern) ((?:heute|morgen|übermorgen|am \S+) )?nicht (kommen|arbeiten)\b/i, "Ich kann $1nicht $2").replace(/\b(einen|den|mein|meinen) vorschlag (von|über) (\d+) euro\b/i, "$1 Vorschuss $2 $3 Euro").replace(/\b(bin|ist|sind|war) kann(?=$|[.!?]| und\b)/i, "$1 krank").replace(/^((?:welche[rsnm]?|wer|was|wie|wo)\s.*\s(?:sind|ist)\s.*\S) sein(?=[?.!]?$)/i, (g, a) => (/\s(?:kann|können|soll|sollen|muss|müssen|will|wird|werden|darf)\s/i.test(a) ? g : a));   // der Atem nach der Frage klingt wie « sein » ; « Vorschuss » klingt wie « Vorschlag » ; einen Vorschlag « von 200 Euro » verlangt niemand
  return /^plan\s+\S.*\sein[.!]?$/i.test(t) ? "Plane" + t.slice(4) : t;
}

// ─── Der zweite Hörer (Schalter `josan:stimme_zweit_1224`) ────────────────────────────────────────────────────────
//  Vosk antwortet sofort, irrt aber bei LANGEN Sätzen (« Plane … von sechs bis vierzehn Uhr … ein »). Am Rechner hört
//  Whisper « small » denselben Satz noch einmal, langsamer und genauer (lib/stimme/zweit.js). Er wird gefragt, wenn
//  Vosk ZWEIFELT : der Satz ist lang, oder seine Wörter sind unsicher. Sein Laden (280 MB) geschieht nie von selbst.
export const ZWEIT_SCHALTER = "josan:stimme_zweit_1224";
export const ZWEIT_AB_WOERTERN = 8, ZWEIT_UNTER_SICHER = 0.8, ZWEIT_WARTET_MS = 45000;
const ZWEIT_TAKT = 16000;
export const zweitAn = () => { try { return schalterAn(ZWEIT_SCHALTER); } catch { return false; } };
/** Zweifelt Vosk an diesem Satz ? `sicher` : mittlere Sicherheit seiner Wörter (0…1) oder null. */
export function zweifelt(text, sicher = null) {
  const n = String(text || "").trim().split(/\s+/).filter(Boolean).length;
  if (!n) return false;
  return n >= ZWEIT_AB_WOERTERN || (typeof sicher === "number" && sicher < ZWEIT_UNTER_SICHER && n >= 3);
}
/** Hat der zweite Hörer einen Teil des Auftrags verloren (leer, oder weniger als zwei Drittel der Wörter) ? Dann gilt der Satz von Vosk. */
export function verliert(erst, zweiter) {
  const n = (t) => String(t || "").trim().split(/\s+/).filter(Boolean).length;
  return n(zweiter) * 3 < n(erst) * 2 || !n(zweiter);
}
/** Ton des Mikrofons → 16 000 Hz, gemittelt (kein Pfeifen aus den hohen Tönen). */
export function auf16k(daten, takt) {
  if (takt === ZWEIT_TAKT) return Float32Array.from(daten);
  const r = takt / ZWEIT_TAKT, n = Math.floor(daten.length / r), aus = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = Math.floor(i * r), e = Math.max(a + 1, Math.floor((i + 1) * r)); let s = 0; for (let k = a; k < e; k++) s += daten[k]; aus[i] = s / (e - a); }
  return aus;
}
/** Die Person will das genaue Hören laden (« Genaues Hören laden, 280 MB, einmal »). */
export function zweitLaden({ onFortschritt, zweit = ZWEIT } = {}) { return zweitAn() ? zweit.laden({ onFortschritt }).then(() => true, () => false) : Promise.resolve(false); }

// ─── Die Sprache des Hauses (Schalter `josan:stimme_haus_1224`) ─────────────────────────────────────────────
//  Nach dem freien Hören hört DERSELBE Motor denselben Ton noch einmal, mit den Sätzen und Namen des Hauses (lib/stimme/hausSprache.js). Kein Laden, auch am
//  Telefon, rund ein Dreißigstel der Sprechzeit. Fremde Themen und Nachrichten bleiben beim freien Hören. Geht etwas schief, gilt der Satz von vorher.
export const HAUS_SCHALTER = "josan:stimme_haus_1224", HAUS_WARTET_MS = 12000;
export const hausAn = () => { try { return schalterAn(HAUS_SCHALTER) === true; } catch { return false; } };
const hausMerk = { schluessel: null, liste: null };
/** Die Liste für die Namen, die dieser Schirm schon zeigt ; einmal gebaut, solange die Namen gleich bleiben. */
export async function hausBereit(geraet, namen, sprache = "de") {
  if (sprache !== "de") { if (hausMerk.schluessel === sprache) return hausMerk.liste; const da = await geraet.vokabeln(); if (!da) return null; hausMerk.liste = (sprache === "ro" ? rumaenischListe : (k) => sprachListe(sprache, k))((x) => da.has(x)); hausMerk.schluessel = sprache; return hausMerk.liste; }
  const n = namen || {}, personen = Array.isArray(n.personen) ? n.personen : [], orte = [...(Array.isArray(n.baustellen) ? n.baustellen : []), ...(Array.isArray(n.haeuser) ? n.haeuser : [])];
  const schluessel = JSON.stringify([personen, orte]); if (hausMerk.schluessel === schluessel) return hausMerk.liste;
  const worte = await geraet.vokabeln(); if (!worte) return null;
  hausMerk.liste = Object.assign(hausListe({ personen, orte }, (x) => worte.has(x)), { ma: !personen.length }); hausMerk.schluessel = schluessel; return hausMerk.liste;
}
// ─── Deutsch mit fremdem Klang (Schalter `josan:stimme_akzent_1225`, Chef : « il entend pas bien les questions ») ──────────────────
//  ① Zuerst ein STRENGES Hören, nur mit den Sätzen des Hauses ; es gilt nur, wenn ein ganzer Satz des Hauses herauskommt (lib/stimme/hausSatz.js).
//  ② Leiser Ton wird fürs Nachhören angehoben. ③ Eine kurze Pause beendet den Satz nicht mehr. ④ Wer schon spricht, während das Modell zum ersten Mal lädt, verliert den Anfang nicht.
export const AKZENT_SCHALTER = "josan:stimme_akzent_1225", PAUSE_MS = 900, PAUSE_OFFEN_MS = 2600;
export const akzentAn = () => { try { return hausAn() && schalterAn(AKZENT_SCHALTER) === true; } catch { return false; } };
/** Fehlt nach diesen Wörtern noch etwas (« wer arbeitet am … ») ? Dann sucht die Person ihr nächstes Wort. */
export const offenesEnde = (text) => { const w = String(text || "").toLowerCase().trim().split(/\s+/).filter(Boolean); return w.length < 3 || /^(am|im|in|an|auf|um|von|vom|bis|zum|zur|zu|nach|für|mit|bei|ab|aus|der|die|das|den|dem|des|ein|eine|einen|einem|einer|mein|meine|meinen|und|oder|dass|ob|wer|wo|was|wie|wann|welche|welcher|viele|nächste|diese|letzte|äh|ähm|also|ist|hat)$/.test(w.at(-1)); };
/** Leiser Ton auf ein Maß, das der Motor gut hört ; lauter Ton bleibt, wie er ist. */
export function angehoben(ton) { let g = 0; for (const x of ton) { const a = Math.abs(x); if (a > g) g = a; } if (g >= 0.3 || g < 0.001) return ton; const f = Math.min(40, 0.6 / g), aus = new Float32Array(ton.length); for (let i = 0; i < ton.length; i++) aus[i] = ton[i] * f; return aus; }
/** Ab welchem Stück spricht die Person noch gerade ? Nach der letzten Pause von 0,7 s ; `stuecke.length`, wenn sie schweigt. */
export function abLetzterPause(stuecke, takt = ZWEIT_TAKT) {
  const e = stuecke.map((d) => { let s = 0; for (const x of d) s += x * x; return Math.sqrt(s / (d.length || 1)); }), hoch = Math.max(0, ...e); if (hoch < 0.006) return stuecke.length;
  const leise = Math.max(0.004, hoch * 0.15); let still = 0, alles = 0;
  for (let i = e.length - 1; i >= 0; i--) { const s = stuecke[i].length / takt; alles += s; if (e[i] < leise) { still += s; if (still >= 0.7) { let a = i; while (a < e.length && e[a] < leise) a++; return a >= e.length ? a : Math.max(0, a - 1); } } else still = 0; if (alles > 20) return i; }
  return 0;
}
async function nurSaetze(geraet, saetze, ton) {
  const zwei = [], h = geraet.hoerer({ saetze, onText: (_t, m) => { zwei.push(...((m && m.woerter) || [])); } });
  try { for (let i = 0; i < ton.length; i += 16000) h.ton(ton.subarray(i, i + 16000), ZWEIT_TAKT); await h.fertig(); } finally { h.zu(); } return zwei;
}
/** Noch einmal hören, mit der Liste. → { text, vertraut, gleich } oder null. */
export async function hausHoeren({ geraet, liste, ton, woerter, sprache = "de" }) {
  if (!liste || !woerter.length) return null; const zwei = [];
  const erst = sprache === "de" ? "" : textDerSprache(woerter.map((x) => x.word).join(" "), sprache), fertig = (text) => ({ text, vertraut: true, gleich: null });
  if (erst && sicherVerstanden(erst, sprache) === 2) return fertig(erst);   // Wily versteht den Satz schon, Wort für Wort : nichts wird daran geändert, auch nicht vom zweiten Hörer
  if (sprache === "de" && akzentAn() && typeof liste.stelle === "function") {
    ton = angehoben(ton); const streng = await nurSaetze(geraet, liste.saetze, ton), r = streng.length ? (liste.satz ||= hausSatz(liste))(streng, woerter) : null;
    if (!r || r.frage) {   // die kurzen Sätze der Mitarbeiter, noch einmal für sich (lib/stimme/kernSatz1226.js)
      const kern = kernFuer(false), frei = woerter.map((x) => x.word).join(" "), k = ton.length < ZWEIT_TAKT * 8 ? kern.kernUrteil((await nurSaetze(geraet, kern.saetze, ton)).map((x) => x.word).join(" "), frei) : null, sag = (x) => kernSchreiben(mitKomma(textAufbereiten(befehl(x))));
      const k2 = !k && !r && liste.ma && ton.length < ZWEIT_TAKT * 8 ? kernFuer(true).kernUrteil((await nurSaetze(geraet, kernFuer(true).saetze, ton)).map((x) => x.word).join(" "), frei) : null; if (k2 && k2.text) return { text: sag(k2.text), vertraut: true, haus: true, gleich: null, ...(k2.anderer ? { anderer: sag(k2.anderer) } : {}) };   // die lange Liste nur, wenn sonst nichts passt, und nur als ganzer Satz : sie nahm sonst « Ich mache Feierabend » den Platz
      if (k) return k.text ? { text: sag(k.text), vertraut: true, haus: true, gleich: null, ...(k.anderer ? { anderer: sag(k.anderer) } : {}) } : { text: sag(k.meinst[0]), vertraut: true, frei, gleich: { meinst: k.meinst.map(sag), schlecht: true, kern: true } };
    }
    if (r) { const roh = r.worte.join(" "), sag = (x) => mitKomma(textAufbereiten(befehl(liste.zurueck(x)))), text = sag(roh), gleich = liste.gleich(roh), auch = r.frage && !gleich ? sag(r.anderer || woerter.map((x) => x.word).join(" ")) : "";
      return { text, vertraut: true, haus: true, gleich: auch && auch !== text ? { meinst: [text, auch], gehoert: !r.anderer } : gleich }; }   // nur wahrscheinlich : Wily fragt, statt zu wählen
  }
  const h = geraet.hoerer({ saetze: [...liste.saetze, ...sichereStuecke(woerter, liste)], onText: (_t, m) => { zwei.push(...((m && m.woerter) || [])); } });
  try { for (let i = 0; i < ton.length; i += 16000) h.ton(ton.subarray(i, i + 16000), ZWEIT_TAKT); await h.fertig(); } finally { h.zu(); }
  if (!zwei.length) return erst && maStimme(erst) ? fertig(erst) : null; const { worte, vertraut } = zusammen(woerter, zwei, liste), roh = worte.join(" ");
  if (erst) { const neu = textDerSprache(liste.zurueck(roh), sprache), n = sicherVerstanden(neu, sprache), e = sicherVerstanden(erst, sprache); return n > e ? fertig(neu) : e ? fertig(erst) : null; }   // das zweite Hören gilt nur, wenn Wily es besser versteht
  return roh ? { text: mitKomma(textAufbereiten(befehl(liste.zurueck(roh)))), vertraut, gleich: liste.gleich(roh) } : null;
}

/** Das Diktat eines Berichts (Tagesbericht) oder einer Nachricht (`art` « chat ») : dieselbe zweite Runde, mit den Sätzen, Worten und Namen eines Berichts (lib/stimme/berichtSprache.js). */
const berichtMerk = { schluessel: null, liste: null };
export async function berichtBereit(geraet, namen, art = "bericht") {
  const n = namen || {}, personen = Array.isArray(n.personen) ? n.personen : [], orte = [...(Array.isArray(n.baustellen) ? n.baustellen : []), ...(Array.isArray(n.haeuser) ? n.haeuser : [])];
  const schluessel = JSON.stringify([art, personen, orte]); if (berichtMerk.schluessel === schluessel) return berichtMerk.liste;
  const worte = await geraet.vokabeln(); if (!worte) return null;
  berichtMerk.liste = hausListe({ personen, orte }, (x) => worte.has(x), { bericht: { saetze: art === "chat" ? [...CHAT_SAETZE, ...BERICHT_SAETZE] : BERICHT_SAETZE, fach: BERICHT_FACH, person: BERICHT_PERSON, ort: BERICHT_ORT } }); berichtMerk.schluessel = schluessel; return berichtMerk.liste;
}
/** Kurze Wörter ohne Inhalt lohnen das Nachsehen nicht. */
const FUELL = /^(der|die|das|den|dem|des|ein|eine|einen|einem|einer|und|oder|in|im|an|am|auf|aus|um|bis|von|vom|zu|zum|zur|mit|bei|für|ist|sind|war|hat|haben|wir|ich|er|sie|es|noch|so|da|dann)$/;
/** Ein Abschnitt des Diktats, noch einmal gehört → { text, unsicher } ; `unsicher` : die Wörter, die die Person nachsehen soll. */
export async function berichtHoeren({ geraet, liste, ton, woerter: gehoert }) {
  const woerter = gehoert.map((x) => (derb(x.word) && Number(x.conf) < 0.97 ? { ...x, word: "…", conf: 0 } : x));   // ein Schimpfwort, das nicht sicher gesagt wurde (« regnet » wurde einmal eines) : « … », die Person sieht die Lücke ; das zweite Hören darf sie füllen
  const roh = woerter.map((x) => x.word).join(" "), wach = (l) => [...new Set(l.filter((x) => !FUELL.test(x)).map((x) => textAufbereiten(x)))];
  if (!liste) return { text: roh, unsicher: wach(woerter.filter((x) => Number(x.conf) < 0.65).map((x) => x.word)) };
  const zwei = await nurSaetze(geraet, [...liste.saetze, ...sichereStuecke(woerter, liste)], angehoben(ton)); if (!zwei.length) return { text: roh, unsicher: [] };
  const { worte, strittig } = zusammen(woerter, zwei, { ...liste, fremd: true, streit: true }), text = liste.zurueck(nameGanz(nameErgaenzen(worte, liste.rufe), liste.rufe).join(" ")), da = new Set(text.toLowerCase().split(" ")); return { text, unsicher: wach(strittig.filter((x) => da.has(x))) };
}

const mikroGrund = (e) => {
  const n = e && e.name;
  if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") return "fehler:not-allowed";
  return "fehler:audio-capture";
};

/** EINE Aufnahme mit dem Motor auf dem Gerät. Vertrag von `diktieren` (stimme.js). Gründe am Ende :
 *  « ende », « fehler:not-allowed », « fehler:audio-capture », « fehler:no-speech », « fehler:geraet »
 *  (Motor oder Modell ließ sich nicht laden ; `onZustand("fehler", { grund, text })` nennt den Kode von
 *  lib/stimme/geraet.js : platz, speicher, browser, netz, beschaedigt …), « nicht_verfuegbar », « nicht_erlaubt ».
 *  `geraet` : nur für Bänke. `frei` : ein Bericht statt eines Auftrags, ohne die Sätze des Hauses, und eine Denkpause beendet ihn nicht ; `darf` : die Erlaubnis ist schon geklärt (Tagesbericht). */
export function diktierenGeraet({ sprache = "de", speicher = null, onText, onEnde, onZustand, w = fenster(), geraet: motor = null, zweit = ZWEIT, namen = null, fern = ohrHoeren, frei = false, darf = false } = {}) {
  const fremd = sprache !== "de", geraet = motor || (fremd ? GERAET.geraetFuer(sprache) : GERAET), nurListe = sprache === "ro", schreiben = (x) => (fremd ? textDerSprache(nurListe && haus ? haus.zurueck(x) : x, sprache) : textAufbereiten(x)), nachAn = () => fremd || hausAn();   // eine andere Sprache hört immer zweimal
  const nichts = { stop: () => {}, verwerfen: () => {} };
  if ((geraetVerfuegbar(w) !== true && (fremd || frei || !nurServerOhr(w))) || !hoertSprache(sprache) || !geraet) { if (onEnde) onEnde("nicht_verfuegbar"); return nichts; }
  if (!darf && dikatErlaubt(speicher) !== true) { if (onEnde) onEnde("nicht_erlaubt"); return nichts; }

  let fertig = false, gestoppt = false, verworfen = false, gesagt = false; const runde = frei ? null : FLUSS.beginnen(), leiseMs = runde && runde.folge ? FLUSS.FOLGE_MS : STILLE_MS; let behaelt = false, textUm = 0; const pauseFluss = runde ? pausenHoerer({ stilleS: FLUSS.ENDE_S }) : null; if (runde && !motor && !(w.navigator && w.navigator.deviceMemory < 6)) w.setTimeout(() => vorlesenVorbereiten("de", w), 300);   // Wilys Stimme wacht auf, während die Person spricht (nicht auf einem Gerät, das nicht beides tragen kann)
    // josan:gespraech_fluss_1225 : `runde.folge` : Wily hört von selbst wieder zu ; schweigt die Person, hört er ohne Meldung auf
  let gehoert = "", strom = null, ctx = null, knoten = null, quelle = null, h = null, uhrStille = null, uhrFest = null;   // keine Obergrenze : weder für die Dauer noch für die Länge des Auftrags (COORD, 24.12.)
  let vorher = "", tonS = 0;   // was Vosk wegen der Länge schon abgeschlossen hat ; Sekunden Ton seit seinem letzten Satzende
  let zweitStand = null, sicher = null, wartetZweit = false; const aufnahme = []; let aufnahmeLaenge = 0;   // der Ton des Satzes, für den zweiten Hörer
  const server = !fremd && !frei && ohrBereit(speicher, w); let nurServer = false, fernDran = server; let gehoertStimme = false; const pause = pausenHoerer(), laerm = laermHoerer(), probe = { ab: PROBE.AB_S, n: 0, laeuft: false, texte: [], fest: null };   // josan:ohr_server_1225 : der Server hört zuerst ; `nurServer` : der Motor dieses Geräts ist noch nicht geladen
  const bereit = bereitAn(), pauseBereit = pausenHoerer({ stilleS: WARTET_STILLE_S }); let wartetModell = false;   // josan:stimme_bereit_1225
  const akzent = !fremd && !frei && akzentAn(); let haus = null, vorab = null; const woerter = [];   // `vorab` : das Nachhören, das schon in der Pause begonnen hat   // die Sprache des Hauses : ihre Liste, und die Wörter des ersten Hörens mit ihrer Zeit
  //  `frei` : das Diktat wird Abschnitt für Abschnitt nachgehört, während die Person weiterspricht ; der Ton jedes Abschnitts wird danach vergessen.
  const abschnitte = []; let gezaehlt = 0, tonAb = 0;
  const abschnitt = () => {
    const l = woerter.slice(gezaehlt); if (!l.length) return; gezaehlt = woerter.length;
    const roh = l.map((x) => x.word).join(" "), bis = Math.min(tonAb + aufnahmeLaenge, Math.ceil(((Number(l.at(-1).end) || 0) + 0.3) * ZWEIT_TAKT)), n = Math.max(0, bis - tonAb), ton = new Float32Array(n), ab = tonAb / ZWEIT_TAKT; let q = 0;
    while (aufnahme.length && q < n) { const a = aufnahme[0], k = Math.min(a.length, n - q); ton.set(k === a.length ? a : a.subarray(0, k), q); q += k; if (k === a.length) aufnahme.shift(); else aufnahme[0] = a.slice(k); }
    tonAb += q; aufnahmeLaenge -= q; const warten = 12000 + (n / ZWEIT_TAKT) * 500;
    abschnitte.push(Promise.race([Promise.resolve().then(() => berichtHoeren({ geraet, liste: haus, ton, woerter: l.map((x) => ({ ...x, start: x.start - ab, end: x.end - ab })) })), new Promise((ok) => { w.setTimeout(() => ok(null), warten); })]).catch(() => null).then((r) => r || { text: roh, unsicher: [] }));
  };
const hausHolen = () => (frei && fremd ? null : frei && typeof geraet.vokabeln === "function" ? Promise.resolve().then(() => berichtBereit(geraet, typeof namen === "function" ? namen() : namen, frei === "chat" ? "chat" : "bericht")).then((l) => { haus = l; }, () => {}) : !frei && nachAn() && typeof geraet.vokabeln === "function" ? Promise.resolve().then(() => hausBereit(geraet, typeof namen === "function" ? namen() : namen, sprache)).then((l) => { haus = l; }, () => {}) : null);
  if (zweitAn()) Promise.resolve().then(() => zweit.stand()).then((s) => { zweitStand = s || null; if (s && s.kann && s.da) zweit.bereit().catch(() => {}); }, () => {});
  const abbruch = typeof w.AbortController === "function" ? new w.AbortController() : null;
  const zustand = (z, mehr) => { if (onZustand && !fertig) { try { onZustand(z, mehr || {}); } catch { /* der Schirm ist weg */ } } };

  const aufraeumen = () => {
    if (uhrStille != null) w.clearTimeout(uhrStille); if (uhrFest != null) w.clearTimeout(uhrFest);
    try { if (abbruch) abbruch.abort(); } catch { /* schon abgebrochen */ }
    try { if (knoten) { knoten.onaudioprocess = null; if (knoten.port) knoten.port.onmessage = null; knoten.disconnect(); } } catch { /* schon getrennt */ }
    try { if (quelle) quelle.disconnect(); } catch { /* schon getrennt */ }
    try { const st = strom; strom = null; if (st && !(behaelt && FLUSS.behalten(st))) st.getTracks().forEach((t) => t.stop()); } catch { /* nichts zurückzugeben */ }
    try { if (ctx && ctx.state !== "closed") ctx.close(); } catch { /* schon zu */ }
    try { if (h) h.zu(); } catch { /* schon zu */ }
  };
  /** Der Server hat nicht geantwortet (Kontingent leer, zu langsam, Panne), und das Gerät hat seinen Motor noch nicht : der Satz geht nicht verloren, er wartet auf den Motor. */
  const nachModell = async (ton) => {
    wartetZweit = true; zustand("genauer", { text: "" }); let uhr = null, m = null; const teile = [];
    const hoeren = async () => {
      const st = await geraet.stand(); if (!st || !st.kann) throw new Error("kein Motor"); if (!st.da) { await ladenBisDa(); if (!motor && (fremd || hoertSprache("fr"))) GERAET.nurSprache(sprache); }
      const liste = hausHolen(); if (liste) await Promise.race([liste, new Promise((ok) => { w.setTimeout(ok, 5000); })]);
      if (fertig || !wartetZweit) return ""; m = geraet.hoerer({ saetze: null, onTeil: () => {}, onText: (t, mehr) => { if (mehr && mehr.woerter) woerter.push(...mehr.woerter); if (t) teile.push(String(t)); } });
      for (let i = 0; i < ton.length; i += 4096) m.ton(ton.slice(i, i + 4096), ZWEIT_TAKT); return m.fertig();
    };
    const t = await Promise.race([hoeren(), new Promise((_, nein) => { uhr = w.setTimeout(() => nein(new Error("zu lange")), NACH_MODELL_MS); })]).catch(() => null); w.clearTimeout(uhr); try { if (m) m.zu(); } catch { /* schon zu */ }
    if (!wartetZweit) return; wartetZweit = false; if (fertig || verworfen) return; if (t === null) { fertig = true; if (onEnde) onEnde("fehler:network"); return; }
    nurServer = false; gehoert = String(t || "").trim() || teile.join(" ").trim(); ende(gehoert ? "ende" : "fehler:no-speech");
  };
  const ende = (g) => {
    if (fertig || wartetZweit) return; if (g === "fehler:no-speech" && runde && runde.folge) g = "ende"; behaelt = !!runde && !verworfen && !!gehoert.trim() && (g === "ende" || gestoppt);
    if (fernDran && !verworfen && !gesagt && (gehoert.trim() || nurServer) && (g === "ende" || gestoppt) && aufnahmeLaenge > ZWEIT_TAKT * 0.3 && aufnahmeLaenge <= ZWEIT_TAKT * OHR_MAX_S) {
      //  Das Mikrofon geht zu, der Server hört denselben Ton ; antwortet er nicht rechtzeitig, geht es unten weiter wie ohne ihn.
      fernDran = false; wartetZweit = true; aufraeumen(); zustand("genauer", { text: gehoert.trim() ? textAufbereiten(gehoert) : "", server: true });
      const alles = new Float32Array(aufnahmeLaenge); let q = 0; for (const a of aufnahme) { alles.set(a, q); q += a.length; }
      //  Das Gerät hört denselben Ton im selben Augenblick nach (die Namen und Sätze des Hauses) : antwortet der Server nicht, ist es schon fertig ; antwortet er, entscheiden beide zusammen (lib/stimme/fernSatz1225.js).
      const hier = nurServer || !haus || !woerter.length ? Promise.resolve(null) : (vorab && vorab.n === woerter.length ? vorab.p : hausHoeren({ geraet, liste: haus, ton: alles, woerter: woerter.slice() })).catch(() => null);
      //  Ist es ein ganzer Satz des Hauses, gilt er sofort (gemessen : 232 von 243 richtig) und der Ton bleibt hier ; sonst, oder wenn das Nachhören länger dauert, geht er zum Server.
      const klar = (v) => !!(v && v.haus && !v.gleich && !v.anderer), halt = typeof w.AbortController === "function" ? new w.AbortController() : null;
      const dort = Promise.race([hier.then(klar), new Promise((ok) => { w.setTimeout(() => ok(false), nurServer ? 0 : HIER_ZUERST_MS); })]).then((da) => (da ? null : probe.fest ? probe.fest : fern({ ton: alles, signal: halt ? halt.signal : null, ...(nurServer ? { frist: OHR_ALLEIN_MS } : {}) }))).catch(() => null), welt = typeof namen === "function" ? namen() : namen;
      hier.then((v) => { if (!klar(v)) return Promise.all([v, dort]); if (halt) halt.abort(); return [v, null]; }).then(async ([v, t]) => {
        if (!wartetZweit || verworfen) { wartetZweit = false; return; }
        const u = t ? await fernRichten({ t, v, namen: welt, geraet: nurServer ? null : geraet }).catch(() => null) : null; if (!wartetZweit) return; wartetZweit = false; if (verworfen) return;
        const sag = (text, mehr) => { gesagt = true; if (onText) { if (mehr) onText(text, true, mehr); else onText(text, true); } fertig = true; if (onEnde) onEnde("ende"); };
        if (u && u.schlecht) { fertig = true; if (onText) onText("", false); if (onEnde) onEnde("fehler:unklar"); return; }
        if (u) return sag(u.text, u.mehr); if (v && !(t === "" && !v.haus && ohrGeraten())) { if (v.anderer && t === "") return sag(v.text, { gleich: { meinst: [v.text, v.anderer], schlecht: true } }); if (v.gleich) return sag(v.text, { gleich: v.gleich }); if (v.vertraut) return sag(v.text); }
        if (t === "" && !(v && v.haus) && ohrGeraten()) { fertig = true; if (onText) onText("", false); if (onEnde) onEnde("fehler:unklar"); return; }   // der Server hat nur geraten, das Gerät keinen Satz erkannt
        if (!gehoert.trim() && t === null && nurServer) return nachModell(alles);
        if (!gehoert.trim()) { fertig = true; if (onEnde) onEnde(t === "" ? "fehler:no-speech" : "fehler:network"); return; }
        if (v) vorab = { n: woerter.length, p: Promise.resolve(v) }; ende(g);
      });
      return;
    }
    const liefern = !gesagt && !verworfen && gehoert.trim() && (g === "ende" || gestoppt);
    if (frei && liefern) {
      abschnitt(); gesagt = true; wartetZweit = true; aufraeumen(); zustand("genauer", { text: schreiben(gehoert) }); const rest = gehoert.trim().split(/\s+/).slice(woerter.length).join(" ");   // was Vosk gezeigt, aber nie abgeschlossen hat
      Promise.all(abschnitte).then((l) => { if (!wartetZweit) return; wartetZweit = false; const t = [...l.map((x) => x.text), rest].filter(Boolean).join(" "); if (!verworfen && onText) onText(schreiben(t), true, { unsicher: [...new Set(l.flatMap((x) => x.unsicher))] }); fertig = true; if (onEnde) onEnde(g); });
      return;
    }
    const kannZweit = !!(liefern && zweitStand && zweitStand.kann && zweifelt(gehoert, sicher)), hoertZweit = kannZweit && zweitStand.da && aufnahmeLaenge > ZWEIT_TAKT / 2;
    const hoertHaus = !!(liefern && haus && !nurListe && woerter.length && aufnahmeLaenge > ZWEIT_TAKT / 4);
    if (kannZweit && !zweitStand.da && !hoertHaus && !bereit) zustand("zweit_fehlt", { mb: zweitStand.fehltMb || zweitStand.mb });   // der Schirm BIETET das Laden an ; dieser Satz geht mit Vosk
    if (hoertHaus || hoertZweit) {
      //  Das Mikrofon geht sofort zu ; der Satz von Vosk steht schon im Feld ; dann wird derselbe Ton nachgehört.
      let erst = schreiben(gehoert), gleich = null;
      gesagt = true; wartetZweit = true; aufraeumen(); zustand("genauer", { text: erst });
      const ton = new Float32Array(aufnahmeLaenge); let p = 0; for (const a of aufnahme) { ton.set(a, p); p += a.length; }
      const schluss2 = (text) => { if (!wartetZweit) return; wartetZweit = false; if (!verworfen && onText) { if (gleich) onText(text, true, { gleich }); else onText(text, true); } fertig = true; if (onEnde) onEnde(g); };
      const nachhoeren = () => {
        const uhr = w.setTimeout(() => schluss2(erst), ZWEIT_WARTET_MS * Math.max(1, Math.ceil(aufnahmeLaenge / (ZWEIT_TAKT * 25))));   // je 25 s Ton einmal die Wartezeit
        Promise.resolve().then(() => zweit.hoere({ ton, sprache })).then((r) => { w.clearTimeout(uhr); const t2 = ordreRichten(String((r && r.text) || "").replace(/\s+/g, " ").trim()); schluss2(verliert(erst, t2) ? erst : t2); }, () => { w.clearTimeout(uhr); schluss2(erst); });
      };
      if (!hoertHaus) { nachhoeren(); return; }
      let vorbei = false; const weiter = (r) => { if (vorbei) return; vorbei = true; w.clearTimeout(uhrHaus); if (r) { erst = r.text; gleich = r.gleich; }
        //  Ein Satz des Hauses ist fertig ; nur ein fremder, langer Satz geht noch zum zweiten Hörer.
        if (hoertZweit && !(r && r.vertraut)) { if (r) zustand("genauer", { text: erst }); nachhoeren(); return; }
        if (kannZweit && !zweitStand.da && !bereit && !(r && r.vertraut)) zustand("zweit_fehlt", { mb: zweitStand.fehltMb || zweitStand.mb }); schluss2(erst); };
      const uhrHaus = w.setTimeout(() => weiter(null), HAUS_WARTET_MS + (aufnahmeLaenge / ZWEIT_TAKT) * 500);
      (vorab && vorab.n === woerter.length ? vorab.p : hausHoeren({ geraet, liste: haus, ton, woerter, sprache })).then(weiter, () => weiter(null));
      return;
    }
    if (liefern) { gesagt = true; if (onText) onText(schreiben(gehoert), true); }
    fertig = true;
    aufraeumen();
    if (onEnde) onEnde(g);
  };
  /** Dauerlärm, und das Gerät hat seinen Motor noch nicht : der Ton allein zeigt kein Satzende. Der Server hört zwischendurch mit ; sagt er zweimal dasselbe, ist der Satz zu Ende. */
  const proben = () => {
    if (probe.laeuft || probe.n >= PROBE.HOECHSTENS || aufnahmeLaenge < ZWEIT_TAKT * probe.ab) return; probe.laeuft = true; probe.n += 1; const bis = aufnahmeLaenge, ton = new Float32Array(bis); let q = 0; for (const a of aufnahme) { ton.set(a, q); q += a.length; }
    fern({ ton, frist: OHR_ALLEIN_MS }).catch(() => null).then((t) => {
      if (fertig || wartetZweit || verworfen || gestoppt) return; if (t == null) { probe.n = PROBE.HOECHSTENS; return; }   // der Server fehlt : es bleibt bei « Aufnahme beenden »
      if (t && !gehoertStimme) { gehoertStimme = true; if (uhrStille != null) { w.clearTimeout(uhrStille); uhrStille = null; } }
      if (!t && bis >= ZWEIT_TAKT * leiseMs / 1000) return ende("fehler:no-speech");   // nur Lärm, niemand spricht
      const vor = probe.texte.at(-1); probe.texte.push(t); if ((fastGleich(t, vor) || waechstNicht(probe.texte)) && !offenesEnde(t)) { probe.fest = t; ende("ende"); return; } probe.ab = bis / ZWEIT_TAKT + (t ? PROBE.MEHR_S : 2); probe.laeuft = false;
    });
  };
  const mikroZu = () => { try { if (strom) strom.getTracks().forEach((t) => t.stop()); } catch { /* nichts zurückzugeben */ } };
  /** Das Modell kommt noch : weiterladen, auch über eine kurze Netzlücke ; das Laden gehört dem Gerät und endet nicht mit diesem Satz. */
  const ladenBisDa = async () => { for (let v = 1; ; v++) { try { return await geraet.laden({}); } catch (e) { if (fertig || v >= LADEN_NOCHMAL || ["platz", "speicher", "browser"].includes(e && e.code)) throw e; await new Promise((ok) => { w.setTimeout(ok, LADEN_ABSTAND_MS); }); } } };
  const motorFehler = (e) => { zustand("fehler", { grund: (e && e.code) || "start", text: (e && e.message) || "" }); ende("fehler:geraet"); };
  const schluss = () => {   // « Aufnahme beenden » : sagen, was gehört wurde
    if (fertig || gestoppt) return;
    gestoppt = true;
    if (!h) { if (nurServer) return ende("ende"); if ((server || frei || nachAn() || bereit) && knoten) { if (wartetModell) zustand("laedt", { anteil: -1 }); else zustand("denkt");   /* -1 : gehört, das Modell kommt noch */ if (bereit) mikroZu(); return; } return ende("ende"); }   // mit der Liste des Hauses : was schon gesagt ist, wird gleich noch gehört
    zustand("denkt");
    Promise.resolve().then(() => h.fertig()).then((alles) => {
      if (fertig) return;
      if (String(alles || "").trim()) gehoert = String(alles);
      ende(gehoert.trim() ? "ende" : "fehler:no-speech");
    }, (e) => { if (!fertig) { if (gehoert.trim()) ende("ende"); else motorFehler(e); } });
  };

  (async () => {
    // ① Das Mikrofon ZUERST : die Frage des Browsers kommt sofort, nicht erst nach dem Laden des Modells.
    try { strom = (runde && runde.strom) || await w.navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { return ende(mikroGrund(e)); }
    if (fertig || gestoppt) return ende("ende");

    // Der Ton läuft unter josan:stimme_haus_1224 SOFORT an : wer gleich nach dem Griff zum Mikrofon spricht, verliert nichts, auch wenn das Gerät erst seine Dateien prüft.
    const AC = w.AudioContext || w.webkitAudioContext, nimmtAuf = server || frei || nachAn() || bereit; let takt = 0;
    const vorrat = []; let frisch = false;   // der Ton, bis Motor und Liste bereit sind ; `frisch` : das Modell wurde eben erst geladen, der Ton davor zählt nicht
    const anschliessen = async () => {
      try { ctx = new AC(); if (ctx.state === "suspended") await ctx.resume(); } catch { ende("fehler:audio-capture"); return false; }
      takt = ctx.sampleRate;
      try {
        quelle = ctx.createMediaStreamSource(strom);
        const nimm = (d) => {
          if (fertig || gestoppt) return;
          if ((zweitStand && zweitStand.kann && zweitStand.da) || nimmtAuf) { const k = auf16k(d, takt); aufnahme.push(k); aufnahmeLaenge += k.length; }
          if (server && !h) { const st = pause(d, takt); if (nurServer) { if (st && !gehoertStimme) { gehoertStimme = true; if (uhrStille != null) { w.clearTimeout(uhrStille); uhrStille = null; } } const l = laerm(d, takt); if (l >= LAERM_S) proben(); if ((st === "fertig" && l <= RUHE_S) || aufnahmeLaenge >= ZWEIT_TAKT * (OHR_MAX_S - 0.5)) ende("ende"); return; } }
          tonS += d.length / takt; if (h) h.ton(d, takt); else vorrat.push(Float32Array.from(d));
          if (pauseFluss && h && pauseFluss(d, takt) === "fertig" && gehoert.trim() && !offenesEnde(gehoert) && Date.now() - textUm >= FLUSS.FEST_TEXT_MS) { schluss(); return; }   // der Ton schweigt und der Text steht : nicht noch auf das Satzende von Vosk warten
          if (wartetModell) { const st = pauseBereit(d, takt); if (st && uhrStille != null) { w.clearTimeout(uhrStille); uhrStille = null; } if (st === "fertig" && !frei) schluss(); }
        };
        //  Unter josan:stimme_haus_1224 kommt der Ton vom Tonfaden des Browsers (public/stimme/mikro-1.js) : ein blockierter Schirm verliert nichts. Geht das nicht, der Weg von vorher.
        if (nimmtAuf && ctx.audioWorklet && typeof w.AudioWorkletNode === "function") {
          try { await ctx.audioWorklet.addModule("/stimme/mikro-1.js"); if (fertig || gestoppt) { ende("ende"); return false; } knoten = new w.AudioWorkletNode(ctx, "josan-mikro", { channelCount: 1, channelCountMode: "explicit" }); knoten.port.onmessage = (ev) => nimm(ev.data); } catch { knoten = null; }
        }
        if (!knoten) { knoten = ctx.createScriptProcessor(4096, 1, 1); knoten.onaudioprocess = (ev) => nimm(ev.inputBuffer.getChannelData(0)); }
        if (runde) for (const d of runde.vorlauf.splice(0)) nimm(d);   // womit die Person Wily unterbrochen hat
        quelle.connect(knoten); knoten.connect(ctx.destination);
      } catch { ende("fehler:audio-capture"); return false; }
      return true;
    };
    if (server) w.setTimeout(() => { fernBereit(typeof namen === "function" ? namen() : namen, null).catch(() => {}); }, 400);
    if (nimmtAuf && !(await anschliessen())) return; if (bereit) zustand(gestoppt ? "denkt" : "hoert");   // der Ton läuft : ab jetzt darf gesprochen werden

    // ② Das Modell : nur beim ersten Mal, mit Anteil ; danach liegt es auf dem Gerät.
    try {
      const st = await geraet.stand();
      if (server && (!st || !st.kann || !st.da)) {   // der Server hört ; das Gerät lädt seinen Motor erst, wenn es ihn braucht
        nurServer = true; zustand("hoert"); if (gestoppt) return ende("ende");
        if (!gehoertStimme) uhrStille = w.setTimeout(() => { uhrStille = null; ende("fehler:no-speech"); }, leiseMs); return;
      }
      if (!st || !st.kann) return motorFehler({ code: (st && st.grund) || "browser" });
      if (!st.da && bereit) {   // josan:stimme_bereit_1225 : die Person spricht schon ; der Ton wartet auf das Modell
        wartetModell = true; if (!gestoppt) uhrStille = w.setTimeout(() => { uhrStille = null; ende("fehler:no-speech"); }, leiseMs);
        await ladenBisDa(); wartetModell = false; if (uhrStille != null) { w.clearTimeout(uhrStille); uhrStille = null; } if (!motor && (fremd || hoertSprache("fr"))) GERAET.nurSprache(sprache);
      } else if (!st.da) {
        zustand("laedt", { anteil: 0, mb: st.fehltMb });
        frisch = true; await geraet.laden({ onFortschritt: (a) => zustand("laedt", { anteil: a, mb: st.fehltMb }), signal: abbruch ? abbruch.signal : undefined }); if (!motor && (fremd || hoertSprache("fr"))) GERAET.nurSprache(sprache);
      }
    } catch (e) { return fertig ? undefined : motorFehler(e); }
    if (fertig || (gestoppt && (frisch || !nimmtAuf))) return ende("ende");

    // ③ Zuhören. Der Motor startet im Hintergrund ; was währenddessen gesagt wird, wartet und geht nicht verloren.
    const hoeren = () => geraet.hoerer({ saetze: nurListe && haus ? haus.saetze : null,   // Rumänisch : das italienische Modell hört nur in den Sätzen des Berufs
      onTeil: (t) => {
        if (fertig || verworfen || !t || (vorher ? `${vorher} ${t}` : t) === gehoert) return;
        gehoert = vorher ? `${vorher} ${t}` : t; textUm = Date.now(); if (uhrStille != null) { w.clearTimeout(uhrStille); uhrStille = null; }
        if (uhrFest != null) w.clearTimeout(uhrFest); uhrFest = w.setTimeout(() => { uhrFest = null; schluss(); }, FEST_MS);
        if (onText) onText(schreiben(gehoert), false);
      },
      onText: (t, mehr) => {   // Vosk hat das Satzende selbst erkannt (Pause)
        if (mehr && mehr.woerter) woerter.push(...mehr.woerter);
        if (fertig || gestoppt || !String(t || "").trim()) return;
        gehoert = vorher ? `${vorher} ${t}` : String(t); const s1 = mehr && typeof mehr.sicher === "number" ? mehr.sicher : null;
        sicher = vorher && sicher != null && s1 != null ? Math.min(sicher, s1) : s1;
        const lang = frei || tonS >= SCHNITT_S; tonS = 0;
        if ((lang || akzent) && !verworfen) {   // von der Länge geschnitten, nicht von einer Pause : weiter zuhören ; unter josan:stimme_akzent_1225 auch nach einer kurzen Pause
          vorher = gehoert; if (frei) abschnitt(); if (onText) onText(schreiben(gehoert), false);
          if (akzent && !lang && haus && woerter.length) {   // schon in der Pause nachhören : spricht die Person weiter, zählt es nicht
            const ton = new Float32Array(aufnahmeLaenge); let q = 0; for (const a of aufnahme) { ton.set(a, q); q += a.length; }
            const p = hausHoeren({ geraet, liste: haus, ton, woerter: woerter.slice() }); p.catch(() => {}); vorab = { n: woerter.length, p };
          }
          if (uhrStille != null) w.clearTimeout(uhrStille); uhrStille = w.setTimeout(() => { uhrStille = null; ende("ende"); }, frei ? FREI_MS : lang ? WEITER_MS : offenesEnde(gehoert) ? PAUSE_OFFEN_MS : PAUSE_MS);
          return;
        }
        ende("ende");   // sagt den Satz ; zweifelt Vosk, hört am Rechner der zweite Hörer nach
      },
    });
    if (frisch && (akzent || frei) && nimmtAuf) { const ab = abLetzterPause(vorrat, takt); vorrat.splice(0, ab); aufnahme.splice(0, ab); aufnahmeLaenge = aufnahme.reduce((n, d) => n + d.length, 0); tonS = vorrat.reduce((n, d) => n + d.length, 0) / takt; }
    else if (frisch) { vorrat.length = 0; aufnahme.length = 0; aufnahmeLaenge = 0; tonS = 0; }
    if (!nimmtAuf) { if (!(await anschliessen())) return; h = hoeren(); for (const d of vorrat.splice(0)) h.ton(d, takt); }
    if (nimmtAuf) {   // die Liste entsteht nur beim ersten Mal (höchstens 5 s) ; der Ton wartet solange im Vorrat
      let uhr = null; if (typeof geraet.bereit === "function") geraet.bereit().catch(() => {}); const h0 = hausHolen(); if (!(bereit && gestoppt)) zustand("hoert"); if (h0) { await Promise.race([h0, new Promise((ok) => { uhr = w.setTimeout(ok, nurListe ? 30000 : 5000); })]); w.clearTimeout(uhr); }
      if (!fertig && nurListe && !haus) return motorFehler({ code: "start" }); if (fertig) return; h = hoeren(); for (const d of vorrat.splice(0)) h.ton(d, takt); if (gestoppt) { h.fertig().then((alles) => { if (fertig) return; if (String(alles || "").trim()) gehoert = String(alles); ende(gehoert.trim() ? "ende" : "fehler:no-speech"); }, motorFehler); return; }
    }
    zustand("hoert");
    uhrStille = w.setTimeout(() => { uhrStille = null; if (!gehoert.trim()) ende("fehler:no-speech"); }, leiseMs);
  })();

  return {
    stop: schluss,
    verwerfen: () => { verworfen = true; gehoert = ""; if (wartetZweit) { wartetZweit = false; fertig = true; if (onEnde) onEnde("ende"); return; } ende("ende"); },
  };
}

/** Hört hier der Motor auf dem Gerät zu ? (Schalter, Browser, Sprache) — auch für den Satz der Erlaubnis. */
export const aufGeraet = (sprache = "de", w = fenster()) => geraetAn() && (geraetVerfuegbar(w) === true || ((sprache || "de") === "de" && nurServerOhr(w))) && hoertSprache(sprache || "de");

/** Die Wahl des Motors. Schalter AUS, andere Sprache oder Browser ohne Worker : `diktieren` von stimme.js,
 *  unverändert. Sonst der Motor auf dem Gerät ; lässt er sich nicht laden, übernimmt der Browser-Motor,
 *  wenn es ihn gibt, und sonst wird der Grund genannt. */
export function diktierenWahl(opt = {}) {
  const w = opt.w === undefined ? fenster() : opt.w;
  if (!aufGeraet(opt.sprache, w)) return diktieren(opt);
  let aktuell = null;
  const sag = (z, mehr) => { try { if (opt.onZustand) opt.onZustand(z, mehr || {}); } catch { /* der Schirm ist weg */ } };
  sag("laedt", { anteil: 0 });   // bis das Mikrofon erlaubt und der Motor wach ist : « Einen Moment … », nie « Ich höre zu » zu früh
  const onEnde = (grund) => {
    if (grund === "fehler:geraet" && dikatVerfuegbar(w) === true) { sag("hoert"); aktuell = diktieren(opt); return; }
    if (opt.onEnde) opt.onEnde(grund);
  };
  aktuell = diktierenGeraet({ ...opt, w, onEnde });
  return { stop: () => aktuell.stop(), verwerfen: () => aktuell.verwerfen() };
}
