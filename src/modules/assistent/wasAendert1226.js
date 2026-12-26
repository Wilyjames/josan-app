// ============================================================
//  WAS SICH ÄNDERT (MA-1, 26.12.2026) : aus dem Satz davor und einem kurzen Folgesatz wird wieder ein ganzer Satz. PUR, kein Netz, kein Schirm.
//  Der trainierte Leser sagt nur die ART (« anderer_tag », « gleiche_aktion_person » …, Beispiele : docs/plan-1217/compte5/reprise-1226/suites). Den Wert nimmt diese Datei aus den Wörtern
//  der Person, das Übrige aus dem Satz davor. Erfunden wird nichts : fehlt der Wert, kommt null ; passen zwei, fragt Wily. Der ganze Satz geht danach denselben Weg wie ein getippter :
//  dieselbe Karte, dasselbe Recht, dasselbe « Ja ».
//
//  wasAendert(art, folge, davor, z) → null : nichts zusammengesetzt, der Folgesatz geht seinen Weg
//     { satz }        eine neue Frage oder ein neuer Auftrag        { satz, statt: true } der offene Auftrag, berichtigt
//     { satz, dazu: true } ein weiterer Auftrag, der erste bleibt   { nein: true } die offene Karte ist weg   { zurueck: true } schon Ausgeführtes zurücknehmen
//     { warum: true } nach dem Grund gefragt                        { frage, wahl: [{ text, satz }] } zwei passen
//  davor : der Satz davor, GANZ (nie « und morgen? »).
//  z.woerter { personen, baustellen, kunden, projekte, haeuser } · z.offen : der Auftrag davor wartet noch auf sein « Ja » · z.jetzt
//  z.letzte { personen, fahrzeuge, orte, sachen } : was in Wilys letzter Antwort steht, in der Reihenfolge des Schirms.
// ============================================================
import { zahlWort } from "../../lib/assistent/namen1224.js"; import { tagDerWoche } from "../../lib/assistent/wissen/fragen/faden1224.js"; import { zeitLesen } from "../../lib/assistent/wissen/fragen/erkennen.js"; import { berlinTag } from "../../lib/dates.js";

export const ARTEN = Object.freeze(["anderer_tag", "andere_person", "anderer_ort", "anderes_ding", "person_korrigieren", "gleiche_aktion_person", "tag_dazu", "wert", "nur", "abbrechen", "warum", "bezug_person", "bezug_ding", "bezug_ort", "bezug_thema", "nichts"]);
const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), L = (l) => (Array.isArray(l) ? l : []), klein = (s) => txt(s).toLowerCase(), gross = (s) => s.replace(/^\p{L}/u, (c) => c.toUpperCase());
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), VOR = "(^|[\\s,.:;!?(„])", NACH = "(?=$|[\\s,.:;!?)“])", istFrage = (s) => /\?\s*$/u.test(s) || /^(?:wer|wen|wem|wessen|was|wie|wo|wohin|woher|wann|warum|wieso|welche[rsnm]?)(?!\p{L})/iu.test(txt(s));
/** Der Auftrag vor seinem Text : « Schreib Mila », « Leg eine Aufgabe für Ida an ». Was im Text steht, bleibt stehen. */
const kopfEnde = (s) => { const i = s.search(/:\s|,?\s+dass\s/u); return i < 0 ? s.length : i; };

// ---- Namen -----------------------------------------------------------------------------------------------
const LEER = /^(?:bf|hbf|gbf|bü|tunnel|strecke|baustelle|bahnhof|projekt|kunde|haus|gmbh|ag|von|der|die|das|und)$/iu;
/** Die Namen, die im Satz stehen, in seiner Reihenfolge ; ein Teil des Namens genügt, wenn er nur zu einem gehört. `mehr` : zwei heißen so. */
function namen(satz, liste) {
  const l = [...new Set(L(liste).map(txt).filter(Boolean))], teileVon = (n) => [n, n.replace(/^(?:Projekt|Baustelle)\s+/u, ""), ...n.split(/[\s-]+/u).filter((w) => w.length > 2 && !LEER.test(w))], wer = new Map();
  for (const n of l) for (const w of new Set(teileVon(n))) wer.set(klein(w), [...(wer.get(klein(w)) || []), n]);
  let rest = satz; const aus = [];
  for (const [w, von] of [...wer].sort((a, b) => b[0].length - a[0].length)) for (let m = new RegExp(`${VOR}(${esc(w)})(s|es)?${NACH}`, "iu").exec(rest); m; m = new RegExp(`${VOR}(${esc(w)})(s|es)?${NACH}`, "iu").exec(rest)) {
    const i = m.index + m[1].length, len = m[2].length + (m[3] || "").length; aus.push({ i, len, wort: m[2], gen: !!m[3], name: von.length === 1 ? von[0] : null, mehr: von.length > 1 ? von : null, vor: klein((/(\p{L}+)\s+(?:(?:der|die|das|den|dem)\s+)?$/u.exec(satz.slice(0, i)) || [])[1]) }); rest = `${rest.slice(0, i)}${"\u0001".repeat(len)}${rest.slice(i + len)}`;
  }
  return aus.sort((a, b) => a.i - b.i);
}
const FAHRZEUG = /((?:kastenwagen|kombi|kleinwagen|bus|sprinter|transporter|lkw|pkw|caddy|crafter)\s+\d{1,3})(?![\d.])/giu;
const wagen = (satz, mehr = []) => { const l = namen(satz, mehr); for (const m of satz.matchAll(FAHRZEUG)) l.push({ i: m.index, len: m[0].length, wort: gross(m[0]), name: gross(m[0]) }); return l.sort((a, b) => a.i - b.i); };
const setz = (s, x, neu) => { const r = `${s.slice(0, x.i)}${neu}${x.gen ? (/[sxzß]$/u.test(neu) ? "'" : "s") : ""}${s.slice(x.i + x.len)}`; return x.i ? r : gross(r); };

