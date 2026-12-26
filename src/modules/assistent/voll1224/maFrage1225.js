// ============================================================
//  GEBROCHENES DEUTSCH IN DER APP DES MITARBEITERS (MA-3, 25.12.2026, Prüfung von Z0 auf Zug 43) : « mit wem ich arbeite dienstag », « meine krankenschein
//  ist angekommen bei euch ja », « will urlaub von acht februar bis neunzehn februar ». Zuerst das THEMA, dann der TAG ; die Wortstellung zählt nicht.
//  Ergebnis : derselbe Wunsch in einem Satz, den die App schon kann ({ satz }), oder eine ehrliche Antwort ({ f }), wenn die App es nicht weiß.
//  PUR : hier wird nichts gelesen und nichts geschrieben. `null` : der bisherige Weg.
// ============================================================
import { euroGesagt } from "../../../lib/format.js";
import { txt, tagLesen } from "../handelnBueroHilfe.js"; import { berlinTag, anzeigeTag, berlinTagPlus, isoDay } from "../../../lib/dates.js"; import { meineSchichten } from "../meineSchichten1225.js"; import { wagenIm } from "./maMundart1225.js"; import { BRIEF } from "./teamleiter1225.js"; import { maWendung } from "./maWendung1225.js"; import { arbzgArbeitsMinuten } from "../../../lib/pauseRegel.js";

const EINER = { ein: 1, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19, zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90, hundert: 100, zweihundert: 200, dreihundert: 300, vierhundert: 400, fünfhundert: 500, sechshundert: 600, tausend: 1000 };
for (const [z, n] of Object.entries({ zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 })) for (const [e, m] of Object.entries({ ein: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 })) EINER[`${e}und${z}`] = n + m;
const ORDNUNG = { erste: 1, dritte: 3, siebte: 7, achte: 8 };
const W = Object.keys(EINER).sort((a, b) => b.length - a.length).join("|");
const MONATE = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], MON = MONATE.join("|");
/** « acht », « achten », « neunzehnte », « 8. » → 8 ; sonst null. */
export function zahlWert(w) {
  const s = txt(w).toLowerCase().replace(/ss/gu, "ß").replace(/\.$/u, ""); if (/^\d+$/u.test(s)) return Number(s); if (EINER[s]) return EINER[s];
  const o = s.replace(/(?:ste|te|e)[nrms]?$/u, ""), voll = s.replace(/[nrms]$/u, ""); return ORDNUNG[voll] || EINER[o] || EINER[s.replace(/ten?r?$/u, "")] || EINER[s.replace(/sten?r?$/u, "")] || null;
}
const T = "(\\p{L}{3,}|\\d{1,2}\\.?)";
/** Tage in Worten : « vierte und fünfte januar » → « 4.1. bis 5.1. », « acht februar bis neunzehn februar » → « 8.2. bis 19.2. ». Uhrzeiten und Beträge bleiben stehen. */
export function tageWorte(roh) {
  const mo = (m) => MONATE.indexOf(m.toLowerCase()) + 1, gut = (n) => n && n >= 1 && n <= 31; let s = txt(roh);
  s = s.replace(new RegExp(`(^|\\s)(${MON})\\s+${T}\\s+(?:bis|-)\\s+(?:zum\\s+)?${T}(?=$|[\\s,.])`, "giu"), (g, v, m, a, b) => { const x = zahlWert(a), y = zahlWert(b); return gut(x) && gut(y) && y > x ? `${v}${x}.${mo(m)}. bis ${y}.${mo(m)}.` : g; });
  s = s.replace(new RegExp(`(^|\\s)${T}\\s+(${MON})\\s+bis\\s+(?:zum\\s+)?${T}(?=$|[\\s,.])(?!\\s*(?:uhr|${MON}))`, "giu"), (g, v, a, m, b) => { const x = zahlWert(a), y = zahlWert(b); return gut(x) && gut(y) && y > x ? `${v}${x}.${mo(m)}. bis ${y}.${mo(m)}.` : g; });   // Z0 25.12 : « elf januar bis fünfzehn »
  s = s.replace(new RegExp(`(^|\\s)${T}\\s+(und|bis)\\s+(?:zum\\s+)?${T}\\s+(${MON})(?![\\p{L}])`, "giu"), (g, v, a, w, b, m) => { const x = zahlWert(a), y = zahlWert(b); return gut(x) && gut(y) && (w.toLowerCase() === "bis" ? y > x : y === x + 1) ? `${v}${x}.${mo(m)}. bis ${y}.${mo(m)}.` : g; });
  return s.replace(new RegExp(`(^|\\s)${T}\\s+(${MON})(?![\\p{L}])`, "giu"), (g, v, a, m) => { const x = zahlWert(a); return gut(x) ? `${v}${x}.${mo(m)}.` : g; });
}
const ZW = `(?:${W}|\\d{1,2})`;
/** Die Uhrzeit ohne « Uhr » : « vierzehn dreißig » → « 14:30 », « halb fünf » → « 16:30 » bleibt dem Leser der Stunden. */
const uhrPaar = (s) => s.replace(new RegExp(`(^|\\s)(${ZW})\\s+(dreißig|fünfzehn|fünfundvierzig|zehn|zwanzig|vierzig|fünfzig)(?=$|[\\s,.])`, "giu"), (g, v, h, m) => { const x = zahlWert(h), y = zahlWert(m); return x <= 24 && y < 60 ? `${v}${x}:${String(y).padStart(2, "0")}` : g; });
const geld = (s) => { const m = new RegExp(`(?:^|\\s)(${W}|\\d{1,4}(?:[.,]\\d{1,2})?)\\s*(?:€|euro)(?:\\s+(${W}|\\d{2})(?:\\s*cent)?(?=$|[\\s,.]))?`, "iu").exec(s); if (!m) return null; const a = /^\d/u.test(m[1]) ? m[1] : zahlWert(m[1]), c = m[2] ? zahlWert(m[2]) : null; return c && c < 100 && !/[.,]/u.test(String(a)) ? `${a},${String(c).padStart(2, "0")}` : String(a); };
const gross = (s) => { const t = txt(s).replace(/[\s,.!?]+$/u, ""); return t ? `${t[0].toUpperCase()}${t.slice(1)}` : ""; };
const NAME = { mo: "Montag", di: "Dienstag", mi: "Mittwoch", do: "Donnerstag", fr: "Freitag", sa: "Samstag", so: "Sonntag" };
/** Der gemeinte Tag, so wie ihn die Fragen verstehen : « am Dienstag », « morgen », « nächste Woche » ; "" : keiner gesagt. */
export function tagGesagt(s) {
  const w = /\b(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?![\p{L}])/iu.exec(s); if (w) return `am ${NAME[w[1].slice(0, 2).toLowerCase()]}`;
  const d = /\b(\d{1,2}\.\d{1,2}\.)/u.exec(s); if (d) return `am ${d[1]}`; if (/(?:\b|\B(?=[äöüÄÖÜ]))übermorgen\b/iu.test(s) || /(?:^|\s)übermorgen/iu.test(s)) return "übermorgen"; if (/\bmorgen\b/iu.test(s) && !/\bheute\s+morgen\b/iu.test(s)) return "morgen";
  if (/\bnächste\S*\s+woche\b|(?:^|\s)nächste\S*\s+woche/iu.test(s)) return "nächste Woche"; if (/\bheute\b|\bjetzt\b/iu.test(s)) return "heute"; if (/\bdiese\S*\s+woche\b/iu.test(s)) return "diese Woche"; return "";
}
const BUERO = (q, wort = "Ja, Büro fragen") => ({ frage: "Soll ich das Büro fragen?", chips: [{ text: wort, frage: `Mein Anliegen: ${gross(q)}` }] });
const orteVon = (M) => [...new Set(((M && M.weeks) || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => [...((b && b.titles) || []), b && b.baustelle])).map(txt).filter((x) => x.length > 2))];
const KEIN_ORT = /^(?:der|die|das|dem|den|meine\S*|unsere\S*|einer|hier|da|dort|heute|morgen|uns|mir|euch|baustelle|arbeit|plan|team|büro|aufsicht|chef|sakra|bitte|woche|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|der\s.*)$/iu;
/** Ein Ort, den der Satz nennt und der nicht im eigenen Plan steht. */
function fremderOrt(s, M) { const m = /\b(?:baustelle|in|von|bei)\s+(\p{L}{5,})(?=$|[\s,.?!])/giu, eigene = orteVon(M).map((x) => x.toLowerCase()); if (!eigene.length) return null; for (const [, w] of s.replace(/\b(?:der\s+|die\s+|meine[rn]?\s+)?baustelle\s+(?=\p{L}{5})/giu, "").matchAll(m)) if (!KEIN_ORT.test(w) && /(?:heim|hausen|stadt|dorf|burg|berg|ingen|furt|tal|feld|bach|bahnhof|au|ow|itz|brück|münster|kirchen)$/iu.test(w) && !eigene.some((x) => x.includes(w.toLowerCase()))) return gross(w); return null; }
const HAUS = "zimmer|pension|wohnung|unterkunft|hotel|bad|dusche|küche", ARZT = "krankenschein|krankschein|krankmeldung|attest|au|doktor\\s*-?\\s*papier|arzt\\s*-?\\s*papier|papier\\s+(?:von|vom)\\s+(?:arzt|doktor)|foto\\s+(?:von|vom)\\s+(?:arzt|doktor)";
const re = (q) => new RegExp(q, "iu"), SCHEIN = re(`(?:^|\\s)(?:${ARZT})(?![\\p{L}])`);

