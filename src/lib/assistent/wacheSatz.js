// JOSAN HANDELN 5 (S2-HANDELN, 23.12.2026) — « Erinnere mich morgen um 8 an den TÜV » et « Sag mir, wenn der LN Hanau da ist » : la phrase lue,
// rien d'autre. Pur. Une heure passée n'est pas acceptée, une condition que le serveur ne sait pas observer se dit (`fehlt`).
import { uhrInZiffern } from "./uhrGesagt1225.js"; import { zeitAus } from "./grammatik.js"; import { mitGrenze } from "../wortGrenze.js";
import { berlinInstant, berlinTag, berlinTagPlus } from "../dates.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const MICH = /^(?:bitte\s+)?erinner\S*\s+mich\b\s*/iu;
const SAG = /^(?:bitte\s+)?(?:sag\S*\s+(?:mir|uns)(?:\s+bescheid)?|gib\s+(?:mir\s+)?bescheid|melde\s+dich)\s*,?\s*(?:wenn|sobald)\s+(.+?)[.!]*$/iu;
const LN = /(?:^|\s)(?:lns?|leistungsnachweise?s?)(?:\s|$)/iu;
const DA = /\b(da|eintrifft|eingetroffen|kommt|gekommen|angekommen|vorliegt|eingereicht|hochgeladen)\b/iu;
const UHR = /(?:\bum\s+|\bab\s+)?\b(\d{1,2})(?:[:.](\d{2}))?\s*uhr\b|\bum\s+(\d{1,2})(?:[:.](\d{2}))?\b|\b(\d{1,2}):(\d{2})\b/iu;
const IN = /\bin\s+(\d{1,3}|einer|einem|zwei|drei)\s+(minuten?|stunden?|tag(?:en)?|wochen?)\b/iu;
const WORT = { einer: 1, einem: 1, zwei: 2, drei: 3 };
const ZEITWORTE = /(?:\b|\B(?=[äöüÄÖÜ]))(?:heute|morgen|übermorgen|uebermorgen|früh|abend|(?:am\s+|nächsten\s+|kommenden\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))\b|\b(?:am\s+)?\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/giu;

/** Le moment dit, en ISO, ou ce qui manque : `{ am }` ou `{ fehlt }`. Sans heure : 8 Uhr. */
export function zeitpunkt(satz, jetzt = new Date()) {
  const n = IN.exec(satz);
  if (n) {
    const zahl = WORT[n[1].toLowerCase()] || Number(n[1]); const e = n[2].toLowerCase();
    if (!zahl) return { fehlt: "zeit" };
    const min = e.startsWith("minute") ? 1 : e.startsWith("stunde") ? 60 : e.startsWith("tag") ? 1440 : 10080;
    if (min >= 1440) { const [j, m, t] = berlinTagPlus(berlinTag(jetzt), (zahl * min) / 1440).split("-").map(Number); const u = UHR.exec(satz.replace(IN, " ")); const [h, mi] = stunde(u); return h == null ? { fehlt: "uhrzeit" } : { am: berlinInstant(j, m, t, h, mi).toISOString() }; }
    return { am: new Date(jetzt.getTime() + zahl * min * 60000).toISOString() };
  }
  const u = UHR.exec(satz); const [h, mi] = stunde(u); if (h == null) return { fehlt: "uhrzeit" };
  const z = zeitAus(u ? satz.replace(u[0], " ") : satz, jetzt) || {}; const heute = berlinTag(jetzt); let tag = null;
  if (z.iso) tag = z.iso;
  else if (z.datum) { const p = (x) => String(x).padStart(2, "0"); const f = (j) => `${j}-${p(z.datum.monat)}-${p(z.datum.tag)}`; const j = Number(heute.slice(0, 4)); tag = z.datum.jahr ? f(z.datum.jahr) : f(j) >= heute ? f(j) : f(j + 1); }
  else if (Number.isInteger(z.wochentag)) { const [j, m, t] = heute.split("-").map(Number); const w = (new Date(Date.UTC(j, m - 1, t)).getUTCDay() + 6) % 7; tag = berlinTagPlus(heute, (z.wochentag - w + 7) % 7); }
  if (!tag && !u) return { fehlt: "zeit" };
  const auf = (x) => { const [j, m, t] = x.split("-").map(Number); return berlinInstant(j, m, t, h, mi); };
  let d = auf(tag || heute);
  if (d <= jetzt && !tag) d = auf(berlinTagPlus(heute, 1));                               // « um 8 », il est 9 h : demain
  if (d <= jetzt && Number.isInteger(z.wochentag) && !z.iso && !z.datum) d = auf(berlinTagPlus(tag, 7));
  return d <= jetzt ? { fehlt: "vorbei" } : { am: d.toISOString() };
}
function stunde(u) {
  if (!u) return [8, 0];
  const h = Number(u[1] ?? u[3] ?? u[5]), mi = Number(u[2] ?? u[4] ?? u[6] ?? 0);
  return h <= 23 && mi <= 59 ? [h, mi] : [null, null];
}