// ---- die Zeit --------------------------------------------------------------------------------------------
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"], MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"], M = MONATE.join("|");
const ADJ = "(?:dies|nächst|übernächst|kommend|letzt|vorletzt|vorig|ganz)e[nrsm]?", KERN = `(?:${ADJ}\\s+)?(?:woche|monat|jahr|quartal|wochenende)|(?:${ADJ}\\s+)?(?:${TAGE.join("|")}|sonnabend)(?:\\s+(?:früh|mittag|abend|nacht))?|kw\\s*\\d{1,2}|\\d{1,2}\\.\\s?(?:${M})(?:\\s+\\d{4})?|\\d{1,2}\\.\\s?\\d{1,2}\\.(?:\\s?\\d{2,4})?|(?:${M})(?:\\s+\\d{4})?|übermorgen|vorgestern|heute|gestern|morgen(?:\\s+(?:früh|abend|nacht))?`;
const PRAE = "(?:(am|an|im|in|für|ab|vom|von|zum|seit|bis|zu)\\s+(?:(?:zum|zur)\\s+)?)?(?:(der|den|dem|die|das)\\s+)?";
function zeiten(satz) { const re = new RegExp(`${VOR}${PRAE}(${KERN})${NACH}`, "giu"), l = []; for (let m = re.exec(satz); m; m = re.exec(satz)) { const i = m.index + m[1].length; l.push({ i, len: m[0].length - m[1].length, vor: klein(m[2]), art: klein(m[3]), kern: m[4], typ: typVon(m[4]) }); re.lastIndex = m.index + m[0].length; } return l; }
function typVon(k) { return /^kw/iu.test(k) ? "kw" : new RegExp(`^${ADJ}\\s`, "iu").test(k) || /^(?:übermorgen|vorgestern|heute|gestern|morgen)/iu.test(k) ? "wort" : new RegExp(`^(?:${M})`, "iu").test(k) ? "monat" : /^wochenende$/iu.test(k) ? "tag" : /^(?:woche|monat|jahr|quartal)$/iu.test(k) ? "wort" : "tag"; }
const istTag = (z) => z.typ === "tag" || /^(?:übermorgen|vorgestern|heute|gestern|morgen)|(?:tag|mittwoch|sonnabend)$/iu.test(z.kern), GERN = { tag: "am", monat: "im", kw: "in", wort: "" };
const alsKern = (k) => (/^kw/iu.test(k) ? k.toUpperCase().replace(/^KW\s*/u, "KW ") : new RegExp(`^(?:${ADJ}|übermorgen|vorgestern|heute|gestern|morgen)`, "iu").test(k) ? k.replace(/\p{L}+/gu, (w) => (new RegExp(`^(?:${ADJ}|übermorgen|vorgestern|heute|gestern|morgen|früh|abend|nacht|mittag)$`, "iu").test(w) ? klein(w) : gross(klein(w)))) : k.replace(/^(\d+\.\s?)?(\p{L}+)/u, (_, d, w) => `${d || ""}${gross(klein(w))}`));
/** Eine Zeit an die Stelle der alten : das Verhältniswort von davor bleibt, wo es passt (« vom Montag » → « vom Dienstag », « im Oktober » → « letzten Monat »). */
function zeitText(alt, kern, vorNeu = "") {
  const k = alsKern(kern), typ = typVon(k), fest = /^(?:ab|bis|seit|vom|von)$/u; if (fest.test(vorNeu)) return `${vorNeu} ${k}`;
  if (alt && /^(?:für|ab|bis|seit|zu|zum)$/u.test(alt.vor)) return `${alt.vor} ${alt.art && typ !== "wort" ? `${alt.art} ` : ""}${k}`; if (alt && /^vo[nm]$/u.test(alt.vor)) return `${typ === "wort" ? "von" : "vom"} ${k}`; if (alt && !alt.vor && alt.typ === "monat" && typ === "monat") return k;
  return `${GERN[typ]} ${k}`.trim();
}
const ENDUNG = { woche: "e", monat: "en", jahr: "es", quartal: "es", wochenende: "es" }, REIHE = ["vorletzt", "letzt", "dies", "nächst", "übernächst"], KURZ_TAG = ["vorgestern", "gestern", "heute", "morgen", "übermorgen"];
/** « die Woche drauf », « am Tag danach », « davor » : ein Schritt von der alten Zeit aus. */
function schritt(kern, um) {
  const k = klein(kern), a = new RegExp(`^(${ADJ})\\s+(\\p{L}+)$`, "iu").exec(kern), r = a ? REIHE.indexOf(klein(a[1]).replace(/e[nrsm]?$/u, "")) : -1; if (a && r >= 0 && ENDUNG[klein(a[2])]) return REIHE[r + um] ? `${REIHE[r + um]}${ENDUNG[klein(a[2])]} ${a[2]}` : null;
  const d = KURZ_TAG.indexOf(k); if (d >= 0) return KURZ_TAG[d + um] || null; const t = TAGE.findIndex((x) => klein(x) === k); if (t >= 0) return TAGE[t + um] || null; const m = MONATE.findIndex((x) => klein(x) === k); if (m >= 0) return MONATE[m + um] || null;
  const w = /^kw\s*(\d+)$/u.exec(k), n = w ? Number(w[1]) + um : 0; return n > 0 && n < 53 ? `KW ${n}` : null;
}
const VORHER = /(?:^|\s)(?:davor|vorher|zuvor)(?=$|[\s,.!?])/iu, NACHHER = /(?:^|\s)(?:danach|drauf|darauf|später|nachher)(?=$|[\s,.!?])/iu;
/** Die Zeit, die der Folgesatz nennt ; ohne eigenes Hauptwort (« und letzten? », « den 8. ») kommt es von davor. */
function neueZeit(f, alt, davor, z) {
  const l = zeiten(f.replace(/(?:^|\s)nicht\s+(?:(?:am|im)\s+)?\S+?,\s*/iu, " ")).filter((x) => !/^(?:woche|monat|jahr|quartal)$/iu.test(x.kern)), gleich = alt && l.length > 1 ? l.filter((x) => klein(x.kern) !== klein(alt.kern)) : l; if (gleich.length > 1) return null;
  if (gleich.length) { const n = gleich[0], tag = z.jetzt && new RegExp(`^(?:${TAGE.join("|")})$`, "iu").test(n.kern) ? tagDerWoche(n.kern, zeitLesen(davor, z.jetzt), davor, berlinTag(z.jetzt), z.jetzt) : null; return { ...n, kern: tag ? tag.replace(/^am\s+/u, "") : n.kern }; }
  if (!alt) return null; const nackt = /(?:^|\s)(dies|nächst|übernächst|letzt|vorletzt|vorig)e[nrsm]?[\s?.!]*$/iu.exec(f), haupt = /(\p{L}+)$/u.exec(alt.kern); if (nackt && haupt && ENDUNG[klein(haupt[1])]) return { kern: `${klein(nackt[1])}${ENDUNG[klein(haupt[1])]} ${haupt[1]}`, vor: "" };
  const nr = /(?:^|\s)(\d{1,2})\.(?=$|[\s?!,.])/u.exec(f), mon = new RegExp(`^\\d{1,2}\\.\\s?(${M}|\\d{1,2}\\.)`, "iu").exec(alt.kern); if (nr && mon) return { kern: `${nr[1]}. ${mon[1]}`.replace(/\.\s(?=\d)/u, "."), vor: "" };
  const um = VORHER.test(f) ? -1 : NACHHER.test(f) ? 1 : 0, einheit = (/(?:^|\s)(tag|woche|monat|jahr)(?=$|[\s,.!?])/iu.exec(f) || [])[1], passt = !einheit || (klein(einheit) === "tag" ? istTag(alt) : new RegExp(`${einheit}$|${klein(einheit) === "monat" ? `^(?:${M})$` : klein(einheit) === "woche" ? "^kw" : "^$"}`, "iu").test(alt.kern)), s = um && passt ? schritt(alt.kern, um) : null; return s ? { kern: s, vor: "" } : null;
}

