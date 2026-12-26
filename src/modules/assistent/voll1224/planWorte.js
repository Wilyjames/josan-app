// A1 24.12.2026 — die Worte der Plan-Aufträge : Tage (« mo bis mi », « Silvester », « Donnerstagnacht »), Tageszeit, Uhrzeit, Funktion. Rein, nichts wird geschrieben.
// Ein Wochentag in einem Auftrag ist der kommende : heute ist Donnerstag, « am Donnerstag » ist der in einer Woche ; für heute sagt man « heute ».
import { txt, klein, datumZahlen, tagLesen, kwIm } from "../handelnBueroHilfe.js";
import { berlinTag, berlinTagPlus, isoWeek } from "../../../lib/dates.js";
import { funktionsCode, normFunktion, FUNKTIONS_KATALOG } from "../../../lib/funktionen.js"; import { mitKuerzel } from "./funktionsWorte.js";

const LANG = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], KURZ = { mo: 0, di: 1, mi: 2, do: 3, fr: 4, sa: 5, so: 6 };
const K = "(mo|di|mi|do|fr|sa|so)\\.?";
const FEST = [[/\b(?:silvester|sylvester)(?=nacht|abend|\b)/giu, "31.12. "], [/\bneujahr(?:stag)?\b/giu, "01.01. "], [/\bheilig(?:er\s+)?abend\b/giu, "24.12. "], [/\b(?:ersten?r?\s+weihnachts(?:feier)?tag)\b/giu, "25.12. "], [/\b(?:zweiten?r?\s+weihnachts(?:feier)?tag)\b/giu, "26.12. "]];
/** Schnell getippte Tage : « mitwoch », « dinstag », « donerstag », « freitach ». Nur diese Worte, sonst bleibt der Satz, wie er ist. */
const TAG_FALSCH = [["Montag", /\bmon(?:tach|ntag|dag|tg)(?![\p{L}])/giu], ["Dienstag", /\b(?:di(?:nstag|enstach|ensttag|enstg|nstach|estag|ensdag)|deinstag)(?![\p{L}])/giu], ["Mittwoch", /\b(?:mitwoch|mittwooch|mittwoh|mitwochs|mittwoc|mittowch)(?![\p{L}])/giu], ["Donnerstag", /\b(?:don(?:erstag|nertag|nerstach|nerstg|nesrtag|nersatg|nersdag))(?![\p{L}])/giu], ["Freitag", /\bfre(?:itach|ittag|itg|tiag)(?![\p{L}])/giu], ["Samstag", /\b(?:sam(?:stach|stg)|sammstag)(?![\p{L}])/giu], ["Sonntag", /\b(?:sontag|sonntach|sonntg)(?![\p{L}])/giu]];
/** « testdorf mi 7-15 uhr », « bruno di mi frei » : der kurze Tag allein. « sa » und « so » bleiben, das sind auch andere Worte. */
const TAG_KURZ = { mo: "montag", di: "dienstag", mi: "mittwoch", do: "donnerstag", fr: "freitag" }, KURZ_RE = /(^|[^\p{L}\p{N}.-])(mo|di|mi|do|fr)(?![\p{L}\p{N}.]|\s+(?:w|lf|bed|hfe|hbü)(?!\p{L}))/giu;
export const tagKlar = (satz) => TAG_FALSCH.reduce((t, [w, re]) => t.replace(re, (m) => (/^\p{Lu}/u.test(m) ? w : w.toLowerCase())), String(satz ?? ""));
/** Wer Schwäbisch spricht (« goht net, do fehlet scho zwoi »), sagt mit « do » da, nicht Donnerstag. « am do », « do 7 uhr » bleiben der Tag. */
const SCHWAEBISCH = /(?:^|[^\p{L}])(?:isch|goht|fehlet|hent|hend|hot|zwoi|koi|koin\p{L}*|ebbes|nemme|kommet|schaffet|dr)(?![\p{L}])/iu, DO_DA = /(^|[^\p{L}])((?:am|bis|ab|für|von|den|mi|und|jeden)\s+)?do(?![\p{L}\p{N}.]|\s+\d)/gu;
const doDa = (s) => (SCHWAEBISCH.test(s) ? s.replace(DO_DA, (m, v, p) => (p ? m : v + "da")) : s);
export const tagKurz = (satz) => doDa(String(satz ?? "")).replace(KURZ_RE, (_, v, w) => v + TAG_KURZ[w.toLowerCase()]);
/** Gesprochenes in die Form, die die Leser kennen. Namen bleiben, wie sie gesagt wurden. */
export function glatt(satz) {
  let s = ` ${datumZahlen(txt(satz))} `; for (const [re, zu] of FEST) s = s.replace(re, zu);
  s = s.replace(/\bheut\b/giu, "heute").replace(/\bmorgn\b/giu, "morgen").replace(/\bstd\b\.?/giu, "Stunde").replace(/\b(bis|ab)\s+(?:zum\s+)?mittag\b(?!\s+und)/giu, "$1 12 Uhr").replace(/\bnich\b/giu, "nicht").replace(/\bne\b/gu, "eine").replace(/\bnen\b/gu, "einen").replace(/\b(?:sonnabend)(?=\p{L}*)/giu, "Samstag")
    .replace(new RegExp(`\\b(${LANG.join("|")})(nacht|abend|morgen|früh|mittag|vormittag|nachmittag)s?\\b`, "giu"), "$1 $2").replace(new RegExp(`\\b(${LANG.join("|")})s\\b`, "giu"), "$1")
    .replace(/\bheute\s+(?:in\s+der\s+)?nacht\b/giu, "heute nacht").replace(/(?:\b|\B(?=[äöüÄÖÜ]))übers?\s+wochenende\b|\bam\s+wochenende\b/giu, "Samstag und Sonntag");
  const lang = (x) => { const w = LANG[KURZ[klein(x).replace(".", "")]]; return w[0].toUpperCase() + w.slice(1); };
  s = s.replace(new RegExp(`(^|[\\s,(])${K}\\s*(bis|-|–|und|,|\\+)\\s*${K}(?=[\\s,.!)]|$)`, "giu"), (_, v, a, m, b) => `${v}${lang(a)}${m === "-" || m === "–" ? " bis " : m === "," ? ", " : m === "+" ? " und " : ` ${m} `}${lang(b)}`)
    .replace(new RegExp(`\\b(am|ab|für|bis|von|den)\\s+${K}(?=[\\s,.!)]|$)`, "gu"), (_, v, a) => `${v} ${lang(a)}`).replace(new RegExp(`\\b(${LANG.join("|")})(\\s*(?:und|,|bis)\\s*)${K}(?=[\\s,.!)]|$)`, "giu"), (_, a, m, b) => `${a}${m}${lang(b)}`)
    .replace(new RegExp(`\\b(${LANG.join("|")})\\s*[-–]\\s*(?=(?:${LANG.join("|")})\\b)`, "giu"), "$1 bis ");
  s = s.replace(new RegExp(`\\b(?:${LANG.join("|")})\\b`, "gu"), (w) => w[0].toUpperCase() + w.slice(1));
  return s.replace(/\s+/gu, " ").replace(/\s+([.,!?])/gu, "$1").trim();
}
const TAG = `heute|übermorgen|morgen(?!\\s*s\\b)|(?:(?:nächsten?|kommenden?|diesen?)\\s+)?(?:${LANG.join("|")})|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2}(?!\\d))?`;
const VOR = "(?:^|[^\\p{L}\\d.])", NACH = "(?=[\\s,;:!?)]|\\.?$|\\.\\s)", EIN = new RegExp(`${VOR}(${TAG})${NACH}`, "giu");
const BIS = new RegExp(`${VOR}(${TAG})(?:\\s+(?:früh|nacht|abend))?\\s+bis\\s+(?:einschließlich\\s+)?(?:zum\\s+)?(${TAG})${NACH}`, "iu");
const wt = (iso) => (new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7;
const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, "fünf": 5, sechs: 6, sieben: 7 };
/** Ein Tageswort → ISO ; der heutige Wochentag meint die nächste Woche. */
export function tag(wort, jetzt) {
  const w = klein(wort).replace(/^(?:nächsten?|kommenden?|diesen?)\s+/u, ""), i = LANG.indexOf(w), heute = berlinTag(jetzt); if (i < 0) return tagLesen(w, jetzt);
  const d = (i - wt(heute) + 7) % 7; return berlinTagPlus(heute, d === 0 && !/^diese/iu.test(wort) ? 7 : d);
}
/**
 * Alle Tage des Satzes. → { iso: [], offen: "ab"|null, woche: true|false } ; `iso` leer : kein Tag gesagt ; `null` : eine Zeitspanne, die so nicht geht.
 */
