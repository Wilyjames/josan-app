// WILY · FÜNFTE RUNDE (A1, 26.12.2026) — dreißig neue Fragen, Personal, Geld und Plan gemischt : 9 richtig, 7 halb, 14 falsch. Gerufen nur von leitungFrage1226.js. PUR.
// Drei Ursachen : die Erzählung vor der Frage wurde mitgelesen, die zweite Frage im Satz fiel weg, und « im Januar » war im Dezember der vergangene Januar.
import { anzeigeTag, berlinTagPlus } from "../../../lib/dates.js";

const MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], gross = (x) => x.replace(/^\p{L}/u, (c) => c.toUpperCase());
const FRAGEWORT = /^(?:(?:und|aber|also|denn|na|sag\s+mal|(?:auf|in|an|bei|für|mit|von|zu|seit|bis|ab|um)\s+(?=w))\s*)*(?:wer|wen|wem|wessen|was|wann|wo|wie|wieviele?|warum|wieso|welche\p{L}*|hat|haben|hatten?|ist|sind|gibt|kriegen|können|kann|hätten|reicht|passt|stimmt|läuft)(?!\p{L})/iu;
/** Was im Satz davor steht : « Hätten wir die Leute DAFÜR », « bei DENEN », « ist DA was unbesetzt » lässt sich allein nicht verstehen. */
const ZEIGT = /(?:^|\s)(?:da|dort|dafür|davon|dabei|damit|dazu|darin|dann|denen|deren|das|es|er|sie|ihm|ihn|ihr|ihnen|diese[rsnm]?(?!\s+(?:jahr|monat|woche))|beide[rsn]?|wirklich)(?!\p{L})/iu;
/** « Ich mach mir Sorgen, dass … Wer musste denn Heiligabend ran? » → « Wer musste denn Heiligabend ran? ». Nur wenn die Frage allein steht ; sonst "" */
export function nurDieFrage(roh) {
  const teile = String(roh).trim().replace(/([.!?])\s+(?=\p{Lu})/gu, "$1\n").split("\n").map((s) => s.trim()).filter(Boolean); if (teile.length < 2) return "";
  const f = teile.filter((s) => /\?$/u.test(s)); if (f.length !== 1 || f[0] !== teile.at(-1) || teile.slice(0, -1).some((s) => FRAGEWORT.test(s))) return "";
  const q = f[0].replace(/^(?:aber|und|also)\s+/iu, ""); return q.split(/\s+/u).length >= 5 && FRAGEWORT.test(q) && !ZEIGT.test(q.split(/\s+/u).slice(0, 8).join(" ")) ? gross(q) : "";
}
/** « im Januar », gefragt im Dezember : der kommende, außer der Satz spricht von Vergangenem. */
export function monatMitJahr(m, k, heute) {
  if (!m) return ""; const n = MON.indexOf(m[1]) + 1, j = +heute.slice(0, 4), jetzt = +heute.slice(5, 7); if (m[2]) return `im ${gross(m[1])} ${m[2]}`;
  const war = /(?:^|\s)(?:war|waren|warn|gab|gabs|hatten\s+wir)(?!\p{L})/u.test(k) && !/(?:^|\s)(?:steht\s.*\san|geplant|unbesetzt|offen|kommt)(?!\p{L})/u.test(k), jahr = n >= jetzt ? (war && n > jetzt ? j - 1 : j) : jetzt - n >= 6 && !war ? j + 1 : j; return `im ${gross(m[1])} ${jahr}`;
}
const kundeVon = (roh) => { const m = /(?:^|\s)[Kk]unde[n]?\s+([\p{Lu}\d][\p{L}\d&.-]*|eins|zwei|drei|vier|fünf)(?!\p{L})/u.exec(roh); return m ? `Kunde ${gross(m[1])}` : ""; };

