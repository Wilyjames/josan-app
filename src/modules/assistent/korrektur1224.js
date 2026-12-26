// ============================================================
//  JOSAN HANDELN 13 (24.12.2026, ordre du Chef) — « NEIN, AM FREITAG », et PLUSIEURS ORDRES DANS UNE PHRASE. Clé `josan:zwilling_eins_1223`
//  (jugée par unterwegs.js et AssistentFrage.jsx, seuls appelants).
//
//  Rien ne s'écrit ici, rien n'est deviné : une correction ne change que ce qu'elle nomme (jour, période, KW, heure, montant, personne,
//  Baustelle, motif, texte) dans l'ordre qui attend encore son « Ja » ; un mot de trop qu'on ne comprend pas, et la phrase suit son chemin
//  d'hier. L'ordre corrigé repasse par la même porte, avec sa carte et son « Ja ». La mémoire est le fil de l'écran, rien à côté.
// ============================================================
import { gehoertZusammen } from "./voll1224/smart1Sinn1225.js"; import { planAlltag } from "./voll1224/planAlltag1225.js"; import { txt, klein, datumZahlen, maVon, orteIm, TAGWORT } from "./handelnBueroHilfe.js"; import { personenImSatz } from "./handelnEmpfaenger.js"; import { ersatzFragen } from "./voll1224/planWorte.js"; import { notfallJetzt } from "./unterwegsUnfall.js"; import { zahlWort } from "../../lib/assistent/namen1224.js";

export const BEGINN = /^(?:nein|nee|ne|nö|doch|halt|stopp|moment|ach|oh|quatsch|falsch|sorry|korrektur|korrigier\S*|änder\S*|ich\s+mein(?:e|te)|lieber|besser|sondern|stattdessen|mach\s+(?:daraus|es)|es\s+(?:ist|war))(?![\p{L}])[\s,.:!-]*/iu;
/** MA-3 25.12 : « Warum möchtest du tauschen? » stand offen, « hab strom schlag gekriegt » wurde der Grund des Tauschs. Ein Verletzter, das Ende der Arbeit oder ein Satz über Wily ist nie die fehlende Angabe einer Karte. */
export const EIGEN = /^es\s+gab\s+einen\s+unfall\b|^(?:du\s+)?verstehst\s+(?:mich|das|es)\b|^(?:rede|sprich)\s+|^(?:ich\s+)?(?:mache?\s+)?feierabend\b|^(?:ich\s+)?bin\s+(?:da|fertig|vor\s+ort)$/iu;
/** Eine Frage ist nie die Antwort auf die Frage der Karte : « wie viele stunden hatte ich letzte woche » stand als « Was nicht stimmt » in einer Karte, bereit zum Senden. */
export const FRAGT = /\?\s*$|^(?:wie|wo|wann|wer|wen|wem|wohin|warum|wieso|welche[rnsm]?|wieviel\S*|muss\s+ich|darf\s+ich|kann\s+ich|habe?\s+ich|bin\s+ich|zeig\S*|schick\S*|schreib\S*|sag|frag)(?![\p{L}])/iu;
const WEG = /^(?:lass(?:\s+(?:es|das))?|abbrechen|brich\s+ab|vergiss\s+(?:es|das)|nicht\s+(?:senden|machen|ausführen)|doch\s+nicht|gar\s+nicht)(?:\s+bitte)?$/iu;
const FUELL = /(^|\s)(?:am|um|für|an|bei|in|auf|mit|von|vom|den|der|dem|das|die|erst|schon|bitte|es|ist|soll|sollte|sein|und|doch|lieber|besser|natürlich|uhr|einen?|nur|statt|dessen|sondern|war|gemeint|nach|zum|zur|ab|bis|nicht|ich|meine|meinte|euro|baustelle|sind)(?=$|\s)/giu;
const HM = "\\d{1,2}(?:[:.][0-5]\\d)?";
const SPANNE = new RegExp(`(?:von\\s+)?\\b${HM}\\s*(?:uhr\\s*)?(?:bis|-|–)\\s*${HM}(?:\\s*uhr)?(?![\\d.])`, "iu"), UHR = new RegExp(`\\b(?:um\\s+${HM}(?:\\s*uhr)?|${HM}\\s*uhr)(?![\\p{L}\\d])`, "iu"), EURO = /\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?\s*(?:€|euro\b)|\d{1,5}(?:,\d{1,2})?\s*(?:€|euro\b)/iu;
const KW = /\b(?:in\s+)?(?:der\s+)?(?:kw\s*\d{1,2}|(?:nächste|diese)[rn]?\s+woche)\b/iu, ZEITRAUM = new RegExp(`\\bvo[nm]\\s+${TAGWORT}\\s+bis\\s+(?:zum\\s+)?${TAGWORT}`, "iu"), TAG = new RegExp(`(^|\\s)(bis\\s+(?:zum\\s+)?|ab\\s+|am\\s+|für\\s+|den\\s+|vom\\s+|von\\s+)?(${TAGWORT})(?=$|[\\s,.!?])`, "iu");
const FRIST = new RegExp(`,\\s*(bis(?:\\s+zum)?|ab|am|für)?\\s*${TAGWORT}$`, "iu");   // « …: Schlüssel prüfen, bis Montag » : le terme dit après le texte
const mitAm = (t) => (/^(?:heute|morgen|übermorgen)$/iu.test(t) ? klein(t) : `am ${t}`);

