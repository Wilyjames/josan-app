// ============================================================
//  DIE ZWEITE CHANCE (S5, 25.12.2026, im gebauten Bau gesehen) : die Karte fragt nach etwas, das im Satz schon steht, nur anders gesagt
//  (« … , doppelt gezählt » statt « : doppelt gezählt », « gilt bis Juli 2028 », das eine Auto der Person). Hier wird der Satz EINMAL so geschrieben, wie der Leser ihn kennt, und dieselbe Karte liest ihn neu.
//  Geschrieben wird nichts : die Karte zeigt den Wert, das « Ja » kommt danach. Hilft es nicht, bleibt die erste Frage stehen.
// ============================================================
import { euroGesagt } from "../../../lib/format.js";
import { txt, maVon, datumZahlen, periodeLesen, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus, isoWeek, anzeigeTag } from "../../../lib/dates.js"; import { glattDann } from "./ganzesWort1225.js"; import { zahlWort } from "../../../lib/assistent/namen1224.js"; import { orteImSatz } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { fahrzeugeImSatz } from "../../../lib/assistent/fahrzeugImSatz.js";

const GRUND = /\bgrund\b|\bwarum\b[^?]*\?/iu, WAGEN = /welches\s+fahrzeug|kennzeichen/iu, KONTAKT = /wer\s+ist\s+der\s+kontakt/iu, HAUS = /in\s+welches\s+haus/iu, WOCHE = /(?:welche|für\s+welche|die)\s+woche\b/iu, TAG = /(?:welche[rmn]?|der|den)\s+tag\b|^(?:ab\s+)?wann\b/iu, GILT = /bis\s+wann/iu;
const ohneEnde = (s) => txt(s).replace(/[\s.!…,;]+$/u, ""), MONATE = ["jan", "feb", "mär", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "dez"], z2 = (n) => String(n).padStart(2, "0");
/** Was ohne Tag « ab jetzt » heißt ; der Tag steht auf der Karte. */
const AB_JETZT = { uk_auszug: "heute", fz_werkstatt: "heute", fz_weg: "heute", fahrzeug: "ab heute", fz_statt: "ab heute", fz_frei: "ab heute" }, WOCHE_VORHER = new Set(["lnbereit", "ln_sammel", "ln_woche_zu", "ln_woche_auf"]);
const TEXT = /was\s+soll\s+(?:in\s+de[rm]\s+(?:nachricht|meldung|notiz|antwort)|wily\s+schreiben|ich\s+(?:de[mn]\s+\p{L}+\s+)?schreiben|dazu\s+stehen)|es\s+fehlt\s+der\s+text|was\s+ist\s+passiert|was\s+passiert\s+ist|worum\s+geht\s+es|was\s+zu\s+tun\s+ist|welcher\s+text/iu;
/** Was wie ein Grund klingt : ein Zustand oder ein Geschehen, kein Name, keine Zahl, kein Tag allein. */
const KEIN_GRUND = /^(?:bitte|danke|ja|nein|ok|sofort|gleich|jetzt|heute|morgen|gestern|dringend|schnell|am\s|ab\s|bis\s|um\s|von\s|für\s|minus\s|plus\s)|^[\d.,:\s-]+(?:std|stunden?|h|euro|€|uhr)?\.?$/iu;
/** Das Satzstück mit dem Grund, und der Satz davor. */
export function grundImSatz(satz) {
  const s = ohneEnde(satz); if (/:\s+\S/u.test(s)) return null;
  const mit = /^(.{4,}?)[,;.]?\s+(?:weil|denn|wegen|da(?=\s+(?:er|sie|es|das|die|der|ich|wir)\s)|aus\s+versehen|versehentlich)(?:\s+(.{3,}))?$/iu.exec(s); if (mit) return { kopf: ohneEnde(mit[1]), grund: txt(mit[2]) || "aus Versehen" };
  const h = textImSatz(s); if (h && h.vorn) return /(?:^|\s)(?:ist|sind|war|waren|hat|haben|wird|geht|zu\s+\p{L}+|nicht|kein\p{L}*)(?!\p{L})/iu.test(h.text) && !/\d{1,2}\.\d{1,2}\./u.test(h.text) ? { kopf: s, grund: h.text } : null;   // « der Übungsblick ist zu teuer, mach die Kündigung fertig »
  const teile = [...s.matchAll(/\s*(?:[,;](?!\d)|\s[-–—]|[.!](?=\s))\s*/gu)].filter((m) => !(/^\s*\./u.test(m[0]) && /\d$/u.test(s.slice(0, m.index)))).map((m) => [m.index, m.index + m[0].length]);   // 26.12 : der Punkt in « am 28.12. mit Alba » trennt nichts
  for (const [a, b] of teile) { const kopf = ohneEnde(s.slice(0, a)), grund = txt(s.slice(b)); if (kopf.length >= 4 && grund.length >= 4 && !KEIN_GRUND.test(grund)) return { kopf, grund }; }
  // « da war was doppelt » ohne Satzzeichen
  const da = /^(.{6,}?)\s+((?:da|das|es)\s+(?:war|ist|hat|wurde|stimmt)\s.{3,})$/iu.exec(s); return da ? { kopf: ohneEnde(da[1]), grund: txt(da[2]) } : null;
}
/** Der Text ohne Doppelpunkt : « … , dass der Bahnhof glatt ist », « sag den Vorarbeitern, die Leuchten gehören eingesammelt ». */
export function textImSatz(satz) {
  const s = ohneEnde(satz); if (/:\s+\S/u.test(s)) return null;
  const hinten = /^(.{8,}?),\s*((?:erfass|dokumentier|trag|schreib|notier|vermerk|mach|leg|lösch|streich|storn|setz|nimm|sperr|kündig)\p{L}*\s.{3,})$/iu.exec(s); if (hinten && !/^(?:bitte\s+)?(?:korrigier|zieh|lösch|setz|gib|nimm|sperr|storn|mach|trag|schreib|sag|schick)\p{L}*\s/iu.test(s)) return { kopf: hinten[2], text: txt(hinten[1]).replace(/^(?:also|du|ach|äh|hm|hallo|nu|sag\s+mal)[,\s]+/iu, ""), vorn: true };
  const m = /^(.{4,}?),?\s+da[sß]+\s+(.{4,})$/iu.exec(s) || /^(.{4,}?)\s*[,;]\s*(.{4,})$/u.exec(s) || /^(.{3,}?[^\d\s])\.\s+(.{4,})$/u.exec(s); return m ? { kopf: ohneEnde(m[1]), text: txt(m[2]) } : null;
}
/** Eine Woche, gesagt mit ihren Tagen : « vom 14. bis 20. », « am 16.12. ». */
export function wocheVonTag(satz, jetzt) {
  const s = datumZahlen(satz), heute = berlinTag(jetzt), m = /(?:^|\s)(\d{1,2})\.(?:(\d{1,2})\.(\d{4})?)?(?!\d)/u.exec(s); if (!m) return null; const [j, mo] = heute.split("-").map(Number); let tag = `${m[3] || j}-${z2(m[2] || mo)}-${z2(m[1])}`; if (Number.isNaN(Date.parse(tag))) return null; if (!m[3] && tag > heute) { const d = new Date(`${tag}T12:00:00Z`); if (m[2]) d.setUTCFullYear(d.getUTCFullYear() - 1); else d.setUTCMonth(d.getUTCMonth() - 1); tag = d.toISOString().slice(0, 10); }
  return `KW ${isoWeek(tag)}`;
}
/** « minus zwei », « anderthalb Stunden rauf » : die Stunden als Zahl. */
export function stundenGesagt(satz) {
  const s = txt(satz), wort = "(anderthalb|eineinhalb|zweieinhalb|dreieinhalb|viereinhalb|halbe|\\d+(?:[.,]\\d+)?|\\p{L}+)", m = new RegExp(`(?:^|\\s)(minus|plus)\\s+${wort}`, "iu").exec(s) || new RegExp(`(?:^|\\s)()${wort}\\s*(?:stund\\p{L}*|std\\.?|h)(?!\\p{L})`, "iu").exec(s); if (!m) return null;
  const w = m[2].toLowerCase(), n = { anderthalb: 1.5, eineinhalb: 1.5, zweieinhalb: 2.5, dreieinhalb: 3.5, viereinhalb: 4.5, halbe: 0.5 }[w] ?? (/^\d/u.test(w) ? Number(w.replace(",", ".")) : zahlWort(w)); if (!(n > 0)) return null;
  const weg = /^minus$/iu.test(m[1]) || (!m[1] && /(?:^|\s)(?:runter|ab|weg|abziehen|weniger|zu\s+viele?|zuviel)(?!\p{L})/iu.test(s)); return `${weg ? "-" : ""}${String(n).replace(".", ",")}`;
}
/** « am Dienstag », « gestern » : der letzte solche Tag, als Datum (die Karte fragt nach etwas, das schon war). */
export function tagWar(satz, jetzt) {
  const s = txt(satz), m = /(?:^|\s)((?:am|vom|von|den|der|letzte[nrs]?|vorige[nrs]?)\s+)?(heute|gestern|vorgestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?=$|[^\p{L}])/iu.exec(s); if (!m) return null;
  const heute = berlinTag(jetzt), w = m[2].toLowerCase(), i = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"].indexOf(w), wd = new Date(`${heute}T12:00:00Z`).getUTCDay(), zurueck = w === "heute" ? 0 : w === "gestern" ? 1 : w === "vorgestern" ? 2 : (wd - i + 7) % 7, tag = anzeigeTag(berlinTagPlus(heute, -zurueck));
  return s.replace(m[0], ` am ${tag}`).trim();
}
/** Nur diese Karten reden von einem Tag, der schon war. */
const WAR = /^(?:tb-|abrechnung-|ist-|zeit-|stunden-|checkin|ln-|ln_|dk_|durchfuehrung|praesenz|sonderfall|bs_|kb_|tankbeleg|klaerung|korrektur)/u;
/** Die Abteilung und das Thema : « Lohn fragen wegen Zulage », « Hol bei der Lohnstelle ein, ob die Fahrzeit zählt ». */
const STELLEN = [["Lohnbuchhaltung", /(?:^|[^\p{L}])lohn(?:stelle|büro|abteilung|buchhaltung)?(?!\p{L})|abrechnungsstelle/iu], ["Verwaltung", /(?:^|[^\p{L}])(?:verwaltung|personalbüro|personalabteilung)(?!\p{L})/iu], ["Einsatzleitung", /einsatzleitung|disposition|(?:^|[^\p{L}])dispo(?!\p{L})/iu], ["Fuhrpark", /fuhrpark/iu], ["Material", /(?:^|[^\p{L}])(?:material|lager)(?!\p{L})/iu], ["Unterkunft", /unterkunft/iu], ["LN-Management", /ln-?management|nachweisstelle/iu]];
export function frageAn(satz) {
  const s = ohneEnde(satz), a = STELLEN.filter(([, re]) => re.test(s)), m = /(?:,\s*|\s)(ob|wann|wie|wer|was|warum|wo|welche\p{L}*)\s+(.{3,})$/iu.exec(s), w = /\swegen\s+(.{3,})$/iu.exec(s); if (a.length !== 1 || (!m && !w)) return null;
  return `Frag ${a[0][0] === "Lohnbuchhaltung" || /ung$/u.test(a[0][0]) ? "die " : ""}${a[0][0]}: ${m ? `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}?` : `Wegen ${w[1]}`}`;
}
/** « Ende März » ohne Jahr : das nächste Ende dieses Monats. */
export const endeMonat = (satz, jetzt) => { const zu = /(?:^|\s)(?:jahres\s?ende|ende\s+(?:des\s+)?jahres)(?:\s+(20\d\d|sieben\s+und\s+zwanzig|acht\s+und\s+zwanzig|neun\s+und\s+zwanzig))?/iu.exec(txt(satz)); if (zu) return `31.12.${/^20/u.test(zu[1] || "") ? zu[1] : zu[1] ? `20${zahlWort(zu[1].replace(/\s+/gu, ""))}` : berlinTag(jetzt).slice(0, 4)}`; const m = /(?:^|\s)ende\s+(?:des\s+)?(jan|feb|mär|apr|mai|jun|jul|aug|sep|okt|nov|dez)\p{L}*(?![\p{L}]|\s*\d)/iu.exec(txt(satz)); if (!m) return null; const mo = MONATE.indexOf(m[1].toLowerCase()) + 1, [j, jm] = berlinTag(jetzt).split("-").map(Number), jahr = mo < jm ? j + 1 : j; return `${z2(new Date(Date.UTC(jahr, mo, 0)).getUTCDate())}.${z2(mo)}.${jahr}`; };
/** « bis Juli 2028 », « bis Ende 07/28 » : der letzte Tag dieses Monats. */
export function monatsEnde(satz) {
  const s = txt(satz), m = /(?:^|\s)(jan|feb|mär|mae?r|apr|mai|jun|jul|aug|sep|okt|nov|dez)\p{L}*\.?\s+(?:'|’)?(\d{4}|\d{2})(?!\d)/iu.exec(s), n = m ? null : /(?:^|\s)(\d{1,2})\s?[/.]\s?(\d{4}|\d{2})(?![\d.])/u.exec(s); if (!m && !n) { const nur = /(?:^|\s)(?:bis|ende)\s+(20\d\d)(?![\d.])/iu.exec(s); return nur ? `31.12.${nur[1]}` : null; }
  const mo = m ? MONATE.findIndex((x) => x === m[1].toLowerCase().replace(/^m(?:ae|a)r$/u, "mär")) + 1 : +n[1], roh = +(m || n)[2], j = roh < 100 ? 2000 + roh : roh; if (!(mo >= 1 && mo <= 12)) return null;
  return `${z2(new Date(Date.UTC(j, mo, 0)).getUTCDate())}.${z2(mo)}.${j}`;
}
const einePerson = (o) => { const p = personenImSatz(txt(o.satz).split(/:\s/u)[0], maVon(o.welt)); return p.mehrdeutig.length || p.personen.length !== 1 ? null : p.personen[0]; };
async function seinWagen(o) {
  const p = einePerson(o); if (!p) return null; const { holen } = await import("./rsLesen.js"); const r = await holen(o, "rsFuhrpark"); if (r.halt) return null;
  if (fahrzeugeImSatz(o.satz, r.q.fahrzeuge).length) return null; const l = (r.q.fahrzeuge || []).filter((f) => f && !f.deletedAt && !f.archiviert && txt(f.mitarbeiterId) === txt(p.maId)); return l.length === 1 ? txt(l[0].kennzeichen) || null : null;
}
/** Die Sätze, die es noch wert sind : höchstens zwei. */
export async function andersGesagt(id, halt, o) {
  const s = ohneEnde(o.satz), aus = [], h = txt(halt).split(/\s*Zum Beispiel:/u)[0]; if (!s || !h) return aus;
  if (KONTAKT.test(h)) { const m = /^(.*?)\s+(?:ist|wäre|heißt)\s+(.+)$/iu.exec(s) || /^(.*?),\s*(.+)$/u.exec(s), p = einePerson(o); if (m && p && !personenImSatz(m[2], maVon(o.welt)).personen.length) aus.push(`Trag bei ${p.name} den Notfallkontakt ein: ${m[2]}`); }
  if (id === "uk_umzug" && o.lesen && o.lesen.unterkuenfte && (HAUS.test(h) || /wer\s+zieht\s+um/iu.test(h))) { const { hausIm } = await import("./haus-unterkunft.js"), x = hausIm(s, (await o.lesen.unterkuenfte()) || []), p = einePerson({ ...o, satz: s.replace(/:\s/u, " ") }); if (x.haus && p) aus.push(`Zieh ${p.name} in ${txt(x.haus.name)} um`); }
  else if (id === "fg_abholen") { const p = personenImSatz(s, maVon(o.welt)); if (p.personen.length === 2 && !p.mehrdeutig.length) { const t = new RegExp(`(?:^|\\s)(?:am\\s+)?(${TAGWORT})`, "iu").exec(s), u = /(?:^|\s)(?:um\s+)?(\d{1,2}(?:[:.]\d{2})?)\s*uhr/iu.exec(s), i = (n) => s.toLowerCase().indexOf(n.toLowerCase().split(" ")[0]), [a, b] = [...p.personen].sort((x, y) => i(x.name) - i(y.name)); aus.push(`${a.name} holt ${b.name}${t ? ` ${/^(?:heute|morgen|übermorgen)/iu.test(t[1]) ? "" : "am "}${t[1]}` : ""}${u ? ` um ${u[1]} Uhr` : ""} unterwegs ab`); } }
  else if (HAUS.test(h)) { const m = /^(.*?)(?::|\s+(?:auf|zu|→|->))\s*(.+)$/u.exec(s), p = m && einePerson({ ...o, satz: m[1] }); if (p) aus.push(`Zieh ${p.name} in ${m[2]} um`); }
  if (GRUND.test(h)) { const g = grundImSatz(s); if (g) aus.push(`${g.kopf}: ${g.grund}`); else if (/(?:^|\s)(?:doppelt\p{L}*|falsch\p{L}*|versehentlich\p{L}*|verkehrt\p{L}*|irrtümlich\p{L}*)(?!\p{L})/iu.test(s) && !/:\s/u.test(s)) aus.push(`${s}: ${/doppelt/iu.test(s) ? "doppelt eingetragen" : "war falsch"}`); else if (id === "po_storno") aus.push(`${s}: Die Schicht fällt aus`); else if (id === "verwaltung_zurueckholen" && !/:\s/u.test(s)) aus.push(`${s}: ${s}`); }   // wie korb1224.js : ohne eigenes Wort ist der gesagte Satz der Grund
  if (WAGEN.test(h) && /^fz_|^rs/u.test(id)) { const k = await seinWagen(o); if (k) aus.push(/\s(?:weg|ab|zurück)$/iu.test(s) ? s.replace(/\s(weg|ab|zurück)$/iu, ` ${k} $1`) : `${s} ${k}`); }
  if (GILT.test(h)) { const t = monatsEnde(s); if (t) aus.push(`${s.replace(/\s+(?:ist\s+)?(?:gilt|gültig|geht|läuft)?\s*bis\s.*$/iu, "")} gilt bis ${t}`); }
  if (/woher\s+du\s+es\s+weißt/iu.test(h)) { const w = /(?:^|[^\p{L}])(?:kunde\p{L}*|bauleit\p{L}*|auftraggeber\p{L}*|bahn)(?!\p{L})/iu.test(s) ? "weil der Kunde sie bestätigt hat" : /teamleit|vorarbeiter|kolonnenf/iu.test(s) ? "weil der Teamleiter sie bestätigt hat" : null; if (w) aus.push(`${s}, ${w}`); }
  if (id === "fragen") { const f = frageAn(s); if (f) aus.push(f); }
  if (id === "checkin_korrigieren") { const p = einePerson(o), u = /(?:^|[^\d.])([01]?\d|2[0-3])[:.]([0-5]\d)(?!\d|\.)/u.exec(s) || /(?:^|\s)([01]?\d|2[0-3])()\s*uhr/iu.exec(s), g = grundImSatz(s), t = /(?:^|\s)am\s+(\d{1,2}\.\d{1,2}\.(?:\d{4})?)/u.exec(tagWar(s, o.jetzt) || s); if (p && u) aus.push(`Korrigier den Check-in von ${p.name} am ${t ? t[1] : anzeigeTag(berlinTag(o.jetzt))} auf ${u[1]}:${u[2] || "00"}: ${g ? g.grund : s}`); }
  if (id === "wochenstunden" && /stunden\s+je\s+woche/iu.test(h)) { const p = einePerson(o), n = stundenGesagt(s) || (/(?:^|\s)(\d{1,2}(?:,5)?)\s*(?:wochenstund|h\/)/iu.exec(s) || [])[1]; if (p && n) { const ab = /(?:^|\s)ab\s+(\d{1,2}\.\d{1,2}\.(?:\d{4})?|(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+\d{4})?)/iu.exec(datumZahlen(s)); aus.push(`Setz die Wochenstunden von ${p.name} auf ${n.replace("-", "")} ab ${ab ? ab[1] : anzeigeTag(berlinTag(o.jetzt))}`); } }
  if (id === "azk-korrektur" && /wie\s+viele\s+stunden/iu.test(h)) { const p = einePerson(o), n = stundenGesagt(s), g = grundImSatz(s.replace(/^[^,]{0,12},\s*/u, "")); if (p && n) aus.push(`Korrigiere das Zeitkonto von ${p.name} um ${n} Stunden${g ? `: ${txt(g.grund.split(/,\s*/u).at(-1))}` : ""}`); }
  if ((id === "abweichung" || id === "nk-mangel") && /was\s+passiert\s+ist/iu.test(h)) { const [ort] = orteImSatz(s, o.welt), x = textImSatz(s); if (ort && (x || !/^(?:bitte\s+)?(?:erfass|trag|leg|mach|meld|dokumentier|notier|neue)\p{L}*\s/iu.test(s))) aus.push(`Erfass eine Abweichung zu ${ort}: ${x ? x.text : s}`); }
  else if (id === "fz_tausch_zwei") { const p = personenImSatz(s, maVon(o.welt)); if (p.personen.length === 2 && !p.mehrdeutig.length) aus.push(`Tausch die Fahrzeuge von ${p.personen[0].name} und ${p.personen[1].name}`); }
  else if (id === "schulung") { const p = einePerson(o), m = /(?:^|\s)(?:zum|zur|für\s+(?:den|die|das)|im|beim)\s+(\p{Lu}[\p{L}-]{4,}(?:\s+\p{Lu}[\p{L}-]{3,})?)/u.exec(s), z = periodeLesen(datumZahlen(s), o.jetzt); if (p && m && z) aus.push(`Lege eine Schulung für ${p.name} an: ${m[1]}, von ${anzeigeTag(z.von)} bis ${anzeigeTag(z.bis)}`); }
  else if (id === "nachtrag" && /wofür/iu.test(h)) { const b = /(\d[\d.]*(?:,\d{1,2})?)\s*(?:€|euro)/iu.exec(s), x = textImSatz(s), was = b && ohneEnde((x ? x.text : s).replace(b[0], " ").replace(/^.*?projekt\s+(?:übung\s+)?\p{L}+/iu, " ").replace(/\s+/gu, " ")); if (b && was && was.length >= 4) aus.push(`${ohneEnde(x ? x.kopf : s.split(b[0])[0])}: ${was}, ${euroGesagt(b[1])}`); }
  else if (TEXT.test(h)) { const x = textImSatz(s); if (x) aus.push(`${x.kopf}: ${x.text}`); else if (id === "klaerung-neu" && s.split(/\s+/u).length > 6) aus.push(`${s}: ${s}`); }
  if (WOCHE.test(h)) { const kw = wocheVonTag(s, o.jetzt); if (kw) aus.push(`${s} ${kw}`); else if (WOCHE_VORHER.has(id)) aus.push(`${s} letzte Woche`); }
  if (/welche[mnr]?\s+tag|zeitraum|bis\s+wann/iu.test(h)) { const e = endeMonat(s, o.jetzt); if (e) aus.push(s.replace(/(?:(?:zum|bis|für|auf|uff?|op)\s+)?(?:jahres\s?ende(?:\s+(?:20\d\d|\p{L}+\s+und\s+zwanzig))?|ende\s+(?:des\s+)?\p{L}+)/iu, /bis\s+wann/iu.test(h) ? `bis ${e}` : `zum ${e}`)); }
  if (/welche[mnr]?\s+tag|bis\s+wann/iu.test(h)) { const m = /(?:^|\s)(?:(uff?|auf|für|op|ab|per|am)\s+)?(\d{1,2}\.\d{1,2}\.(?:\d{4})?)(?!\d)/iu.exec(s); if (m && !/(?:zum|bis)\s+(?:zum\s+)?\d/iu.test(s)) aus.push(s.replace(m[0], ` ${/bis\s+wann/iu.test(h) ? "bis" : "zum"} ${m[2]}`)); }
  if (WAR.test(id) && (TAG.test(h) || /braucht[^.]*\btag\b/iu.test(h))) { const x = tagWar(s, o.jetzt); if (x) aus.push(x); }
  else if (/welche[rmn]?\s+tag|braucht[^.]*\btag\b/iu.test(h) && !AB_JETZT[id]) { const m = /(?:^|\s)(?:(?:am|ab|schon|für|den|auf|uff?|op)\s+)?(heute|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?!\p{L})/iu.exec(s), d = m && tagLesen(m[1], o.jetzt); if (d) aus.push(`${s.replace(m[0], " ").replace(/\s+/gu, " ").trim()} am ${anzeigeTag(d)}`); }
  if (id === "aufgabe" && /braucht\s+einen\s+termin/iu.test(h)) aus.push(`${s}, bis ${anzeigeTag(berlinTagPlus(berlinTag(o.jetzt), 7))}`);
  if (AB_JETZT[id] && (TAG.test(h) || /braucht\s+(?:den\s+zeitraum|einen\s+tag)/iu.test(h))) aus.push(`${s} ${AB_JETZT[id]}`);
  return aus.filter((x) => x && x !== s).slice(0, 2);
}
/** `lies(satz)` : dieselbe Karte, neu gelesen. Rückgabe : das bessere Ergebnis, sonst null. */
export async function zweiteChance(id, r, o, lies) {
  if (!r || !r.halt || r.fertig || r.ausfall || (r.weiter && !/braucht einen Termin/u.test(r.halt))) return null;
  let alt = r, satz = o.satz; const FRAGT = /\?|braucht|fehlt|nenn|zum beispiel|steht nicht|nicht im papierkorb|findet/iu; if (!FRAGT.test(r.halt)) return null;
  /** Weiter gekommen : fertig, oder die Karte weiß jetzt mehr und hält aus einem anderen Grund. */
  const ANNAHME = /(?:letzte Woche|Die Schicht fällt aus)$/u, weiter = (x, s) => !(ANNAHME.test(s) && !ANNAHME.test(o.satz)) && x && !x.weiter && !x.antwort && txt(x.halt).split("Zum Beispiel")[0] !== txt(alt.halt).split("Zum Beispiel")[0] && (x.zeilen || []).length >= (alt.zeilen || []).length;
  const g = glattDann(satz, o);
  for (const s of g) { const x = await lies(s); if (x && (!x.halt || x.fertig)) return x; if (alt === r && weiter(x, s)) { alt = x; satz = s; } }
  if (alt === r && g.length) [satz] = g;
  for (let i = 0; i < 3; i += 1) { let neu = null; for (const s of await andersGesagt(id, alt.halt, { ...o, satz })) { const x = await lies(s); if (x && (!x.halt || x.fertig)) return x; if (!neu && weiter(x, s)) neu = { x, s }; } if (!neu) break; alt = neu.x; satz = neu.s; }
  return alt === r ? null : alt;
}