/** Der Kollege, den der Satz beim Vornamen nennt, auch klein geschrieben ; nie die Person selbst. */
const kollegeIm = (s, M) => { const l = ((M && M.stamm) || []).filter((m) => m && txt(m.name) && txt(m.id) !== txt(M.maId) && txt(m.name) !== txt(M.name)), w = s.toLowerCase().split(/[^\p{L}]+/u); const da = l.filter((m) => { const v = txt(m.name).toLowerCase().split(/\s+/u)[0]; return v.length > 2 && w.includes(v); }); const vor = new Set(da.map((m) => txt(m.name).split(/\s+/u)[0])); return vor.size === 1 ? { vor: [...vor][0], name: da.length === 1 ? txt(da[0].name) : [...vor][0] } : null; };
/** Feste Tage mit Namen, wenn es um Arbeit oder frei geht : « Silvester » → « am 31.12. ». */
const FEST = [["silvester(?:tag)?", "31.12."], ["neujahr(?:stag)?", "1.1."], ["heiligabend", "24.12."], ["heilig\\s*abend", "24.12."], ["nikolaus", "6.12."]];
const schichtenAm = (M, iso) => (meineSchichten((M && M.weeks) || [], { name: M && M.name, maId: M && M.maId }) || []).filter((x) => isoDay(x.datum) === iso);
/** Gebrochen oder mundartlich, mit dem ganzen Inhalt : zuerst das Thema, dann was die Person dazu gesagt hat (Z0, 25.12., zweite Prüfung). Nichts Gesagtes geht still verloren. */
function maThema(q, { M, jetzt }) {
  const s = tageWorte(q.replace(/\s+/gu, " ")), hat = (x) => re(x).test(s), t = tagGesagt(s), frag = hat("\\?|\\b(?:wann|wo|wer|wen|wem|wie|was|warum|wieso|welche\\S*|wie\\s*viel\\S*)\\b"), wer = kollegeIm(s, M), worte = gross(q);
  if (hat("\\bmitfahr\\S*|\\bfahr\\S*\\b.*\\bmit\\b") && hat("\\b(?:bei|mit)\\s+wem\\b")) return { satz: `Mit wem fahre ich ${t || "heute"}?` };   // Z0 25.12 : « mitfahrn bei wem heid » ist eine Frage, nie die Zusage
  // Tausch und Nachricht an einen Kollegen, den der Satz nennt
  if (wer && hat("\\btausch\\S*") && !frag && !hat("\\b(?:nehme?|annehm\\S*|angenommen|einverstanden|ablehn\\S*|lehne|ausgemacht|abgemacht|abgesprochen|sag\\s+ja|will\\s+mit\\s+mir|möchte\\s+mit\\s+mir)\\b")) return { satz: `Ich möchte die Schicht${t ? ` ${t}` : ""} mit ${wer.name} tauschen` };
  const an0 = wer ? /^(\p{L}+)\s+(?:bitte\s+)?(?:schreiben|sagen|bescheid\s+(?:sagen|geben)),?\s+(?:dass\s+)?(.{4,})$/iu.exec(q) : null;
  const an = wer && !/:\s/u.test(q) && !hat("\\bbescheid\\b") ? /^(?:bitte\s+)?(?:schreib|sag|frag|richt)\S*\s+(?:(?:bitte|mal|dem|der|den|am|an|em)\s+)*(\p{L}+)[\s,]+(.{4,})$/iu.exec(q) : null;
  if (an && an[1].toLowerCase() === wer.vor.toLowerCase() && !/^(?:und|oder|von|vom|ob|wann|wo|was|wie)\b/iu.test(an[2])) return { satz: `Schreib ${wer.vor}: ${gross(an[2].replace(/^dass\s+/iu, ""))}` };
  if (an0 && !/:\s/u.test(q) && an0[1].toLowerCase() === (wer ? wer.vor.toLowerCase() : "")) return { satz: `Schreib ${wer.vor}: ${gross(an0[2].replace(/^dass\s+/iu, ""))}` };
  // « sag dem fuhrpark … » : seine App schreibt nur ans Büro, dort liest es die richtige Abteilung
  const br = BRIEF.exec(q); if (br && br[2].trim().length > 3 && !/^(?:einsatzleitung|disposition|dispo|büro)$/iu.test(br[1])) return { satz: `Schreib der Disposition: Für ${/^(?:fuhrpark|lager|qual\S*|qm)$/iu.test(br[1]) ? (/^(?:fuhrpark)$/iu.test(br[1]) ? "den" : "das") : "die"} ${/^qm$/iu.test(br[1]) ? "QM" : gross(br[1])}, ${br[2].trim()}` };
  // kurze Wendungen der Baustelle
  const uz = new RegExp(`bis\\s+(?:um\\s+)?(halb\\s+)?(${ZW})(?::(\\d\\d))?\\s*uhr`, "iu").exec(s), std = uz ? zahlWert(uz[2]) : null, wen = maWendung(s, { tag: t || (hat("\\bgestern\\b") ? "gestern" : ""), uhr: std == null ? null : uz[1] ? `${std - 1}:30` : `${std}${uz[3] ? `:${uz[3]}` : ""}`, kollege: wer && wer.vor, worte });
  if (wen && wen.wo) return { f: { kopf: "Wo das Auto gerade steht, zeigt deine App nicht.", mehr: ["Der Treffpunkt und der Fahrer stehen in deiner Schicht."], frage: "Was möchtest du wissen?", chips: [{ text: "Welches Auto habe ich?", frage: "Welches Auto habe ich heute?" }, { text: "Wo ist der Treffpunkt?", frage: "Wo ist der Treffpunkt?" }] } };
  if (wen && wen.sorry) return { f: { kopf: "Entschuldigung. Sag es bitte noch einmal, kurz und in einem Satz.", mehr: ["Zum Beispiel: Ich bin krank. Oder: Wo arbeite ich morgen?"], frage: "Oder soll das Büro dich anrufen?", chips: [{ text: "Büro soll mich anrufen", frage: "Schreib der Disposition: Bitte ruft mich an" }] } };
  if (wen && wen.unfallAuto) return { f: { kopf: "Ist jemand verletzt? Dann zuerst helfen und 112 anrufen.", frage: "Was möchtest du melden?", chips: [{ text: "Jemand ist verletzt", frage: "Arbeitsunfall melden" }, { text: "Nur Schaden am Auto", frage: "Panne am Auto: Unfall, Schaden am Auto" }] } };
  if (wen && wen.sprache) return { f: { kopf: "Du kannst mit mir in deiner Sprache reden. Ich antworte auf Deutsch.", mehr: ["Sag oder schreib deine Frage einfach so, wie du sprichst."] } };
  if (wen) return { satz: wen };
  // was anderen gehört
  if ((wer || hat("\\b(?:er|sie|kollege\\S*|andere\\S*)\\b")) && hat("\\b(?:verdien\\S*|stundenlohn|gehalt)\\b") && !/^(?:ich|mein)\b/iu.test(s)) return { f: { kopf: "Was andere verdienen, kann ich dir nicht sagen.", mehr: ["Das sieht nur die Lohnbuchhaltung. Deinen eigenen Lohn findest du in deiner Lohnabrechnung, im Profil."] } };
  if (wer && hat("\\burlaub\\S*") && hat("\\b(?:ok|okay|ja|genehmig\\S*|annehmen|freigeben|erlaub\\S*)\\b") && !hat("\\bmein\\S*\\s+urlaub")) return { f: { kopf: "Über den Urlaub von anderen entscheidet das Büro (Verwaltung).", mehr: ["Du kannst nur deine eigenen Anträge stellen."], ...BUERO(q, "Ja, dem Büro sagen") } };
  if (hat("\\b(?:kunde|kunden|firma)\\b") && hat("\\b(?:zahlen|zahlt|schuldet|schulden|rechnung\\S*|forderung\\S*)\\b") && !hat("\\b(?:unterschr\\S*|tank\\S*|mir|mich)\\b(?!\\s+(?:halt|mal|was))")) return { f: { kopf: "Rechnungen und Geld der Firma stehen nicht in deiner App.", mehr: ["Das weiß die Geschäftsführung im Büro."], ...BUERO(q) } };
  // Geld vorher, mit dem Grund
  if (geld(s) && hat("\\b(?:vorher|voraus|vorab|vorschuss|abschlag)\\b") && !hat("\\b(?:abgezogen|zurück|warum|wann|genehmigt)\\b")) { const g = /,\s*(?:weil\s+|für\s+)?([^,]{4,})$/iu.exec(q); return { satz: `Ich brauche einen Vorschuss von ${euroGesagt(geld(s))}${g && !/lohn|vorher|voraus|bitte|euro/iu.test(g[1]) ? `: ${gross(g[1])}` : ""}` }; }
  // Auto : der genannte Wagen und was er hat
  if ((wagenIm(s) || (s.split(/\s+/u).length > 5 && hat("\\b(?:auto|wagen|bus|kombi|transporter)\\b"))) && !frag && !/^(?:am\s+auto|problem|schreib)\b/iu.test(s) && hat("\\b(?:geräusch\\S*|quietsch\\S*|klapper\\S*|platten|platt|reifen|bremse\\S*|beule|kratzer|spiegel|scheibe|springt\\s+nicht|qualmt|raucht|stinkt|verliert|leuchtet|warnlampe|kupplung|motor|batterie)\\b") && !hat("\\b(?:gewechselt|repariert|neue\\s+reifen|sauber)\\b")) return { satz: `Am Auto ist ein Schaden: ${worte}` };
  if (wagenIm(s) && hat("\\b(?:dreckig|schmutzig|voll\\s+müll)\\b")) return { satz: `Am Auto ist ein Schaden: ${worte}` };
  if (hat("\\btrag\\S*\\s+mich\\b.*\\bfahrer\\b|\\bplätze?\\s+frei\\b") && !frag) return { satz: `Schreib der Disposition: ${worte}` };
  if (hat("\\btankstelle\\S*") && (frag || hat("\\bnächste\\b"))) return { f: { kopf: "Tankstellen in der Nähe zeigt die App nicht.", mehr: ["Such im Handy in deiner Karten-App nach „Tankstelle“. Ob die Tankkarte dort geht, weiß der Fuhrpark."], ...BUERO(q) } };
  // Nummern
  if (hat("\\b(?:telefon\\S*|nummer|anrufen)\\b") && hat("\\b(?:büro|disposition|dispo|verwaltung)\\b") && (frag || hat("\\b(?:finde?n?|brauche?|bitte|habe)\\b")) && !hat("\\b(?:neue?|geändert|mich\\s+anrufen)\\b") && !/^schreib\b/iu.test(s)) return { f: { kopf: "Eine Nummer vom Büro steht nicht in deiner App.", mehr: ["Du kannst dem Büro hier schreiben. Im Notfall 112."], frage: "Was möchtest du tun?", chips: [{ text: "Büro soll mich anrufen", frage: "Schreib der Disposition: Bitte ruft mich an" }, { text: "Wen kann ich anrufen?", frage: "Wen kann ich anrufen?" }] } };
  const nr = /(\+?\d[\d\s/-]{6,}\d)/u.exec(s); if (hat("\\bneue?\\s+(?:handy|telefon|mobil)?\\s*-?\\s*nummer\\b") && nr) return { satz: `Meine neue Telefonnummer ist ${nr[1].trim()}` };
  // stumm ab einer Uhrzeit : die App kann nur jetzt ein und aus
  if (hat("\\b(?:benachrichtigung\\S*|stumm|nicht\\s+stören|leise|push)\\b") && hat("\\b(?:\\d{1,2}(?::\\d\\d)?|\\p{L}+)\\s*uhr\\b") && !/^erinner/iu.test(s)) { const u = re(`(${ZW})(?::(\\d\\d))?\\s*uhr`).exec(s), h = u ? zahlWert(u[1]) : null; return { f: { kopf: "Eine feste Ruhezeit mit Uhrzeit gibt es in der App nicht.", mehr: ["Ich kann dein Telefon nur jetzt stumm schalten. Es bleibt still, bis du es wieder einschaltest."], frage: "Was möchtest du?", chips: [{ text: "Jetzt stumm schalten", frage: "Schalte die Benachrichtigungen stumm" }, ...(h ? [{ text: `Um ${h} Uhr erinnern`, frage: `Erinnere mich heute um ${h} Uhr: Benachrichtigungen ausschalten` }] : [])] } }; }
  if (hat("\\bschrift\\S*|\\bbuchstaben\\b") && hat("\\b(?:größer|kleiner|groß|klein)\\b")) return { satz: `Schrift ${hat("\\bklein(?:er)?\\b") ? "kleiner" : "größer"}` };
  // Schutzkleidung mit Größe : Größe und Grund gehören in das Anliegen
  if (!/^ich\s+brauche\s/iu.test(s) && hat("\\S*(?:weste|jacke|hose|schuhe?|stiefel|helm|handschuhe?)\\b") && hat("\\b(?:x{1,3}l|xs|größe|zu\\s+(?:klein|groß|eng|weit)|nummer\\s+\\d+)\\b") && !frag && hat("\\b(?:brauch\\S*|bestell\\S*|will|möchte|bitte|neue\\S*)\\b")) return { satz: `Mein Anliegen: ${worte}` };
  // krank, mit mehr Worten : eine Krankmeldung, kein Brief
  if (hat("\\bkrank\\b") && !frag && !SCHEIN.test(s) && !wer && !hat("\\b(?:kind|frau|mann|kollege\\S*|sohn|tochter|mutter|vater|nicht\\s+krank|war|wieder|gesund|bis|vom)\\b") && !/^ich\s+bin\s+(?:morgen\s+|heute\s+)?krank$/iu.test(s) && hat("\\b(?:ich|bin)\\b") && hat("\\b(?:nicht|nix)\\s+(?:komm\\S*|arbeit\\S*)|\\bbüro\\b|\\b(?:bauch|fieber|kopf|rücken|erkält\\S*)\\b")) return { satz: t === "morgen" ? "Ich bin morgen krank" : t && t !== "heute" && !/woche/iu.test(t) ? `Ich bin krank ab ${t.replace(/^am\s+/u, "")}` : "Ich bin krank" };
  // Urlaub
  if (!/^wie\s*viele?\s+urlaub\S*\s+hab\S*\s+ich(?:\s+noch)?\W*$/iu.test(s) && hat("\\burlaub\\S*") && hat("(?:\\b|\\B(?=[äöüÄÖÜ]))(?:noch\\s+da|übrig|rest|alles\\s+weg|aufgebraucht|wie\\s*viele?)\\b") && !hat("\\b(?:zurück\\S*|storn\\S*|genehmigt|ab|vom)\\b") && !wer) return { satz: "Wie viele Urlaubstage habe ich noch?" };
  if (hat("\\burlaub\\S*") && hat("\\b(?:angenommen|genehmigt|bestätigt|abgelehnt|durch)\\b") && (frag || hat("^(?:hat|ist|wurde|haben)\\b|\\boder\\b")) && !wer) { const m = re(`(${MON})`).exec(s); return { satz: `Ist mein Urlaub${m ? ` im ${gross(m[1])}` : ""} genehmigt?` }; }
  const zr = /\b(\d{1,2}\.\d{1,2}\.)\s+bis\s+(\d{1,2}\.\d{1,2}\.)/u.exec(s); if (zr && hat("\\burlaub\\S*") && s !== q && !frag && !hat("\\b(?:zurück\\S*|weg|storn\\S*|versch\\S*|statt|nicht|absag\\S*)\\b")) return { satz: `Ich möchte Urlaub vom ${zr[1]} bis ${zr[2]}` };
  // 26.12 (ZWILLING-SMART-4), so fragt und schreibt eine Kolonne : der Tagesbericht ist ein Bericht der Büro-Konten ; ob andere bestätigt haben, liest dieses Konto nicht
  if (hat("\\btagesberichte?\\b") && !/^(?:schreib|sag|frag)/iu.test(s)) return { f: { kopf: `Einen Tagesbericht gibt es in deiner App nicht${hat("\\bgestern\\b") ? ", auch nicht für gestern" : t ? `, auch nicht für ${t.replace(/^am\s+/iu, "")}` : ""}.`, mehr: ["Du meldest deine Stunden und gibst den Leistungsnachweis ab."], frage: "Was möchtest du?", chips: [{ text: "Meine Stunden", frage: "Wie viele Stunden habe ich diesen Monat?" }, { text: "Leistungsnachweis", frage: "Wo gebe ich den Leistungsnachweis ab?" }] } };
  if (/^(?:sind|haben|hat|wer|wie\s*viele)\s/iu.test(s) && hat("\\b(?:bestätigt|zugesagt)\\b") && hat("\\b(?:alle|jeder|team|kolonne|leute|kollegen|wer|wie\\s*viele)\\b") && !hat("\\b(?:schicht\\S*|urlaub\\S*|antrag|anträge|ich)\\b")) return { f: { kopf: "Ob deine Kollegen bestätigt haben, steht nicht in deiner App.", mehr: ["Das sieht das Büro."], ...BUERO(q) } };
  if (re("^(?:habe?|hab)\\s+ich\\s.*\\b(?:schon\\s+)?(?:was|etwas)\\s+vor\\b").test(s) && t && !hat("\\burlaub\\S*")) return { satz: `Arbeite ich ${t}?` };
  if (re("^wer\\s+(?:kommt|arbeitet|ist)\\s.*\\b(?:mit|dabei)$").test(s.replace(/[?.!\s]+$/u, "")) && t && hat("\\b(?:denn|alles)\\b") && !hat("\\b(?:auto|bus|fahr\\S*)\\b")) return { satz: `Mit wem arbeite ich ${t}?` };
  if (re("^hab\\p{L}*\\s+wir\\s.*\\bfrei\\b").test(s) && t && !hat("\\burlaub\\S*")) return { satz: `Arbeite ich ${t}?` };
  { const b = re("^wir\\s+(?:brauchen|bräuchten)\\s+(?:hier\\s+|bitte\\s+|noch\\s+)*(\\d{1,4}\\s+(?!leute|mann|personen|fahrer|sakras?|sipos?|autos?|zimmer|betten|stunden|minuten|tage)\\p{L}.*)$").exec(q.replace(/[?.!\s]+$/u, "")); if (b) return { satz: `Uns fehlen noch ${b[1]}` }; }
  // Arbeit an einem Tag, der einen Namen hat
  const fest = FEST.find(([w]) => hat(`\\b${w}\\b`)); if (fest && hat("\\b(?:arbeit\\S*|frei|schicht|dienst|eingeteilt|dran)\\b") && !hat("\\b(?:urlaub|zuschl\\S*|geld|möchte|will)\\b")) return { satz: `Was arbeite ich am ${fest[1]}?` };
  // Unterkunft, Treffpunkt
  if (hat("(?:\\b|\\B(?=[äöüÄÖÜ]))(?:schlafe?n?|übernacht\\S*)\\b") && (frag || hat("\\badresse\\b"))) return { satz: `Wo schlafe ich ${t || "heute"}?` };
  if (hat("\\btreffpunk\\S*|\\btreffen\\b") && hat("\\bnächste\\S*\\s+(?:schicht|arbeit|dienst)\\b") && !/^schreib/iu.test(s)) return { satz: "Wo ist der Treffpunkt?" };
  // Leistungsnachweis : der gesagte Tag, der gesagte Ort
  if (hat("\\b(?:leistungsnachweis\\S*|ln)\\b")) {
    const g = hat("\\bgestern\\b") ? "gestern" : /^am\s/u.test(t) ? t : ""; if (g && (frag || hat("^(?:ist|sind|wurde|hat|habe?)\\b|\\bschon\\b"))) return { satz: `Welche Leistungsnachweise fehlen ${g}?` };
    const iso = berlinTag(jetzt), heute = schichtenAm(M, iso).map((x) => x.baustelle), sagt = fremderOrt(s, M) || orteVon(M).find((o) => o.length > 4 && s.toLowerCase().includes(o.toLowerCase().split(/\s+/u)[0]) && o.split(/\s+/u)[0].length > 4);
    if (sagt && heute.length && !frag && !g && !heute.some((h) => h.toLowerCase().includes(sagt.toLowerCase().split(/\s+/u)[0]))) return { f: { kopf: `In ${sagt} hast du heute keine Schicht.`, mehr: [`Heute arbeitest du laut Plan in ${heute.join(" und ")}.`], frage: "Was möchtest du?", chips: [{ text: "Leistungsnachweis von heute", frage: "Wo gebe ich den Leistungsnachweis ab?" }, { text: "Büro fragen", frage: `Schreib der Disposition: ${worte}` }] } };
  }
  // Pause : aus dem Plan des Tages gerechnet
  if (hat("\\bpausen?\\b") && hat("\\b(?:heute|gestern|heid|mir|wieder|schon)\\b") && hat("\\babgezogen\\b|\\babzieh\\S*|\\bzieht\\b.*\\bab\\b") && M) { const w = hat("\\bgestern\\b") ? -1 : 0, x = schichtenAm(M, berlinTagPlus(berlinTag(jetzt), w))[0], u = x ? /^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/u.exec(x.uhrzeit) : null; if (u) { const b = ((+u[3] * 60 + +u[4]) - (+u[1] * 60 + +u[2]) + 1440) % 1440, p = b - arbzgArbeitsMinuten(b); return { f: { kopf: p ? `Ja, ${w ? "gestern" : "heute"} zieht die App ${p} Minuten Pause ab.` : `Nein, ${w ? "gestern" : "heute"} zieht die App keine Pause ab.`, mehr: [`Gerechnet mit deiner geplanten Zeit: ${x.uhrzeit.replace("-", "–")} Uhr.`], chips: [{ text: "Meine Zeiten ändern", frage: "Melde meine Ist-Zeiten" }] } }; } }
  if (hat("\\b(?:neue?\\S*|ungelesen\\S*|nicht\\s+gelesen)\\b") && hat("\\b(?:mitteilung\\S*|nachricht\\S*|post)\\b") && (frag || hat("^(?:gibt|habe?|sind)\\b")) && !/^schreib/iu.test(s)) return { f: { kopf: "Deine Nachrichten stehen im Bereich Team.", mehr: ["Neue siehst du dort oben, und an der Glocke."], tuer: true } };
  return null;
}

