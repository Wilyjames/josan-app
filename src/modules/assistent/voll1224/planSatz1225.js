// ============================================================
//  JOSAN · LES ORDRES DU PLAN QUE WILY NE REMPLISSAIT PAS (A1, 25.12.2026, lot de COORD) : clé `josan:zwilling_eins_1223`.
//  1. Le « nicht » : « Nimm Alba am Dienstag nicht raus », « Sag Testdorf nicht ab » préparaient l'ordre contraire, prêt pour le « Ja ».
//  2. Les phrases du bureau dont la carte restait vide : deux personnes, deux dates courtes, « die ganze Woche », « statt in … in … », « gleiche Leute wie … ».
//  PUR. Pour remplir une carte, TOUS les mots doivent être connus ; pour s'arrêter devant un « nicht », il suffit de l'ordre et de la personne ou du lieu.
// ============================================================
import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { weekEinsaetze } from "../../../lib/woche.js"; import { wochenTag, schichtenAmTag } from "../../../lib/assistent/planOrdre1224.js";
import { txt, klein } from "../handelnBueroHilfe.js";
import { tage, funktionen, glatt } from "./planWorte.js"; import { nichtHier } from "./bueroSaetze.js";
import { leute, orte, teile, schichtenDer, namenDort, planWochen, ohneGrund, FUELL } from "./planOrdres.js";