const JEDE = /^(?:ein(?:e|er|es|en)?|irgendein\S*|jede[rs]?|alle|jemand|etwas|material|artikel|fahrzeuge?|autos?|nachweise?|scheine?|dokumente?)$/iu;
/** Les mots qui restent quand la phrase a perdu les siens : la chose nommée, ou `null` (toutes). */
const rest = (was, weg) => { const l = txt(was.replace(weg, " ").replace(/\b(?:der|die|das|den|dem|des|vom|von|für|aus|in|im|am|zum|bei|unter|seine[nrms]?|ihre[nrms]?|ist|sind|hat|haben|wird|muss|müssen|sich|noch|bald|dann|auf|kw\s*\d{1,2})\b/giu, " ")).split(" ").filter((w) => w && !JEDE.test(w)); return l.join(" ") || null; };
const KENNZEICHEN = mitGrenze("[A-ZÄÖÜ]{1,3}-[A-Z]{1,2}\\s?\\d{1,4}[EH]?(?!\\d)", "u");
const TAGE = /\b(?:in\s+)?(\d{1,3}|zwei|drei|vier|sechs)\s+(tage?n?|wochen?)\s*(?:vorher|vor|davor)?\b/iu;
const ZAHL = { zwei: 2, drei: 3, vier: 4, sechs: 6 };
function tageAus(was) { const m = TAGE.exec(was); if (!m) return null; const z = ZAHL[m[1].toLowerCase()] || Number(m[1]); return Math.min(365, /^woche/iu.test(m[2]) ? z * 7 : z); }
/** Bestätigung, TÜV, Nachweis, Mindestbestand : ce que le serveur sait observer (20261223304000). */
function faktAusSatz(was, satz) {
  const kw = /\bkw\s*(\d{1,2})\b/iu.exec(was); const ohneTage = was.replace(TAGE, " "); const tage = tageAus(was);
  if (/\btüv\b|\bhauptuntersuchung\b/iu.test(was)) return { art: "tuev", text: satz, suche: (KENNZEICHEN.exec(was) || [])[0] || rest(ohneTage, /\btüv\b|\bhauptuntersuchung\b|\bfällig\b|\babläuft\b|\bläuft\b|\bab\b|\babgelaufen\b|\bfahrzeugs?\b|\bautos?\b/giu), tage: tage ?? 30 };
  if (/\b(?:bestätigt|bestätigen|geantwortet|bestätigung(?:en)?)\b/iu.test(was)) return { art: "bestaetigung", text: satz, suche: rest(was, /\b(?:bestätigt|bestätigen|geantwortet|bestätigung(?:en)?|da|schichten?|woche|plan)\b/giu), kw: kw ? Number(kw[1]) : null };
  if (/\b(?:mindestbestand|minimum|knapp|ausgeht|nachbestell\S*)\b/iu.test(was)) return { art: "material", text: satz, suche: rest(was, /\b(?:mindestbestand\S*|minimum|knapp|ausgeht|nachbestell\S*|fällt|sinkt|liegt|kommt|wird|werden)\b/giu) };
  if (/\b(?:abläuft|ablaufen|läuft\s+ab|abgelaufen)\b/iu.test(was) && !LN.test(was)) return { art: "nachweis", text: satz, suche: rest(ohneTage, /\b(?:abläuft|ablaufen|läuft|ab|abgelaufen)\b/giu), tage: tage ?? 30 };
  return null;
}

/**
 *  @returns `null` (une autre phrase), ou `{ art: "zeit", text, am }`, `{ art: "ln", text, baustelle, kw }`, ou `{ art, fehlt }`.
 *  @param o.baustellen les noms du plan (un nom que l'app ne connaît pas ne se surveille pas)
 */
export function wacheAusSatz(roh, { baustellen = [], jetzt = new Date() } = {}) {
  const satz = MICH.test(txt(roh)) ? uhrInZiffern(txt(roh)) : txt(roh);
  if (MICH.test(satz)) {
    const z = zeitpunkt(satz, jetzt);
    const rest = txt(satz.replace(MICH, "").replace(IN, " ").replace(UHR, " ").replace(ZEITWORTE, " ").replace(/[.!]+$/u, ""));
    const text = txt(rest.replace(/^[:,\s]+/u, "").replace(/^an\s+/iu, "Denk an ").replace(/^(?:daran,?\s+)?dass\s+/iu, "Dass "));
    const fehlt = [...(z.fehlt ? [z.fehlt === "zeit" ? "zeit" : z.fehlt === "vorbei" ? "wache_vorbei" : "uhrzeit"] : []), ...(text ? [] : ["wache_text"])];
    return fehlt.length ? { art: "zeit", fehlt } : { art: "zeit", text: text.replace(/^an:\s*(?=\S)/iu, "").replace(/^\p{L}/u, (c) => c.toUpperCase()), am: z.am };
  }
  const s = SAG.exec(satz); if (!s) return null;
  const was = s[1]; const fakt = faktAusSatz(was, satz); if (fakt) return fakt;
  if (!LN.test(was) || !DA.test(was)) return { art: "sonst", fehlt: ["wache_art"] };
  const klein = was.toLowerCase();
  const treffer = [...new Set(baustellen.map(txt).filter(Boolean))].filter((b) => klein.includes(b.toLowerCase())).sort((a, b) => b.length - a.length)[0] || null;
  const teil = treffer ? null : txt(was.replace(/\b(?:der|die|das|ein|eine|vom|von|für|aus|in|neue[rs]?)\b/giu, " ").replace(LN, " ").replace(DA, " ").replace(/\b(?:ist|sind|wurde|wird|kw\s*\d{1,2})\b/giu, " "));
  const viele = teil ? [...new Set(baustellen.map(txt))].filter((b) => b.toLowerCase().includes(teil.toLowerCase())) : [];
  if (teil && viele.length !== 1) return { art: "ln", fehlt: ["wache_ort"] };
  const kw = /\bkw\s*(\d{1,2})\b/iu.exec(was);
  return { art: "ln", text: satz, baustelle: treffer || viele[0] || null, kw: kw ? Number(kw[1]) : null };
}