/** @returns null · { satz } · { f: { kopf, mehr, frage, chips } } */
// MA-3 26.12 : das Ende seiner laufenden oder heutigen Schicht laut Plan, « heute um 14:00 Uhr » ; ohne Schicht null
export function feierabendWann(welt, jetzt = new Date()) {
  const M = welt && welt.ma, h = berlinTag(jetzt), uhr = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(jetzt), l = []; if (!M) return null;
  for (const d of [-1, 0]) for (const x of schichtenAm(M, berlinTagPlus(h, d))) { const u = /^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/u.exec(x.uhrzeit || ""); if (!u) continue; const von = `${u[1].padStart(2, "0")}:${u[2]}`, bis = `${u[3].padStart(2, "0")}:${u[4]}`, n = d + (bis <= von ? 1 : 0); if (n > 0 || (n === 0 && bis > uhr)) l.push([n, bis]); }
  l.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)); return l.length ? `${l[0][0] ? "morgen" : "heute"} um ${l[0][1]} Uhr` : null;
}
/** MA-3 26.12 (Rest der blinden Listen) : was die App nicht zurückholt, sagt Wily ehrlich und gibt es weiter ; eine Bitte um einen frühen Feierabend ist keine Frage nach der Uhrzeit ; mehr Leute als geplant, eine abgesagte Baustelle : das muss die Disposition wissen. */
const VERSEHEN = re("versehen\\S*|versehntlich|falsch\\s+(?:gedrückt|getippt|geklickt)|zu\\s+früh\\s+(?:gedrückt|gemeldet|getippt)|rückgängig|zurück\\s?(?:nehmen|holen|setzen)?|storn\\S*|wieder\\s+(?:weg|raus|auf)|lösch\\S*|doch\\s+(?:nicht|kein\\S*)"), ZAHL = "zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|\\d{1,2}";
export function maRest(roh) {
  const s = txt(roh).replace(/[?.!]+$/u, ""), hat = (x) => re(x).test(s); if (s.length < 8 || s.length > 160 || /:\s|^(?:schreib|sag|frag)\S*\s/iu.test(s)) return null;
  if (hat("\\bfeierabend") && VERSEHEN.test(s) && !hat("\\b(?:wann|zurück\\s+(?:nach|zum|zur|in|ins))\\b")) return { f: { kopf: "Einen gemeldeten Feierabend kann ich nicht zurückholen.", mehr: ["Die Disposition kann dir helfen, damit deine Stunden stimmen."], frage: "Soll ich es ihr schreiben?", chips: [{ text: "Disposition schreiben", frage: "Schreib der Disposition: Ich habe aus Versehen Feierabend gemeldet. Ich arbeite noch." }] } };
  if (/^(?:bitte\s+)?(?:lösch|entfern|nimm)\S*\s.*\b(?:foto|bild)(?:er|s)?\b/iu.test(s)) return { f: { kopf: "Ein gesendetes Foto kann ich nicht löschen.", mehr: ["Das macht das Büro."], frage: "Soll ich es der Disposition schreiben?", chips: [{ text: "Disposition schreiben", frage: "Schreib der Disposition: Bitte löscht mein letztes Foto. Es war ein Versehen." }] } };
  if (/^(?:krieg|bekomm|kann|könnt|darf|dürft)\p{L}*\s+(?:ich|isch|ick|i)\b/iu.test(s) && hat("\\bheute|\\bheut\\b|\\bmorgen\\b") && hat("\\bfrüher|\\beher\\b") && hat("\\b(?:frei|gehen|weg|schluss|heim|nach\\s+hause|feierabend|aufhören|los)\\b")) return { satz: `Schreib der Disposition: ${gross(s)}?` };
  if (new RegExp(`(?:^|\\s)(?:${ZAHL})\\s+(?:leut|mann|person|arbeiter)\\p{L}*\\s.*\\b(?:statt|anstatt|geplant)\\b`, "iu").test(s) || new RegExp(`\\bstatt\\s+(?:${ZAHL})(?:\\s+(?:leut|mann|person)\\p{L}*)?\\s.*\\b(?:posten|sipo|aufsicht)`, "iu").test(s)) return { satz: `Schreib der Disposition: ${gross(s)}${/\b(?:reicht|genügt|brauchen|was)\b/iu.test(s) ? "?" : ""}` };
  if (/^(?:die\s+|unsere\s+|meine\s+|hier\s+)?(?:baustelle|schicht|sperrung|sperrpause|arbeit)\s+(?:ist\s+|is\s+|wurde\s+|wird\s+|hier\s+|heute\s+)*(?:abgesagt|ausgefallen|abgeblasen|gestrichen)(?![\p{L}])/iu.test(s) && !/^(?:ist|is|wurde)\b/iu.test(s)) return { satz: `Schreib der Disposition: ${gross(s)}` };
  return null;
}
export function maFrage(roh, { welt = null, jetzt = new Date() } = {}) {
  const rest = maRest(roh); if (rest) return rest;
  const vorn = txt(roh); if (vorn.length >= 6 && vorn.length < 300 && !/^[^:]{3,40}:\s/u.test(vorn) && !/^Melde meine Ist-Zeiten\b/u.test(vorn)) { const th = maThema(vorn, { M: welt && welt.ma, jetzt }); if (th && !(th.satz && th.satz.toLowerCase().replace(/[?.!]+$/u, "") === vorn.toLowerCase().replace(/[?.!]+$/u, ""))) return th; }
  const q = txt(roh).replace(/\bu(?:h)?r\s+laub(\S*)/giu, "Urlaub$1").replace(/(^|\s)über\s+stunden(?![\p{L}])/giu, "$1Überstunden").replace(/\bnisch?t\b/giu, "nicht"); if (q.length < 6 || /^Melde meine Ist-Zeiten\b/u.test(q) || /^(?:schreib|sag|frag)\S*\s+(?:der|dem|den|meinem|unserem)\s|^[^:]{3,40}:\s/iu.test(q)) return null;   // eine fertige Bitte (« Schreib der Disposition: … ») bleibt, wie sie ist
  const M = welt && welt.ma, s = tageWorte(q.replace(/(?:\b|\B(?=[äöüÄÖÜ]))(?:äh+m?|ähm|hm+)\b/giu, " ").replace(/\s+/gu, " ")), t = tagGesagt(s), hat = (x) => re(x).test(s), frag = hat("\\?|\\b(?:wann|wo|wer|wen|wem|wie|was|warum|wieso|welche\\S*|wie\\s*viel\\S*)\\b");

  // --- zwei Sachen in einem Satz : « ich fahr mit eigene auto, sag Sverre muss nicht warten » ; keine geht verloren, die Person wählt die erste
  const zweite = /^(.{8,}?)[\s,.]+(?:und\s+)?(?:sag|schreib)\S*\s+(?:bitte\s+)?(?!Bitte|Bescheid|Büro|Chef|Dispo|Team|Alle|Allen|Mir|Uns|Ihm|Ihr)(\p{Lu}\p{Ll}{2,})[\s,]+(.{5,})$/u.exec(q);
  if (zweite && !/^(?:sag|schreib|frag|ruf|kannst)\b/iu.test(q) && !/\bbescheid\b/iu.test(zweite[3])) return { f: { kopf: "Das sind zwei Sachen.", mehr: [], frage: "Womit soll ich anfangen?", chips: [{ text: `Nachricht an ${zweite[2]}`, frage: `Schreib ${zweite[2]}: ${gross(zweite[3])}` }, { text: `„${zweite[1].length > 40 ? `${zweite[1].slice(0, 38).trim()} …` : zweite[1]}“`, frage: gross(zweite[1]) }] } };
  // --- der Krankenschein : eine Frage und ein Foto sind nie eine neue Krankmeldung
  if (SCHEIN.test(s) || (hat("\\bfoto\\b|\\bbild\\b") && hat("\\b(?:arzt|doktor|krank)\\b"))) {
    if (hat("\\b(?:angekommen|da|erhalten|bekommen|gekriegt|eingegangen)\\b") && (hat("\\?\\s*$|\\b(?:ja|oder|bei\\s+euch|schon)\\b") || /^(?:ist|sind|hast|habt|hat)\b/iu.test(s)) && !hat("\\bnicht\\s+da\\b|\\bvom?\\s+arzt\\s+bekommen\\b|^ich\\s+habe\\b")) return { satz: "Ist mein Krankenschein angekommen?" };
    if (hat("\\b(?:foto|bild|fotografiert|hier\\s+ist|anbei|hochladen)\\b") && !frag && !hat("\\b(?:morgen|später|nachher|tank\\S*|unfall)\\b")) return { satz: "Hier ist mein Krankenschein, Foto" };
  }
  if (SCHEIN.test(s.replace(/\bschein\s+vom\s+arzt\b/iu, "attest")) && !hat("\\bkrank\\b") && hat("\\b(?:bringe?|schicke?|gebe?|kommt)\\b") && hat("\\b(?:morgen|später|nachher|montag|dienstag|mittwoch|donnerstag|freitag)\\b")) return { satz: `Schreib der Disposition: ${gross(q.replace(/krankmeldung/iu, "Krankenschein"))}` };
  if (/^(?:mein\S*\s+|das\s+)?(?:geld|lohn|gehalt)\s+(?:ist\s+)?(?:immer\s+)?noch\s+nicht\s+(?:da|gekommen|angekommen|drauf)$/iu.test(s)) return { satz: `Mein Anliegen: ${gross(q)}` };
  const kr = /^(.*\bkrank\b(?!en).*?)[\s,.]+(?:und\s+)?(?:den\s+|der\s+|das\s+|mein\s+)?(?:schein|krankenschein|krankschein|attest|au)\s+(?:kommt|folgt|bringe?|schicke?|reiche?|gebe?)\b/iu.exec(s); if (kr) return { satz: gross(kr[1]) };   // « bin krank, Schein kommt morgen » : krank ist er heute
  // --- Geld anderer Leute, Geld der Firma : wem es gehört
  if (hat("\\b(?:kriegt|bekommt|verdient)\\s+(?!ich\\b|man\\b|firma\\b|wer\\b)\\p{L}{3,}") && hat("\\b(?:stunde|geld|lohn|gehalt|mehr)\\b") && hat("^(?:was|wie|wieviel|wer)\\b")) return { f: { kopf: "Was andere verdienen, kann ich dir nicht sagen.", mehr: ["Das sieht nur die Lohnbuchhaltung. Deinen eigenen Lohn findest du in deiner Lohnabrechnung, im Profil."] } };
  if (hat("\\b(?:firma|kunde|kunden|rechnung|rechnungen|umsatz|gewinn)\\b") && hat("\\b(?:verdient|umsatz|gewinn|bezahlt|gezahlt)\\b") && !hat("\\b(?:mich|ich\\s+habe|selbst|tank\\S*)\\b") && (frag || hat("\\b(?:schon|oder)\\b"))) return { f: { kopf: "Rechnungen und Geld der Firma stehen nicht in deiner App.", mehr: ["Das weiß die Geschäftsführung im Büro."], ...BUERO(q) } };
  if (/^(?:sag\s+ja|genehmig\S*|gib\s+ja)\b/iu.test(s) && hat("\\b(?:urlaub|antrag)\\b")) return { f: { kopf: "Über den Urlaub von anderen entscheidet das Büro (Verwaltung).", mehr: ["Du kannst nur deine eigenen Anträge stellen."], ...BUERO(q, "Ja, dem Büro sagen") } };
  if (hat("\\bwarum\\b") && hat("\\b(?:weniger|mehr)\\b") && hat("\\b(?:geld|lohn|gehalt)\\b")) return { f: { kopf: "Warum sich dein Lohn ändert, steht nicht in der App.", mehr: ["Der Betrag steht in deiner Lohnabrechnung, im Profil. Erklären kann ihn die Lohnbuchhaltung."], ...BUERO(q) } };
  // --- Feiertag und mehr Geld : der eigene Zuschlag, für den gesagten Tag oder Monat ; « fehlt » und « falsch » bleiben ein Anliegen
  if (hat("\\bfeiertag\\S*|\\b(?:weihnachten|neujahr|silvester)\\b") && hat("\\S*zuschl[aä]g\\S*|\\bzulage\\b|\\bfeiertagsgeld\\b|\\b(?:mehr|extra)\\s+(?:geld|lohn)\\b|\\b(?:geld|lohn)\\s+(?:mehr|extra)\\b") && !hat("\\b(?:fehlt|fehlen|falsch|vergessen|warum|wer|kollege\\S*|nicht\\s+(?:da|drin|bekommen|bezahlt|gekommen))\\b") && !hat("\\b(?:nacht|sonntag)\\S*zuschl\\S*")) {
    const m = re(`\\b(${MON})\\b`).exec(s), lm = hat("\\b(?:letzte\\S*|vorige\\S*)\\s+monat\\b") ? "letzten Monat" : /weihnachten/iu.test(s) ? "im Dezember" : /neujahr/iu.test(s) ? "am 1.1." : "", mw = t.startsWith("am ") ? t : lm || (m && !/\d/u.test(t) ? `im ${gross(m[1])}` : t);
    return { satz: `Wie viel Feiertagszuschlag bekomme ich${mw ? ` ${mw}` : ""}?` };
  }
  if (hat("\\b(?:gib|geben|brauche?|bekommen|kriegen|haben)\\b") && hat("\\b(?:vorher|voraus|vorab)\\b") && geld(s)) return { satz: `Ich brauche einen Vorschuss von ${euroGesagt(geld(s))}` };
  if (hat("\\b(?:iban|bank\\S*|konto)\\b") && hat("\\b(?:neue?s?|andere?s?|geändert|gewechselt)\\b") && !hat("\\b(?:bank\\S*|konto|iban)\\s+(?:\\S+\\s+){0,3}(?:gleich|bleibt|selbe|dieselbe)(?=\\s|$)") && !hat("\\b(?:stunden?|plus|minus)\\b") && !/^(?:wo|wie)\b/iu.test(s)) return { satz: "Mein Anliegen: Meine Bankverbindung hat sich geändert" };

  // --- Papiere und Schulung
  const nw = /\bg\s?(\d{2})\b/iu.exec(s), papier = nw ? `G${nw[1]}` : (/\b(sipo|sakra|sas|büp|bup|ersthelfer|führerschein)\S*\b/iu.exec(s) || [])[1];
  if (hat("\\b(?:schulung|unterweisung|lehrgang|kurs)\\b") && hat("\\b(?:wann|wieder|nächste\\S*)\\b") && !hat("\\b(?:gelesen|unterschr\\S*)\\b")) return { satz: "Wann ist meine nächste Schulung?" };
  if ((nw || (papier && hat("\\b(?:ausweis|schein|papier|karte)\\b"))) && !hat("\\b(?:brauch\\S*|verloren|weg)\\b")) {
    if (!frag && hat("\\b(?:neue?s?|bestanden|verlängert|akte|hochladen)\\b")) return { satz: "Ich möchte einen Nachweis hochladen" };
    if (hat("\\b(?:wann|bis|ende?|gut|gültig|läuft|ablauf\\S*|kaputt|arzt|noch)\\b")) return { satz: `Läuft mein Nachweis ${papier.length < 4 || nw ? papier.toUpperCase() : gross(papier)} ab?` };
  }

  if (hat("\\bausweis\\b") && hat("\\b(?:bis\\s+wann|wie\\s+lange?|wann|noch\\s+gültig|läuft)\\b") && !hat("\\b(?:abgeben|bringe?n?|schicke?n?|neue?n?|verloren|weg)\\b")) return { satz: "Läuft mein Nachweis SIPO ab?" };   // auf der Baustelle ist « der Ausweis » der SiPo-Ausweis
  if (hat("\\b(?:telefon\\S*|nummer|handy\\S*|anrufen)\\b") && hat("\\bfahrer\\S*\\b") && !hat("\\b(?:kaputt|verloren|neue)\\b") && !hat("^(?:schreib|sag)")) return { f: { kopf: "Die Nummer von deinem Fahrer steht nicht in deiner App.", mehr: ["Das Büro kann ihn anrufen."], frage: "Was möchtest du tun?", chips: [{ text: "Büro fragen", frage: `Schreib der Disposition: Ich brauche die Nummer von meinem Fahrer${t ? ` (${t})` : ""}` }, { text: "Wer holt mich ab?", frage: `Wer holt mich ${t ? `${t} ` : ""}ab?` }] } };

  // --- meine Schicht, mein Team, mein Weg : das Thema und der gesagte Tag
  const team = hat("\\b(?:mein|unser)\\S*\\s+(?:team|truppe|mannschaft|kolonne)\\b");
  if (team && hat("\\bwelche\\S*\\b|\\bwomit\\b") && hat("\\b(?:autos?|wagen|bus|fahrzeuge?)\\b|\\bwomit\\b")) return { satz: `Mit welchem Auto fahre ich ${t || "heute"}?` };
  if (team && frag && hat("\\b(?:fehlt|fehlen|abwesend|krank|vollständig|komplett|nicht\\s+da)\\b")) return { f: { kopf: `Wer ${t || "heute"} fehlt, steht nicht in deiner App. Das weiß das Büro.`, mehr: [], frage: "Was möchtest du tun?", chips: [{ text: "Wer ist eingeplant?", frage: `Mit wem arbeite ich ${t || "heute"}?` }, { text: "Kollege fehlt melden", frage: "Ein Kollege fehlt" }, { text: "Büro fragen", frage: `Schreib der Disposition: ${gross(q)}` }] } };
  if (!hat("\\b(?:gestern|vorgestern|letzte\\S*|vorige\\S*|gearbeitet|arbeitete|war|waren)\\b") && hat("\\bmit\\s+wem\\b|\\bwer\\s+(?:arbeitet|kommt|ist|sind)\\s+(?:alles\\s+|noch\\s+)?mit\\s+mir\\b") && !hat("\\b(?:fahr\\S*|mitfahr\\S*|sprech\\S*|rede)\\b")) return { satz: `Mit wem arbeite ich ${t || "heute"}${hat("\\bnacht\\s*schicht\\b") ? " in der Nachtschicht" : ""}?` };
  if (hat("\\bwer\\s+(?:kommt|holt|nimmt|fährt)\\b") && hat("\\b(?:mich|mir)\\b") && !hat("\\bmein\\s+auto\\b|\\bwerkstatt\\b")) return { satz: `Wer holt mich ${t ? `${t} ` : ""}ab?` };
  if (hat("\\b(?:was\\s+(?:mache|bin)\\s+ich|ich\\s+(?:mache|bin)\\s+was)\\b") && t && hat("\\b(?:sipo|sakra|sas|bahnübergang\\S*|helfer|sicherung\\S*)\\b")) return { satz: `Was arbeite ich ${t}?` };
  if (hat("\\bnachtschicht\\S*") && hat("\\b(?:wann|anfang)\\b|(?:^|\\s)nächste\\s+nachtschicht") && !hat("\\bwoche\\b")) return { satz: "Wann ist meine nächste Nachtschicht?" };
  if (hat("(?:^|\\s)(?:nächste\\S*|diese)\\s+woche\\b") && hat("\\b(?:jeden\\s+tag|ganze|plan)\\b") && hat("\\b(?:wo|uhr\\S*|sag|zeig)\\b") && !hat("\\burlaub\\b")) return { satz: `Was arbeite ich ${t || "diese Woche"}?` };
  if (hat("\\btreffpunk\\S*") && hat("\\bwo\\b|\\bwelche\\S*")) return { satz: t ? `Wo ist ${t} der Treffpunkt?` : "Wo ist der Treffpunkt?" };
  if (hat("\\bwo\\b|\\bwelche\\S*") && hat("\\b(?:bett|schlafe?n?|wohne?n?|haus|zimmer|pension)\\b") && !hat("\\b(?:kaputt|schlüssel|toilette|adresse)\\b")) return { satz: `Wo schlafe ich ${t || "heute"}?` };
  const fremd = hat("\\b(?:adresse|telefon\\S*|nummer|parken|parkplatz|wo|ansprechpartner|aufsicht)\\b") ? fremderOrt(s, M) : null;
  if (hat("\\bparken\\b|\\bparkplatz\\b") && (frag || hat("\\bwo\\b"))) return { f: { kopf: "Wo du parken kannst, steht nicht in deinem Plan.", mehr: ["Frag den Sakra oder schreib in den Chat deiner Schicht."], ...BUERO(q) } };
  if (fremd) return { f: { kopf: `${fremd} steht nicht in deinem Plan. Adresse und Kontakt sehe ich nur für deine eigenen Baustellen.`, mehr: [], frage: "Was brauchst du?", chips: [{ text: "Büro fragen", frage: `Schreib der Disposition: ${gross(q)}` }, { text: "Meine Baustelle", frage: "Wie ist die Adresse der Baustelle?" }] } };

  // --- Urlaub, freie Tage, Stundenkonto
  if (hat("\\burlaub\\b") && hat("\\bwann\\b") && hat("\\b(?:anfang|anfängt|fängt|beginnt?|start\\S*|los)\\b")) return { satz: "Wann ist mein nächster Urlaub?" };
  if (/^(?:ist\s+)?mein\S*\s+urlaub\b.*\b(?:ok|okay|gut|klar)\b/iu.test(s) && hat("\\boder\\b|\\?|^ist\\b")) return { satz: "Ist mein Urlaub genehmigt?" };
  if (hat("\\burlaub\\S*") && hat("\\b(?:schon\\s+ja|ja\\s+gesagt|genehmigt|oder\\s+(?:noch\\s+)?nicht|zugesagt)\\b")) { const m = re(`(${MON})`).exec(s); return { satz: `Ist mein Urlaub${m ? ` im ${gross(m[1])}` : ""} genehmigt?` }; }
  if (hat("stunden?\\b") && hat("\\b(?:plus|minus|konto)\\b|(?:^|\\s)überstunden\\b") && !hat("\\bbank\\b")) return hat("\\b(?:frei|nehmen|abbummeln|abbauen)\\b") ? { satz: `Mein Anliegen: ${gross(s)}` } : hat("\\b(?:auszahl\\S*|falsch|fehl\\S*|gemacht)\\b") ? null : { satz: "Wie viele Überstunden habe ich?" };
  const zwei = [...s.matchAll(/\b\d{1,2}\.\d{1,2}\./gu)].map((m) => m[0]), krank = hat("\\bkrank(?:geschrieben|gemeldet)?\\b") && !frag && !hat("\\b(?:kind|frau|mann|kollege\\S*|sohn|tochter)\\b");
  if (krank && s !== q && zwei.length === 2 && hat("\\bbis\\b")) return { satz: `Ich bin krank vom ${zwei[0]} bis ${zwei[1]}` };
  const wt2 = /\b(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\s+bis\s+(?:zum\s+)?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?![\p{L}])/iu.exec(s); if (wt2 && hat("\\b(?:urlaub|frei)\\b") && !frag && !hat("\\b(?:zurück|weg|nicht|storn\\S*)\\b")) { const a = tagLesen(wt2[1], jetzt); let b = a && tagLesen(wt2[2], jetzt); if (a && b) { while (b < a) b = berlinTagPlus(b, 7); return { satz: `Ich möchte Urlaub vom ${anzeigeTag(a)} bis ${anzeigeTag(b)}` }; } }
  const ut = /\b(\d{1,2}\.\d{1,2}\.)\s+bis\s+(\d{1,2}\.\d{1,2}\.)/u.exec(s); if (hat("\\b(?:urlaub|frei)\\b") && s !== q && !frag && ut && !hat("\\b(?:zurück|weg|storn\\S*|versch\\S*|statt|nicht|absag\\S*)\\b")) return { satz: `Ich möchte Urlaub vom ${ut[1]} bis ${ut[2]}` };
  const frei = /^(?:ich\s+)?kann\s+nicht\s+(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|morgen|übermorgen|heute)\s+arbeiten[\s,]*(?:ich\s+)?(?:muss\s+)?(.*)$/iu.exec(s);
  if (frei) return { satz: `Ich kann ${/^(?:heute|morgen|übermorgen)$/iu.test(frei[1]) ? frei[1] : `am ${gross(frei[1])}`} nicht kommen${frei[2] ? `: ${gross(frei[2].replace(/[\s,]*\b(?:frag|sag)\S*\s+(?:den\s+)?(?:chef|büro)\b.*$/iu, ""))}` : ""}` };

  // --- meine Zeiten
  const falsch = hat("\\b(?:falsch|stimmt?\\s+nicht|stimmen\\s+nicht)\\b") && hat("\\b(?:stunden?|zeit(?:en)?)\\b"), wt = /^am\s(?!\d)/u.test(t) ? t.slice(3) : null, alt = wt ? vergangen(wt, jetzt) : t.startsWith("am ") ? t.slice(3) : t === "heute" ? "heute" : /\bgestern\b/iu.test(s) ? "gestern" : null;
  const bis = re(`\\b(?:war|gearbeitet|da)\\b.*\\bbis\\s+(${ZW}(?::\\d\\d)?)(?:\\s*uhr)?(?:\\s+(dreißig|fünfzehn|fünfundvierzig))?`).exec(s), vonBis = re(`(?:^|\\s)(${ZW}(?::\\d\\d)?)\\s*(?:uhr\\s*)?bis\\s+(${ZW}(?::\\d\\d)?)`).exec(uhrPaar(s)), zeit = (w, m = "") => { const [h, mm] = String(w).split(":"); return `${zahlWert(h)}${mm ? `:${mm}` : m ? `:${zahlWert(m)}` : ""}`; }, tagWort = alt && /^\d/u.test(alt) ? `am ${alt}` : alt;
  const wovon = /^(?:(?:und|sag|zeig|gib)\s+(?:mir\s+)?)?(?:mein\S*\s+)?(?:arbeits)?stunden\s+(?:von\s+|in\s+|für\s+)?(?:der\s+|dem\s+|den\s+)?(letzte[nr]?\s+woche|diese[nr]?\s+woche|vorige[nr]?\s+woche|letzte[nr]?\s+monat|diese[nr]?\s+monat|gestern|heute)$/iu.exec(s.replace(/[\s,.?!]+$/u, ""));
  if (wovon) { const w = wovon[1].toLowerCase(); return { satz: `Wie viele Stunden habe ich ${/woche/u.test(w) ? (/^diese/u.test(w) ? "diese Woche" : "letzte Woche") : /monat/u.test(w) ? (/^diese/u.test(w) ? "diesen Monat" : "letzten Monat") : w}?` }; }
  // « heute acht Stunden gearbeitet, schreib » : ohne Beginn und Ende ; mit dem Beginn aus dem Plan zum Antippen, nichts wird geraten und gesendet
  const nurStd = re(`(?:^|\\s)(${ZW})\\s*(?:stunden?|std)\\b`).exec(s), welcher = hat("\\bgestern\\b") ? -1 : 0;
  if (nurStd && hat("\\bgearbeitet\\b") && !vonBis && !frag && !hat("\\b(?:bis|falsch|nicht|pause|zu\\s+viel|zu\\s+wenig|statt)\\b") && /^(?:|heute)$/u.test(t) && M) {
    const h = zahlWert(nurStd[1]), iso = berlinTagPlus(berlinTag(jetzt), welcher), l = (meineSchichten(M.weeks, { name: M.name, maId: M.maId }) || []).filter((x) => isoDay(x.datum) === iso), b = l.length === 1 ? /^(\d{1,2}):(\d{2})/u.exec(l[0].uhrzeit) : null;
    if (b && h >= 1 && h <= 10) { let brutto = h * 60; while (arbzgArbeitsMinuten(brutto) < h * 60 && brutto < h * 60 + 90) brutto += 15; const e = (+b[1] * 60 + +b[2] + brutto) % 1440, bisU = `${String(Math.floor(e / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}`, von = `${b[1].padStart(2, "0")}:${b[2]}`, w = welcher ? "gestern" : "heute", p = brutto - h * 60;
      return { f: { kopf: `${h} ${h === 1 ? "Stunde" : "Stunden"}, ich brauche Beginn und Ende.`, mehr: [`Laut Plan hast du um ${von} Uhr angefangen.${p ? ` Mit ${p} Minuten Pause warst du bis ${bisU} Uhr da.` : ""}`], frage: "Stimmt das so?", chips: [{ text: `Ja, ${von} bis ${bisU} Uhr`, frage: `Melde meine Ist-Zeiten ${w} ${von} bis ${bisU} Uhr` }, { text: "Andere Zeit", frage: `Melde meine Ist-Zeiten ${w}` }] } }; }
  }
  if (falsch && alt && hat("\\bwas\\s+(?:steht|hast|habt|ist)\\b")) return { satz: `Wie viele Stunden habe ich ${tagWort}?` };
  if (falsch && alt && bis) return { satz: `Melde meine Ist-Zeiten ${tagWort} bis ${zeit(bis[1], bis[2])} Uhr` };
  if (vonBis && hat("^(?:schreib|trag|meld|notier)\\S*\\b") && hat("\\b(?:stunden?|zeit(?:en)?|gearbeitet)\\b") && !hat("\\burlaub\\b")) return { satz: `Melde meine Ist-Zeiten ${tagWort || "heute"} ${zeit(vonBis[1])} bis ${zeit(vonBis[2])} Uhr` };
  const fertig = /^(?:ich\s+)?(?:bin\s+)?fertig\s+(heute|gestern)?\s*um\s+(.+?)(?:\s+uhr)?(?:[\s,]+pause\b.*)?$/iu.exec(s); if (fertig) return { satz: `Melde meine Ist-Zeiten ${fertig[1] || "heute"} bis ${fertig[2]}` };
  const pause = re(`\\bpause\\b.*\\b(${ZW})\\s*(?:stunden?|std)\\b|\\b(${ZW})\\s*(?:stunden?|std)\\b.*\\bpause\\b`).exec(s);
  if (pause && hat("\\bwie\\s*viel\\S*|\\bwieviel\\S*|\\bwie\\s+lang\\S*")) { const h = zahlWert(pause[1] || pause[2]); if (h && h <= 16) { const p = h * 60 - arbzgArbeitsMinuten(h * 60); return { f: { kopf: p ? `Bei ${h} Stunden zieht die App ${p} Minuten Pause ab.` : `Bei ${h} Stunden zieht die App keine Pause ab.`, mehr: ["Vorgeschrieben sind mindestens 30 Minuten bei mehr als 6 Stunden Arbeit und 45 Minuten bei mehr als 9 Stunden.", "Wann ihr Pause macht, sagt der Sakra."] } }; } }
  if (/^(?:morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\s+bin\s+ich\s+da$/iu.test(s)) return { satz: `Ich bestätige meine Schicht ${t}` };
  if (/^ich\s+(?:bin\s+)?da(?:\s+jetzt)?(?:[\s,]+(?:mach|start)\S*\s+(?:anfang|an|los))?$/iu.test(s)) return { satz: "Ich bin vor Ort" };
  const da = /\bich\s+bin\s+(?:jetzt\s+)?da(?:\s+jetzt)?\s+(?:in\s+)?(\p{L}{5,})/iu.exec(s); if (da && !KEIN_ORT.test(da[1]) && orteVon(M).length) return orteVon(M).some((x) => x.toLowerCase().includes(da[1].toLowerCase())) ? null : { satz: `Schreib der Disposition: ${gross(s.replace(/^(?:schreib|sag)\S*\s+/iu, ""))}` };

  // --- Sachen, Auto, Unterkunft
  if (hat("\\b(?:heizung|wasser|dusche|licht|strom|bett|fenster|tür|herd|kühlschrank|toilette|klo)\\b") && hat("\\b(?:kaputt|defekt|geht\\s+nicht|kalt)\\b") && hat(`\\b(?:${HAUS})\\b`)) return { satz: `In der Unterkunft gibt es ein Problem: ${gross(s.replace(/[\s,]+(?:bitte\s+)?(?:sag\S*|jemand\s+soll)\b.*$/iu, ""))}` };
  if (hat("\\bgröße\\b|\\S+größe\\b") && hat("schuh|jacke|hose|helm|handschuh") && frag && !hat("\\bbrauche?\\b")) return { f: { kopf: "Deine Schuhgröße oder Kleidergröße steht nicht in der App.", mehr: ["Brauchst du neue Sachen, sag mir die Größe dazu. Zum Beispiel: Ich brauche neue Schuhe, Größe 43."] } };
  if (hat("\\b(?:hose|schuhe?|jacke|helm|weste|handschuhe|stiefel)\\b") && hat("\\b(?:schon\\s+da|angekommen|bestellt)\\b") && frag) return { f: { kopf: "Ob deine bestellten Sachen da sind, sehe ich nicht.", mehr: [], ...BUERO(q) } };
  const verl = /^(?:die\s+|meine?\s+)?(\p{L}{4,})\s+(?:von\s+mir\s+)?(?:ist\s+)?(?:verloren|weg)\b/iu.exec(s); if (verl && hat("lampe|funkgerät|horn|akku|leuchte|gerät|werkzeug|(?:weste|helm)\\S*\\s+(?:von\\s+mir\\s+)?verloren") && !frag) return { satz: `Ich habe meine ${gross(verl[1])} verloren` };
  if (hat("\\bgetankt\\b") && geld(s) && !hat("\\b(?:nicht|ohne|karte\\s+ging|verloren)\\b")) return { satz: `Lade meinen Tankbeleg hoch: ${euroGesagt(geld(s))}` };
  if (hat("\\b(?:spiegel|scheibe|stoßstange|tür|reifen|licht|blinker|beule|kratzer)\\b") && hat("\\b(?:kaputt|platt|ab|gebrochen|gerissen)\\b") && hat("\\b(?:auto|kombi|bus|transporter|kleinwagen|kastenwagen|wagen)\\b") && !/^am\s+auto\b/iu.test(s)) return { satz: `Am Auto ist ein Schaden: ${gross(s)}` };
  if (hat("\\bich\\s+fahre?\\b.*\\beigen\\S*\\s+auto\\b")) return { satz: `Schreib der Disposition: ${gross(q)}` };

  // --- Rückruf, Erinnerung, Post
  if (hat("\\b(?:büro|chef|dispo\\S*)\\b.*\\bmich\\s+anrufen\\b|^ruf\\S*\\s+(?:das\\s+)?büro\\b.*\\banrufen\\b")) return { satz: `Schreib der Disposition: Bitte ruft mich an: ${gross(q)}` };
  if (hat("\\berinner\\S*\\b|^weck\\S*\\b") && hat("^(?:mach|gib|stell|weck|erinner)\\S*\\b")) {
    const m = re(`(?:um\\s+)?(${ZW})(?:(?::|\\s*uhr\\s*)(\\d\\d|dreißig|fünfzehn|fünfundvierzig)?)`).exec(s), tw = t && !/woche/iu.test(t) ? t : "morgen"; if (m && zahlWert(m[1]) <= 24) { const was = (/\buhr\b(?:\s*(?:\d\d|dreißig|fünfzehn|fünfundvierzig))?\s+(?!morgen|früh|heute)(\p{L}.{3,})$/iu.exec(s) || [])[1]; return { satz: `Erinnere mich ${tw} um ${zahlWert(m[1])}${m[2] ? `:${/^\d/u.test(m[2]) ? m[2] : zahlWert(m[2])}` : ""} Uhr${was ? `: ${gross(was)}` : ""}` }; }
  }
  if (hat("\\bnachricht\\S*\\b|\\bgeschrieben\\b") && (hat("^hat\\s+(?:mir\\s+)?(?:jemand|wer|einer|büro)\\b|\\bneue?\\s+nachricht\\S*\\b") && (hat("\\b(?:mir|ich)\\b"))) && !hat("^(?:schreib|sag|schick)")) return { f: { kopf: "Deine Nachrichten stehen im Bereich Team.", mehr: ["Eine Zahl daneben zeigt dir, was neu ist. Erinnerungen stehen oben in der Glocke."], tuer: "team" } };
  return null;
}
/** « Dienstag », von gestern aus gesehen : der letzte Dienstag, heute nicht. */
function vergangen(tag, jetzt) { const h = berlinTag(jetzt), n = tagLesen(tag, jetzt); if (!n) return null; for (let i = 1; i <= 7; i += 1) { const x = berlinTagPlus(h, -i); if ((Date.parse(`${n}T12:00:00Z`) - Date.parse(`${x}T12:00:00Z`)) / 864e5 % 7 === 0) return anzeigeTag(x); } return null; }