const FREMD = /\b(?:bescheid|nachricht\p{L}*|adresse|unterkunft|zimmer|bett|bus|auto|fahr\p{L}*|urlaub\p{L}*|krank\p{L}*|rechnung\p{L}*|aufgabe\p{L}*|material\p{L}*|lohn\p{L}*|schulung\p{L}*|projekt\p{L}*|vertrag\p{L}*|mangel|mängel|unfall\p{L}*)(?!\p{L})/iu;
const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], lang = (iso) => `${WT[new Date(`${iso}T12:00:00Z`).getUTCDay()]}, ${anzeigeTag(iso)}`;
const und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`), am = (iso) => `am ${und(iso.map(anzeigeTag))}`;

// ---- 1. das « nicht » ---------------------------------------------------------------------
const NEG = /(?:^|\s)(?:nicht|nich|niemals|auf\s+keinen\s+fall)(?=\s|$)/iu, ANDERS = /\b(?:sondern|statt|anstatt|nicht\s+nur|noch\s+nicht|bestätigt|geantwortet|wenn|falls|ob|dass|weil|erst)\b|\?/iu;
const BEFEHL = /^(?:bitte\s+)?(?:nimm|nemm|nehm|hol|setz|plan|trag|teil|streich|stornier|cancel|lösch|entfern|verschieb|verleg|versetz|schieb|tausch|ersetz|kopier|mach|leg|schick|pack|änder|gib|füll|besetz|verlänger|verkürz|sag)\S*\s/iu;
const GRUNDFORM = /\s(?:absagen|streichen|stornieren|einplanen|einteilen|eintragen|rausnehmen|herausnehmen|austragen|verschieben|verlegen|versetzen|tauschen|ersetzen|kopieren|ausplanen)$/iu;
const ABSAGE = /^(?:bitte\s+)?(?:streich|stornier|cancel)\S*\s|^(?:bitte\s+)?sag\S*\s.*\bab$|\s(?:absagen|streichen|stornieren)$|\bfällt\b.*\baus$|\b(?:ist|wird)\b.*\b(?:abgesagt|gestrichen|storniert)$/iu, GEHT = /\b(?:geht|kommt|arbeitet|soll|macht|fährt|muss|darf)\b/iu;
const SONDERN = /\bsondern\b/iu, TAG_WORT = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|heute|morgen|übermorgen|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?)", TAG_DOCH = new RegExp(`^(.+?)\\s+nicht\\s+(?:am\\s+)?${TAG_WORT}(?:\\s+(.+?))?,?\\s+sondern\\s+(?:am\\s+)?(${TAG_WORT})(?:\\s+(.+))?$`, "iu");
/** « Nimm Alba nicht am Dienstag raus, sondern am Mittwoch » : der zweite Tag gilt. Mit zwei Orten liest es der Plan schon ; sonst wird gefragt, nie das Gegenteil getan. */
function nichtSondern(s, welt, jetzt) {
  const m = TAG_DOCH.exec(s); if (!BEFEHL.test(s)) return null; const wort = (t) => (/^(?:heute|morgen|übermorgen)$/iu.test(t) ? t : `am ${t}`); if (m) return { satz: [m[1], wort(m[3]), m[2], m[4]].filter(Boolean).join(" ") };
  const P = leute(s, welt).personen, T = tage(s, jetzt), b = orte(s.split(SONDERN)[1] || "", welt); if (P.length === 1 && b.length === 1 && T && T.iso.length === 1 && /^(?:bitte\s+)?(?:setz|schick|plan|pack|teil|versetz)/iu.test(s)) return { satz: `Versetze ${P[0].name} ${am(T.iso)} nach ${b[0]}` };
  return { kopf: "Das „nicht … sondern“ lese ich hier nicht sicher, darum ändere ich nichts", mehr: ["Sag mir bitte nur, was gelten soll."], chips: [] };
}
/** → `{ satz }`, `{ kopf, mehr, chips }` (nichts wird geändert) oder null. */
function planNicht(s, weeks, welt, jetzt) {
  const k = txt(ohneGrund(s).satz).replace(/[\s.!]+$/u, ""); if (!NEG.test(k) || ANDERS.test(k) || FREMD.test(s) || /(?:^|\s)(?:\p{L}*kontroll\p{L}*|audits?|prüfung\p{L}*|\p{L}*termin\p{L}*|besprechung|wartung)(?!\p{L})/iu.test(s) || /\?/u.test(s)) return null; if (SONDERN.test(s)) return nichtSondern(s, welt, jetzt);
  const P = leute(k, welt).personen, O = orte(k, welt), T = tage(k, jetzt), iso = (T && T.iso) || [], ohne = k.replace(NEG, "").replace(/\s+(?:doch|mehr|bitte)(?=\s|$)/giu, "").trim(); if (!P.length && !O.length) return null;
  if (!P.length && O.length === 1 && iso.length === 1 && ABSAGE.test(ohne)) return { satz: `Nimm die Absage in ${O[0]} ${am(iso)} zurück` };
  if (/lohn|euro|€|nachweis|stundensatz|zugang|vertrag/iu.test(s) || (!iso.length && !O.length && !/\b(?:raus|plan|frei|ein|schicht)\b/iu.test(k))) return null;
  const da = (p) => iso.flatMap((i) => schichtenDer(weeks, p, i).map((x) => ({ i, ...x }))), geht = P.length === 1 && O.length === 1 && iso.length === 1 && !BEFEHL.test(k) && !GRUNDFORM.test(ohne) && GEHT.test(k) && teile(k).every((w) => teile(P[0].name).includes(w) || teile(O[0]).includes(w) || FUELL.test(w) || GEHT.test(w) || /^(?:nicht|nich|mehr|doch)$/iu.test(w));
  if (geht && da(P[0]).some((x) => klein(x.ort) === klein(O[0]))) return { satz: `Nimm ${P[0].name} ${am(iso)} aus dem Plan` };
  if (!geht && !((BEFEHL.test(k) && (!/^(?:bitte\s+)?sag/iu.test(k) || /\bab$/iu.test(k))) || GRUNDFORM.test(ohne) || (P.length === 1 && /\b(?:bekommt|kriegt|hat)\s.*\bfrei$/iu.test(ohne)))) return null; if (/^(?:bitte\s+)?(?:schick|gib)/iu.test(k) && !O.length && !/\bfrei$/iu.test(k)) return null;
  const stehen = P.length && iso.length ? P.flatMap((p) => { const l = da(p); return l.length ? l.map((x) => `${p.name} steht am ${lang(x.i)}, in ${x.ort}${x.uhr ? `, ${x.uhr}` : ""}.`) : [`${p.name} ist ${iso.length === 1 ? `am ${lang(iso[0])},` : "an diesen Tagen"} nicht eingeplant.`]; }).slice(0, 4) : [];
  return { kopf: "Gut, ich ändere nichts am Plan", mehr: [...stehen, ...(O.length && !O.every((x) => stehen.join(" ").includes(x)) ? [`In ${und(O)} bleibt alles, wie es ist.`] : stehen.length ? [] : ["Der Plan bleibt, wie er ist."])], chips: [] };
}

// ---- 2. Sätze, deren Karte leer blieb ---------------------------------------------------------
const ZAHL = { ein: 1, eine: 1, einen: 1, einem: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6 };
/** « am 29. und 30. » : das nächste solche Datum. */
const KURZDATUM = /\b(\d{1,2})\.(?!\d)(?=\s*(?:und|bis|,|-|–|in\s|nach\s|auf\s|$|[a-zäöü]))/gu;
function kurzeDaten(s, jetzt) {
  if (!/\b(?:am|vom|ab)\s+\d{1,2}\.(?!\d)/iu.test(s) || /\d{1,2}\.\s*(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|\d)/iu.test(s)) return s; const h = berlinTag(jetzt);
  return s.replace(KURZDATUM, (m, t) => { for (let i = 0; i < 31; i += 1) { const x = berlinTagPlus(h, i); if (Number(x.slice(8)) === Number(t)) return anzeigeTag(x); } return m; });
}
const BRAUCHE = /^(?:ich|wir)\s+(?:brauch\p{L}*|will|wollen|möchten?)\s/iu, STATT_IN = /\b(?:an)?statt\s+(?:in|auf|nach)\s+(.+?)\s+(?:lieber\s+)?(?:in|auf|nach)\s+(.+?)(?:\s+(?:arbeiten|gehen|sein|hin))?$/iu, FUER_KOMMT = /^für\s+(.+?)\s+(?:kommt|arbeitet|geht|macht)\s+(.+)$/iu;
const TERMIN = /^(.+?)\s+hat\s+(?:(?:am|heute|morgen|einen|ein|da)\s+)*(?:.*\s)?(?:arzttermin|termin|arzt|zahnarzt|beerdigung|prüfung|gericht|amt)[,.]?\s+(?:und\s+)?(?:bitte\s+)?(?:plan|nimm|hol|trag|streich)\S*\s+(?:ihn|sie|den|die)\s+(?:bitte\s+)?(?:aus|raus|heraus|weg)$/iu;
const GANZE_WOCHE = /\bab\s+(\p{L}+)\s+die\s+ganze\s+woche\b|\bdie\s+ganze\s+woche\s+ab\s+(\p{L}+)\b/iu, NEUE = /^neue\s+(?:schicht|baustelle)\s+(?:in\s+|auf\s+)?(.+)$/iu, GLEICHE = /\b(?:gleichen?|selben?|dieselben)\s+(?:leute|mannschaft|besetzung|truppe|kolonne)\s+wie\s+(?:am\s+)?(\p{L}+|\d{1,2}\.\d{1,2}\.(?:\d{4})?)$/iu;
const GESTRICHEN = /\b(?:ist|is|wird|wurde)\s+(?:leider\s+)?(?:gestrichen|gecancelt|entfallen|weggefallen|storniert)$|\bentfällt$/iu, NICHT_ARBEIT = /\b(?:wird|arbeiten\s+wir|läuft|findet|geht)\b.*\b(?:nicht|nichts|keiner|niemand)\b/iu, STORNIEREN = /^(?:die\s+)?(?:\p{L}*schicht\s+)?(.+?)\s+(?:stornieren|absagen|streichen|canceln)$/iu;
const ABGESAGT = /^(.+?)\s+hat\s+(?:(?:für|am|heute|morgen|gerade|eben|leider|mir|uns)\s+)*.*\babgesagt(?:\s+(?:für|am|den)\s+.{3,24})?$/iu, ALLE_FREI = /^alle\s+(?:in|auf|aus|von)\s+(.+?)\s+(?:haben|kriegen|bekommen|machen)\s+.*\bfrei$/iu, ZU_WEM = /^(?:bitte\s+)?(?:setz|pack|steck|plan|schick|teil)\S*\s+(.+?)\s+(?:mit\s+)?zu[mr]?\s+(.+)$/iu, WENIGER = /\b(einen?|einer|zwei|drei|\d)\s+(?:(\p{L}+)\s+)?weniger\b/iu, KEINE_MEHR = /\bkeinen?\s+(?:(zwei|drei|vier|\d)\s+)?(\p{L}+)\s+mehr\b/iu;
// ---- 3. was die Einsatzleitung nebenbei sagt : Quartier, Rechnung, Schulung mit freiem Tag (Z0, A-COTE-187) ----
const QUARTIER = /^(?:bitte\s+)?(?:quartier|unterkunft|schlafplatz|zimmer|übernachtung)\s+für\s+(.+?)\s+ab\s+(?:dem\s+)?(\S+?),?\s+(?:in\s+(?:der|die|das|dem)\s+|im\s+)?((?:wohnung|pension|hotel|haus|hostel|gasthof|ferienwohnung|apartment)\s+[\p{L}\p{N}-]+(?:\s+\p{Lu}[\p{L}-]*)?),?\s+(?:für\s+)?(einen?|eine|zwei|drei|vier|fünf|sechs|\d{1,2})\s+(?:nächte?|nacht)$/iu;
<<<<<<< HEAD
const RECHNUNG = /^(?:bitte\s+)?(?:schick|send|mail|versend|verschick)\S*\s.*\brechnung\b.*\b(A-\d{2,})$/iu, KURS_FREI = /^(?:bitte\s+)?(?:meld|trag|schreib)\S*\s+(.+?)\s+(?:f[üe]r|zu[mr]?)\s+(?:die\s+|den\s+|das\s+|eine[rn]?\s+)?([\p{L}-]*(?:schulung|kurs|lehrgang|unterweisung))(\s+im\s+\p{L}+)?\s+(?:an|aa|a|ein|ei|auch)\s+un[dn]?\s+(?:halt|lass|mach|gib)\S*\s+(?:ihm|ihr|ihn|sie|im|em|dem|'?m)\s+(?:den|diesen|an\s+dem|am)\s+(?:tag|dach)\s+frei$/iu;
=======
const RECHNUNG = /^(?:bitte\s+)?(?:schick|send|mail|versend|verschick)\S*\s.*\brechnung\b.*\b(A-\d{2,})$/iu, KURS_FREI = /^(?:bitte\s+)?(?:meld|trag|schreib)\S*\s+(.+?)\s+(?:für|zu[mr]?)\s+(?:die\s+|den\s+|das\s+|eine[rn]?\s+)?([\p{L}-]*(?:schulung|kurs|lehrgang|unterweisung))(\s+im\s+\p{L}+)?\s+(?:an|ein|auch)\s+und\s+(?:halt|lass|mach|gib)\S*\s+(?:ihm|ihr|ihn|sie|im|dem|em)\s+(?:den|diesen|an\s+dem|am)\s+(?:tag|dach)\s+frei$/iu;
>>>>>>> 3cb4b551cd9
function nebenan(s, P, O, tag, jetzt, kontext) {
  let m; if (O.length) return null; if ((m = QUARTIER.exec(s)) && P.length) { const v = tage(`am ${m[2]}`, jetzt), n = ZAHL[klein(m[4])] || Number(m[4]), von = v && v.iso.length === 1 ? v.iso[0] : null, da = new Set(P.flatMap((p) => teile(p.name))); if (von && n && teile(m[1]).every((w) => da.has(w) || FUELL.test(w))) return `Buche ${und(P.map((p) => p.name))} in ${m[3]}, vom ${anzeigeTag(von)} bis ${anzeigeTag(berlinTagPlus(von, n - 1))}`; }   // im Haus zählt der letzte Tag als Nacht
  if (!P.length && (m = RECHNUNG.exec(s))) { const auftrag = `Schreib eine Rechnung für den Auftrag ${m[1].toUpperCase()}`; return nichtHier(auftrag, { kontext, jetzt }) || auftrag; }
  if (P.length === 1 && !tag && (m = KURS_FREI.exec(s)) && kontext && /^(?:einsatzleiter|disponent|disposition)$/u.test(kontext.drole || "")) { const kurs = m[2].replace(/-?(?:schulung|kurs|lehrgang|unterweisung)$/iu, "") || m[2]; return { kopf: "Das sind zwei Dinge", mehr: [`Die Schulung für ${P[0].name} trägt die Verwaltung ein. Soll ich es weitergeben?`, `Den Tag halte ich frei, sobald das Datum feststeht. Schreib mir dann: Nimm ${P[0].name} aus dem Plan, mit dem Datum.`], chips: [{ text: "An die Verwaltung", frage: `Weise der Verwaltung eine Aufgabe zu: Lege eine Schulung für ${P[0].name} an, ${kurs}${m[3] ? `,${m[3].replace(/\s+/gu, " ")}` : ""}, bis ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2))}` }] }; }
  return null;
}
const HALBTAG = /\b(vormittags?|nachmittags?)\b/iu;
const nurWorte = (text, da, re) => teile(text).every((w) => da.has(w) || FUELL.test(w) || (re && re.test(w)));
/** → der Satz, den der Plan liest, `{ kopf, mehr, chips }` oder null. */
export function planSatz(q, { welt, jetzt = new Date(), kontext = null } = {}) {
  const roh = txt(q).replace(/[\s.!]+$/u, "").replace(/\s+/gu, " ").replace(/(^|\s)fallt(?=\s)/giu, "$1fällt"), weeks = planWochen({ welt }); if (!roh || roh.length > 160 || !weeks || /\?|:\s*\S/u.test(roh)) return null;
  const s = kurzeDaten(glatt(roh), jetzt), nein = planNicht(s, weeks, welt, jetzt); if (nein) return nein.satz || nein; if (/^(?:wer|wie|was|wann|wo|warum|welche\S*|hat|haben|ist|sind|kann|können|soll|zeig\S*)\s/iu.test(s)) return null;
  const { satz: k, grund } = ohneGrund(s), L = leute(s, welt); if (L.mehrdeutig.length) return null; const P = L.personen, O = orte(s, welt), T = tage(s, jetzt), iso = (T && T.iso) || [], tag = iso.length === 1 ? iso[0] : null, da = new Set([...P.flatMap((p) => teile(p.name)), ...O.flatMap(teile)]);
  const nur = (text, re) => nurWorte(text, da, re), dort = (p, i = tag) => (i ? schichtenDer(weeks, p, i) : []), einer = (text) => { const l = leute(text || "", welt).personen; return l.length === 1 ? l[0] : null; }, laeuft = (ort, i) => { const t = wochenTag(weeks, i); return !!t && schichtenAmTag(t.week, ort, t.d).length > 0; }; let m;
  if (P.length === 1 && !O.length && tag && (m = TERMIN.exec(s)) && einer(m[1])) return `Nimm ${P[0].name} ${am(iso)} aus dem Plan`;
  const neben = nebenan(s, P, O, tag, jetzt, kontext); if (neben) return neben; if (FREMD.test(s)) return null;
  // Personen und Baustelle
  if (P.length && O.length === 1 && iso.length && (BRAUCHE.test(s) || s !== glatt(roh)) && nur(s, /^(?:ich|wir|brauch\p{L}*|will|wollen|möchten?|einsetzen|setz|plan|plane|trag|teil|pack|schick|dringend|unbedingt|haben)$/iu)) return `${P.some((p) => iso.some((i) => dort(p, i).length)) ? "Versetze" : "Setz"} ${und(P.map((p) => p.name))} ${am(iso)} nach ${O[0]}`;
  if (P.length === 1 && O.length === 1 && tag && (m = HALBTAG.exec(s)) && nur(s, /^(?:nur|bloß|vormittags?|nachmittags?|setz|plan|plane|schick|pack|teil)$/iu)) { const t = wochenTag(weeks, tag), l = t ? schichtenAmTag(t.week, O[0], t.d) : [], u = l.length === 1 ? /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/u.exec(l[0].uhr) : null, frueh = /^vor/iu.test(m[1]); if (u && u[1] < "12:00" && u[2] > "12:00") { const w = frueh ? [[u[1], "10:00"], [u[1], "12:00"]] : [["12:00", u[2]], ["13:00", u[2]]]; return { kopf: `Von wann bis wann soll ${P[0].name} ${am(iso)} in ${O[0]} arbeiten?`, mehr: [`Die Schicht dort geht von ${u[1]} bis ${u[2]} Uhr.`], chips: w.filter(([x, y]) => x < y).map(([x, y]) => ({ text: `${x} bis ${y} Uhr`, frage: `Setz ${P[0].name} ${am(iso)} nach ${O[0]}, ${x} bis ${y} Uhr` })) }; } }
  if (P.length && O.length === 1 && (m = GANZE_WOCHE.exec(s)) && nur(s, /^(?:plan|plane|setz|schick|pack|teil)$/iu)) { const T1 = tage(`am ${m[1] || m[2]}`, jetzt), von = T1 && T1.iso.length === 1 ? T1.iso[0] : null, wt = von ? (new Date(`${von}T12:00:00Z`).getUTCDay() + 6) % 7 : 0, l = von ? Array.from({ length: 7 - wt }, (_, i) => berlinTagPlus(von, i)).filter((i) => laeuft(O[0], i)) : []; if (l.length > 1) return `Setz ${und(P.map((p) => p.name))} ${am(l)} nach ${O[0]}`; }
  if (P.length === 1 && tag && (m = STATT_IN.exec(s))) { const a = orte(m[1], welt), b = orte(m[2], welt); if (a.length === 1 && b.length === 1 && a[0] !== b[0] && nurWorte(s, new Set([...da, ...teile(a[0]), ...teile(b[0])]), /^(?:statt|anstatt|lieber)$/iu)) return `Versetze ${P[0].name} ${am(iso)} nach ${b[0]}`; }
  if (P.length === 2 && !O.length && tag && (m = FUER_KOMMT.exec(s)) && nur(s)) { const weg = einer(m[1]), neu = einer(m[2]); if (weg && neu && dort(weg).length) return `Ersetze ${weg.name} ${am(iso)} durch ${neu.name}`; }
  if (P.length === 2 && !O.length && tag && (m = ZU_WEM.exec(s)) && nur(s, /^(?:setz|pack|steck|plan|schick|teil|mit)\p{L}?$/iu)) { const wer = einer(m[1]), bei = einer(m[2]), l = bei ? [...new Set(dort(bei).map((x) => x.ort))] : []; if (wer && l.length === 1) return `${dort(wer).length ? "Versetze" : "Setz"} ${wer.name} ${am(iso)} nach ${l[0]}`; }
  if (P.length === 1 && !O.length && tag && ABGESAGT.test(s) && nur(s, /^(?:hat|abgesagt|gerade|eben|leider|mir|uns)$/iu) && tag >= berlinTag(jetzt)) return `${P[0].name} kann ${am(iso)} nicht`;
  if (P.length || O.length !== 1 || !iso.length) return null; const ort = O[0];
  // nur die Baustelle
  if (tag && ALLE_FREI.test(s) && nur(s, /^(?:alle|aus|haben|kriegen|bekommen|frei)$/iu)) { const n = namenDort(weeks, ort, tag); if (n.length) return `Nimm ${und(n)} ${am(iso)} aus dem Plan`; }
  if (iso.length === 2 && (m = GLEICHE.exec(s)) && nur(s, /^(?:gleichen?|selben?|dieselben|leute|mannschaft|besetzung|truppe|kolonne|wie|nochmal|weiter|wieder|mit)$/iu)) { const a = tage(`am ${m[1]}`, jetzt), von0 = a && a.iso.length === 1 ? a.iso[0] : null, auf = iso.find((i) => i !== von0); let von = von0; while (von && auf && von > auf) von = berlinTagPlus(von, -7); if (von && auf) return `Kopiere ${ort} von ${lang(von).replace(", ", ", den ")} auf ${lang(auf).replace(", ", ", den ")}`; }
  if (NEUE.test(s) && funktionen(s).length) { const f = funktionen(s), u = /\b\d{1,2}(?:[:.]\d{2})?\s*(?:uhr\s*)?(?:bis|-|–)\s*\d{1,2}(?:[:.]\d{2})?\s*uhr\b/iu.exec(s); if (u && tag) return `Leg eine neue Schicht in ${ort} ${am(iso)} an, ${u[0]} mit ${und(f.map((x) => `${x.anzahl} ${x.funktion.replace(/^\d+\s+/u, "")}`))}`; }
  const ab = (g) => `Sag die Schicht in ${ort} ${am(iso)} ab${g ? `, ${g}` : ""}`, SPERRE = /^(?:sperrpause|sperrung|sperre)$/iu;
  if (GESTRICHEN.test(k) && nur(k, /^(?:sperrpause|sperrung|sperre|ist|is|wird|wurde|leider|gestrichen|gecancelt|entfallen|weggefallen|storniert|entfällt)$/iu)) return ab(grund || (teile(k).some((w) => SPERRE.test(w)) ? "die Sperrpause ist gestrichen" : ""));
  if (NICHT_ARBEIT.test(k) && nur(k, /^(?:wird|wir|läuft|findet|nicht|nichts|keiner|niemand|statt|gearbeitet)$/iu)) return ab(grund); if (/\bfällt\b.*\baus$/iu.test(k) && nur(k, /^(?:fällt|aus)$/iu) && s !== glatt(txt(q).replace(/[\s.!]+$/u, ""))) return ab(grund); if (STORNIEREN.test(k) && nur(k, /^(?:stornieren|absagen|streichen|canceln)$/iu)) return ab(grund);
  const F = funktionen(k), fn = F.length === 1 ? F[0].funktion : "", kurz = fn.replace(/^\d+\s+/u, ""), t = tag ? wochenTag(weeks, tag) : null, viele = t ? new Set(weekEinsaetze(t.week).filter((e) => e && e.tag === t.d && klein(e.baustelle) === klein(ort) && txt(e.name) && !/^Storniert|^Ausfall/iu.test(txt(e.status)) && (!fn || txt(e.funktion).split(" ")[0] === fn.split(" ")[0])).map((e) => txt(e.name))).size : 0;
  const w = /\b(?:brauch\p{L}*|reich\p{L}*|weniger|mehr)\b/iu.test(k) && F.length < 2 && nur(k, /^(?:wir|ich|brauch\p{L}*|weniger|mehr|mann|leute|person(?:en)?|keine?n?|zwei|drei|vier|sipos?|si|sakras?|sa|sas|büp|helfer|sicherungsposten|sicherungsaufsicht)$/iu) ? WENIGER.exec(k) || KEINE_MEHR.exec(k) : null;
  if (w && viele) { const n = ZAHL[klein(w[1])] || Number(w[1]) || 0, bleibt = n ? viele - n : 0; if (bleibt > 0) return `In ${ort} reicht ${am(iso)} ${bleibt} ${kurz || (bleibt === 1 ? "Person" : "Personen")}`; if (n) return `In ${ort} brauchen wir ${am(iso)} ${kurz ? "keinen" : "keine"} ${kurz || "Leute"} mehr`; }
  return null;
}