export function tage(satz, jetzt) {
  const s = glatt(satz), heute = berlinTag(jetzt), montag = berlinTagPlus(heute, -wt(heute)); let versatz = /\bnächste[rn]?\s+woche\b/iu.test(s) ? 7 : 0;
  const kw = kwIm(s); if (kw != null) { let n = 0; while (isoWeek(new Date(`${berlinTagPlus(montag, versatz)}T12:00:00Z`)) !== kw && n < 53) { versatz += 7; n += 1; } if (n >= 53) return null; }
  const inWoche = versatz > 0 || kw != null || /\bdiese[rn]?\s+woche\b/iu.test(s), les = (w) => { const i = LANG.indexOf(klein(w)); return inWoche && i >= 0 ? berlinTagPlus(montag, versatz + i) : tag(w, jetzt); };
  const reihe = (von, n) => Array.from({ length: n }, (_, i) => berlinTagPlus(von, i));
  const b = BIS.exec(s); if (b) { const von = les(b[1]); let bis = les(b[2]); if (von && bis && bis < von && !/\d/u.test(b[2])) bis = berlinTagPlus(bis, 7); if (!von || !bis || bis < von) return null; const n = Math.round((Date.parse(bis) - Date.parse(von)) / 864e5) + 1; return n > 31 ? null : { iso: reihe(von, n) }; }
  const l = [...s.matchAll(EIN)].filter((m) => !(klein(m[1]) === "morgen" && /\b(?:am|heute|jeden)\s*$/iu.test(s.slice(0, m.index + m[0].length - m[1].length)))).map((m) => ({ iso: les(m[1]), ab: /\bab\s*(?:dem\s*)?$/iu.test(s.slice(0, m.index + m[0].length - m[1].length)) })).filter((x) => x.iso);
  const N = /\b(\d{1,2}|zwei|drei|vier|fünf|sechs|sieben)\s+(?:nächte|naechte|tage|schichten)\b/iu.exec(s), n = N ? ZAHL[klein(N[1])] || Number(N[1]) : 0;
  if (l.length === 1 && n > 1 && n <= 14) return { iso: reihe(l[0].iso, n) }; if (l.length === 1 && l[0].ab) return { iso: [l[0].iso], offen: "ab" };
  if (!l.length && inWoche) return { iso: reihe(berlinTagPlus(montag, versatz), 7).filter((x) => x >= heute), woche: true };
  return { iso: [...new Set(l.map((x) => x.iso))].sort(), ...(n > 1 && l.length > 1 && l.length !== n ? { zahl: n } : {}) };
}
/** « N » « F » « S » « T » oder "". */
export function schicht(satz) { const s = glatt(satz); return /nacht(?:schicht|s\b|\b)|\bnächte\b/iu.test(s) ? "N" : /früh(?:schicht|\b)/iu.test(s) ? "F" : /spät(?:schicht)|\babends?\b/iu.test(s) ? "S" : /tagschicht/iu.test(s) ? "T" : ""; }
const z2 = (n) => String(n).padStart(2, "0"), UHR = "(\\d{1,2})(?:[:.](\\d{2}))?";
/** Die Uhrzeiten : { von, bis } ; nur eine gesagt : { von } oder { bis }. Tage und Daten zählen nicht. */
export function uhr(satz) {
  const s = ` ${glatt(satz).replace(/\d{1,2}\.\d{1,2}\.(?:\d{4}|\d{2}(?!\d))?/gu, " # ").replace(/\bkw\s*\d+/giu, " # ")} `; const gut = (h, m) => Number(h) <= 24 && Number(m || 0) < 60;
  const d = new RegExp(`(?:^|[^\\d:.])${UHR}\\s*(?:uhr|h)?\\s*(?:bis|-|–)\\s*${UHR}(?:\\s*uhr|\\s*h\\b|(?=[\\s,.!]))`, "iu").exec(s); if (d && gut(d[1], d[2]) && gut(d[3], d[4])) return { von: `${z2(d[1] % 24)}:${d[2] || "00"}`, bis: `${z2(d[3] % 24)}:${d[4] || "00"}` };
  const e = new RegExp(`\\b(bis|auf|um|ab|von|gegen)\\s+(?:erst\\s+)?${UHR}(?:\\s*uhr|\\s*h\\b|(?=[\\s,.!]))(?!\\s*(?:leute|mann|personen|posten|x\\b|si\\b|sa\\b|tage|nächte))`, "iu").exec(s); const r = e ? null : new RegExp(`\\b(?:schichtbeginn|beginn|anfang|start|schichtende|ende|schluss|feierabend)\\s+${UHR}\\s*(?:uhr|h\\b|(?=\\s*statt\\s+\\d))`, "iu").exec(s), g = e ? [e[2], e[3]] : r ? [r[1], r[2]] : null;
  if (!g || !gut(...g)) return {}; const t = `${z2(g[0] % 24)}:${g[1] || "00"}`; return (e && klein(e[1]) === "bis") || (e && klein(e[1]) === "auf" && /\b(?:schichtende|(?:das|dem)\s+ende\s+(?:der|von)\s+(?:der\s+)?\p{L}*schicht|feierabend|schichtschluss)\b/iu.test(s)) || (/^(?:um|gegen)$/u.test(e ? klein(e[1]) : "um") && /\b(?:schichtende|ende|schluss|feierabend|fertig)\b/iu.test(s)) ? { bis: t } : { von: t };   // « Schluss um 12 » ist das Ende, « das Ende der Schicht auf 7 » auch (S1 26.12 : sonst wurde aus 22 bis 6 ein 7 bis 15)
}
const FN_WORT = new Map([["sicherungsposten", "100"], ["sicherungspostens", "100"], ["sipos", "100"], ["sicherungsposte", "100"], ["sicherungsaufsicht", "150"], ["sicherungsaufsichten", "150"], ["sakras", "150"], ["helfern", "200"], ["bahnerder", "250"], ["bahnübergangsposten", "325"], ["büps", "325"]]);
const voll = (code) => { const f = FUNKTIONS_KATALOG.find((x) => String(x.code) === String(code)); return f ? `${f.code} ${f.kuerzel}` : null; };
/** Die Funktionen des Satzes mit ihrer Zahl, in der Reihenfolge der Rede. Ein klein geschriebenes « sa » oder « so » neben einem Tag ist keine Funktion. */
export function funktionen(satz) {
  const w = glatt(mitKuerzel(satz)).split(/[^\p{L}\p{N}]+/u).filter(Boolean), out = [];
  for (let i = 0; i < w.length; i += 1) {
    const k = klein(w[i]); let f = null, breit = 1;
    if (w[i + 1] && /^(?:sa|arb|mo|atws|ws)$/iu.test(w[i]) && funktionsCode(`${w[i]} ${w[i + 1]}`) && /^(?:w|lf|bed|hfe)$/iu.test(w[i + 1])) { f = voll(funktionsCode(`${w[i]} ${w[i + 1]}`)); breit = 2; }
    else if (/^\d+$/u.test(k)) { const c = funktionsCode(k); if (k.length === 3 && c) { f = voll(c); if (w[i + 1] && funktionsCode(w[i + 1]) === c) breit = 2; } } else if (k !== "so" && k.length > 1) f = voll(FN_WORT.get(k) || funktionsCode(w[i])) || (FN_WORT.has(k) ? null : normFunktion(w[i]) || null);
    if (!f) continue; const v = klein(w[i - 1] || ""), a = klein(w[i - 2] || ""), n = ZAHL[v] || (/^\d{1,2}$/u.test(v) && !/^(?:bis|um|auf|ab)$/u.test(a) ? Number(v) : 0) || (/^(?:x|weitere|mehr|zusätzliche|neue|offene)$/u.test(v) ? ZAHL[a] || (/^\d{1,2}$/u.test(a) ? Number(a) : 0) : 0); out.push({ funktion: f, anzahl: n || 1, gesagt: n > 0, als: v === "als" && a !== "statt", statt: a === "statt" || v === "statt", ab: i }); i += breit - 1;
  }
  return out;
}

/** « Such einen Ersatz für Enno am Montag und frag die anderen » : EIN Auftrag (in die Runde fragen), nicht zwei. */
export const ersatzFragen = (s) => /\bsuch\S*\s+(?:\S+\s+){0,3}(?:ersatz|wen|jemand\p{L}*)/iu.test(s) && /\bfrag\S*\s+(?:.*\b)?(?:rum|herum|alle|anderen?|leute|runde|team|jungs|kollegen)\b/iu.test(s);
