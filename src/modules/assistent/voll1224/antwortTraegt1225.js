// ============================================================
//  Z0, 25.12.2026 (Prüfung mit 573 Sätzen, 161 Antworten daneben) — TRÄGT DIE ANTWORT, WAS DER SATZ NENNT ? Eine Wache vor den ANTWORTEN, wie kartenWache.js vor den Karten.
//  « Reichen die Leute am Samstag in Modellingen? » bekam die Belegung von heute. Nennt der Satz einen Tag, eine Person, eine Baustelle oder ein Auto, und kommt es in der Antwort nicht vor,
//  sagt Wily das zuerst, in einem Satz. Die Antwort bleibt darunter stehen. Hier wird nichts gelesen und nichts geschrieben. PUR.
// ============================================================
import { txt, klein, maVon } from "../handelnBueroHilfe.js"; import { werteImSatz } from "./werteImSatz1225.js"; import { genannte } from "./kartenWache.js"; import { wege } from "./kartenDeckung1225.js"; import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const WT = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"], isoDe = (t) => t.split(".").reverse().join("-"), deIso = (i) => i.split("-").reverse().join(".");
const MONATE = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember".split("|");
/** Eine Antwort, die schon sagt, dass etwas fehlt, nicht geht, nicht hierher gehört, oder zurückfragt. */
export const EHRLICH = /nicht (?:sicher )?verstanden|als Auftrag verstanden|nicht sicher\. Es ist nichts|Meinst du|gehört nicht zu deinem Bereich|darf ich für dich nicht|führt die App|kennt die App|zeigt die App|gibt es in der App nicht|nicht gemacht|nichts geändert|112 anrufen|Welche[rsn]? .{2,60}\?|\bSoll\s[^.?]{3,90}\?|Soll ich|nicht eingetragen|finde ich nicht|kenne ich nicht|nicht in der App|keine\p{L}* .{0,40}(?:eingetragen|gefunden|hinterlegt)|noch keine?\p{L}* |nur zu dir selbst|keine Personalakte|(?:rechnet|prüft|misst|liest) die App nicht|prüfe ich nicht|Das sind zwei Sachen|Am Plan ändert sich nichts|Das sieht nur|An welchem Tag\?|steht kein Name doppelt|noch nicht als abwesend|noch nicht reserviert|Was soll Wily tun/iu;
/** « 23.12.2026: Es ist kein Bußgeld eingetragen. » : nichts gefunden, und Wily hat gezeigt, wonach es suchte. */
const LEER = /(?::\s*(?:Es (?:ist|gibt) )?(?:kein\p{L}*|niemand|nichts)|\bhat (?:keine?|nichts)|fehlt keine|Alle geplanten Posten)(?!\p{L})/iu;
/** Die Zeiten der Antwort : jeder Tag, jede Spanne, jede Woche. « gelesen 24.12.2026, 22:30 Uhr » sagt nur, wann gelesen wurde. */
function zeitenIn(a, jahr) {
  const t = a.replace(/gelesen\s+\d{2}\.\d{2}\.\d{4}(?:,\s*\d{1,2}:\d{2}\s*Uhr)?/giu, " "), d = [...t.matchAll(/(\d{1,2})\.(\d{2})\.(\d{4})?/gu)].map((m) => ({ iso: `${m[3] || jahr}-${m[2]}-${m[1].padStart(2, "0")}`, i: m.index, e: m.index + m[0].length }));
  const spannen = []; for (let i = 1; i < d.length; i += 1) if (/^\s*(?:bis|–|-)\s*(?:zum\s+)?$/iu.test(t.slice(d[i - 1].e, d[i].i))) spannen.push([d[i - 1].iso, d[i].iso]); return { t, tage: new Set(d.map((x) => x.iso)), spannen };
}
/** Das Thema : nennt der Satz das Wort, muss die Antwort davon sprechen (oder sagen, dass sie es nicht kann : EHRLICH). [Name, im Satz, in der Antwort] */
const THEMEN = Object.freeze([
  ["Lohnkosten", /\blohnkosten|\bpersonalkosten/iu, /lohn|personal|arbeitskosten/iu], ["Marge", /\bmarge|\bgewinn|\bdeckungsbeitrag/iu, /marge|gewinn|deckung|ergebnis/iu], ["Umsatz", /\bumsatz|\bumgesetzt/iu, /umsatz|umgesetzt|rechnung|€/iu],
  ["Vertrag", /\bvertr[aä]g|\bbefristet/iu, /vertr[aä]g|befrist/iu], ["Kontrolle", /\bkontroll/iu, /kontroll|prüf|abweichung|mangel|mängel/iu], ["Unterschrift", /\bunterschr|\bunterschreib/iu, /unterschr|signier|leistungsnachweis|\bLN\b/iu],
  ["Unfall", /\bunfall/iu, /unfall|112|verletz/iu], ["Krankmeldung", /\bkrank/iu, /krank|abwesen|gesund|fehl|ausfall/iu], ["Urlaub", /\burlaub/iu, /urlaub|abwesen|antr[aä]g|frei/iu], ["Batterien", /\bbatteri|\bakku/iu, /batteri|akku/iu],
  ["Adresse", /\badresse|\banschrift/iu, /adresse|anschrift|straße|str\.|\b\d{5}\b|allee|platz|weg/iu], ["Telefonnummer", /\btelefon(?:nummer)?\s+(?:von|der|des)|\bhandynummer|\btelefonnummer/iu, /telefon|nummer|\d{4,}|\+49/iu], ["Schulung", /\bschulung|\bunterweisung|\blehrgang/iu, /schulung|unterweis|lehrgang|kurs/iu],
  ["Nachweis", /\bg\s?25\b|\bnachweise?\b|\bsipo-?(?:ausweis|schein)/iu, /g\s?25|nachweis|ausweis|schein|untersuch|dokument|gültig/iu], ["Kündigung", /\bkündig/iu, /kündig|ende|vertrag|läuft|austritt/iu], ["Miete", /\bmiete|\bmietger/iu, /miet|kosten|€/iu], ["Vorschuss", /\bvorschuss|\bvorschüss/iu, /vorschuss|vorschüss/iu],
  ["Strafzettel", /\bstrafzettel|\bbußgeld|\bblitz/iu, /strafzettel|bußgeld|verstoß|blitz/iu], ["TÜV", /\btüv\b/iu, /tüv|hauptunters|HU\b/iu], ["Angebot", /\bangebot/iu, /angebot|ausschreib/iu], ["Ausschreibung", /\bausschreib/iu, /ausschreib|angebot|frist/iu], ["Bestellung", /\bbestell/iu, /bestell|liefer|bedarf|anforder/iu],
  ["Tanken", /\btank|\bdiesel|\bsprit|\bverbrauch(?!t)/iu, /tank|diesel|sprit|verbrauch|liter|kraftstoff|beleg/iu], ["Schlüssel", /\bschlüssel/iu, /schlüssel|code|kasten/iu], ["Pause", /\bpause/iu, /pause/iu], ["Nachtstunden", /\bnachtstunden|\bnachts\b/iu, /nacht/iu], ["Dienstag", /$^/u, /$^/u],
  ["Parkplatz", /\bparkplatz|\bparken/iu, /park/iu], ["Reklamation", /\breklam/iu, /reklam|klärung|beschwer/iu], ["Mahnung", /\bmahn/iu, /mahn|überfällig|zahl/iu], ["Doppelt", /\bdoppelt|\bzweimal\b/iu, /doppelt|zweimal|zwei /iu], ["Sipla", /\bsipla|\bbetra\b/iu, /sipla|betra|sicherung/iu], ["Steuer", /\bsteuer(?:klasse|id|nummer)/iu, /steuer/iu],
].filter((x) => x[0] !== "Dienstag"));
/** « kira hat heute eine delle in den kombi gefahren » : eine Mitteilung, keine Frage. Kein Fragewort, kein Zeichen, kein Verb am Anfang. */
const FRAGEWORT = /\?|(?:\b|\B(?=[äöüÄÖÜ]))(?:wer|wen|wem|was|wat|wie|wieviel\p{L}*|wann|wo|woher|wohin|warum|wieso|welche\p{L}*|ob|wos|wia|wea|wieso|gibts?|jibts?|noch|schon|scho|zeig\p{L}*|liste|übersicht|summe|stand|anteil|adresse|nummer|such\p{L}*|vergleich\p{L}*|od[ea]r?\s+(?:nich\p{L}*|ned|net|nit)|hat\s+(?:der|die|das)|brauch(?:e|en)?\s+(?:ich|wir)|hab\s+ich|bin\s+ich|sind\s+(?:wir|die))\b/iu;
const SAGT_AUS = /^(?!(?:hat|hot|ist|is|isch|sind|war|waren|kann|können|darf|muss|soll|sollen|kommt|kommen|geht|gehen|fährt|reicht|passt|stimmt|haben|ham|hab|läuft|steht|stehen|fehlt|fehlen)\b)(?:\p{L}[\p{L}\d-]*\s+){1,4}(?:hat|hot|ist|is|isch|kommt|will|braucht|fällt|geht|hört|soll|sollen|zahlt|treffen|tauschen|fährt|kriegt|bekommt|vertritt|arbeitet|steht|kann|war|waren|muss|bleibt|zieht|fängt)\s/iu;
/** @returns `null` : die Antwort passt · sonst { art, text } */
export function antwortLuecke(satz, antwort, { welt = null, jetzt = new Date(), leute = null, verstanden = "" } = {}) {
  const q = txt(satz).replace(/^guten\s+(?:morgen|tag|abend)\b[,.!\s]*/iu, ""), a = txt(antwort); if (!q || !a || q.length > 300 || EHRLICH.test(a)) return null; const k = klein(LEER.test(a.slice(0, 160)) ? `${a} ${verstanden}` : a), heute = berlinTag(jetzt); const Wo = welt && welt.ma && Array.isArray(welt.ma.weeks) ? { data: { ...(welt.data || {}), weeks: welt.ma.weeks } } : welt; let w; try { w = werteImSatz(q, { welt: Wo, jetzt, zurueck: /\b(?:war|waren|hatte\p{L}*|gestern|gemacht|gewesen|letzte\p{L}*)\b/iu.test(q) }); } catch { return null; }
  const Z = zeitenIn(a, heute.slice(0, 4)), fehlt = [];
  for (const t of w.tageListe) {
    if (t.iso === heute || /\berste\p{L}*\s+\p{L}*woche|\bbis\s+\p{L}*tag\b/iu.test(q) || /^(?:nicht|statt|bis|seit|ab)/u.test(t.vor)) continue; const wort = WT[new Date(`${t.iso}T12:00:00Z`).getUTCDay()];
    if (Z.tage.has(t.iso) || new RegExp(`\\b0?${+t.iso.slice(8)}\\.\\s?${MONATE[+t.iso.slice(5, 7) - 1]}`, "u").test(k) || Z.spannen.some(([x, y]) => x <= t.iso && t.iso <= y) || k.includes(t.wort) || (!/^\d/u.test(t.wort) && WT.includes(t.wort) && k.includes(wort)) || (t.iso === berlinTagPlus(heute, 1) && /\bmorgen\b/u.test(k))) continue; fehlt.push({ art: "tag", wort: /^\d/u.test(t.wort) ? deIso(t.iso).slice(0, 6) : t.wort });
  }
  const M = MONATE.indexOf(klein(w.monat).split(" ")[0]); if (M >= 0 && !w.tageListe.length && !k.includes(MONATE[M]) && ![...Z.tage].some((x) => +x.slice(5, 7) === M + 1) && !Z.spannen.some(([x, y]) => +x.slice(5, 7) <= M + 1 && M + 1 <= +y.slice(5, 7)) && !/quartal|\bjahr/u.test(k)) fehlt.push({ art: "zeit", wort: MONATE[M].replace(/^./u, (c) => c.toUpperCase()) });
  if (w.haus && !HAUS_WORT.test(w.haus) && !k.includes(klein(w.haus).split(" ").at(-1))) fehlt.push({ art: "haus", wort: w.haus });
  for (const n of genannte(w.s, leute || maVon(welt))) if (!(n[0].startsWith("Oda ") && !/(?:^|\s)Oda(?=\s|$)/u.test(q) && /\soda\s+(?:nich\p{L}*|ned|net|nit|nix|da|wat|was|doch|hat|is\p{L}*)(?!\p{L})|\soda\s*$/u.test(q)) && !n.some((x) => k.includes(klein(x)) || klein(x).split(/\s+/u).some((y) => y.length > 3 && k.includes(y)))) fehlt.push({ art: "person", wort: n[0].split(/\s+/u)[0] });
  for (const o of /\bprojekt/iu.test(q) && /projekt/u.test(k) ? [] : w.orte) if (!k.includes(klein(o).split(/[\s-]+/u)[0])) fehlt.push({ art: "ort", wort: o });
  for (const v of [w.wagen, w.wagen2].filter(Boolean)) if (!k.includes(klein(v))) fehlt.push({ art: "wagen", wort: v });
  for (const [name, re, ok] of THEMEN) if (re.test(q) && !ok.test(a)) fehlt.push({ art: "thema", wort: name });
  if (!fehlt.length) return !FRAGEWORT.test(q) && SAGT_AUS.test(q) ? { art: "mitteilung", was: ["Mitteilung"], text: "Falls du damit etwas melden oder ändern wolltest: Es ist noch nichts geändert." } : null; const l = [...new Set(fehlt.map((x) => (x.art === "tag" && !/^\d/u.test(x.wort) ? x.wort.replace(/^\p{Ll}(?=\p{L}*tag$|ittwoch$)/u, (c) => c.toUpperCase()) : x.wort)))];
  return { art: fehlt[0].art, was: l, text: `Diese Antwort sagt nichts zu ${l.map((x) => `„${x}“`).join(" und ")}.` };
}
const HAUS_WORT = /^(?:haus|pension|hotel|wohnung|ferienhaus|gasthof|monteurzimmer)\s+(?:dies\p{L}*|oder|in|jetzt|letzte\p{L}*|nächste\p{L}*|wo|wer|was|bitte)$/iu, NOCH = /(?:Ich (?:schaue|lese|lade)|denkt nach|versteht gerade|wird gelesen|wird geprüft|noch nicht gelesen)/u, GUT = new WeakSet();
/** Die Antwort, wenn sie trägt, was gesagt ist ; sonst dieselbe Antwort, und davor der Satz, der es zugibt. Was noch lädt, was fragt und was schon ehrlich ist, bleibt. */
export function antwortGewacht(f, satz, { verstanden = null, ...o } = {}) {
  if (!f || typeof f !== "object" || GUT.has(f) || !Array.isArray(f.saetze) || !f.saetze.length || (f.sprache && f.sprache !== "de") || !txt(satz) || f.weiter) return f; const a = f.saetze.map((s) => txt(s && s.text)).join(" "); if (NOCH.test(a)) return f;
  let l = null; try { l = antwortLuecke(satz, [a, f.titel, ...(Array.isArray(f.gesten) ? f.gesten : []).map((g) => g && g.text)].filter(Boolean).join(" "), { ...o, verstanden: (Array.isArray(verstanden) ? verstanden : []).map((v) => txt(v && (v.wert || v.text))).join(" ") }); } catch { l = null; } if (!l) { GUT.add(f); return f; }
  const W = l.art === "mitteilung" ? wege(satz, { kontext: o.kontext, jetzt: o.jetzt }) : [];
  const neu = { ...f, ...(W.length ? { vorschlaege: [...W, ...(Array.isArray(f.vorschlaege) ? f.vorschlaege : [])].slice(0, 3) } : {}), saetze: [{ text: l.text, kopf: true }, ...f.saetze.map((s) => (s && s.kopf ? { ...s, kopf: undefined } : s))] }; GUT.add(neu); return neu;
}
/** Der Faden, jede fertige Antwort einmal geprüft. Karten haben ihre eigene Wache. Derselbe Faden, wenn nichts zu sagen war. */
export function fadenGewacht(l, o) { if (!Array.isArray(l)) return l; let neu = null; l.forEach((x, i) => { if (!x || !x.f || !x.text || x.briefing || x.befehl || x.denkt || GUT.has(x.f)) return; const f = antwortGewacht(x.f, x.text, { ...(typeof o === "function" ? o() : o), verstanden: x.e && x.e.verstanden }); if (f !== x.f) { neu = neu || [...l]; neu[i] = { ...x, f }; } }); return neu || l; }