/** Le point final part, sauf celui d'une date (« 15.01. »). */
const ohnePunkt = (s) => txt(s).replace(/[\s.!]+$/u, "").replace(/(^|[^\d.:])(\d{1,2}\.(?:0?[1-9]|1[0-2]))$/u, "$1$2.");
/** La phrase en trois : la tête, le motif, le texte après « : ». */
function zerlegen(satz) {
  const s = ohnePunkt(datumZahlen(satz)), i = s.search(/:\s/u), vorn = i > 0 ? s.slice(0, i) : s, text = i > 0 ? txt(s.slice(i + 1)) : ""; const g = /[,\s]+((?:weil|wegen)\b.*)$/iu.exec(vorn);
  return { kopf: txt(g ? vorn.slice(0, g.index) : vorn), grund: g ? txt(g[1]) : "", text };
}
const fuegen = ({ kopf, grund, text }) => `${txt(kopf)}${grund ? `, ${grund}` : ""}${text ? `: ${text}` : ""}`;
/** S1 26.12 (« Conversation suivie ») : « doch nicht », « lieber doch nicht » : die Karte ist weg, auch ohne « nein » davor. */
const DOCH_NICHT = /^(?:(?:nein|nee|ach|oh|halt|stopp|ne)[\s,.!]+)*(?:doch\s+(?:lieber\s+)?nicht|lieber\s+(?:doch\s+)?nicht)(?:\s+(?:bitte|machen))?$/iu;
/** « nein, 150 », « nein, auf 8 », « nein, drei », « nein, der 2er » : nur eine Zahl. Sie ersetzt die Zahl derselben Art im Auftrag ; stehen dort zwei, die passen, wird nicht geraten. S1 26.12 : die Karte über 100 € blieb stehen, und das Ja buchte den alten Betrag. */
const ZAHL_NUR = /^(?:(auf|um|ab|bis|der|die|das|den|mit|nur|erst|genau|nummer|nr\.?)\s+)*(\d{1,6}(?:[.,:]\d{1,2})?|\p{L}+?)(er|te|ten|ter)?(?:\s+(?:stück|davon|mal|bitte))*$/iu, WAGEN_NR = /((?:^|\s)(?:bus|kombi|kastenwagen|kleinwagen|sprinter|transporter|lkw|pkw|wagen|auto)\s+)(\d{1,3})(?![\d.])/iu;
function zahlSetzen(alt, r) {
  const m = ZAHL_NUR.exec(r); if (!m) return null; const zahl = /^\d/u.test(m[2]) ? m[2] : zahlWort(m[2]); if (zahl === null) return null; const vor = klein(m[1] || ""), teil = (feld, re, wert) => (re.test(alt[feld]) ? { ...alt, [feld]: alt[feld].replace(re, wert) } : null);
  if (m[3] || /^(?:der|die|das|den|nummer|nr\.?)$/u.test(vor)) { const w = teil("kopf", WAGEN_NR, (_, v) => `${v}${zahl}`) || teil("text", WAGEN_NR, (_, v) => `${v}${zahl}`); if (w) return w; if (m[3]) return null; }
  const uhr = /((?:^|\s)(?:um|auf|ab|bis|gegen)\s+)(\d{1,2}(?:[:.][0-5]\d)?)((?:\s*uhr)?)(?![\d.,]|\s*(?:€|euro|stück|tage?|prozent|%))/iu, geld = /\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?(?=\s*(?:€|euro\b))|\d{1,6}(?:,\d{1,2})?(?=\s*(?:€|euro\b))/iu;
  if (/^(?:auf|um|ab|bis)$/u.test(vor) || /:/u.test(m[2])) { const w = Number(String(zahl).split(/[:.]/u)[0]) < 25 && (teil("kopf", uhr, (_, a, _b, c) => `${a}${zahl}${c || " Uhr"}`) || teil("text", uhr, (_, a, _b, c) => `${a}${zahl}${c || " Uhr"}`)); if (w) return w; }
  if (EURO.test(alt.kopf)) return teil("kopf", geld, () => String(zahl)); if (EURO.test(alt.text)) return teil("text", geld, () => String(zahl));
  const ganz = `${alt.kopf}${alt.text ? `\u0001${alt.text}` : ""}`, l = []; for (const w of ganz.matchAll(/[\p{L}\d][\p{L}\d.:-]*/gu)) { const n = /^\d{1,6}$/u.test(w[0]) ? 1 : /^(?:ein|eine|einen|einer|eins)$/iu.test(w[0]) ? 0 : /^\p{L}+$/u.test(w[0]) && zahlWort(w[0]) !== null; const da = ganz.slice(0, w.index); if (n && !/(?:kw|jahr|20\d\d|von|vom|januar|februar|\d\.)\s*$/iu.test(da) && !WAGEN_NR.test(`${da.slice(-14)}${w[0]}`)) l.push([w.index, w[0]]); }
  if (l.length !== 1) return null; const [i, w] = l[0], neu = `${ganz.slice(0, i)}${/^\d/u.test(m[2]) ? zahl : m[2]}${ganz.slice(i + w.length)}`.split("\u0001"); return { ...alt, kopf: neu[0], text: neu[1] || "" };
}
const BRIEF = /^(?:schick|schreib|sag|teil|gib)\S*\s.*\bnachricht\s*$/iu;
/** « nein, 4 », und zwei Zahlen stehen im Auftrag : Wily rät nicht und sagt, dass sich nichts geändert hat. */
export const nurZahl = (q) => { const r = txt(q).replace(/[\s.!]+$/u, ""), n = r.replace(/^(?:(?:nein|nee|ne|nö|doch|quatsch|falsch|sorry|korrektur|lieber|besser|sondern|ach|oh)(?![\p{L}])[\s,.:!-]*)+/iu, ""); return n !== r && /^(?:(?:auf|um|ab|bis|nur|erst|genau)\s+)*\d{1,6}(?:[.,:]\d{1,2})?$/iu.test(n); };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wortRe = (w) => new RegExp(`(^|[\\s,])${esc(w)}(?=$|[\\s,.!?])`, "iu");
const leuteVon = (welt) => (welt && welt.ma && Array.isArray(welt.ma.stamm) ? welt.ma.stamm : maVon(welt)); const orteVon = (welt) => orteIm(welt && welt.ma && Array.isArray(welt.ma.weeks) ? { data: { weeks: welt.ma.weeks } } : welt);
const alsWort = (satz, name) => [name, ...name.split(/\s+/)].find((w) => wortRe(w).test(satz)) || null;