// ---- einfügen --------------------------------------------------------------------------------------------
const TEILCHEN = /\s(?:(?:krank|urlaub|frei)\s+)?(?:ein|an|aus|ab|frei|rein|raus|unter|vor|nach|zu|mit|fest|zurück|weg|hin|her)$/iu;
/** Ein Stück mehr : bei der Frage am Ende, beim Auftrag vor dem letzten kleinen Wort (« Leg … an ») und vor dem Text der Nachricht. */
function anfuegen(satz, stueck) {
  const s = txt(satz), ende = (/[?.!]+$/u.exec(s) || [""])[0], voll = s.slice(0, s.length - ende.length), k = kopfEnde(voll), kopf = voll.slice(0, k), rest = voll.slice(k), t = istFrage(s) ? null : TEILCHEN.exec(kopf); return `${t ? `${kopf.slice(0, t.index)} ${stueck}${t[0]}` : `${kopf} ${stueck}`}${rest}${ende}`;
}
const gleichFrage = (satz, davor) => (istFrage(davor) ? `${txt(satz).replace(/[?.!\s]+$/u, "")}?` : satz), neu = (satz, davor, mehr = {}) => { const s = gross(gleichFrage(txt(satz), davor)); return klein(s) === klein(davor) ? null : { satz: s, ...mehr }; };
const kopfVon = (s) => s.slice(0, kopfEnde(s));

// ---- Tag -------------------------------------------------------------------------------------------------
function anderer(folge, davor, z) {
  const l = zeiten(kopfVon(davor)), alle = l.length ? l : zeiten(davor), probe = neueZeit(folge, alle[0], davor, z); if (!probe) return null; const passt = alle.length > 1 ? alle.filter((x) => istTag(x) === istTag({ ...probe, typ: typVon(probe.kern) })) : alle; if (passt.length > 1 || (alle.length && !passt.length)) return null;
  const alt = passt[0], n = alle.length > 1 ? neueZeit(folge, alt, davor, z) : probe; if (!n) return null; const t = zeitText(alt, n.kern, n.vor); return neu(alt ? setz(davor, alt, t) : anfuegen(davor, t), davor, auftrag(davor, z));
}
const auftrag = (davor, z) => (istFrage(davor) ? {} : z.offen === false ? { dazu: true } : { statt: true });
function tagDazu(folge, davor, z) {
  const l = zeiten(kopfVon(davor)).filter(istTag), alle = l.length ? l : zeiten(davor).filter(istTag); if (alle.length !== 1) return istFrage(davor) ? null : spanneWeiter(folge, davor, alle, z); const alt = alle[0], bis = new RegExp(`(?:^|\\s)bis\\s`, "iu").test(folge), wt = TAGE.findIndex((x) => klein(x) === klein(alt.kern)), von = (b) => (b ? `von ${alsKern(alt.kern)} bis ${b}` : null);
  const datum = new RegExp(`^(\\d{1,2})\\.\\s?(${M})(.*)$`, "iu").exec(alt.kern), zahl = (/(?:^|\s)(\p{L}+|\d)\s+(?:tage?|nächte?|nacht)(?=\s|$|[.!?])/iu.exec(folge) || [])[1], mehr = zahl ? /^eine?n?$/iu.test(zahl) ? 1 : Number(/^\d/u.test(zahl) ? zahl : zahlWort(zahl.replace(/^beiden$/iu, "zwei"))) : 0;
  if (/rest\s+der\s+woche|ganze\s+woche/iu.test(folge)) return wt >= 0 && wt < 4 ? dazu(davor, alt, von("Freitag"), z, wt + 1 < 4 ? `von ${TAGE[wt + 1]} bis Freitag` : "am Freitag") : null;
  if (mehr > 0 && mehr < 7 && /länger|mehr|danach|dazu|weiter/iu.test(folge)) { if (datum) return dazu(davor, alt, mehr === 1 ? `am ${datum[1]}. und ${Number(datum[1]) + 1}. ${datum[2]}` : `vom ${datum[1]}. bis ${Number(datum[1]) + mehr}. ${datum[2]}`, z, null); const b = wt >= 0 ? TAGE[wt + mehr] : mehr === 1 ? schritt(alt.kern, 1) : null; return b ? dazu(davor, alt, mehr === 1 ? undFrei(alt, b) : von(b), z, mehr === 1 ? zeitText(alt, b) : null) : null; }
  const n = neueZeit(folge, alt, davor, z); if (!n || klein(n.kern) === klein(alt.kern)) return null; if (istFrage(davor)) return neu(setz(davor, alt, zeitText(alt, n.kern, n.vor)), davor);
  const nd = new RegExp(`^(\\d{1,2})\\.\\s?(${M})(.*)$`, "iu").exec(n.kern); if (datum && nd && klein(datum[2]) === klein(nd[2])) return dazu(davor, alt, bis ? `vom ${datum[1]}. bis ${nd[1]}. ${datum[2]}` : `${alt.vor || "am"} ${datum[1]}. und ${nd[1]}. ${datum[2]}`, z, bis ? null : zeitText(alt, n.kern));
  if (bis) return dazu(davor, alt, von(alsKern(n.kern)), z, null); return dazu(davor, alt, undFrei(alt, alsKern(n.kern)), z, zeitText(alt, n.kern));
}
/** « am Montag und Mittwoch » : das Verhältniswort steht einmal, außer es passt nicht zu beiden (« heute und am Freitag »). */
const undFrei = (alt, b) => { const a = [alt.vor, alt.art, alsKern(alt.kern)].filter(Boolean).join(" "); return `${a} und ${!alt.vor && typVon(alt.kern) === "wort" && typVon(b) === "tag" ? "am " : ""}${b}`; };
/** Der Auftrag wartet noch : er bekommt beide Tage. Ist er schon getan, gilt der neue nur für den Tag, der dazukommt. */
const dazu = (davor, alt, beide, z, allein) => (z.offen === false ? (allein ? neu(setz(davor, alt, allein), davor, { dazu: true }) : null) : neu(setz(davor, alt, beide), davor, { statt: true }));
/** « von Montag bis Mittwoch », dann « Donnerstag auch » : die Spanne wird länger, wenn der Tag gleich danach kommt. */
function spanneWeiter(folge, davor, l, z) {
  if (l.length !== 2 || !/^bis$/u.test(l[1].vor) || z.offen === false) return null; const n = neueZeit(folge, l[1], davor, z); if (!n || (!/(?:^|\s)bis\s/iu.test(folge) && klein(schritt(l[1].kern, 1)) !== klein(n.kern))) return null; return neu(setz(davor, l[1], `bis ${alsKern(n.kern)}`), davor, { statt: true });
}

