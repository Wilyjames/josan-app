// Z2, 25.12.2026 — WIE LEUTE REDEN, für geldRest1225.js (Kosten löschen und zurückholen, Rücklauf, Tankbeleg an der Baustelle) und für das, was der Schirm nur rechnet oder was in Lexoffice liegt. PUR, schreibt nichts.
import { euroGesagt } from "../../../lib/format.js";
const BUERO = ["chefin", "master", "statistiker", "verwaltung"], LNM = ["chefin", "master", "lnb"], putz = (s) => String(s || "").replace(/\s+/gu, " ").replace(/^[\s,;:.–-]+|[\s,;:.!–-]+$/gu, ""), gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const GRUND = /(?:,?\s+(?:weil|denn|grund:?)\s+|:\s+)(.+)$/iu, grundKurz = (g) => { const m = /^(?:sie|es|das|die|der|er)\s+(.+)\s+(?:ist|war|sind|is|waren)$/iu.exec(putz(g)); return gross(m ? m[1] : putz(g)); }, mit = (s, g) => (g ? `${s}: ${grundKurz(g)}` : s);
const WEG = /(?:^|\s)(?:lösch\p{L}*|entfern\p{L}*|streich\p{L}*|raus\p{L}*|weg|storn\p{L}*|schmeiß\p{L}*)(?=[\s,.!:]|$)/iu, HER = /zurückhol|zurück(?!\p{L})|zrück|wiederherstell|wieder\s*(?:her|holen|rein)|rückgängig/iu, LAUF = /laufend|monatlich|jährlich|pauschal|leasing|miete|(?:^|\s)abo(?!\p{L})|im\s+monat|quartal|versicherung/iu;
const FREMD = /fahrzeug|tank|sprit|lohn|gehalt|unterkunft|unterkünfte|pension|hotel|regel|zuordnung|projekt|nachtrag|rechnung|spesen|vorschuss|strafe|bußgeld|(?:^|\s)(?:nicht|nie|kein\p{L}*)(?!\p{L})/iu;
function kosten(q, w) {
  if (!/(?:^|\s)(?:kosten\p{L}*|(?:bar)?ausgaben?)(?!\p{L})/iu.test(q) || LAUF.test(q) || FREMD.test(q) || w.L || w.rn) return null; if (!/kosten/iu.test(q) && !w.geld && (w.wer || /(?:^|\s)storn|materialausgabe|(?:^|\s)ausgaben?\s(?:.*\s)?an\s|absperr|gitter|leuchte|schild|weste|helm|funk|(?:^|\s)\d+\s+\p{L}{4,}/iu.test(q))) return null;   /* Material, das hinausging, sind keine Kosten */ const g = GRUND.exec(q), kopf = g ? q.slice(0, g.index) : q, her = /gelöscht|papierkorb/iu.test(kopf) && HER.test(kopf);
  if (!her && (!WEG.test(kopf) || /gelöscht/iu.test(kopf))) return null; const doppelt = !g && /doppelt|zweimal|falsch/iu.exec(kopf);
  const name = putz(kopf.replace(/[„“”"»«]/gu, "").replace(/\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?\s*(?:€|euro)/giu, " ").replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " ").replace(/(?:^|[\s,])(?:lösch\p{L}*|entfern\p{L}*|streich\p{L}*|raus\p{L}*|weg|storn\p{L}*|schmeiß\p{L}*|hol\p{L}*|nimm|nehmen|mach\p{L}*|leg\p{L}*|kosten\p{L}*|(?:bar)?ausgaben?|einmalige[nr]?|eingetragene[nr]?|gelöschte[nrs]?|papierkorb|zurück\p{L}*|zrück|wieder\p{L}*|rückgängig|rein|her|holen|die|der|das|den|dem|de|für|vom|von|in|im|aus|am|über|bitte|mal|mir|sie|es|sind|ist|waren|war|wurden?|doppelt|zweimal|falsch|soll\p{L}*|kannst|du|ich|will|möchte|äh?m|also|und|zu)(?=[\s,.!]|$)/giu, " ").replace(/(?:^|\s)(?:die|der|das|den|für|von|in|sie|bitte|wieder|waren)(?=\s|$)/giu, " ").replace(/\s*,\s*/gu, " ")), geld = w.geld ? ` ${euroGesagt(w.geld)}`.replace(/\s*(?:€|Euro)\s*Euro/u, " Euro") : "", tag = w.tag ? ` vom ${w.tag}` : "";
  return her ? { id: "kosten_wieder", satz: mit(`Hol die gelöschten Kosten${name ? ` ${name}` : ""}${geld}${tag} zurück`, g && g[1]) } : { id: "kosten_weg", satz: mit(`Lösch die einmaligen Kosten${name ? ` ${name}` : ""}${geld}${tag}`, g ? g[1] : doppelt ? (/falsch/iu.test(doppelt[0]) ? "Falsch eingetragen" : "Doppelt eingetragen") : "") };
}
function ruecklauf(q, w) {
  const nr = (/(?:^|\s)((?:LN-)?[A-ZÄÖÜ]{0,4}-?\d[\d/-]*\d)(?=[\s,.!:]|$)/iu.exec(q.replace(/\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/gu, " ")) || [])[1], n = nr ? ` ${nr.toUpperCase()}` : "", rl = /rücklauf|rückläufer|rückläufe/iu.test(q), buew = /bauüberwach|(?:^|\s)büw(?!\p{L})/iu.test(q);
  if (rl && /verw[ie]rf|(?:^|\s)weg|wegwerf|lösch|(?:^|\s)raus|brauch\p{L}*\s.*nicht|falsche?r?\s+(?:rücklauf|datei|anhang)|gehört\s+nicht|nicht\s+(?:unterschrieben|annehmen|an)(?!\p{L})|ohne\s+unterschrift/iu.test(q)) return { id: "ln_rueck_weg", satz: `Verwirf den Rücklauf${n}` };
  if ((rl && /unterschr|annehm|(?:^|\s)(?:nimm|leg|häng)\p{L}*\s|ablegen|übern[ei]hm|übernimm|passt|bestätig|vorhanden|(?:^|\s)(?:ist\s+)?(?:da|okay|ok|gut)(?!\p{L})/iu.test(q)) || (buew && /unterschrift/iu.test(q) && /vorhanden|(?:^|\s)(?:ist\s+)?da(?!\p{L})/iu.test(q) && !w.ort && !/nicht|fehlt|kein/iu.test(q))) return /(?:^|\s)(?:nicht|kein\p{L}*)(?!\p{L})/iu.test(q) ? null : { id: "ln_rueck_ok", satz: `Nimm den Rücklauf${n} an` };
  if (buew && w.ort && /(?:hat|haben|is|ist)\s.*(?:unterschrieben|unterzeichnet|signiert)|unterschrift\s.*(?:da|vorhanden)(?!\p{L})/iu.test(q) && !/nicht|noch\s+kein/iu.test(q)) return { id: "ln_rueck_ok", f: { kopf: `${w.ort}: Wie kam das unterschriebene Blatt zurück?`, chips: [{ text: "Auf Papier", frage: `Setz den Leistungsnachweis ${w.ort}${w.tag ? ` vom ${w.tag}` : ""} auf Rückgabe erhalten` }, { text: "Per E-Mail", frage: "Nimm den Rücklauf an" }] } };
  return null;
}
function tank(q, w, namen) {
  if (!/tank-?(?:beleg|quittung|zettel|bon)|sprit-?(?:beleg|quittung)/iu.test(q)) return null; const wer = namen.filter((n) => n && ` ${q.toLowerCase()} `.includes(n.toLowerCase())), ziel = `${wer.length === 1 ? ` von ${wer[0]}` : ""}${w.tag ? ` vom ${w.tag}` : ""}`, an = /zuordnung|zugeordnet|vorschlag|vorgeschlagen|baustelle|gehört/iu.test(q) || !!w.ort, g = GRUND.exec(q), kopf = g ? q.slice(0, g.index) : q; if (!an || wer.length > 1) return null;
  const nichtDa = /gehört\s+(?:gar\s+|doch\s+)?(?:nicht|nich|net|ned)|falsche\s+baustelle|falsch\s+zugeordnet/iu.test(q);
  if (nichtDa || /verw[ie]rf|aufheb|(?:^|\s)heb\p{L}*\s.*\sauf(?!\p{L})|(?:^|\s)(?:lös|lösen|löse|trenn\p{L}*)(?!\p{L})|(?:tank\p{L}*)\s.*von\s+der\s+baustelle|(?:^|\s)nimm\p{L}*\s.*(?:\s(?:raus|weg|aus))(?!\p{L})|ablehn|(?:^|\s)lehn\p{L}*\s|(?:lösch|entfern)\p{L}*\s.*(?:zuordnung|vorschlag)|(?:zuordnung|vorschlag)\s.*(?:lösch|entfern|weg|raus|zurück)/iu.test(kopf)) return { id: "tank_los", satz: mit(`Nimm den Tankbeleg${ziel} von der Baustelle`, g ? g[1] : nichtDa ? "Falsche Baustelle" : "") };
  return /freigeb|(?:^|\s)gib\p{L}*\s.*\sfrei(?!\p{L})|frei\s+(?:machen|geben)|bestätig|stimmt|passt|annehm|(?:^|\s)nimm\p{L}*\s.*\san(?!\p{L})|gehört\s+(?:wirklich|tatsächlich)/iu.test(q) && !/(?:^|\s)(?:nicht|net|ned)(?!\p{L})/iu.test(q) ? { id: "tank_frei", satz: `Gib die Zuordnung vom Tankbeleg${ziel} frei` } : null;
}
// ---- Was wäre wenn : gerechnet, nie gebucht -------------------------------------------------------------------------
const Z = "(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:,\\d{1,2})?)", num = (x) => Number(String(x).replace(/\./gu, "").replace(",", ".")), geldText = (n) => `${euroGesagt(Math.abs(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }))}`;
const diff = (d) => (d > 0 ? `${geldText(d)} mehr Kosten` : d < 0 ? `${geldText(d)} weniger Kosten` : "genau gleich viel");
export function szenario(q) {
  if (!/was\s+wäre|was\s+wär|wenn\s+wir|szenario|rechne?\s+(?:mal\s+)?durch|durchrechnen|durchspielen|statt/iu.test(q)) return null; const s = q.replace(/€/gu, " Euro "), HIN = "Gerechnet, nicht gebucht: kein Lohn, keine Rechnung, keine Kosten.";
  if (/hotel|übernacht|nächte|nacht/iu.test(s) && /fahrt/iu.test(s)) {
    const n = new RegExp(`${Z}\\s*(?:hotel-?\\s?)?(?:nächte|nacht|hotelnächte|übernachtungen?)`, "iu").exec(s), f = new RegExp(`${Z}\\s*(?:hin-?\\s?und\\s?rück)?fahrten`, "iu").exec(s), p = [...s.matchAll(new RegExp(`${Z}\\s*euro`, "giu"))].map((m) => num(m[1]));
    if (!n || !f || p.length !== 2) return { id: "szenario", f: { kopf: "Dafür brauche ich vier Zahlen: Nächte, Preis je Nacht, Fahrten, Kosten je Fahrt.", frage: "Zum Beispiel: Was wäre, wenn wir 5 Hotelnächte zu 80 Euro statt 10 Fahrten zu 60 Euro nehmen" } };
    const vorn = n.index < f.index, [pn, pf] = vorn ? p : [p[1], p[0]], a = num(n[1]) * pn, b = num(f[1]) * pf; return { id: "szenario", f: { kopf: `Hotel statt Fahrten: ${diff(a - b)}.`, mehr: [`Hotel: ${n[1]} mal ${geldText(pn)} sind ${geldText(a)}.`, `Fahrten: ${f[1]} mal ${geldText(pf)} sind ${geldText(b)}.`], frage: HIN } };
  }
  if (/stundensatz|stundenlohn|satz|je\s+stunde|pro\s+stunde/iu.test(s) && /stunden/iu.test(s)) {
    const h = new RegExp(`${Z}\\s*stunden`, "iu").exec(s), p = new RegExp(`(?:von\\s+)?${Z}\\s*(?:euro\\s+)?(?:auf|statt)\\s+${Z}\\s*euro`, "iu").exec(s); if (!h || !p) return { id: "szenario", f: { kopf: "Dafür brauche ich die Stunden, den alten und den neuen Satz.", frage: "Zum Beispiel: Was wäre, wenn der Stundensatz bei 100 Stunden von 20 auf 22 Euro steigt" } };
    const statt = /statt/iu.test(p[0]), alt = num(statt ? p[2] : p[1]), neu = num(statt ? p[1] : p[2]), d = num(h[1]) * (neu - alt); return { id: "szenario", f: { kopf: `Stundensatz ${geldText(neu)} statt ${geldText(alt)}: ${diff(d)}.`, mehr: [`Gerechnet mit ${h[1]} Stunden.`], frage: HIN } };
  }
  return /(?:umsatz|kosten|erlös|gewinn|marge|lohnkosten)\p{L}*/iu.test(s) && /prozent|%/iu.test(s) ? { id: "szenario", f: { kopf: "Das rechnet der Schirm mit den Zahlen einer Baustelle: Rentabilität, dann „Szenario“. Gebucht wird dabei nichts.", frage: "Hier rechne ich dir Hotel statt Fahrten oder einen anderen Stundensatz aus.", chips: [{ text: "Rentabilität öffnen", frage: "Öffne die Rentabilität" }] } } : null;
}
function lexoffice(q, w) {
  const re = w.rn ? `Rechnung ${w.rn}` : "Rechnung"; if (w.L) return null;
  if (/mahn(?:ung|e|en|st)?(?!\p{L})/iu.test(q) && (w.rn || /rechnung|kunden?/iu.test(q)) && /(?:^|\s)(?:schick|send|schreib|mach|erstell|mahn|raus)\p{L}*/iu.test(q) && !/mahnschreiben/iu.test(q) && !/aufgabe|einsatzleitung|teamleit/iu.test(q)) return { id: "re_mahnung", satz: `Schreib die Mahnung für die ${re}` };
  if (/rechnung/iu.test(q) && w.rn && /pdf|beleg|datei|original/iu.test(q) && /(?:öffne|zeig|lad|hol|gib|druck|brauch)/iu.test(q)) return { id: "re_pdf", f: { kopf: `Das PDF der ${re} liegt in Lexoffice. In der App stehen Betrag, Tag und Baustelle.`, chips: [{ text: "Ist sie bezahlt?", frage: `Ist die ${re} bezahlt?` }] } };
  return null;
}
function lnSchirm(q, w) {
  if (!w.L) return null;
  if (/(?:^|\s)(?:dreh\p{L}*|rotier\p{L}*|umdrehen)(?!\p{L})|auf\s+dem\s+kopf|steht\s+kopf|liegt\s+quer/iu.test(q)) return { id: "ln_drehen", f: { kopf: "Drehen geht direkt am Blatt: Öffne den Leistungsnachweis, dort steht der Knopf „Drehen“.", chips: [{ text: "Leistungsnachweise öffnen", frage: "Öffne die Leistungsnachweise" }] } };
  if (/(?:auf|haken|status|stand)\s+(?:„|")?re(?!\p{L})|re\s+setzen|setz\p{L}*\s.*\sre(?!\p{L})/iu.test(q) && !w.rn && !/zurück|weg|raus/iu.test(q)) return { id: "ln_re", f: { kopf: `RE steht da, sobald eine Rechnung zugeordnet ist${w.ort ? `. Welche gehört zu ${w.ort}?` : "."}`, frage: `Schreib zum Beispiel: Rechnung RE-12 gehört zu ${w.ort || "Hanau"}` } };
  if (/vorschau/iu.test(q) && /mail|versand|echt/iu.test(q)) return { id: "ln_vorschau", f: { kopf: "Die Vorschau steht auf der Karte, bevor etwas hinausgeht: an wen, Betreff und welche Leistungsnachweise.", chips: [{ text: "Karte mit Vorschau", frage: "Schick die Leistungsnachweise per E-Mail an den Kunden" }] } };
  return null;
}
/** Klar gemeint, aber ohne Baustelle oder ohne das Wort « Leistungsnachweis » : die Karte, oder die Baustellen als Knöpfe. */
function ohneWort(q, w, drole) {
  const orte = (kopf, bau) => ({ kopf, chips: (w.alleOrte || []).slice(0, 4).map((o) => ({ text: o, frage: bau(o) })) }), blatt = /(?:^|\s)(?:blatt|zettel|nachweise?|leistungsnachweise?|lns?)(?!\p{L})/iu.test(q);
  if (/^wer\s+noch\s+kein\p{L}*\s/iu.test(q) && blatt && /erinner|anmahn|gemahnt|mahnung/iu.test(q) && !w.ort) return { id: "ln", satz: "Mahne die fehlenden Leistungsnachweise an" };
  if (/offene?n?\s+(?:kosten|koschta|koschten|koste)(?!\p{L})/iu.test(q) && /(?:^|\s)ordn\p{L}*\s|zuordn|verteil/iu.test(q) && !w.ort) return { id: "kosten-zuordnen", satz: "Ordne die offenen Kosten zu" }; if (!LNM.includes(drole) || w.ort || w.wer || /(?:^|\s)(?:in|für|aus|bei|von|Leistungsnachweis|LN|ln|Nachweis)\s+(?!Kunde)\p{Lu}\p{Ll}/u.test(q)) return null;
  if (!/\d{2}/u.test(q)) {
    if (/kunde\p{L}*\s.*(?:abgelehnt|nicht\s+(?:genommen|angenommen|unterschrieben))/iu.test(q) && blatt && !/^(?:hat|haben|ist)\s/iu.test(q)) return { id: "dk_abgelehnt", f: orte("Welchen Leistungsnachweis hat der Kunde abgelehnt?", (o) => `Der Kunde hat den Leistungsnachweis ${o} abgelehnt`) };
  if (/falsche[rsn]?\s+(?:scan|datei|foto|bild|pdf)(?!\p{L})/iu.test(q) && /(?:^|\s)(?:weg|raus|lösch\p{L}*|entfern\p{L}*)(?!\p{L})/iu.test(q) && !/rechnung|vertrag|fahrzeug|auto|unterkunft|tank/iu.test(q)) return { id: "ln-datei", f: orte("Bei welchem Leistungsnachweis liegt die falsche Datei?", (o) => `Lösch die Datei vom Leistungsnachweis ${o}: Falsche Datei`) };
  }
  const kw = drole === "lnb" && /^(?:mach|öffne|sperr|schließ)\p{L}*\s+die\s+(?:kw\s+)?(\d{1,2})\s+(?:wieder\s+|nochmal\s+|bitte\s+)*auf(?!\p{L})/iu.exec(q); return kw && +kw[1] > 0 && +kw[1] < 54 ? { id: "ln_woche_auf", satz: `Öffne die KW ${+kw[1]} bei den Leistungsnachweisen wieder` } : null;
}
/** Fragt es wie eine Frage und meint doch einen Knopf : rechnen, PDF der Rechnung, Vorschau der E-Mail. */
export function vorabSatz(roh, { drole, w }) {
  const q = putz(roh).replace(/\?$/u, ""); return ohneWort(q, w, drole) || (BUERO.includes(drole) && szenario(q)) || (/pdf|original/iu.test(q) && (LNM.includes(drole) || drole === "statistiker") && lexoffice(q, w)) || (/vorschau/iu.test(q) && LNM.includes(drole) && lnSchirm(q, { ...w, L: w.L || /(?:^|\s|-)ln(?=[\s-]|$)/iu.test(q) })) || null;
}
export function restSatz(roh, { drole, w, namen = [] } = {}) {
  const q = putz(putz(roh).replace(/\?+$/u, "").replace(/^(?:kannst|könntest|würdest)\s+du\s+/iu, "")); if (/^(?:wie\s+viele?|welche[rsnm]?|warum|wieso|wann|wer|wo)\s/iu.test(q)) return null; const frage = /^(?:was|wie)\s/iu.test(q);
  if (BUERO.includes(drole)) { const r = szenario(q) || (!frage && kosten(q, w)); if (r) return r; } if (frage) return null;
  if (LNM.includes(drole)) { const r = ruecklauf(q, w) || tank(q, w, namen) || lnSchirm(q, w); if (r) return r; } return LNM.includes(drole) || drole === "statistiker" ? lexoffice(q, w) : null;
}