/**
 *  @param q  ce que la personne vient de dire · @param x  la dernière entrée du fil, un ordre encore « offen »
 *  @returns `null` (rien à corriger ici) · { nein: true } (« nein, lass das ») · { satz } l'ordre corrigé, en entier
 */
export function korrigiert(q, x, { welt = null } = {}) {
  const b = x && x.befehl; if (!b || x.stand !== "offen") return null; if (DOCH_NICHT.test(ohnePunkt(q))) return { nein: true }; if (b.zusammen) return zusammenKorrigiert(q, x, { welt }); let r = ohnePunkt(datumZahlen(q)); if (!r || r.length > 200 || /\?$/u.test(r)) return null;
  let gesagt = false; for (let m = BEGINN.exec(r); m && m[0]; m = BEGINN.exec(r)) { gesagt = true; r = r.slice(m[0].length); }
  const so = /\bsondern\s+(.+)$/iu.exec(r); if (so) { gesagt = true; r = so[1]; } if (gesagt && WEG.test(r)) return { nein: true }; if (!r) return null;
  // A5 24.12 : « Und Gesa Platzhalter auch » : le même ordre, avec cette personne en plus
  const auch = /^(?:und\s+)?(.+?)\s+(?:auch|ebenfalls|genauso|auch\s+noch|bitte\s+auch)$/iu.exec(r) || /^und\s+(?:auch\s+)?(.+)$/iu.exec(r);
  if (auch && !gesagt && !b.blockiert) { const leute = leuteVon(welt), P = personenImSatz(auch[1], leute), alt0 = zerlegen((b.buero && b.buero.satz) || (x.text || "")), da = personenImSatz(alt0.kopf, leute).personen.map((p) => ({ p, w: alsWort(alt0.kopf, p.name) })).filter((e) => e.w).sort((u, v) => alt0.kopf.search(wortRe(u.w)) - alt0.kopf.search(wortRe(v.w)));
    const nur = P.personen.length === 1 && !P.mehrdeutig.length && !txt([P.personen[0].name, ...P.personen[0].name.split(/\s+/)].reduce((t, w) => t.replace(wortRe(w), "$1"), auch[1])).replace(/[,.\s]+/gu, "");
    if (nur && da.length && !da.some((e) => e.p.name === P.personen[0].name)) return { satz: fuegen({ ...alt0, kopf: alt0.kopf.replace(wortRe(da[0].w), (_, v) => `${v}${da[0].p.name} und ${P.personen[0].name}`) }) }; }
  const frage = b.blockiert ? txt(((b.pruefungen || []).filter((p) => p && !p.laeuft && /\?/u.test(txt(p.text))).at(-1) || {}).text) : ""; const dazu = !b.blockiert && !!b.auftrag && r.split(/\s+/u).length < 6 && /^(?:nur\s+|erst\s+)?(?:bis|ab|vom|am|um)\s/iu.test(r);   // A5 25.12 : « ich bin krank », dann « bis freitag » : derselbe Auftrag, genauer gesagt
  if (!gesagt && !frage && !dazu) return null;
  const alt = zerlegen((b.buero && b.buero.satz) || (x.text || "")), neu = { ...alt }; if (!alt.kopf) return null; let rest = r;
  if (gesagt && !frage) { const z = zahlSetzen(alt, r); if (z) { const satz = fuegen(z); return klein(satz) === klein(fuegen(alt)) ? null : { satz }; } }
  if (!gesagt && dazu && neu.text && BRIEF.test(neu.kopf) && !UHR.test(neu.text) && !TAG.test(neu.kopf)) { const t = new RegExp(`^um\\s+${HM}$`, "iu").test(r) ? `${r} Uhr` : r; if (!TAG.test(neu.text) || !TAG.test(t)) { neu.text = `${neu.text.replace(/[.!]+$/u, "")}, ${t}`; return { satz: fuegen(neu) }; } }   // « Schreib Enno, dass er früher kommen soll », dann « um 6 » : das gehört in den Text
  const nr = /(?:^|\s)Nummer\s+\d/u.test(frage) ? /^(?:die\s+)?(?:(?:nummer|nr\.?)\s*)?(\d{1,2})$/iu.exec(r) : null, blatt = /^Welcher\s+Scan\b/u.test(frage) && /^\S.*\.(?:pdf|jpe?g|png|heic|tiff?)$/iu.test(r);   // « Nummer 2 », ou le nom du fichier : le choix dans la liste montrée
  if (nr || blatt) { const wort = nr ? `, Nummer ${nr[1]}` : ` ${r}`, NR = /,?\s*\bNummer\s*\d{1,2}\b/iu, wo = neu.text && nr ? "text" : "kopf"; neu[wo] = `${nr ? neu[wo].replace(NR, "") : neu[wo]}${wort}`; return { satz: fuegen(neu) }; }
  const nimm = (re) => { const m = re.exec(rest); if (!m) return null; rest = `${rest.slice(0, m.index)} ${rest.slice(m.index + m[0].length)}`; return m; };
  const setz = (re, wert) => { if (re.test(neu.text)) neu.text = neu.text.replace(re, () => wert); else if (re.test(neu.kopf)) neu.kopf = neu.kopf.replace(re, () => wert); else neu.kopf = `${neu.kopf} ${wert}`; };

  const t = /^(?:(?:schreib\S*|der\s+text|text|sag\S*|die\s+nachricht)\b[^:]*):\s*(.+)$/iu.exec(rest); if (t && !gesagt && !/^(?:schreib\S*|der\s+text|text|sag\S*|die\s+nachricht)\s*:/iu.test(rest)) return null; /* « schreib Max: ich komme » ist ein neuer Auftrag */ if (t) { neu.text = txt(t[1]); return { satz: fuegen(neu) }; }
  const g = nimm(/\b(?:weil|wegen)\b.*$/iu); if (g) neu.grund = txt(g[0]);
  const e = nimm(EURO); if (e) setz(EURO, txt(e[0]));
  const z = nimm(ZEITRAUM); if (z) { if (ZEITRAUM.test(neu.kopf)) neu.kopf = neu.kopf.replace(ZEITRAUM, () => z[0]); else if (TAG.test(neu.kopf)) neu.kopf = neu.kopf.replace(TAG, (_, v) => `${v}${z[0]}`); else neu.kopf += ` ${z[0]}`; }
  const d = z ? null : nimm(TAG); if (d && FRIST.test(neu.text) && !TAG.test(neu.kopf)) neu.text = neu.text.replace(FRIST, (_, v) => `, ${v || (d[2] ? txt(d[2]) : "")} ${d[3]}`.replace(/\s{2,}/gu, " ")); else if (d) tagSetzen(neu, d);
  const s = nimm(SPANNE); if (s) { if (SPANNE.test(neu.text) || SPANNE.test(neu.kopf)) setz(SPANNE, txt(s[0])); else if (neu.text) neu.kopf += ` ${txt(s[0])}`; else neu.text = txt(s[0]); }
  const u = s ? null : nimm(UHR); if (u) { const w = /^um/iu.test(u[0]) ? txt(u[0]) : `um ${txt(u[0])}`; if (!UHR.test(neu.kopf) && UHR.test(neu.text)) neu.text = neu.text.replace(UHR, () => w); else if (UHR.test(neu.kopf)) neu.kopf = neu.kopf.replace(UHR, (alt0, i) => (/(?:^|\s)(?:auf|ab|bis|gegen)\s*$/iu.test(neu.kopf.slice(0, i)) ? w.replace(/^um\s+/iu, "") : w)); else neu.kopf += ` ${w}`; }
  const k = nimm(KW); if (k) { if (KW.test(neu.kopf)) neu.kopf = neu.kopf.replace(KW, () => txt(k[0])); else neu.kopf += ` ${/^(?:in|kw)/iu.test(k[0]) ? txt(k[0]) : `in ${txt(k[0])}`}`; }
  const leute = leuteVon(welt), P = personenImSatz(rest, leute); if (P.personen.length === 1 && !P.mehrdeutig.length) { if (!personSetzen(neu, P.personen[0].name, rest, leute, frage)) return null; for (const w of [P.personen[0].name, ...P.personen[0].name.split(/\s+/)]) rest = rest.replace(wortRe(w), "$1"); }
  const ort = orteVon(welt).find((o) => klein(rest).includes(klein(o))); if (ort) { const da = orteVon(welt).find((o) => klein(neu.kopf).includes(klein(o))); neu.kopf = da ? neu.kopf.replace(new RegExp(esc(da), "iu"), () => ort) : `${neu.kopf} in ${ort}`; rest = rest.replace(new RegExp(esc(ort), "iu"), " "); }
  let uebrig = ` ${rest.replace(/[,.;:!-]+/gu, " ")} `; for (let i = 0; i < 3; i += 1) uebrig = uebrig.replace(FUELL, "$1");
  if (uebrig.trim()) {   // une réponse libre à la question posée sur la carte : le motif, ou le texte ; sinon ce n'est pas une correction
    if (gesagt || FRAGT.test(r)) return null; if (rest !== r && !alt.text && /^was\b/iu.test(frage) && r.split(/\s+/u).length > 3) return { satz: fuegen({ ...alt, text: r }) };   // « ich war bis 18 Uhr da » : die Uhrzeit gehört zur Antwort, nicht in den Kopf des Auftrags
    if (rest !== r) return null; if (/^warum\b|\bwarum\s+möchtest\b/iu.test(frage)) { if (EIGEN.test(r) || notfallJetzt(r)) return null; neu.grund = `weil ${r.replace(/^(?:weil|denn|wegen)\s+/iu, "")}`; } else if (/^(?:was|welches\s+material)\b/iu.test(frage) && !alt.text) neu.text = r; else return null;
  }
  const satz = fuegen(neu); return klein(satz) === klein(fuegen(alt)) ? null : { satz };
}
function tagSetzen(neu, d) {
  const vor = klein(d[2] || ""), tag = d[3]; const P = new RegExp(`(\\bvo[nm]\\s+)(${TAGWORT})(\\s+bis\\s+(?:zum\\s+)?)(${TAGWORT})`, "iu");
  if (P.test(neu.kopf)) { neu.kopf = neu.kopf.replace(P, (_, a, v, m, b) => (/^bis/.test(vor) ? `${a}${v}${m}${tag}` : /^(?:ab|vo[nm])/.test(vor) ? `${a}${tag}${m}${b}` : mitAm(tag))); return; }
  const da = TAG.exec(neu.kopf), alsBis = da && /^bis/iu.test(da[2] || "");   // A5 25.12 : « krank heute », dann « bis Sonntag » ; « Urlaub bis 6.1. », dann « ab Montag » : daraus wird ein Zeitraum
  if (da && (alsBis ? /^(?:ab|vo[nm])/ : /^bis/).test(vor)) { neu.kopf = neu.kopf.replace(TAG, (_, r) => `${r}${alsBis ? `von ${tag} bis ${da[3]}` : `von ${da[3]} bis ${tag}`}`); return; }
  if (TAG.test(neu.kopf)) { neu.kopf = neu.kopf.replace(TAG, (_, r, a) => { const bis = /^bis/iu.test(a || ""); return `${r}${bis ? `bis ${tag}` : /^bis/.test(vor) ? `${txt(a || "")} ${tag}`.trim() : mitAm(tag)}`; }); return; }
  neu.kopf += ` ${/^(?:bis|ab)/.test(vor) ? `${txt(vor)} ${tag}` : mitAm(tag)}`;
}
function personSetzen(neu, name, rest, leute, frage) {
  const da = personenImSatz(neu.kopf, leute); if (da.personen.length > 1) return false;
  if (da.personen.length === 1 || da.mehrdeutig.length) { const w = da.personen.length ? alsWort(neu.kopf, da.personen[0].name) : da.mehrdeutig.find((m) => wortRe(m).test(neu.kopf)); if (!w) return false; neu.kopf = neu.kopf.replace(wortRe(w), (_, v) => `${v}${name}`); return true; }
  const v = (new RegExp(`\\b(mit|für|an|bei|von)\\s+${esc(name.split(/\s+/)[0])}`, "iu").exec(rest) || [])[1] || (/\bmit\s+wem\b/iu.test(frage) ? "mit" : /\b(?:an\s+wen|wem)\b/iu.test(frage) ? "an" : "für"); neu.kopf += ` ${klein(v)} ${name}`; return true;
}