// ---- Person, Ort, Ding -----------------------------------------------------------------------------------
const ANDERE = /(?:^|\s)(?:der|die|das|den|dem)\s+andere[nr]?(?=$|[\s,.!?])/iu, BEI = /^(?:bei|mit|neben|statt|zu|von)$/u;
/** Was der Folgesatz neu nennt : alle Namen, die nicht schon davor standen. « nicht Kira, Oda », « Dario hat schon eins, Elif ist es ». */
function neuer(folge, liste, alte, letzte, voll = false) {
  const l = namen(folge, liste), da = l.filter((x) => !alte.some((a) => a.name && a.name === x.name)); if (da.some((x) => x.mehr)) return { mehr: da.find((x) => x.mehr).mehr };
  if (da.length === 1) return { wort: voll ? da[0].name : da[0].wort, vor: da[0].vor }; if (da.length === 2 && /^\s*(?:und|,)\s*(?:die\s+|der\s+|den\s+)?$/iu.test(folge.slice(da[0].i + da[0].len, da[1].i))) return { wort: `${da[0].wort} und ${da[1].wort}`, vor: da[0].vor }; if (da.length) return null;
  if (!l.length && ANDERE.test(folge)) { const o = [...new Set(L(letzte))].filter((n) => !alte.some((a) => a.name === n || klein(a.wort) === klein(n))); return o.length === 1 ? { wort: o[0], vor: "" } : o.length ? { mehr: o } : null; } return null;
}
/** Welcher der alten Namen geht : der verneinte, der mit demselben Verhältniswort, sonst der einzige, der nicht nur dabei ist (« Setz Oda bei Silas ins Auto » : Oda). */
function welcher(alte, folge, n) {
  if (alte.length < 2) return alte[0] || null; const nicht = alte.filter((a) => new RegExp(`(?:nicht|statt|falsch)\\s+(?:für\\s+|bei\\s+|an\\s+)?${esc(a.wort)}(?!\\p{L})`, "iu").test(folge)); if (nicht.length === 1) return nicht[0];
  const gleich = n.vor && BEI.test(n.vor) ? alte.filter((a) => a.vor === n.vor) : []; if (gleich.length === 1) return gleich[0]; const frei = alte.filter((a) => !BEI.test(a.vor)); return frei.length === 1 ? frei[0] : null;
}
/** « Pension Probe » macht aus Bruno Probst-Probe keinen Gemeinten : ganze Namen anderer Dinge werden zugedeckt, gleich lang. */
const verdeckt = (s, fremd) => L(fremd).reduce((t, n) => (/\s/u.test(txt(n)) ? t.replace(new RegExp(esc(txt(n)), "giu"), (m) => "\u0002".repeat(m.length)) : t), s);
function name(folge0, davor0, z, { liste, letzte, mehr, frage, ohne = null, fremd = [], voll = false }) {
  const davor = verdeckt(davor0, fremd), folge = verdeckt(folge0, fremd), kopf = kopfVon(davor), da = namen(kopf, liste), alte = da.length ? da : namen(davor, liste), n = neuer(folge, liste, alte, letzte, voll); if (!n) return null; const bau = (w, a) => (a ? neu(setz(davor0, a, w), davor0, mehr) : ohne ? neu(anfuegen(davor0, `${ohne} ${w}`), davor0, mehr) : null);
  if (n.mehr) { const a = welcher(alte, folge, { vor: "" }), l = alte.length && !a ? [] : n.mehr.slice(0, 8).map((w) => ({ text: w, ...bau(w, a) })).filter((x) => x.satz); return l.length ? { frage, wahl: l.map(({ text, satz }) => ({ text, satz })) } : null; }
  const a = welcher(alte, folge, n); if (!a && alte.length) { const l = alte.map((x) => ({ text: `${n.wort} statt ${x.wort}`, ...bau(n.wort, x) })).filter((x) => x.satz); return l.length > 1 ? { frage: "Für wen soll das gelten?", wahl: l.map(({ text, satz }) => ({ text, satz })) } : null; } return bau(n.wort, a);
}
const FUELL = /^(?:und|aber|ach|nein|nee|ne|nö|doch|lieber|besser|bitte|auch|noch|jetzt|bei|für|an|in|von|mit|wie|ist|sind|das|der|die|den|dem|was|wo|wann|wer|hat|haben|ich|meinte?|war|gemeint|welche|viele|sieht|es|aus|nicht|sondern|statt|halt|moment|stopp|so|er|sie|wir|du|ihr|man)$/iu;
const hauptworte = (s) => [...s.matchAll(/(?:^|[\s,])((?:der|die|das|den|dem)\s+)?(\p{Lu}[\p{L}-]+)(?=$|[\s,.!?])/gu)].map((m) => ({ i: m.index + m[0].length - m[2].length, len: m[2].length, wort: m[2], art: !!m[1], ganz: m[0].trim() })).filter((x) => !FUELL.test(x.wort));
function ding(folge, davor, z) {
  const w = z.woerter || {}, mehr = auftrag(davor, z), kopf = kopfVon(davor);
  { const a = wagen(kopf, L(z.letzte && z.letzte.fahrzeuge)), n = wagen(folge, L(z.letzte && z.letzte.fahrzeuge)).filter((x) => !a.some((y) => klein(y.name) === klein(x.name))); if (a.length === 1 && n.length === 1) return neu(setz(davor, a[0], n[0].wort), davor, mehr); const nr = a.length === 1 && /(?:^|\s)(?:der|die|das|den|dem|nummer|nr\.?)\s+(\d{1,3})(?:er|te|ten)?(?=$|[\s.!?])/iu.exec(folge); if (nr) return neu(setz(davor, a[0], a[0].wort.replace(/\d+$/u, nr[1])), davor, mehr); if (a.length > 1 && n.length) return null; }
  for (const [liste, letzte] of [[w.kunden, null], [w.projekte, null], [w.haeuser, L(z.letzte && z.letzte.haeuser)], [w.funktionen, null]]) if (namen(kopf, liste).length) { const r = name(folge, davor, z, { liste, letzte, mehr, frage: "Was meinst du?", voll: liste === w.haeuser }); if (r) return r; }
  const n = hauptworte(gross0(folge)).filter((x) => !hauptworte(kopf).some((y) => y.wort === x.wort)); if (n.length !== 1 || /(?:^|\s)(?:beim|zum|zur|im|vom|mit|ohne)\s/iu.test(folge)) return null; const alt = hauptworte(kopf).filter((x) => x.i > 0 && !new RegExp(`^(?:${KERN})$`, "iu").test(x.wort) && ![...L(w.personen), ...L(w.baustellen)].some((p) => p.split(/\s+/u).includes(x.wort))), zahl = alt.filter((x) => /(?:\d|wie\s+viele|welche|an)\s+$/iu.test(kopf.slice(0, x.i))), art = alt.filter((x) => x.art), a = (n[0].art && art.length === 1 ? art : zahl.length === 1 ? zahl : alt.length === 1 ? alt : [])[0]; if (!a) return null;
  if (a.art && n[0].art) { const i = kopf.slice(0, a.i).search(/(?:der|die|das|den|dem)\s+$/iu); return neu(`${davor.slice(0, i)}${n[0].ganz}${davor.slice(a.i + a.len)}`, davor, mehr); } return neu(setz(davor, a, n[0].wort), davor, mehr);
}
const gross0 = (s) => s.replace(/^\p{Lu}(?=\p{L}*(?:\s|,))/u, (c) => (FUELL.test((/^\p{L}+/u.exec(s) || [""])[0]) ? c.toLowerCase() : c));

