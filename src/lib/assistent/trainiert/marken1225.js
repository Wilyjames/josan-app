// ============================================================
//  WILY · DER TRAINIERTE LESER : WAS IM SATZ STEHT (MA-1, 25.12.2026). Person, Ort, Fahrzeug, Haus, Zeit, Zahl, Text : alles wird aus dem gesagten Satz
//  geholt, nichts dazu erfunden. Das Modell nennt nur die Klasse. PUR.
// ============================================================
import { platt } from "./merkmale1225.js"; import { AUFTRAG_SATZ } from "./auftragSatz1225.js";
const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim();
const TAG = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)s?", MONAT = "(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)", DATUM = "\\d{1,2}\\.\\s?(?:\\d{1,2}\\.(?:\\s?(?:20)?\\d{2}(?!\\d))?|MONAT(?:\\s+20\\d\\d)?)".replace("MONAT", MONAT);
const PUNKT = `(?:heute(?:\\s+(?:früh|abend|nacht|morgen|mittag))?|übermorgen|vorgestern|gestern|morgen(?:\\s+(?:früh|abend|nacht|mittag))?|(?:(?:diesen|nächsten|kommenden|letzten)\\s+)?${TAG}(?:\\s*(?:früh|abend|nacht|morgen|mittag))?|${DATUM}|${MONAT}(?:\\s+20\\d\\d)?|kw\\s?\\d{1,2}|(?:diese|nächste|letzte|kommende|vorige)[rnsm]?\\s+(?:woche|monat|jahr|wochenende)|silvester|neujahr|jahresende|monatsende|wochenende|jetzt\\s+gerade)`;
const ZEIT = new RegExp(`(^|[^\\p{L}\\d])((?:(?:vom|von|ab|bis|am|im|in|seit|zum|für)\\s+(?:der\\s+|den\\s+)?)?${PUNKT}(?:\\s+(?:bis(?:\\s+zum)?|und)\\s+(?:den\\s+)?(?:einschließlich\\s+)?${PUNKT})?)(?![\\p{L}\\d])`, "iu");
const ALLE_PUNKTE = new RegExp(`(^|[^\\p{L}\\d])(von|vom|auf|statt|nach|anstatt)?\\s*(?:den\\s+|dem\\s+)?(${PUNKT})(?![\\p{L}\\d])`, "giu");
const schoen = (z) => z.replace(new RegExp(`(^|\\s)(${TAG}|${MONAT}|silvester|neujahr|woche|monat|jahr|wochenende)(?![\\p{L}])`, "giu"), (_, a, w) => a + w[0].toUpperCase() + w.slice(1).toLowerCase()).replace(/\bkw\s?/giu, "KW ");
const stark = (n) => platt(n).match(/[a-z]{3,}/g) || [], KEINE = new Set("bahnhof hbf strecke gbf gleis tunnel bau gmbh kunde haus neu alt nord sud ost west von der die das und bei muster test".split(" "));
/** Namen der Liste, die im Satz stehen, in der Reihenfolge des Satzes. Eindeutig : der ganze Name ; sonst das gesagte Wort. */
function treffer(liste, satz) {
  const W = platt(satz).match(/[a-z]+/g) || [], je = new Map(); for (const n of liste || []) { const name = txt(n && typeof n === "object" ? n.name : n); for (const w of stark(name)) { if (KEINE.has(w)) continue; if (!je.has(w)) je.set(w, new Set()); je.get(w).add(name); } }
  const aus = []; for (let i = 0; i < W.length; i++) { const s = je.get(W[i]) || (W[i].length > 4 && W[i].endsWith("s") ? je.get(W[i].slice(0, -1)) : null); if (!s) continue; const w2 = je.get(W[i + 1]), beide = w2 ? [...s].filter((x) => w2.has(x)) : []; const n = beide.length === 1 ? beide[0] : s.size === 1 ? [...s][0] : W[i][0].toUpperCase() + W[i].slice(1); if (beide.length) i++; if (!aus.includes(n)) aus.push(n); }
  return aus;
}
/** Zwei Namen, einer geht : « statt Piet », « für Piet », « Piet raus », « Piet kann nicht » sagen, wer. Sonst geht der zuerst Genannte. */
function raus(satz, P) {
  const s = ` ${platt(satz).replace(/[^a-z0-9]+/g, " ")} `, wo = (n) => { let b = -1, l = 0; for (const w of stark(n)) { const i = s.search(new RegExp(` ${w}s? `)); if (i >= 0 && (b < 0 || i < b)) b = i; if (i >= 0) l = Math.max(l, i + w.length + 1); } return [b, l]; };
  const zeigt = (n, rein) => { const [a, z] = wo(n); if (a < 0) return false; const vor = s.slice(0, a + 1), nach = s.slice(z); return rein ? /(?:durch|nimm|setz|nehmt|dafur|dann|lieber) (?:den |die |dr |de |halt |bitte )?$/.test(vor) || /^s? (?:rein|dafur|ubernimmt|springt|macht (?:das|es|den|die)|lost|geht dafur|kommt dafur|soll (?:fur|statt))/.test(nach) : /(?:statt|anstatt|anstelle(?: von)?|fur|gegen|ersetz\w*|ablos\w*) (?:den |die |dem |der |dr |em |am )?$/.test(vor) || /^s? (?:raus|weg|runter|kann|fallt|fehlt|ist krank|krank|hat|will|kommt nicht|ablosen|ersetzen|geht nicht|sagt)/.test(nach); };
  if (/ (?:ablosen|ersetzen|vertreten)(?: |$)/.test(s) && / (?:soll|will|kann|mag|wird|konnte) /.test(s) && !/ (?:durch|statt|fur) /.test(s)) return P.slice().sort((a, b) => wo(b)[0] - wo(a)[0])[0];   // « Piet soll Dario ablösen »
  return P.find((n) => zeigt(n, false) && !zeigt(n, true)) || P.find((n) => !zeigt(n, true)) || P[0];
}
const uhr = (h, m) => `${Number(h)}:${m || "00"} Uhr`;
/** @param klar  derselbe Satz in Schriftdeutsch (fehlt er, gilt der gesagte). */
/** « 11 januar bis 15 », « 11 bis 15 januar » (gesprochen, ohne Punkte) → « 11. Januar bis 15. Januar ». */
const TM = new RegExp(`(?<v>\\d{1,2})\\.?\\s+(?<m>${MONAT})\\s+bis\\s+(?:zum\\s+)?(?<b>\\d{1,2})\\.?(?![\\d:.])(?!\\s+(?:${MONAT}|uhr))`, "iu"), MT = new RegExp(`(?<v>\\d{1,2})\\.?\\s+bis\\s+(?:zum\\s+)?(?<b>\\d{1,2})\\.?\\s+(?<m>${MONAT})(?![\\p{L}])`, "iu");
const tagMonat = (k) => k.replace(TM, "$<v>. $<m> bis $<b>. $<m>").replace(MT, "$<v>. $<m> bis $<b>. $<m>").replace(new RegExp(`(?<v>\\d{1,2})\\s+(?<m>${MONAT})(?![\\p{L}])`, "giu"), "$<v>. $<m>");
export function marken(roh, woerter = {}, klar = null) {
  const s = txt(roh), k = tagMonat(txt(klar || roh)), W = woerter || {}, M = {}, P = treffer(W.personen, s); if (P[0]) M.p = P[0]; if (P[1]) M.q = P[1]; if (P.length === 2) { const r = raus(s, P); M.r = r; M.e = P.find((x) => x !== r); }
  const o = treffer(W.baustellen, s); if (o[0]) M.o = o[0]; const kd = treffer(W.kunden, s); if (kd[0]) M.k = kd[0];
  const f = /(?:^|[^\p{L}])((?:bus|kombi|kasten(?:wagen)?|kleinwagen|transporter|sprinter|lkw|pkw)\s*\d+|[A-ZÄÖÜ]{1,3}[- ][A-Z]{1,2}\s?\d{1,4})(?![\p{L}\d])/iu.exec(k); if (f) M.f = f[1][0].toUpperCase() + f[1].slice(1);
  const h = /(?:^|[^\p{L}])((?:pension|haus|wohnung|hotel|gasthof|ferienhaus|ferienwohnung)\s+(?!in\b|von\b|am\b|ist\b|der\b|die\b|wo\b|für\b)[\p{L}]{3,})/iu.exec(s); if (h) M.h = h[1].replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
  const z = ZEIT.exec(k); if (z) { let t = schoen(txt(z[2])); if (/^(?:\d|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch)/iu.test(t)) t = `am ${t}`; if (/^(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)/iu.test(t)) t = `im ${t}`; if (/^KW/u.test(t)) t = `in ${t}`; if (/^vo[nm] /iu.test(t) && !/ bis /iu.test(t)) t = t.replace(/^vo[nm] /iu, "ab "); M.z = t.replace(/^von (?=\d)/u, "vom "); if (!ZEIT.test(s)) M.zKlar = t; }
  const punkte = [...k.matchAll(ALLE_PUNKTE)].map((x) => [String(x[2] || "").toLowerCase(), schoen(txt(x[3])).replace(/^(\p{L}+tag|Mittwoch)s$/u, "$1")]); const zu = punkte.find((x) => /^(?:auf|nach)$/.test(x[0])), von = punkte.find((x) => /^(?:von|vom|statt|anstatt)$/.test(x[0]));
  if (punkte.length === 1) M.x = punkte[0][1]; else if (punkte.length > 1) { const b = von || (zu ? punkte.find((x) => x !== zu) : punkte[0]), a = zu || punkte.find((x) => x !== b); M.y = b[1]; if (a) M.x = a[1]; }
  const kw = /\bkw\s?(\d{1,2})\b/iu.exec(k); if (kw) M.w = `KW ${kw[1]}`; const mo = new RegExp(`(?:^|[^\\p{L}])(${MONAT})(?![\\p{L}])`, "iu").exec(k); if (mo) M.m = mo[1][0].toUpperCase() + mo[1].slice(1).toLowerCase();
  const vb = /(?:von\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(?:uhr)?\s*(?:bis|-|–)\s*(\d{1,2})(?:[:.](\d{2}))?(?!\s*\.?\d)\s*(?:uhr)?/iu.exec(k.replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/g, " ")); if (vb && +vb[1] < 25 && +vb[3] < 25) { M.u = uhr(vb[1], vb[2]); M.v = uhr(vb[3], vb[4]); } else { const u = /(?:um|ab|auf|gegen)\s+(\d{1,2})(?:[:.](\d{2}))?(?:\s*uhr)?(?![\d.]|\s*(?:euro|€|stunden|tage|prozent))/iu.exec(k) || /(\d{1,2})(?:[:.](\d{2}))?\s*uhr/iu.exec(k); if (u && +u[1] < 25) M.u = uhr(u[1], u[2]); }
  const n = /(\d+(?:[.,]\d+)*)\s*(euro|€|minuten|min|stunden?|std\.?|liter|tage?n?|betten|bett|prozent|stück)(?![\p{L}])/iu.exec(k); if (n) M.n = `${n[1]} ${/^(?:euro|€)$/iu.test(n[2]) ? "Euro" : /^min/iu.test(n[2]) ? "Minuten" : /^st(?:d|un)/iu.test(n[2]) ? "Stunden" : n[2][0].toUpperCase() + n[2].slice(1)}`;
  const nackt = /(?:auf|um)\s+(\d{1,4})(?![\d.:])/iu.exec(k) || /(\d{1,4})\s*(?:stunden|std|prozent|%)/iu.exec(k); if (nackt) M.i = nackt[1]; const c = /(?:^|[^\p{L}\d])(\d{3}\s+[A-Z]{2,4}|sipo|sakra|sas|büp|sa|si|monteur|lokführer)(?![\p{L}])/iu.exec(k); if (c) M.c = c[1].toUpperCase();
  const t = /(?:^[^:]{3,60}:\s+|(?:^|\s)(?:dass|das)\s+(?=\p{L}+\s+\p{L}))(\S.*)$/iu.exec(s); if (t) M.t = t[1]; M.alles = s; return M;
}
let TAFEL = null;
export function tafel() { if (TAFEL) return TAFEL; TAFEL = new Map(); for (const l of AUFTRAG_SATZ.trim().split("\n")) { const m = /^(.+?): (?=\S[^|]*\| )([^|]+) \| (.+)$/u.exec(l); if (m) TAFEL.set(m[1], { titel: m[2].trim(), saetze: m[3].split(" || ") }); } return TAFEL; }
/** Der saubere Satz eines Auftrags, oder null, wenn etwas Nötiges nicht gesagt wurde. */
export function auftragSatz(id, M) {
  const x = tafel().get(id); if (!x) return null;
  for (const s of x.saetze) { const da = (w) => (w === "t" ? M.t || null : M[w] || null), ohne = s.replace(/\[([^\]]*)\]/gu, (_, i) => ((i.match(/\{(\w)\}/gu) || []).every((c) => da(c[1])) ? i.replace(/\{(\w)\}/gu, (_x, c) => da(c)) : "")); const fehlt = (ohne.match(/\{(\w)\}/gu) || []).some((c) => !(c[1] === "t" ? M.t || M.alles : M[c[1]])); if (!fehlt) return ohne.replace(/\{(\w)\}/gu, (_x, c) => (c === "t" ? M.t || M.alles : M[c])).replace(/ (?:am|im|in) (?=(?:am|im|in|vom|von|ab|bis|seit) )/gu, " ").replace(/für am /gu, "für ").replace(/\s+/gu, " ").trim(); }
  return null;
}
/** Die Frage des Katalogs, mit dem, was gesagt wurde : « Wie viel Urlaub hat Piet Entwurf noch? ». Nur zum Zeigen ; gelesen wird der gesagte Satz. */
export function frageZeigen(satz, M) {
  const LEER = { p: "eine Person", o: "einer Baustelle", f: "ein Fahrzeug", h: "eine Unterkunft", k: "einem Kunden" }, drin = new Set(satz.match(/\{(\w)\}/gu) || []);
  let s = satz.replace("{K}", M.k ? ` von ${M.k}` : "").replace(/\{(\w)\}/gu, (_, c) => M[c] || LEER[c] || "").replace(/ von eine Person/u, " von einer Person"); const setz = (re, w) => { if (w && re.test(s)) { s = s.replace(re, w); return true; } return false; }, dazu = [];
  if (M.p && !drin.has("{p}") && !setz(/ein(?:e|er|en|em)?\s+(?:bestimmten?\s+)?(?:Person|Mitarbeiters?|Mitarbeiterin|Kollegen)/u, M.p)) dazu.push(M.p); if (M.o && !drin.has("{o}") && !setz(/ein(?:e|er)?\s+(?:bestimmten?\s+)?Baustelle/u, M.o)) dazu.push(M.o); if (M.f && !drin.has("{f}") && !setz(/ein(?:e|es|em)?\s+(?:bestimmtes?\s+)?(?:Fahrzeugs?|Autos?)/u, M.f)) dazu.push(M.f); if (M.h && !drin.has("{h}") && !setz(/ein(?:e|er|em)?\s+(?:Unterkunft|Haus(?:es)?)/u, M.h)) dazu.push(M.h);
  if (M.z && !setz(/(?:in\s+diesem\s+Monat|diesen\s+Monat|diese\s+Woche|in\s+dieser\s+Woche|heute|morgen|gestern|nächste\s+Woche|dieses\s+Jahr|am\s+\p{L}+tag|im\s+(?:Januar|November|Dezember))/u, M.z)) dazu.push(M.z);
  return dazu.length ? `${s.replace(/\?$/u, "")} (${dazu.join(", ")})?` : s;
}
/** Klassen ohne Tür : « w: » und « x: » = wonach oft gefragt wird und was die App nicht führt oder nicht tut ; « st: » = die neun Werkzeuge der Stadt. Ihr Satz ist fest ; Wily antwortet darauf mit seinem eigenen ehrlichen Satz. */
export const EHRLICH = /^(?:(?:ma_)?[wx]|st|va):/u;
/** A4 26.12 : diese « x: » haben ihre eigene Antwort (voll1224/xKlassen1226.js) ; gerufen wird sie mit dem gesagten Satz, damit Person, Monat und Ort nicht verloren gehen. */
/** MA-3 26.12 : « va:<Anwendung>-<oeffnen|schreiben>-<das|name|nichts> » führt weiter in Smart, Team oder Zwilling (voll1224/vierWeiter1226.js). */
export const X_RUF = /^\s*⇢(x:(?:angebot-schreiben|diagramm-stunden|geraet-abmelden)|va:(?:smart|team|zwilling)-(?:oeffnen|schreiben)-(?:das|name|nichts))\s+(\S[\s\S]*)$/u;
export const xRuf = (id, roh) => { const r = `⇢${id} ${String(roh == null ? "" : roh).trim()}`; return X_RUF.test(r) ? r : ""; };
