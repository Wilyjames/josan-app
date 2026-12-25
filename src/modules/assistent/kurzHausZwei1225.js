// WILY · KURZE AUFTRÄGE FÜR UNTERKUNFT, FAHRT, LOHN, PROJEKT UND QUALITÄT, ZWEITE REIHE (A5, 25.12.2026, nach A-COTE-161 und A-COTE-282 von Z0) — Regeln für kurzHaus1225.js. PUR.
// « pension probe brauchen wir ab februar nimmer », « haus übungsblick hat jetzt fünf betten », « ab montag treffen sich alle am lager » : diese Sätze bekamen die Antwort auf eine Frage.
// Jede Regel gibt den Satz, den eine Karte schon liest, oder null. Karte, Recht, Prüfung und « Ja » bleiben beim Auftrag.
import { klein, txt } from "./handelnBueroHilfe.js"; import { berlinTag } from "../../lib/dates.js";

const MONATE = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], MON = MONATE.join("|"), zwei = (n) => String(n).padStart(2, "0"), gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const STUNDE = { eins: 1, zwei: 2, drei: 3, dreie: 3, vier: 4, viere: 4, fünf: 5, fünfe: 5, sechs: 6, sechse: 6, sieben: 7, siebene: 7, acht: 8, achte: 8, neun: 9, neune: 9, zehn: 10, zehne: 10, elf: 11, elfe: 11, zwölf: 12, zwölfe: 12 };
/** « um 7 uhr 30 », « bis zehn uhr », « um elfe », « dreiviertel sechse » → « 07:30 » ; null : keine Uhrzeit. */
export function uhrzeitIm(s, vor = "um|bis|gegen|ab|auf|erst|schon") {
  const Z = `\\d{1,2}|${Object.keys(STUNDE).sort((a, b) => b.length - a.length).join("|")}`, zahl = (w) => (/^\d+$/u.test(w) ? +w : STUNDE[klein(w)]), t = (h, m) => (h < 24 && m < 60 ? `${zwei(h)}:${zwei(m)}` : null);
  const b = new RegExp(`(?:^|\\s)(halb|dreiviertel|dreiviertl|viertel\\s+nach|viertel\\s+vor|viertel)\\s+(${Z})(?![\\p{L}\\d])`, "iu").exec(s); if (b) { const h = zahl(b[2]), w = klein(b[1]).replace(/\s+/gu, " "); return w === "halb" ? t(h - 1, 30) : /^dreiv/u.test(w) || w === "viertel vor" ? t(h - 1, 45) : w === "viertel nach" ? t(h, 15) : t(h - 1, 15); }
  const m = new RegExp(`(?:^|\\s)(?:${vor})\\s+(${Z})(?:[:.](\\d{2}))?(?:\\s*uhr(?:\\s+(\\d{2})(?!\\d))?)?(?![\\p{L}\\d.])`, "iu").exec(s); return m ? t(zahl(m[1]), +(m[2] || m[3] || 0)) : null;
}
const am = (t, h) => (t ? (/^(?:heute|(?:über)?morgen|gestern)$/iu.test(t) ? ` ${h.wie(t)}` : ` am ${h.wie(t)}`) : ""), und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`);
/** « ab februar » → der letzte Tag davor ; « ab 15.02. » ebenso. */
function tagDavor(s, d) {
  const heute = berlinTag(d.z.jetzt || new Date()), m = new RegExp(`\\bab\\s+(?:anfang\\s+|dem\\s+)?(?:(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})?|(${MON})(?:\\s+(\\d{4}))?)(?![\\p{L}])`, "iu").exec(s); if (!m) return null;
  const mo = m[4] ? MONATE.indexOf(klein(m[4])) + 1 : +m[2], tag = m[1] ? +m[1] : 1, j = +(m[3] || m[5] || 0) || +heute.slice(0, 4) + (mo < +heute.slice(5, 7) || (mo === +heute.slice(5, 7) && tag < +heute.slice(8, 10)) ? 1 : 0), x = new Date(Date.UTC(j, mo - 1, tag - 1)); return { bis: `${zwei(x.getUTCDate())}.${zwei(x.getUTCMonth() + 1)}.${x.getUTCFullYear()}`, ab: m[4] ? gross(klein(m[4])) : `${zwei(tag)}.${zwei(mo)}.` };
}
const KAPUTT = "kaputt|defekt|hee|gebrochen|gerissen|kratzer|beule|delle|schramme|zerkratzt|eingedrückt|platt|locker|abgefallen|ausgefallen", WAGEN = /(?:^|\s)((?:kombi|bus|kastenwagen|kleinwagen|transporter|sprinter|auto|wagen|fahrzeug)(?:\s+\d{1,3})?)(?![\p{L}\d])/iu;
const UK = ["unterkunft", "chefin", "master"], FG = ["fahrgemeinschaft", "einsatzleiter", "chefin", "master"], LO = ["lohn", "chefin", "master"], PM = ["projektmanager", "chefin", "master"];

/** « was wär wenn ich den dezember ohne die offenen punkte abschließe » : klingt wie eine Frage und ist die Simulation, die der Lohn-Monat kennt. */
export const wasWaereWenn = (q, drole) => { const s = txt(q); if (!LO.includes(drole) || !/^(?:und\s+)?was\s+(?:wär|wäre|passiert|ist|kommt\s+raus)(?![\p{L}]).*\bwenn\b.*\babschlie/iu.test(s)) return null; const m = new RegExp(`(?:^|\\s)(${MON})(?![\\p{L}])`, "iu").exec(s); return `Simuliere den Abschluss${m ? ` im ${gross(klein(m[1]))}` : ""} ohne offene Punkte`; };
/** Zwei Bitten, bei denen die zweite nur mit der ersten zu verstehen ist : [{ satz, zeigt }, …] ; null : keine davon. `o` : { drole, ort, personen, tag, wie }. */
export function paare(q, { drole, ort = "", personen = [], tag = "", wie = (x) => x } = {}) {
  const s = txt(q).replace(/[.!\s]+$/u, ""), z = (satz) => ({ satz, zeigt: satz }), t = tag ? (/^(?:heute|(?:über)?morgen|gestern)$/iu.test(tag) ? ` ${klein(tag)}` : ` am ${wie(tag)}`) : "";
  // « schließ den mangel in X und setz für montag eine nachkontrolle an »
  if (["qm", "chefin", "master", "teamleiter"].includes(drole) && ort && /^(?:bitte\s+)?(?:schlie(?:ß|ss)\p{L}*|mach)\s.*\b(?:mangel|abweichung)\b.*\bund\b.*\b(?:nachkontrolle|kontrolle)\b/iu.test(s)) return [z(`Schließ die Abweichung in ${ort}`), z(`Bereite den Kontrollbogen für ${ort}${t} vor`)];
  // « ist morgen der kombi frei, dann nimm den für musterstadt »
  const m = ["fahrgemeinschaft", "fuhrpark", "einsatzleiter", "chefin", "master"].includes(drole) && /^(?:ist|is)\s.*\b(kombi|bus|kastenwagen|kleinwagen|transporter|sprinter|auto|wagen)\s*(\d{1,3})?\s+frei\b\s*[,.?]?\s*(?:und\s+|wenn\s+ja\s*,?\s*)?dann\s+(?:nimm|setz|gib|nehm)\p{L}*\s+(?:den|das|die|ihn|es)\s+(?:für|nach|auf)\s/iu.exec(s);
  if (m && ort) { const a = `${gross(klein(m[1]))}${m[2] ? ` ${m[2]}` : ""}`; return [z(`Ist${t} ein ${a} frei?`), { satz: `${ort} fährt${t} den ${a} statt des bisherigen Autos`, zeigt: `Für ${ort}${t} den ${a} nehmen` }]; }
  // « sag linus und arvid, sie müssen raus bis zehn uhr, und zimmer auf frei machen danach »
  if (UK.includes(drole) && personen.length && personen.length < 3 && /^(?:bitte\s+)?(?:sag|schreib|gib|informier)\p{L}*\s/iu.test(s) && /\b(?:raus|räumen|ausziehen|verlassen)\b/iu.test(s) && /\b(?:frei\s*machen|freigeben|austragen|auf\s+frei)\b/iu.test(s)) { const u = uhrzeitIm(s, "bis|um"); if (u) return [z(`Schick ${und(personen)} eine Nachricht: Bitte ${personen.length > 1 ? "räumt euer" : "räum dein"} Zimmer${t || " heute"} bis ${u.replace(/^0/u, "").replace(/:00$/u, "")} Uhr`), ...personen.map((p) => z(`Trag den Auszug von ${p}${t || " heute"} ein`))]; }
  return null;
}
/** [Profile, Regel(s, d, h, haus)] */
export const REGELN_ZWEI = [
  // ---- Unterkunft ----
  // « pension probe brauchen wir ab februar nimmer » : der Vertrag endet am Tag davor
  [UK, (s, d, h, haus) => { const n = haus(s, h); if (!n || d.personen.length || !/\bbrauch\p{L}*\b.*(?:\bnicht\s+(?:mehr|länger)\b|\bnimmer\b|\bnimma\b|\bkeiner\s+mehr\b)/iu.test(s) || /\b(?:bett|zimmer|schlüssel)\b/iu.test(s)) return null; const t = tagDavor(s, d); return `Kündige den Vertrag von ${n}${t ? ` zum ${t.bis}: Ab ${t.ab} nicht mehr gebraucht` : ": Nicht mehr gebraucht"}`; }],
  // « haus übungsblick hat jetzt fünf betten »
  [UK, (s, d, h, haus) => { const n = haus(s, h), m = n && !d.personen.length && /\b(?:hat|sind|gibt\s+es)\s+(?:dort\s+|da\s+)?(?:jetzt|nun|ab\s+(?:jetzt|heute|sofort)|neuerdings|nur\s+noch)\s+(?:nur\s+)?(?:noch\s+)?(\d{1,2}|\p{L}+)\s+(?:betten|plätze|schlafplätze)\b/iu.exec(s), z = m && (/^\d/u.test(m[1]) ? +m[1] : STUNDE[klein(m[1])]); return z ? `Setz die Betten in der Unterkunft ${n} auf ${z}` : null; }],
  // « sag linus und arvid, sie müssen raus bis zehn uhr, und zimmer auf frei machen danach »
  [UK, (s, d, h) => { if (!d.personen.length || !/^(?:bitte\s+)?(?:sag|schreib|schick|gib|informier)\p{L}*\s/iu.test(s) || !/\b(?:raus|räumen|ausziehen|verlassen|auschecken)\b/iu.test(s)) return null; const u = uhrzeitIm(s, "bis|um"); if (!u) return null; const viele = d.personen.length > 1, t = h.T(s) || "heute", uhr = u.replace(/^0/u, "").replace(/:00$/u, "");
    return `Schick ${und(d.personen)} eine Nachricht: Bitte ${viele ? "räumt euer" : "räum dein"} Zimmer${am(t, h)} bis ${uhr} Uhr`; }],
  // « kosten von gestern auf baustelle testdorf schreiben, nicht modellingen » : umbuchen kann es niemand per Satz, also bleibt es als Aufgabe der eigenen Abteilung stehen, mit beiden Baustellen
  [["unterkunft"], (s, d, h) => { const m = !d.personen.length && /\bkosten\b/iu.test(s) && /\b(?:schreib|buch|setz|umbuch|leg)\p{L}*\b/iu.test(s) && /\bauf\s+(?:die\s+)?(?:baustelle\s+)?(\p{L}[\p{L}-]+)\s.*?(?:,\s*|\s)(?:und\s+)?(?:nicht|statt)\s+(?:auf\s+)?(?:die\s+|baustelle\s+)*(\p{L}[\p{L}-]+)/iu.exec(s); if (!m) return null; const t = h.T(s); return h.fuer(d, `Unterkunftskosten${t ? ` ${/^(?:heute|gestern|vorgestern)$/iu.test(t) ? "von" : "vom"} ${h.wie(t)}` : ""} auf ${gross(m[1])} umbuchen, nicht auf ${gross(m[2])}`); }],
  // zwei tauschen das Bett
  [UK, (s, d) => (d.personen.length === 2 && /\btausch/iu.test(s) && /\b(?:zimmer|bett|betten)\b/iu.test(s) && !/\bschicht|\bdienst/iu.test(s) ? `Tausch die Betten von ${und(d.personen)}` : null)],
  // ---- Fahrgemeinschaft ----
  // « ab montag treffen sich alle am lager »
  [FG, (s, d, h) => { const m = !d.personen.length && !d.ort && /\btreffen\s+(?:sich\s+|wir\s+uns\s+)?alle\b.*?\s(?:am|im|beim|bei\s+der|an\s+der|vor\s+dem|vor\s+der|auf\s+dem|in\s+der)\s+((?!montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|sonnabend)\p{L}[\p{L}\d\s-]{2,40})$/iu.exec(s), t = m && h.T(s, "(?:ab|am)\\s+"); return m ? `Setz den Treffpunkt für alle${t ? ` ab ${h.wie(t)}` : ""} auf ${gross(txt(m[1]))}` : null; }],
  // « tausch das auto der fahrt nach X morgen gegen den kombi 4 » : das Auto der Fahrt, nicht das der Person
  [["fahrgemeinschaft"], (s, d, h) => { const m = d.ort && !d.personen.length && /^(?:bitte\s+)?(?:tausch|wechsel)\p{L}*\s.*\bfahrt\b.*\b(?:gegen|auf|durch)\s+(?:den|das|einen|ein)\s+(\p{L}+(?:\s+\d{1,3})?)$/iu.exec(s); return m ? `${d.ort} fährt${am(h.T(s), h)} den ${gross(m[1])} statt des bisherigen Autos` : null; }],
  // « das mit gesa und der fahrt ist geklärt »
  [FG, (s, d) => (d.p && /\b(?:fahrt|auto|fahrer|mitfahrt|abholung)\b/iu.test(s) && /\b(?:geklärt|gelöst|erledigt|geregelt)$/iu.test(s) && !/\b(?:nicht|noch|problem|ob|aufgabe)\b/iu.test(s) ? `Das Problem mit der Fahrt von ${d.p} ist geklärt` : null)],
  // ein Schaden am Auto : eintragen kann ihn der Fuhrpark, die Worte gehen vollständig mit
  [["fahrgemeinschaft", "unterkunft"], (s, d, h) => { const w = WAGEN.exec(s); if (!w || !new RegExp(`(?:^|\\s)(?:${KAPUTT})(?![\\p{L}])`, "iu").test(s) || /\b(?:repariert|behoben|wieder|termin|kosten|zimmer|haus|wer|wann|ob)\b/iu.test(s)) return null; const satz = txt(s.replace(/[\s,]+(?:und\s+)?(?:bitte\s+)?(?:meld|trag|gib|schreib|notier)\p{L}*(?:\s+(?:das|des|es|mal|mol|bitte|weiter|ein|auf|dem|fuhrpark))*$/iu, "").replace(/\bhee\b/iu, "kaputt")), vorn = d.p && !satz.includes(d.p) ? satz.replace(new RegExp(d.p.split(" ")[0], "iu"), d.p) : satz; return `Frag den Fuhrpark: Schaden am ${gross(w[1])}. ${gross(vorn)}. Bitte eintragen und ansehen.`; }],
  // « erinner alle die die fahrt für morgen noch nicht bestätigt haben »
  [FG, (s, d, h) => { const m = !d.personen.length && /^(?:bitte\s+)?(?:erinner|mahn|schreib|frag)\p{L}*\s.*\b(?:alle|denen|die|leute)\b/iu.test(s) && /\b(?:fahrt|mitfahrt|fahrten|fahrgemeinschaft)\b/iu.test(s) && /\b(?:nicht|net|ned)\b.*\bbestätigt/iu.test(s) && !/\bschicht/iu.test(s); return m ? `Erinnere alle, die ihre Fahrt${am(h.T(s), h)}${d.ort ? ` nach ${d.ort}` : ""} noch nicht bestätigt haben` : null; }],
  // « sag allen im auto von lasse, dass es um 4 uhr 45 losgeht »
  [FG, (s, d, h) => { const m = d.p && /^(?:bitte\s+)?(?:sag|schreib|gib|schick)\p{L}*\s+(?:mal\s+|bitte\s+)*allen\s+(?:im\s+(?:auto|wagen|bus)|bei)\s/iu.test(s) && /\b(?:los|abfahrt|losfahren|losgeht)\b/iu.test(s), u = m && uhrzeitIm(s); return u ? `Informiere die Besatzung von ${d.p}${am(h.T(s), h)}: Es geht um ${u.replace(/^0/u, "")} Uhr los` : null; }],
  // « der arvid soll die alba unterwegs noch auflesen um dreiviertel sechs »
  [FG, (s, d, h) => { if (d.personen.length < 2 || !/\b(?:auflese?n?|aufgabeln|mitnehmen|einsammeln|abholen|holen|auflesa)\b/iu.test(s) || !/\b(?:unterwegs|onderwegs|auf\s+dem\s+weg|soll|kann)\b/iu.test(s) || /^(?:wer|wann|kann|such)\b/iu.test(s)) return null; const u = uhrzeitIm(s); if (!u && !/unterwegs|onderwegs|auf\s+dem\s+weg/iu.test(s)) return null; return `${d.personen[0]} holt ${und(d.personen.slice(1))}${am(h.T(s), h)}${u ? ` um ${u} Uhr` : ""} unterwegs ab`; }],
  // ---- Lohn ----
  // « kira war gestern erst um 7 uhr 30 da, bitte ändern »
  [[...LO, "einsatzleiter", "verwaltung"], (s, d, h) => { const m = d.p && /\b(?:war|kam|ist|hat)\b/iu.test(s) && /\b(?:erst|schon|ab|um)\s+(?:um\s+)?[\p{L}\d]/iu.test(s) && /\b(?:da|gekommen|angefangen|begonnen|vor\s+ort)\b/iu.test(s) && /(?:^|[\s,])(?:änder|korrigier|berichtig|eintrag|trag|anpass|pass|richtig\s*stell)\p{L}*/iu.test(s), u = m && uhrzeitIm(s), t = u && h.T(s); return t ? `Korrigiere die Arbeitszeit von ${d.p} ${/^(?:heute|(?:über)?morgen|gestern)$/iu.test(t) ? h.wie(t) : `am ${h.wie(t)}`}: Beginn ${u} Uhr` : null; }],
  // « rechne die stunden von gesa im dezember ab »
  [LO, (s, d) => { const m = d.p && /^(?:bitte\s+)?rechne?\s.*\bab$/iu.test(s) && !/\d+(?:[.,]\d+)?\s*(?:std|stunden|h)\b|€|\beuro\b/iu.test(s) && new RegExp(`(?:^|\\s)(${MON})(?![\\p{L}])`, "iu").exec(s); return m ? `Gib den Lohn von ${d.p} im ${gross(klein(m[1]))} frei` : null; }],
  // ---- Projekt ----
  [PM, (s) => { const m = /\bmonatsbericht\b/iu.test(s) && /\b(?:abschicken|schicken|senden|versenden|rausschicken|raus|fertig\s*machen|erstellen|vorbereiten)\b/iu.test(s) && !/\b(?:wer|wann|nicht|schon)\b/iu.test(s) && new RegExp(`(?:^|\\s)(${MON})(?![\\p{L}])`, "iu").exec(s); return m ? `Bereite den Monatsbericht ${gross(klein(m[1]))} vor` : null; }],
  // « für probeheim brauchen wir die betra als pflichtdokument » : die Verwaltung legt es fest
  [["projektmanager"], (s, d) => { const m = /\b(?:die|der|das|den|eine?n?)\s+(\p{L}[\p{L}-]+)\s+(?:als|zum|zur)\s+pflicht(?:dokument|nachweis)?\b/iu.exec(s); return m && /\bbrauch|\bmach|\bsetz|\bleg/iu.test(s) ? `Frag die Verwaltung: Bitte ${gross(m[1])}${d.ort ? ` für ${d.ort}` : ""} als Pflichtdokument festlegen.` : null; }],
  // « die schicht heut nacht modellingen geht erst um elf los, nicht um zehn » : im Plan ändert es die Einsatzleitung
  [["projektmanager", "qm", "lnb"], (s, d, h) => { const u = d.ort && /\bschicht\b/iu.test(s) && /\b(?:geht|fängt|beginnt|startet|jeht)\b.*\b(?:erst|schon|um)\b/iu.test(s) && !/^(?:wann|ob|wer)\b/iu.test(s) && uhrzeitIm(s); if (!u) return null; let z = u; const alt = /\b(?:nicht|statt)\s+(?:um\s+)?(\d{1,2}|\p{L}+)(?:\s+uhr)?$/iu.exec(s), alt0 = alt && (/^\d/u.test(alt[1]) ? +alt[1] : STUNDE[klein(alt[1])]); const nacht = /\bnacht/iu.test(s); if (nacht && +u.slice(0, 2) >= 6 && +u.slice(0, 2) < 12) z = `${+u.slice(0, 2) + 12}${u.slice(2)}`; const t = h.T(s); return `Frag die Einsatzleitung: Die ${nacht ? "Nachtschicht" : "Schicht"} in ${d.ort}${am(t || (nacht ? "heute" : ""), h)} beginnt erst um ${z} Uhr${z === u ? "" : ` (${+u.slice(0, 2)} Uhr abends)`}${alt0 ? `, nicht um ${alt0} Uhr` : ""}. Bitte im Plan ändern.`; }],
];