// ---- Wert ------------------------------------------------------------------------------------------------
const ZAHLWERT = "(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,:]\\d{1,2})?)", EINHEIT = "€|euro|cent|%|prozent|uhr|stück|liter|km|stunden?|std\\.?|tage?n?|wochen?|monate?n?|nächte|paar|leute|personen|mann", DAUER = new RegExp(`${VOR}(?:für\\s+)?((?:\\d{1,3}|\\p{L}+)\\s+(?:tage?|nächte|nacht|wochen?|monate?|jahre?))${NACH}`, "iu"), UHR = new RegExp(`(?:um\\s+|gegen\\s+|auf\\s+|ab\\s+|bis\\s+)?${ZAHLWERT}\\s*uhr`, "iu");
/** Die eine Zahl des Satzes, die gemeint sein kann : Geld zuerst, sonst die einzige, die kein Datum und keine Nummer eines Wagens ist. */
function zahlStelle(s, uhr) {
  const l = [], re = new RegExp(`${VOR}${ZAHLWERT}(?:\\s*(${EINHEIT}))?${NACH}`, "giu"); for (let m = re.exec(s); m; m = re.exec(s)) { const i = m.index + m[1].length, vor = s.slice(0, i); re.lastIndex = i + 1; if (/^\.\s?(?:\p{L}|\d)/u.test(s.slice(i + m[2].length)) && new RegExp(`^\\.\\s?(?:${M}|\\d)`, "iu").test(s.slice(i + m[2].length))) continue; if (/(?:kastenwagen|kombi|kleinwagen|bus|sprinter|transporter|lkw|pkw|kw|nummer|nr\.?|vom|bis|von)\s*$/iu.test(vor) && !m[3]) continue; l.push({ i, len: m[2].length, einheit: klein(m[3]), wort: m[2] }); }
  if (uhr) { const u = l.filter((x) => x.einheit === "uhr"); return u.length === 1 ? u[0] : null; } const geld = l.filter((x) => /^(?:€|euro)$/u.test(x.einheit)); if (geld.length === 1) return geld[0]; return l.length === 1 ? l[0] : null;
}
const zahlIn = (f) => { const m = new RegExp(`${VOR}${ZAHLWERT}(?:er)?(?:\\s*(${EINHEIT}))?[.!]?(?=$|[\\s,!?])`, "iu").exec(f); if (m) return { zahl: m[2], einheit: klein(m[3]) }; for (const w of f.split(/[\s,.!?]+/u)) { if (/^(?:ein|eine|einen|einem|einer|eins)$/iu.test(w)) continue; const n = /^\p{L}+$/u.test(w) ? zahlWort(w) : null; if (n !== null) { const nach = new RegExp(`${esc(w)}\\s+(${EINHEIT})(?!\\p{L})`, "iu").exec(f); return { zahl: String(n), einheit: klein(nach && nach[1]) }; } } return null; };
function wert(folge, davor, z) {
  const f = folge.replace(/^(?:(?:nein|nee|ne|nö|ach|doch|lieber|besser|halt|quatsch|stopp|und|sondern|dann|bitte|also|das ist zu (?:viel|wenig)|zu (?:viel|wenig))(?=[\s,.!])[\s,.!]*)+/iu, "").replace(/^(?:mach|nimm|sagen wir|eher|nur)\s+/iu, "").replace(/[.!?\s]+$/u, (e) => (/\d/u.test(folge.at(-e.length - 1) || "") && e[0] === "." ? "." : "")), mehr = auftrag(davor, z), kopf = kopfVon(davor);
  const bis = /(?:^|\s)(ab|bis|vom?|seit)\s+(?:(?:zum|zur|dem|den)\s+)?\S/iu.exec(f), za = zeiten(kopf), zf = zeiten(f);
  if (zf.length === 2 && /^bis$/u.test(zf[1].vor)) { const st = `von ${alsKern(zf[0].kern)} bis ${alsKern(zf[1].kern)}`; if (!za.length) return neu(anfuegen(davor, st), davor, mehr); if (za.length === 1) return neu(setz(davor, za[0], st), davor, mehr); return za.length === 2 && za[1].vor === "bis" ? neu(`${davor.slice(0, za[0].i)}${st}${davor.slice(za[1].i + za[1].len)}`, davor, mehr) : null; }
  const spanne = new RegExp(`(vom\\s+)(\\d{1,2})\\.\\s*(bis\\s+(?:zum\\s+)?)(\\d{1,2})\\.(\\s?(?:${M}|\\d))`, "iu").exec(kopf), nr = /(?:^|\s)(ab|bis|vom)\s+(?:(?:zum|dem|den)\s+)?(\d{1,2})\.(?!\d)/iu.exec(f);
  if (spanne && nr) return neu(davor.replace(spanne[0], () => (/^bis$/iu.test(nr[1]) ? `${spanne[1]}${spanne[2]}. ${spanne[3]}${nr[2]}.${spanne[5]}` : `${spanne[1]}${nr[2]}. ${spanne[3]}${spanne[4]}.${spanne[5]}`)), davor, mehr);
  if (bis && za.length === 1 && (zf.length === 1 || nr)) {
    const n = neueZeit(f, za[0], davor, z), v = klein(bis[1]), alt = za[0]; if (!n) return null; if (v === "bis" && alt.vor && alt.vor !== "bis") { const a = /^(\d{1,2}\.)\s?(\p{L}+)$/u.exec(alt.kern), b = /^(\d{1,2}\.)\s?(\p{L}+)$/u.exec(n.kern); return neu(setz(davor, alt, a && b && klein(a[2]) === klein(b[2]) ? `vom ${a[1]} bis ${b[1]} ${b[2]}` : `von ${alsKern(alt.kern)} bis ${alsKern(n.kern)}`), davor, mehr); }
    if (alt.vor === v) return neu(setz(davor, alt, `${v} ${alsKern(n.kern)}`), davor, mehr); return alt.vor ? neu(setz(davor, alt, `${v} ${alsKern(n.kern)}`), davor, mehr) : neu(anfuegen(davor, `${v} ${alsKern(n.kern)}`), davor, mehr);
  }
  if (bis && !za.length && zf.length === 1 && f.split(/\s+/u).length < 6) return neu(anfuegen(davor, `${klein(bis[1])} ${alsKern(zf[0].kern)}`), davor, mehr);
  const d = DAUER.exec(f), dauerZahl = d && (/^\d/u.test(d[2]) || zahlWort(d[2].split(/\s/u)[0]) !== null); if (dauerZahl) { const a = DAUER.exec(kopf); return a && (/^\d/u.test(a[2]) || zahlWort(a[2].split(/\s/u)[0]) !== null) ? neu(davor.replace(a[2], () => d[2]), davor, mehr) : neu(anfuegen(davor, `für ${d[2]}`), davor, mehr); }
  const korrigiert = klein(f) !== klein(folge.replace(/[.!?\s]+$/u, "").replace(/^(?:(?:und|dann|bitte|also)\s+)+/iu, "")), stueck = STUECKE.exec(f); if (stueck && !korrigiert && !istFrage(davor) && !UHR_NUR.test(f) && f.split(/\s+/u).length < 9 && !new RegExp(`(?:^|\\s)${stueck[1]}\\s`, "iu").test(/^(?:am|im)$/iu.test(stueck[1]) ? "" : kopf)) return /^weil$/iu.test(stueck[1]) ? neu(`${davor.replace(/[.!\s]+$/u, "")}, ${f}`, davor, mehr) : zf.length && za.length ? null : neu(anfuegen(davor, f), davor, mehr);
  const n = zahlIn(f); if (!n) return null; const nackt = /^(?:\p{L}+|\d+)$/u.test(f) && /^(Bestell\p{L}*|(?:Ich|Wir)\s+brauchen?)\s+(?=\p{Lu})/u.exec(davor); if (nackt) return neu(`${nackt[0]}${n.zahl} ${davor.slice(nackt[0].length)}`, davor, mehr); const alsUhr = n.einheit === "uhr" || /:/u.test(n.zahl) || (/(?:^|\s)(?:um|gegen)\s/iu.test(f) && Number(n.zahl) < 25), ort = zahlStelle(davor, alsUhr); if (ort && n.einheit && ort.einheit && !gleicheEinheit(n.einheit, ort.einheit)) return null;
  if (ort) return neu(`${davor.slice(0, ort.i)}${n.zahl}${davor.slice(ort.i + ort.len)}`, davor, mehr); if (alsUhr && Number(n.zahl.split(/[:.]/u)[0]) < 25 && !UHR.test(davor)) { const u = `${/(?:^|\s)gegen\s|(?:^|\s)so\s/iu.test(f) ? "gegen" : "um"} ${n.zahl} Uhr`; const s = /(?:^|\s)(?:später|früher)(?=$|[\s,.!])/iu.exec(davor); return neu(s ? davor.replace(s[0], ` ${u}`) : anfuegen(davor, u), davor, mehr); } return null;
}
/** Eine Angabe, die einfach dazukommt : wörtlich übernommen, kein Wort geht verloren. */
const STUECKE = /^(für|ohne|mit|nach|als|weil|auf|von|am|im|wegen)\s+\S/iu, UHR_NUR = /^(?:auf|um|gegen)\s+(?:\d{1,2}(?:[:.]\d\d)?|\p{L}+)(?:\s+uhr)?$/iu;
const gleicheEinheit = (a, b) => { const g = (e) => (/^(?:€|euro)$/u.test(e) ? "€" : e.replace(/(?:en|n|e)$/u, "")); return g(a) === g(b); };