/** « KW 52 », « nein, am Mittwoch » : la correction va à l'ordre qui demande, sinon au premier qui la comprend. */
function zusammenKorrigiert(q, x, z) {
  const b = x.befehl, l = b.zusammen, wer = b.frageTeil >= 0 ? [b.frageTeil] : l.map((_, i) => i);
  for (const i of wer) { const t = l[i]; if (!t.befehl && !t.gelesen) continue; const r = korrigiert(q, { ...x, text: t.satz, befehl: t.gelesen || t.befehl }, z); if (r && r.nein) return r; if (r && r.satz) return { satz: l.map((y, j) => (j === i ? r.satz : y.satz).replace(/[\s.!]+$/u, "")).join(". Dann ") }; }
  return null;
}

// ---- plusieurs ordres dans une phrase -------------------------------------------------------------------
/** Un écran à ouvrir et un ordre qui attend son « Ja » : l'écran passe devant et n'emporte personne ; la carte reste sous les yeux, « ja » la touche. */
const SCHIRM = /^(?:bitte\s+|dann\s+|(?:josan|w[iy]l+(?:[iy]e?|ey)),?\s+)*(?:öffne|oeffne|zeig|geh)\S*(?![\p{L}])/iu;
export const teileOrdnen = (l) => { const s = l.filter((t) => SCHIRM.test(t)); return s.length && s.length < l.length ? { l: [...s, ...l.filter((t) => !SCHIRM.test(t))], bleib: true } : { l, bleib: false }; };
const TUN = /^(?:bitte\s+|dann\s+|(?:josan|w[iy]l+(?:[iy]e?|ey)),?\s+)*(?:(?:schick|send|schreib|sag|gib|teil|informier|meld|beantrag|bestätig|trag|erinner|weis|erstell|mach|leg|plan|verschieb|tausch|such|find|öffne|oeffne|zeig|druck|exportier|lad|lies|prüf|genehmig|lehn|ordne|setz|nimm|stell|stornier|kopier|duplizier|füll|buch|frag|forder|fordr|start|schließ|sperr|berechn|rechn|übersetz|bereit|vergib|verteil|vergleich|halt|änder|versetz|pack|streich|verlänger|ersetz)\S*|ich\s+(?:brauche|bin|möchte|will|komme|muss)|mein\S*)(?![\p{L}])/iu;
const LOS = "(?:(?:und|dann|danach|außerdem|anschließend|bitte)\\s+)", STARK = new RegExp(`\\p{L}{2,}[)“"]?[.!;]\\s+${LOS}*|\\d+[.!;]\\s+${LOS}+|,?\\s+und\\s+(?:dann|danach|außerdem|anschließend)\\s+`, "giu"), WEICH = new RegExp(`${STARK.source}|,?\\s+und\\s+|,\\s+(?:dann|danach)\\s+`, "giu");
/** « sag ihm Bescheid » sans texte : le texte vient de l'ordre d'avant. */
export const BESCHEID = /^(?:bitte\s+|dann\s+)*(?:sag|gib)\S*\s+(?:bitte\s+)?(?:(ihnen|beiden|den\s+beiden|allen\s+beiden)|(.+?))\s+(?:bitte\s+|auch\s+|noch\s+)*bescheid[\s.!]*$/iu;
export const istBescheid = (s) => BESCHEID.test(txt(s));
/** « Setz Kira am Dienstag nach Testdorf und nimm Joris raus » : ohne eigenen Tag gilt für raus und rein der Tag davor (A1). */
const TAG_IN = new RegExp(`(?:^|\\s)(${TAGWORT})(?=$|[\\s,.!])`, "iu"), RAUS_REIN = /^(?:nimm|hol|setz|pack|plan|trag|mach|gib)\S*\s[^:]*\s(raus|heraus|rein|runter|weg|frei|ein)[\s.!]*$/iu;
const tagMit = (l, r) => { const t = RAUS_REIN.test(r) && !TAG_IN.test(r) ? TAG_IN.exec(l) : null; return t ? r.replace(/\s(raus|heraus|rein|runter|weg|frei|ein)[\s.!]*$/iu, (_, w) => ` ${/^(?:heute|morgen|übermorgen)$/iu.test(t[1]) ? "" : "am "}${t[1]} ${w}`) : r; };
/** Un ordre, puis un autre. Après « : » le texte appartient au message : seule une vraie fin (« . Dann … », « und dann … ») l'arrête. `null` : une seule phrase. */
export function teileOrdre(q, istOrdre, welt = null) {
  const s = txt(q); if (s.length > (/^(?:Verschiebe|Zieh) [^:]+\. Dann (?:verschiebe|zieh) /u.test(s) ? 1800 : 600) || /\?\s*$/u.test(s) || !TUN.test(s) || ersatzFragen(s) || (welt && planAlltag(s, { welt }))) return null;   /* A1 25.12 : « sag … ab und schick die Leute nach … » : der Plan liest den ganzen Satz (voll1224/planAlltag1225.js) */ const c = s.search(/:\s/u);
  if (gehoertZusammen(s, welt)) return null;   // SMART-1 26.12 (smart1Ganz1226.js) : seine Frage nennt schon beide Teile
  for (const m of s.matchAll(WEICH)) {
    const wort = /^[\p{L}\d]/u.test(m[0]) ? /^[\p{L}\d]+[)“"]?/u.exec(m[0])[0].length : 0, l = txt(s.slice(0, m.index + wort)); let r = txt(s.slice(m.index + m[0].length)); if (c >= 0 && m.index > c && !/und\s+(?:dann|danach|außerdem|anschließend)|[.!;]\s+(?:und|dann|danach|außerdem|anschließend)\s/iu.test(m[0])) continue;
    if (!TUN.test(l) || !TUN.test(r) || !istOrdre(l) || (/\bersatz\b/iu.test(l) && /^(?:plan|setz|trag|teil)\S*\s+(?:ihn|ihm|sie|den|die)\b.*\b(?:ein|rein)[\s.!]*$/iu.test(r))) continue; const p = personenImSatz(l.split(/:\s/u)[0], leuteVon(welt)), kopf = r.split(/:\s/u)[0]; if (p.personen.length === 1 && /\b(?:ihn|ihm|ihr)\b/iu.test(kopf)) r = r.replace(/\b(?:ihn|ihm|ihr)\b/iu, () => p.personen[0].name);
    r = tagMit(l, r); const mehr = teileOrdre(r, istOrdre, welt) || (istOrdre(r) || istBescheid(r) ? [r] : null); if (mehr) return [l, ...mehr];
  }
  return null;
}