/** c : der gelesene Satz aus leitungFrage1226.js. → Text | [Text, Text] | null */
export function fuenfteRunde(c) {
  const { k, hat, P, O, T, J, roh, heute, m, zeit, fuehrt, funktion } = c, frei = !P.length && !O.length, jahr = +heute.slice(0, 4), am = monatMitJahr(m, k, heute), wo = O.length === 1 ? ` in ${O[0]}` : "", KD = kundeVon(roh);
  const wann = (sonst) => am || zeit(sonst), GELD = /umsatz|erlös|(?:^|\s)geld(?=\s)|einnahm|bringt?\s+uns|verdien/u;
  //  ---- Personal
  if (frei && hat(/(?:neu\s+)?angefangen|neu\s+(?:gekommen|eingestellt|dazu)|eingestellt|eintritte|zugänge/u) && hat(/weggegangen|gegangen|aufgehört|gekündigt|ausgeschieden|austritte|abgänge/u) && hat(/wie\s*viele?|wer|welche/u)) { const z = hat(/letztes\s+jahr/u) ? `im Jahr ${jahr - 1}` : "dieses Jahr"; return [`⇢pers-f10 Wer ist ${z} neu`, `⇢pers-f21 Wer ist ${z} ausgetreten`]; }
  if (frei && funktion && hat(/wie\s*viele?|welche|wer/u) && hat(/schein|funktion|(?:^|\s)ha(?:t|m|ben)(?=\s)/u) && hat(/reicht|reichen|genug|eng(?=\s)|knapp/u)) return [`Wie viele Personen haben ${funktion}?`, `⇢plan-f6 Welche Posten ${funktion} sind ${wann("nächste Woche")} offen`];
  if (frei && hat(/krank/u) && hat(/gekostet|kosten(?!los)|kostet/u) && hat(/(?:^|\s)(?:was|wie\s*viel)(?=\s)/u) && !hat(/schein|kasse/u)) return [`⇢pers-f19 Wie viele Krankheitstage gab es ${wann("dieses Jahr")}`, fuehrt("krankkosten")];
  if (frei && hat(/resturlaub|(?:offene[rn]?|übrige[rn]?|nicht\s+genommene[rn]?)\s+urlaub|urlaubsrückstellung/u) && hat(/euro|(?:^|\s)wert(?=\s)|rückstell|zurückstell|geld|kostet/u)) return ["⇢pers-f5 Wie viel Resturlaub haben alle zusammen", fuehrt("urlaubswert")];
  if (frei && hat(/strafzettel|knöllchen|bu(?:ß|ss)geld|geblitzt|blitzer|falsch\s*park/u) && hat(/wie\s*viele?|was|welche|wer|haben|wat/u)) return `⇢fz-f14 ${hat(/am\s+meisten|die\s+meisten/u) ? "Wer hatte" : "Welche"} ${hat(/letztes\s+jahr/u) ? "letztes" : "dieses"} Jahr ${hat(/am\s+meisten|die\s+meisten/u) ? "die meisten Bußgelder" : "Bußgelder gab es"}`;
  //  ---- Lohn
  if (P.length === 2 && !O.length && hat(/stundensatz|stundenlohn|(?:die|pro|in\s+der)\s+stunde|verdien|(?:^|\s)lohn/u) && hat(/kriegen|bekommen|verdien|gleich|unterschied|hat|haben/u) && !hat(/überstunden|wie\s*viele\s+stunden/u)) { const l = P.map((p) => `Welchen Stundensatz hat ${p}?`); return funktion && hat(/schein|beide/u) ? [...l, `Welche Leute haben ${funktion}?`] : l; }
  if (frei && hat(/(?:^|\s|\p{L})(?:löhne|lohn|gehälter|abrechnungen|lohnabrechnung(?:en)?)(?=\s)/u) && hat(/(?:^|\s)(?:raus|draußen|durch|fertig|erledigt|verschickt)(?=\s)/u) && hat(/alle\p{L}*|noch\s+(?:einer|jemand|wer|welche)|hängt/u)) { const x = MON.find((n) => k.includes(`${n}l`) || k.includes(`${n}g`) || k.includes(`${n}-`)), z = x ? `im ${gross(x)}` : wann("letzten Monat"); return [`⇢lohn-f16 Wessen Lohn ist ${z} noch nicht freigegeben`, `⇢lohn-f20 Wer hat seine Abrechnung ${z.replace(/^im\s/u, "für ")} schon bekommen`]; }
  if (frei && hat(/stunden/u) && hat(/bezahl|zahlen|zahln/u) && hat(/in\s+rechnung|berechn|abrechn|abgerechnet/u) && hat(/mehr|weniger|als(?=\s)|gegen/u) && !hat(/satz|preis/u)) return [fuehrt("stundenvergleich"), "Welche Leistungen sind noch nicht abgerechnet?"];
  if (frei && hat(/zumachen|abschlie(?:ß|ss)en|abschluss|zu\s+machen/u) && hat(/fehlt|fehlen|offen|hängt|klemmt/u) && hat(/rechnung/u) && hat(/stunden|lohn|monat/u)) { const z = m ? gross(m[1]) : "dieser Monat"; return [`⇢lohn-f2 Was blockiert den Abschluss ${z}`, `Welche Leistungen vom ${m ? gross(m[1]) : gross(MON[+heute.slice(5, 7) - 1])} sind noch nicht abgerechnet?`]; }
  //  ---- Geld
  if (!P.length && !O.length && hat(/(?:^|\s)(?:rein|reinkommt|reinkommen|reinkriegen|eingehen|geldeingang)(?=\s)/u) && (hat(/kriegen|bekommen|erwarten/u) || hat(/geld|zahlung|rechnung|euro/u)) && (T.length || hat(/nächste|kommende|diese|demnächst|bald/u)) && !hat(/leute|mitarbeiter|gestern|letzte|sachen|material|auto|wieder|ware|lager/u)) return `⇢wi-f30 Welche Rechnungen sind ${zeit("in den nächsten Tagen")} fällig`;
  if (frei && hat(/teuerste|am\s+teuersten|(?:kostet|gekostet|kosten)\s+(?:\p{L}+\s+){0,3}am\s+meisten|am\s+meisten\s+(?:ge)?kost/u) && hat(/baustellen?/u) && !hat(/unterk|sprit|material|miet/u)) return `⇢wi-f35 Kosten je Baustelle ${wann("diesen Monat")}`;
  if (frei && hat(/(?:^|\s)storno(?:s|rechnung(?:en)?)?(?=\s)/u) && !hat(/schicht|einsatz/u)) return [fuehrt("stornorechnung"), `⇢plan-f27 Ausfälle ${wann("dieses Jahr")}`];
  if (!P.length && hat(/hotels?|pension(?:en)?|unterk[uü]nft|monteurzimmer|häuser/u) && hat(/betten|platz|leer|frei(?=\s)/u) && hat(/geben|gebma|gebm|kosten|kostet|zahl|bezahl|ausgeb/u) && hat(/(?:^|\s)(?:was|wie\s*viel|wat)(?=\s)/u)) return ["⇢unt-f10 Was kosten die Unterkünfte im Monat", "⇢unt-f2 Welche Betten sind frei"];
  //  ---- Plan und Geld
  if (hat(/schichten?|einsätze|unbesetzt|offen|zu\s+wenig\s+leute/u) && am && hat(GELD) && !P.length && !J.length && !KD) {
    if (hat(/unbesetzt|nicht\s+besetzt|zu\s+wenig\s+leute|offene?\s+posten/u)) return [`⇢plan-f6 Welche Posten sind ${am}${wo} offen`, fuehrt("umsatzvoraus")];
    if (hat(/wie\s*viele?/u) && +am.slice(-4) * 100 + MON.indexOf(m[1]) + 1 > +heute.slice(0, 7).replace("-", "")) return [`Wie viele Schichten sind ${am} geplant${wo}?`, fuehrt("umsatzvoraus")]; }
  if (KD && !O.length && !P.length && hat(/wie\s*viele?/u) && hat(/schichten?|einsätze/u) && !hat(/umsatz|rechnung/u)) { const l = [hat(/dieses\s+jahr|heuer/u) || !am ? `⇢plan-f50 Schichten für ${KD} ${hat(/letztes\s+jahr/u) ? "letztes" : "dieses"} Jahr` : "", am ? `⇢plan-f50 Schichten für ${KD} ${am}` : ""].filter(Boolean); return l.length > 1 ? l : l[0]; }
  if (KD && !P.length && hat(/stundens[aä]tz\p{L}*|(?:^|\s)preise?n?(?=\s)|verrechnungss[aä]tz/u) && hat(/(?:^|\s)(?:seit\s+wann|wann|welche\p{L}*|was|wie)(?=\s)/u) && !hat(/rechnung\s+schreib/u)) return fuehrt("kundenpreis");
  if (frei && m && hat(/kein\p{L}*\s+(?:\p{L}+\s+)?schicht|nicht\s+(?:eingeteilt|eingeplant|verplant)|ohne\s+schicht/u) && hat(/kostet|kosten|bezahl/u)) return [`Wer hat ${am} keine Schicht?`, fuehrt("leerkosten")];
  if (frei && hat(/im\s+schnitt|durchschnitt/u) && hat(/welche[mn]?\s+tag/u) && hat(/am\s+meisten|die\s+meisten/u) && hat(/leute|mann|personal|draußen/u)) { const z = zeit("letzte Woche"); return [`Wie viele Leute waren ${z} im Schnitt am Tag im Einsatz?`, `⇢plan-f50 An welchem Tag waren ${z} die meisten Leute draußen`]; }
  //  « Wer musste Heiligabend ran und ist Silvester schon wieder eingeteilt » : dieselben Leute, zwei Zeiten
  if (frei && hat(/heiligabend|weihnacht\p{L}*|(?:ersten?|zweiten?)\s+feiertag/u) && hat(/silvester|sylvester|neujahr|jahreswechsel/u) && hat(/(?:^|\s)(?:wer|welche|dieselben|wen)(?=\s)/u) && hat(/schon\s+wieder|auch|wieder|beide|noch\s+mal|nochmal|dieselben/u) && !hat(/urlaub|frei(?=\s)/u)) {
    const j = +heute.slice(5, 7) < 7 ? jahr - 1 : jahr, a = [hat(/heiligabend|weihnachten|über\s+weihnachten/u) && `${j}-12-24`, hat(/ersten?\s+feiertag|ersten?\s+weihnacht|weihnachten/u) && `${j}-12-25`, hat(/zweiten?\s+(?:feiertag|weihnacht)|weihnachten/u) && `${j}-12-26`].filter(Boolean), b = [hat(/silvester|sylvester|jahreswechsel/u) && `${j}-12-31`, hat(/neujahr|jahreswechsel/u) && berlinTagPlus(`${j}-12-31`, 1)].filter(Boolean);
    if (a.length && b.length) return `⇢plan-f50 Beide Male im Einsatz: ${a.map(anzeigeTag).join(" ")} und ${b.map(anzeigeTag).join(" ")}`; }
  return null;
}