// ---- nur, Bezug ------------------------------------------------------------------------------------------
const STUECK = /^([Ww]elche[rsn]?)\s+((?:\p{Ll}+en?\s+)?)(\p{Lu}[\p{L}-]+)/u;
function nur(folge, davor, z) {
  const w = z.woerter || {}, o = namen(folge, w.baustellen), p = namen(folge, w.personen), k = namen(folge, w.kunden), t = zeiten(folge); if (o.length + p.length + k.length + t.length > 1 || [...o, ...p, ...k].some((x) => x.mehr)) return null;
  if (o.length) { if (namen(davor, w.baustellen).length) return null; const st = `${istFrage(davor) ? "" : "nur "}${/nachweis|frist|(?:^|\s)plan\s/iu.test(davor) ? "für" : "in"} ${o[0].wort}`, m = STUECK.exec(davor); return neu(m ? `${m[0]} ${st}${davor.slice(m[0].length)}` : anfuegen(davor, st), davor, auftrag(davor, z)); } if (t.length) return zeiten(davor).length ? null : neu(anfuegen(davor, zeitText(null, t[0].kern)), davor);
  if (p.length || k.length) { const x = (p[0] || k[0]).wort, m = STUECK.exec(davor); return m && !namen(davor, p.length ? w.personen : w.kunden).length ? neu(`${m[0]} von ${x}${davor.slice(m[0].length)}`, davor) : null; }
  const m = STUECK.exec(davor), eng = /(?:^|\s)((?:über|unter|ab|bis|mit|ohne|aus|bei)\s+.+?)[\s.!?]*$/iu.exec(folge), wie = /(?:^|\s)(?:die|den|das)\s+(\p{Ll}+en)[\s.!?]*$/u.exec(folge); if (eng) return m ? neu(`${m[0]} ${eng[1]}${davor.slice(m[0].length)}`, davor) : neu(anfuegen(davor, eng[1]), davor); return wie && m ? neu(`${m[1]} ${wie[1]} ${m[2]}${m[3]}${davor.slice(m[0].length)}`, davor) : null;
}
const NR = [["erste[nrs]?", 0], ["zweite[nrs]?", 1], ["dritte[nrs]?", 2], ["letzte[nrs]?", -1]], ALLE = /(^|\s)(?:[Aa]lle[n]?|[Ii]hnen|[Dd]enen|(?:[Dd]ie|[Dd]en)\s+beiden|[Bb]eiden)(?=$|[\s,.!?])/u;
/** Ein Fürwort steht allein : danach kommt kein Hauptwort und keine Zahl (« den Urlaub », « den 8. » sind keine). */
const ALLEIN = "(?=$|[,.!?]|\\s(?!\\p{Lu}|\\d|beiden|(?:erst|zweit|dritt|letzt|nächst|ander)e))", ER = new RegExp(`(^|\\s)(?:[Ee]r|[Ii]hn|[Ii]hm|[Ii]hr|[Ss]ie)${ALLEIN}`, "u"), DER = new RegExp(`(^|\\s)(?:[Dd]en|[Dd]em|[Dd]er)${ALLEIN}`, "u"), DORT = /(^|\s)(?:(von|aus|bis)\s+)?(?:[Dd]a|[Dd]ort|[Dd]ahin|[Dd]orthin|hin)(?=$|[\s,.!?])/u;
/** Das Ding des Satzes davor mit seinem Artikel : « der Nachweis von Musterstadt vom Dienstag », « Absperrbaken ». Das Fürwort muss dazu passen. */
function dingDavor(davor, s, z) {
  const m = /(?:^|\s)(der|die|das|den|dem)\s+((?:\p{Ll}+en?\s+)?\p{Lu}[\p{L}-]+)((?:\s+(?:von|vom|für|in|bei|aus)\s+(?:\p{Ll}+\s+)?(?:\p{Lu}[\p{L}-]*|\d+\.)(?:\s+\p{Lu}[\p{L}-]*)?)*)/u.exec(davor), viele = /(?:[Ww]ie\s+viele|\san|[Ww]o\s+(?:sind|liegen)\s+(?:alle|die))\s+(\p{Lu}[\p{L}-]+)/u.exec(davor);
  const nochmal = viele && /(^|\s)(\d+)\s+(davon|neue)(?=$|[\s,.!?])/u.exec(s); if (nochmal) return s.replace(nochmal[0], () => `${nochmal[1]}${nochmal[2]}${nochmal[3] === "neue" ? " neue" : ""} ${viele[1]}`); if (viele) { const p = new RegExp(`(^|\\s)([Dd]ie|[Ss]ie)(?:\\s+alle)?${ALLEIN}`, "u"); const wer = namen(davor, L((z.woerter || {}).personen)), von = wer.length === 1 && wer[0].name ? ` von ${wer[0].wort}` : ""; return p.test(s) ? s.replace(p, (_, a) => `${a}die ${viele[1]}${von}`) : null; }
  if (m && (/(?:^|\s)(?:in|bei|von|mit|zu|aus|auf|an|für|unter)$/iu.test(davor.slice(0, m.index)) || (klein(m[1]) === "das" && istFrage(s)))) return null; if (!m || namen(m[2], [...L((z.woerter || {}).personen), ...L((z.woerter || {}).baustellen)]).length) return null; const a = klein(m[1]), f = a === "die" ? /[Dd]ie|[Ss]ie/u : a === "das" ? /[Dd]as|[Ee]s/u : /[Ii]hn|[Dd]en|[Dd]er|[Ee]r/u, p = new RegExp(`(^|\\s)(${f.source})${ALLEIN}`, "u"), t = p.exec(s); if (!t) return null;
  const w = klein(t[2]), art = a === "die" ? "die" : a === "das" ? "das" : w === "ihn" || w === "den" ? "den" : "der"; return s.replace(p, (_, v) => `${v}${art} ${m[2]}${m[3]}`);
}
const reihe = (l) => (l.length === 2 ? l.join(" und ") : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`);
/** Die Person, der Wagen, der Ort, von dem gerade die Rede ist, an die Stelle des Fürworts. Steht dort mehr als einer, fragt Wily. */
const SACHE_TUN = /^(?:verlänger|erhöh|genehmig|bestätig|forder|lehn|zahl|gib\s+\S+\s+frei|nimm\s+\S+\s+an(?:$|[\s.!]))/iu, MENSCH_TUN = /^(?:plan|setz|ersetz|tausch|ruf|frag|schreib|mahn|erinner|schick|pack|meld|nimm)/iu;
function bezug(folge, davor, z, art) {
  const w = z.woerter || {}, le = z.letzte || {}, kopf = kopfVon(davor), liste = art === "ort" ? [...L(w.baustellen), ...L(le.orte)] : [...L(w.personen), ...L(le.personen)], s = txt(folge).replace(/^(?:und|dann|ok|okay|gut|ja)[\s,]+/iu, "");
  const imSatz = art === "ding" ? wagen(kopf, L(le.fahrzeuge)).map((x) => x.wort) : namen(kopf, liste).filter((x) => x.name).map((x) => x.wort), antwort = [...new Set(L(art === "ort" ? le.orte : art === "ding" ? (L(le.fahrzeuge).length ? le.fahrzeuge : le.sachen) : le.personen).map(txt).filter(Boolean))], gefragt = (art === "ort" ? /^(?:(?:auf|in|bei)\s+)?welche[rnm]?\s+(?:baustellen?|strecken?)(?!\p{L})/iu : art === "ding" ? /^welche[rsn]?\s+(?:auto|fahrzeug|wagen)/iu : /^(?:(?:bei|von|mit|für|an)\s+)?(?:wer|wen|wem|wessen)(?!\p{L})/iu).test(davor) /* die Frage sucht ihn : er steht in der Antwort, nicht im Satz */, da = imSatz.length && !gefragt ? imSatz : antwort, fertig = (t) => (!t || klein(t) === klein(s) ? null : mitZeit(t, davor, z, folge)), mit = (re, n, vor = "") => fertig(s.replace(re, (_, a, b) => `${a}${typeof b === "string" ? `${b} ` : vor}${n}`));
  for (const [r, i] of NR) { const re = new RegExp(`(^|\\s)(?:[Dd]er|[Dd]ie|[Dd]as|[Dd]en|[Dd]em)\\s+${r}(?:\\s+davon)?(?=$|[\\s,.!?])`, "u"), t = re.exec(s); if (t && (/^$|^[\s,.!?]*(?:$|\p{Ll})/u.test(s.slice(t.index + t[0].length)) || L(w.personen).some((p) => txt(p).split(/\s+/u)[0] === (/^\s*(\p{L}+)/u.exec(s.slice(t.index + t[0].length)) || [])[1]))) { const n = antwort.length ? antwort.at(i) : null; return n ? mit(re, n) : null; } }
  if (art === "person" && ALLE.test(s)) return antwort.length > 1 ? mit(ALLE, reihe(antwort)) : null; if (art === "ding" && !da.length) return fertig(dingDavor(davor, s, z)); if (!da.length) return null;
  const re = art === "ort" ? DORT : art === "ding" ? [ER, DER, new RegExp(`(^|\\s)[Dd]as${ALLEIN.replace("beiden", "beiden|viel|wenig|so|alles|richtig|normal")}`, "u")].find((x) => x.test(s)) : [ER, DER].filter((x) => x.test(s)).sort((a, b) => s.search(a) - s.search(b))[0]; if (!re || !re.test(s)) return null; if (art === "person" && !istFrage(folge) && (SACHE_TUN.test(s) || (re === DER && !MENSCH_TUN.test(s)))) { const t = dingDavor(davor, s, z); if (t || SACHE_TUN.test(s) || (imSatz.length && !gefragt)) return fertig(t); } /* « verlängere den » meint den Vertrag, nicht den Menschen */ const vor = art === "ort" ? (/(?:^|\s)(?:dahin|dorthin|hin)(?=$|[\s,.!?])/iu.test(s) ? "nach " : "in ") : "";
  if (da.length === 1) return mit(re, da[0], vor); const l = da.slice(0, 8).map((n) => ({ text: n, ...mit(re, n, vor) })).filter((x) => x.satz); return l.length > 1 ? { frage: art === "ort" ? "Welche Baustelle meinst du?" : art === "ding" ? "Was meinst du?" : "Wen meinst du?", wahl: l.map(({ text, satz }) => ({ text, satz })) } : null;
}
const BRIEF = /^(?:schreib|sag|schick|erinner|ruf|frag|informier|teil|mahn)/iu, VERB = /(?:^|\s)(?:ist|sind|war|waren|hat|haben|kann|können|muss|müssen|soll|geht|kommt|kommen|fährt|fahren|fehlt|fehlen|arbeitet|arbeiten|reicht|gibt|braucht|brauchen|läuft|liegt|steht|leitet|wohnt|schläft|treffen)(?=$|[\s,.!?])/iu;
/** Der Tag von eben gehört dazu, wenn der neue Satz keinen nennt ; eine Nachricht bekommt keinen Tag, den niemand gesagt hat. */
function mitZeit(satz, davor, z, folge) {
  const alt = zeiten(kopfVon(davor)), s = gross(txt(satz)), frage = istFrage(folge) || istFrage(s), t = alt.length === 1 && !/^(?:woche|monat|jahr|quartal)$/iu.test(alt[0].kern) && !zeiten(s).length && !BRIEF.test(s) ? [alt[0].vor, alt[0].art, alsKern(alt[0].kern)].filter(Boolean).join(" ") : ""; const mit = t ? anfuegen(s, t) : s; return { satz: frage ? `${mit.replace(/[?.!\s]+$/u, "")}?` : mit };
}
/** « wer hat noch Platz im Auto? » nach dem Montag : derselbe Satz mit Tag und Ort von eben. Ein Bruchstück ohne Tunwort (« ab wann? ») bleibt bei den Regeln des Gesprächs. */
function thema(folge, davor, z) {
  const w = z.woerter || {}, s = txt(folge).replace(/^(?:und|dann|ok|okay)[\s,]+/iu, ""); if (!VERB.test(s) || s.split(/\s+/u).length < 3) return null; const o = namen(kopfVon(davor), w.baustellen), a = mitZeit(s, davor, z, folge).satz, b = o.length === 1 && !namen(s, w.baustellen).length ? anfuegen(a, `${/^(?:nach|für|von|bei)$/u.test(o[0].vor) ? o[0].vor : "in"} ${o[0].wort}`) : a; return klein(b).replace(/[?.!]/gu, "") === klein(s).replace(/[?.!]/gu, "") ? null : { satz: b };
}

/** Ein Hauptwort der Person, das im neuen Satz nicht vorkommt (« bis Mittwoch in die Werkstatt ») : dann ist etwas verloren, und es wird nichts zusammengesetzt. */
const ganz = (r, folge) => (r && r.satz && hauptworte(folge).some((x) => x.i > 0 && !klein(r.satz).includes(klein(x.wort))) ? null : r);

/** « ab dem ersten Januar », « halb sechs » : in Ziffern, damit nichts verloren geht. */
const ORDNUNG = { ersten: 1, zweiten: 2, dritten: 3, vierten: 4, fünften: 5, sechsten: 6, siebten: 7, achten: 8, neunten: 9, zehnten: 10, elften: 11, zwölften: 12, fünfzehnten: 15, zwanzigsten: 20, dreißigsten: 30 };
const ziffern = (s) => s.replace(new RegExp(`(^|\\s)(${Object.keys(ORDNUNG).join("|")})\\s+(?=(?:${M})(?!\\p{L}))`, "giu"), (_, v, w) => `${v}${ORDNUNG[klein(w)]}. `).replace(/(^|\s)halb\s+(\p{L}+|\d{1,2})(?!\p{L})(?:\s+uhr)?/giu, (m, v, w) => { const n = /^\d/u.test(w) ? Number(w) : zahlWort(w); return n > 0 && n < 25 ? `${v}${n - 1 || 12}:30 Uhr` : m; });
/** Eine Zahl der Person steht auch im neuen Satz (« und Falk 80 » darf nicht 100 Euro bleiben) ; eine Wahl nur, wenn sie überall steht. */
const zahlen = (r, folge, davor, z) => {
  const l = [...folge.matchAll(/\d+(?:[.,:]\d+)*/gu)].map((m) => m[0]), da = (t) => l.every((n) => new RegExp(`(^|\\D)${esc(n)}(?!\\d)`, "u").test(t)); if (!r || !l.length || (!r.satz && !r.wahl)) return r; if (r.wahl) return r.wahl.every((x) => da(x.satz)) ? r : null; if (da(r.satz)) return r;
  const w = l.length === 1 ? wert(folge, r.satz, z) : null; return w && w.satz && da(w.satz) ? { ...r, satz: w.satz } : null;
};

/** Die eine Tür. */
export const wasAendert = (art, folge, davor, z = {}) => { const f = ziffern(txt(folge)); return zahlen(aendern(art, f, davor, z), f, txt(davor), z); };
function aendern(art, folge, davor, z) {
  const f = txt(folge), d = txt(davor), w = z.woerter || {}, le = z.letzte || {}; if (!f || !d || f.length > 200 || d.length > 400) return null;
  const person = (mehr) => name(f, d, z, { liste: [...L(w.personen), ...L(le.personen)], letzte: le.personen, mehr, frage: "Wen meinst du?", fremd: [...L(w.haeuser), ...L(w.kunden), ...L(w.projekte), ...L(w.baustellen)] });
  switch (art) {
    case "anderer_tag": return anderer(f, d, z); case "tag_dazu": return tagDazu(f, d, z);
    case "andere_person": return person(auftrag(d, z)); case "person_korrigieren": return person(auftrag(d, z)); case "gleiche_aktion_person": return istFrage(d) ? person({}) : person({ dazu: true });
    case "anderer_ort": return name(f, d, z, { liste: [...L(w.baustellen), ...L(le.orte)], letzte: le.orte, mehr: auftrag(d, z), frage: "Welche Baustelle meinst du?", ohne: istFrage(d) ? "in" : null });
    case "anderes_ding": return ding(f, d, z); case "wert": return ganz(wert(f, d, z), f); case "nur": return ganz(nur(f, d, z), f);
    case "abbrechen": return istFrage(d) ? null : z.offen === false ? { zurueck: true } : { nein: true }; case "warum": return { warum: true };
    case "bezug_person": return bezug(f, d, z, "person"); case "bezug_ding": return bezug(f, d, z, "ding"); case "bezug_ort": return bezug(f, d, z, "ort"); case "bezug_thema": return thema(f, d, z);
    default: return null;
  }
}
