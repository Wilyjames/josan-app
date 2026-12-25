// ============================================================
//  Z0, 25.12.2026 (ordre de COORD) — STEHT ALLES GESAGTE AUF DER KARTE, UND TUT DIE KARTE NUR, WAS GESAGT IST ? PUR.
//  L'examen, 960 phrases neuves : 35 cartes dont le « Ja » aurait fait autre chose (Kombi 3 → la voiture du jour ; « Mangel zu » → un Mangel neuf ; « Megafon in den Katalog » → une personne).
//  Deux sens : ① chaque chose nommée (véhicule, lieu, article, nombre, taille, sujet, verbe, correction) se retrouve sur la carte ; ② le sujet de la carte se retrouve dans la phrase.
//  Sinon pas de « Ja » : ce qui manque, et deux ou trois chemins à toucher. Appelé par kartenWache.js, pour toutes les cartes et tous les profils.
// ============================================================
import { txt, klein, datumZahlen, tagLesen, TAGWORT, orteImSatz, maVon } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js";
import { abteilungFuer } from "../auftragWeiter1225.js"; import { EIGEN } from "../kurzAuftrag1225.js"; import { schriftdeutsch } from "./klartextWorte.js";

const ZIFFER = { eins: 1, ein: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, funf: 5, sechs: 6, sex: 6, sieben: 7, "sie ben": 7, acht: 8, neun: 9, zehn: 10 };
const FZ = /(?:^|[^\p{L}])((?:kasten|klein)\s?wagen|kombi|bus|transporter|sprinter|caddy|vito|crafter|lkw)\s*(?:nr\.?\s*|nummer\s+)?(\d{1,3}|sie\s?ben|eins|zwei|zwo|drei|vier|fünf|funf|sechs|sex|acht|neun|zehn)(?![\p{L}\d])/giu;
const autos = (s) => [...new Set([...txt(s).matchAll(FZ)].map((m) => { const z = klein(m[2]).replace(/\s+/gu, " "); return `${klein(m[1]).replace(/\s+/gu, "")} ${ZIFFER[z] || ZIFFER[z.replace("sieben", "sie ben")] || (Number(z) || z)}`; }))];
const schoen = (a) => a.replace(/^\p{L}/u, (c) => c.toUpperCase());

/** Les lignes qui répètent la phrase telle quelle ne prouvent pas que la carte l'a comprise. */
const ECHO = /^(?:satz|notiz)$/iu, FREI = /^(?:text|aufgabe|beschreibung|dein anliegen|dazu|grund|woran|problem|frage|abweichung|nachricht|meldung|bitte|schaden|panne)$/iu;
const RELAIS = /nachricht|weitergeben|weitersagen|anliegen|aufgabe|erinner|fragen|anschreiben|sag mir/iu;
const flach = (x) => (x == null ? [] : typeof x === "object" ? Object.entries(x).flatMap(([n, v]) => (/^(?:satz|frage|roh|lesart)$/iu.test(n) ? [] : flach(v))) : [String(x)]);
const zeilenVon = (b) => ((b && b.entwurf && b.entwurf.zeilen) || []).filter((z) => Array.isArray(z));
const wert = (b, re) => txt((zeilenVon(b).find((z) => re.test(txt(z[0]))) || [])[1]);

/** « am dienstach », « montach » : le jour, dit autrement. */
export const TACH = /\b(mon|diens|donners|frei|sams|sonn)tach\b/giu;
/** Un mot de la phrase, et ce qui le couvre sur la carte. La première règle qui manque parle. */
const SACHEN = Object.freeze([
  ["Urlaub", /\burlaub/iu, /urlaub|\bfrei|antrag|abwesen/iu], ["Rolle", /\brollen?\b/iu, /rolle|recht/iu], ["Katalog", /\bkatalog\b/iu, /katalog|artikel/iu], ["TÜV", /\btüv\b/iu, /tüv|hauptuntersuchung|werkstatt/iu], ["Reifen", /\breifen/iu, /reifen|werkstatt|panne|schaden/iu],
  ["Code", /\b(?:schlüssel|tür|zugangs?)[\s-]?code\b/iu, /code/iu], ["Betriebsarzt", /\b(?:betriebs)?arzt\b/iu, /arzt|krank|attest|schein/iu], ["Vorschuss", /\bvorschuss/iu, /vorschuss/iu], ["Schulung", /\b(?:schulung|unterweisung|kurs)\b/iu, /schulung|unterweis|kurs|nachweis/iu], ["Vorlage", /\b(?:vorlage|template)\b/iu, /vorlage|muster/iu], ["Passwort", /\bpasswort/iu, /passwort|zugang/iu], ["PDF", /\bpdf\b/iu, /pdf|druck|datei|speicher/iu], ["verschieben", /\bverschieb/iu, /verschieb|verleg|uhrzeit|termin|tag\b.*neu|neu\w*\s+tag|frist|wird\s+\d/iu], ["rückgängig", /\brückgängig/iu, /rückgängig|zurück|wieder/iu]]);
const DINGE = ["warnjack", "warnwest", "jacke", "weste", "hose", "stiefel", "schuh", "helm", "handschuh", "megafon", "handlampe", "lampe", "leuchte", "gitter", "bake", "bagger", "funkgerät", "warngerät", "warnhorn", "signalhorn", "verbandskasten", "feuerlöscher", "pavillon", "aggregat"];
/** Ce que fait la carte (son titre) doit avoir été dit. */
const DAZU = Object.freeze([
  [/verfügbarkeit/iu, /verfügbar|zeit|\bfrei|kann|könn|arbeit|einspring|schicht|lust|möcht/iu], [/feierabend/iu, /feierabend|fertig|schluss|ende|heim|schicht|gearbeitet/iu], [/person aufnehmen|person anlegen|mitarbeiter anlegen/iu, /mitarbeiter|person|kolleg|\bmann\b|\bfrau\b|\bherr|heißt|einstell|fängt|anfänger|helfer|posten|sakra|azubi|leute/iu],
  [/mietvertrag|unterkunft anlegen/iu, /miet|vertrag|unterkunft|wohnung|pension|hotel|haus|zimmer|quartier|appart/iu], [/auto ist voll/iu, /voll|platz|plätze|passt/iu], [/abfahrt\S* mitteilen|fahrt\S* mitteilen/iu, /abfahrt|\bfahrten?\b|treffpunkt|mitfahr|fahrgemeinschaft|wer\s+mit\s+wem|wer\s+fährt|abgeholt|abholung/iu], [/tag kopieren/iu, /\b(?:tag|plan|schicht\S*|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|woche|heute|morgen|gestern)\b/iu]]);
const WEG = /\b(?:doppelt\S*|dublette)\b|\bschmei[ßs]\S*\s[^.]*\braus\b|\blösch|\bstorn/iu, WEG_KARTE = /lösch|auflös|entfern|heraus|raus|zurück|storn|zusammen|doppel|papierkorb|schließ|erledig/iu;
const ZU = /\bschlie(?:ß|ss)\S*|\bmach\S*\s[^.!?]*\bzu(?=\s*(?:[,.!;]|$))|\babhaken\b|\bhak\S*\s[^.]*\bab\b/iu, ZU_KARTE = /schließ|geschlossen|abschluss|abschließ|erledig|beend|wirksam|fertig|haken/iu, AUFMACHEN = /erfassen|eintragen|anlegen|melden|neu/iu;
const SPERR = /\bsperr(?!git|bak|holz|müll)\S*/iu, SPERR_KARTE = /sperr|gesperrt|nicht\s+(?:verfügbar|planbar|frei)|werkstatt|termin|außer\s+betrieb|reserv/iu;
/** Ce n'est pas un collègue : le bureau, un jour, un mot de la phrase. */
const KEIN_KOLLEGE = /^(?:büro|buro|chef\S*|dispo\S*|verwaltung|einsatz\S*|bauleit\S*|teamleit\S*|lohn\S*|lager|fuhrpark|alle\S*|kolleg\S*|kunde\S*|firma|zentrale|wily|mir|ihm|ihr|ihnen|denen|heute|morgen|gestern|auf|ein|rein|meine\S*|die|das|leute\S*|team|gruppe|jemand\S*|bescheid|nachricht\S*)$/iu;
/** Une question fermée : elle veut savoir, pas changer. */
const FRAGT = /\bstimmt\s+(?:das|dat|des|dit|es)\b|\b(?:oder|oda|odda)\s+(?:wat|was|wie|watt)\s*[?.!]*$|^(?:(?:und\s+)?(?:(?:der|die|das|dr|d)\s+)?\p{L}+\s*,\s*)?(?:is|ist|isch|sind|hat|hot|hod)\s+(?:der|die|das|er|sie|es|dr)\s(?!.*\b(?:freigeb|eintrag|meld))|\b(?:oder|oda|odr|odder)\s+(?:(?:schon|noch|doch|immer|gar|wieder|is\S*|bereits)\s+)*(?:nicht|nich|nischt|nix|net|ned|ni|weg|da|nein|drin|raus|fertig)\b|\bha[tm]\s+(?:(?:das|des|dat|es|dös)\s+)?(?:(?:schon|scho|denn|eigentlich|überhaupt)\s+)+(?:jemand|jemals|wer|einer|oana|oiner)\b/iu;
/** La phrase en allemand écrit (le dictionnaire de S2), pour relire jours et voitures : « morga » → morgen, « kaschta zwoi » → Kastenwagen 2, « elf januar bis fünfzehn » → les deux dates. */
const klar = (s, jetzt) => { const w = txt(s).replace(/\bzum\s+(?:x-?|\p{L}+)t?[ea]?n?\s+ma(?:l|le)?(?![\p{L}])/giu, " ").replace(/(^|[^\p{L}])kaschta(?=\s)/giu, "$1kasten").replace(/(^|[^\p{L}])(kaschta|kasta|kasten|kombi|klein)(?:waga|wage|wogn)(?![\p{L}])/giu, (_, v, a) => `${v}${/^kas/iu.test(a) ? "kasten" : a}wagen`), z = schriftdeutsch(w, jetzt); return schriftdeutsch(z.replace(new RegExp(`(^|[^\\d.])(\\d{1,2})\\.?\\s+(${MONATE})\\s+bis\\s+(\\d{1,2})(?![\\d.:]|\\s*uhr)`, "giu"), "$1$2. $3 bis $4. $3"), jetzt); };
const WILL = /(?:\b|\B(?=[äöüÄÖÜ]))(?:schreib|sag|frag|teil|schick|send|meld|trag|mach|bestell|erinner|setz|leg|gib|nimm|stell|bitte\s+\p{L}+en|bestätig|lösch|änder|plan(?:e|\s+\p{Lu}))/iu;
/** « ne wart, am 13. » : après le mot qui corrige, un jour ou un nombre seul. */
const WENDE = /(?:^|[\s,.])(?:ne+|nein|noi|naa?|nö|quatsch|halt|stopp|korrektur|ich\s+mein(?:e|te)?)[\s,.]+(?:(?:wart\w*|nein|doch|quatsch|lieber|besser|halt|moment)[\s,.]+)*(?:(?:am|um|auf|für|den|die|vom|bis)\s+)*/iu;
const OEFFNET = /öffn|\b(?:zeig|aufmach|aufrufen|geh\s|wechsel|spring|ansehen|anschauen|anzeigen|guck|schau|wo\s+(?:finde|steht|sehe|ist))|\bmach\S*\s.*\bauf\b|\bruf\S*\s.*\bauf\b/iu;

const zahlenIn = (s) => new Set([...txt(s).matchAll(/\d+/gu)].map((m) => Number(m[0])));
/** Les nombres seuls : ni date, ni année, ni durée (elle devient une date), ni numéro de véhicule, d'ordre ou de semaine, ni argent (déjà vérifié). */
function nackteZahlen(s) {
  const r = datumZahlen(s).replace(FZ, " ").replace(/\bvon\s+\d{1,2}\s+bis\s+\d{1,2}(?:\s*uhr)?/giu, " ").replace(/\d{1,2}\.\s?\d{1,2}\.(?:\s?\d{2,4})?/gu, " ").replace(/\b(?:kw|woche|gleis|zimmer|raum|haus|straße|str\.?|nr\.?|a|p|re|ue|xx)[\s.-]*(?:ue\s*)?\d+\S*/giu, " ").replace(/\b20\d\d\b/gu, " ").replace(/\d+(?:[.,]\d+)?\s*(?:€|euro\S*|eur\b|tage?n?\b|wochen?\b|monate?n?\b|jahre?n?\b|std\b|stunden?\b|minuten?\b|min\b)/giu, " ").replace(/\d{1,2}\.(?=\s|$|,)/gu, " ").replace(/\d+[.,:]\d+/gu, " ").replace(/\d{3,}\s*(?:si|sa|sas|büp|helfer)\b/giu, " ").replace(/\d[\d\s/]{6,}\d/gu, " ");
  return [...r.matchAll(/\d+/gu)].map((m) => Number(m[0]));
}
const NAME_FALSCH = /^(?:an|in|im|am|auf|bei|mit|und|der|die|das|den|dem|ein\S*|neue?[nrs]?|heißt|material|katalog|artikel|stück|bitte|aufgabe|rolle)(?:\s|$)/iu;

/** La carte ne montre que le Kennzeichen : le nom que l'app connaît ; pas lu : "" (on ne juge pas). */
function nameZu(z, welt) { const w = welt || {}, fr = w.fragen && w.fragen.fuhrpark && w.fragen.fuhrpark.wert, q = fr || (w.wissen && w.wissen.r_fuhrpark), l = (q && Array.isArray(q.fahrzeuge) && q.fahrzeuge) || [], eng = (x) => klein(x).replace(/[^a-z0-9äöü]/gu, ""), f = l.find((x) => x && eng(x.kennzeichen).length > 3 && eng(z).includes(eng(x.kennzeichen))); return f && autos(f.name).length ? txt(f.name) : ""; }
/** Deux ou trois chemins à toucher ; jamais plus, et chacun repasse par sa propre carte. */
export function wege(satz, { kontext = null, jetzt = new Date(), dazu = [], buero = true } = {}) {
  const drole = kontext && kontext.drole, s = txt(satz).replace(/\s+/gu, " ").replace(/:\s/gu, ", ").replace(/[\s.!?]+$/u, ""), gross = s.replace(/^\p{Ll}/u, (c) => c.toUpperCase()), out = [...dazu];
  if (!drole) { if (buero && s) out.push({ text: "Dem Büro schreiben", frage: `Schreib dem Büro: ${gross}` }); return out.slice(0, 3); }
  if (EIGEN[drole] && s.length < 240) { const an = abteilungFuer(s) || drole, bis = anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2)); out.push({ text: an === drole ? "Als Aufgabe für mich" : `Als Aufgabe an ${EIGEN[an].replace(/^de[rm]\s+/u, "")}`, frage: `Weise ${EIGEN[an]} eine Aufgabe zu: ${gross}, bis ${bis}` }); }
  return out.slice(0, 3);
}

/** « die solln X machen » → « dass sie X machen sollen » : la forme que la carte de message lit sans détour. */
const allen = (t) => { const x = txt(t).replace(/[\s.!]+$/u, ""), m = /^(?:die|sie)\s+soll\S*\s+(.+)$/iu.exec(x); return m ? `Schreib allen Mitarbeitern, dass sie ${m[1]} sollen` : /^dass\s/iu.test(x) ? `Schreib allen Mitarbeitern, ${x}` : `Schick allen Mitarbeitern eine Nachricht: ${x}`; };
/** « 11.1. bis 15.1. » → « vom 11.1. an für 5 Tage » : une tâche ne garde qu'une date « bis », celle de son délai. */
const dauer = (x) => { const d = [...x.matchAll(/(\d{1,2})\.(\d{1,2})\./gu)].map((m) => Date.UTC(2027, Number(m[2]) - 1, Number(m[1]))), n = d.length > 1 ? Math.round((d[1] - d[0]) / 864e5) + 1 : 1; return `vom ${x.split(" ")[0]} an für ${n > 0 ? n : n + 365} ${n === 1 ? "Tag" : "Tage"}`; };
const MONATE = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
/** Der Satz, sauber gesagt, wo er sicher zu lesen ist : Urlaub mit Tagen, eine Erinnerung mit Uhrzeit, ein Kunde, ein Artikel, eine Bestellung, alle Fahrer. */
export function besser(s, welt, jetzt = new Date(), drole = null) {
  const q = txt(s).split(" . ").at(-1), k = klein(q), out = [];
  if (/\burlaub/u.test(k) && !/genehmig|ablehn|freigeb|zurück|storn/u.test(k)) {
    const u = new RegExp(`(${MONATE})\\s+(\\d{1,2})\\.?\\s*(?:bis|-|–)\\s*(\\d{1,2})\\b`, "iu").exec(q), v = /(\d{1,2})\.(\d{1,2})\.\d{0,4}\s*(?:bis(?:\s+zum)?|-|–)\s*(\d{1,2})\.(\d{1,2})\./u.exec(datumZahlen(q)), m = u ? MONATE.split("|").indexOf(klein(u[1])) + 1 : 0, von = u ? `${u[2]}.${m}.` : v ? `${v[1]}.${v[2]}.` : "", bis = u ? `${u[3]}.${m}.` : v ? `${v[3]}.${v[4]}.` : "";
    out.push(von ? { text: `Urlaub ${von} bis ${bis}`, frage: `Ich möchte Urlaub vom ${von} bis ${bis}` } : { text: "Urlaub beantragen", frage: "Ich möchte Urlaub" });
  }
  if (/\berinner\S*/u.test(k)) { const z = /\bum\s+(\d{1,2}|\p{L}+?)e?(?![\p{L}\d])/iu.exec(q), n = z ? Number(z[1]) || ZIFFER[klein(z[1])] || ZIFFER[klein(z[1]).replace(/e$/u, "")] : 0, t = new RegExp(`(?:^|[\\s,])(${TAGWORT})(?=$|[\\s,.!?])`, "iu").exec(datumZahlen(q)), was = q.split(/\s*,\s*/u).filter((x) => x && !/erinner/iu.test(x) && !(z && x.includes(z[0]))).join(", "); if (was && (t || n)) out.push({ text: `Erinnern: ${was.slice(0, 40)}`, frage: `Erinnere mich ${t ? t[1] : "heute"}${n ? ` um ${n} Uhr` : ""} an ${was}` }); }
  const kd = /(?:^|,\s*|\ban\s+)(?:der\s+)?(\p{L}[\p{L}\d .&-]{1,40}?)\s+heißt\s+(?:der|die|er|sie|es)\b/iu.exec(q) || /\bkunden?\b.*\bheißt\s+(\p{L}[\p{L}\d .&-]{1,40})(?=$|[,.])/iu.exec(q); if (kd && /\bkunde/u.test(k)) out.push({ text: `Kunde „${txt(kd[1])}“ anlegen`, frage: `Leg den Kunden „${txt(kd[1])}“ an` });
  const fa = /\b(?:schreib|sag|schick)\S*\s+(?:bitte\s+)?(?:an\s+)?alle[nm]?\s+(fahrer\S*|leuten?|kollegen|mitarbeiter\S*)\s*[,:]\s*(.+)$/iu.exec(q); if (fa) out.push({ text: "An alle Mitarbeiter schreiben", frage: allen(fa[2]) });
  if (/\bsperr/u.test(k) && /\b(?:konto|zugang|account|login)\b/u.test(k)) { const m = maVon(welt).find((x) => x && txt(x.name) && new RegExp(`(?:^|\\s)${klein(txt(x.name)).split(/\s+/u)[0]}s?(?=$|[\\s,.])`, "u").test(k)); if (m) out.push({ text: `Zugang von ${m.name} sperren`, frage: `Sperr den Zugang von ${m.name}` }); }
  if (/^(?:fuhrpark|master)$/u.test(txt(drole)) && /\bsperr/u.test(k) && autos(q).length) { const t = new RegExp(`(?:^|[\\s,])(${TAGWORT})(?=$|[\\s,.!?])`, "iu").exec(datumZahlen(q)), x = schoen(autos(q)[0]); out.push({ text: `Werkstatt-Termin für ${x}`, frage: `Lege einen Werkstatt-Termin für ${x} an${t ? ` am ${t[1]}` : ""}: ${/reifen/u.test(k) ? "Reifen wechseln" : "Werkstatt"}` }); }
  return out.slice(0, 2);
}
/**
 *  @returns `null` : tout est sur la carte · sinon { art, text, wege }
 */
export function deckung(saetze, b, { welt = null, jetzt = new Date(), kontext = null, leute = [], genannte = () => [], roh = null } = {}) {
  const worte = (saetze || []).map((x) => txt(x).replace(TACH, "$1tag")).filter(Boolean), s = worte.join(" . "), selbst = worte.at(-1) || "", g = klar(selbst, jetzt); if (!s || !b || !b.auftrag) return null;
  if (/^fg_/u.test(txt(b.buero && b.buero.id)) && (b.pruefungen || []).some((p) => p && p.art === "halt")) return null;   // A5 25.12 : diese Karte tut nichts und sagt selbst, was fehlt (« an dem Tag steht keine Fahrt »)
  const a = b.auftrag, titel = txt(b.titel || a.titel), Z = zeilenVon(b), ma = !(kontext && kontext.drole);
  const nein = (art, text, dazu = [], o = {}) => ({ art, text, wege: wege(selbst, { kontext, jetzt, dazu, ...o }) });
  if (/^oeffnen/u.test(txt(a.id)) && !Z.length) return b.buero || b.gruppe || OEFFNET.test(s) ? null : nein("leer", "Ich hätte nur einen Bereich geöffnet. Das hast du nicht verlangt.", besser(s, welt, jetzt, kontext && kontext.drole));
  if (/^zeigen/u.test(txt(a.id)) || b.zusammen || /^im plan vorbereiten$/iu.test(titel)) return null;   // le plan reçoit la phrase telle quelle et répond là-bas
  const K = [titel, a.titel, ...Z.filter((z) => !ECHO.test(txt(z[0]))).flatMap((z) => z.map(String)), ...(a.schritte || []).flatMap((x) => [x && x.text, ...flach(x && x.args)]), ...(b.pruefungen || []).map((p) => p && p.text)].filter(Boolean).join(" · "), k = klein(K), eng = k.replace(/\s+/gu, "");
  const fest = klein([titel, ...Z.filter((z) => !FREI.test(txt(z[0])) && !ECHO.test(txt(z[0]))).flatMap((z) => z.map(String))].join(" · ")), relais = RELAIS.test(titel), text = wert(b, /^(?:text|aufgabe)$/iu);

  if (ma && /^nachricht an (?:das büro|die disposition)/iu.test(titel) && /\b(?:ich|isch|i|bin)\s+(?:bin\s+|jetzt\s+|heute\s+|morgen\s+)?krank\b/iu.test(s) && !/\b(?:nicht|nimmer|nix)\s+(?:mehr\s+)?krank\b|\bwieder\b|\b(?:schein|attest)\b/iu.test(s)) { const t = new RegExp(`(?:^|[\\s,])(${TAGWORT})(?=$|[\\s,.!?])`, "iu").exec(datumZahlen(s)); return nein("sache", "Du bist krank. Eine Nachricht allein ist keine Krankmeldung.", [{ text: "Krank melden", frage: t ? `Ich bin ${/^\d/u.test(t[1]) ? `am ${t[1]}` : t[1]} krank` : "Ich bin krank" }], { buero: false }); }
  if (/^abweichung|^mangel/iu.test(titel) && !ZU.test(s)) { const x = wert(b, /^(?:abweichung|mangel|beschreibung)$/iu); if (/^(?:bitte\s+)?(?:an|ein|zu|den|dem|der|in|im|auf|bei)\s*(?:,|in\s|zu\s)/iu.test(x) || /\bgib\s+(?:ihn|es|sie|das|den)\b/iu.test(x)) { const o = orteImSatz(s, welt)[0], teile = x.split(/\s*,\s*/u).filter((y) => y && !/^(?:bitte\s+)?(?:an|ein|zu)$/iu.test(y) && !/\bgib\s/iu.test(y) && !(o && klein(o).startsWith(klein(y)))), kern = teile.join(", ").replace(/^\p{Ll}/u, (c) => c.toUpperCase()); return nein("text", "Den Text hätte ich verstümmelt eingetragen, und er lässt sich danach nicht mehr ändern.", o && kern.length > 8 ? [{ text: `Mangel in ${o}: ${kern.slice(0, 50)}`, frage: `Erfasse eine Abweichung in ${o}: ${kern}` }] : []); } }
  if (FRAGT.test(selbst) && !WILL.test(selbst)) {
    const p = (genannte(s, leute)[0] || [])[0], dazu = /aufenthalt|wohnt/iu.test(K) && p ? [{ text: `Wo schläft ${p}?`, frage: `Wo schläft ${p}?` }] : /\bpaus/iu.test(s) ? [{ text: "Wird die Pause abgezogen?", frage: "Wird die Pause abgezogen?" }] : /unterkunft/iu.test(titel) ? [{ text: "Offene Probleme zeigen", frage: "Welche Probleme sind in den Unterkünften offen?" }] : [];
    return nein("frage", "Das klingt wie eine Frage. Die Karte hätte aber etwas eingetragen.", dazu);
  }
  const tat = [titel, wert(b, /^was$/iu)].filter(Boolean).join(", "); for (const [t, braucht] of DAZU) if (t.test(tat) && !braucht.test(s)) return nein("verb", `Gelesen habe ich „${wert(b, /^was$/iu) || titel}“, das hast du nicht gesagt.`, besser(s, welt, jetzt, kontext && kontext.drole));
  if (WEG.test(s) && !relais && !(/\bdoppelt/iu.test(K) && !/\blösch|\bstorn|\bschmei/iu.test(s)) && !WEG_KARTE.test(`${fest} ${wert(b, /^was$/iu)}`)) return nein("verb", `Du willst etwas wegnehmen, „${titel}“ würde etwas eintragen.`);
  if (ZU.test(s) && !relais && AUFMACHEN.test(titel) && !ZU_KARTE.test(`${titel} ${(a.schritte || []).map((x) => x && x.text).join(" ")}`)) return nein("verb", `Du willst etwas schließen, „${titel}“ würde etwas Neues eintragen.`, /mangel|abweichung/iu.test(s) ? [{ text: "Offene Abweichungen zeigen", frage: "Welche Abweichungen sind offen?" }] : []);
  if (SPERR.test(s) && !relais && !SPERR_KARTE.test(K)) return nein("verb", `Du sagst „sperren“, gelesen habe ich „${titel}“.`);

  const tagDort = /:vorbereitet$/u.test(txt(a.id)) || /\(vorbereitet\)/iu.test(titel) ? /^(\d{2})\.(\d{2})\.(\d{4})/u.exec(wert(b, /^(?:tag|datum)$/iu)) : null; if (tagDort) { const t = new RegExp(`(?:^|[\\s,(])(${TAGWORT})(?=$|[\\s,.!?)])`, "iu").exec(datumZahlen(g)), iso = t ? tagLesen(t[1], jetzt) : null; if (iso && iso !== `${tagDort[3]}-${tagDort[2]}-${tagDort[1]}`) return nein("tag", `Du sagst „${t[1]}“, auf der Karte steht der ${tagDort[0]}.`); }   // les cartes préparées ne passent plus par la vieille garde
  for (const x of new Set([...autos(s), ...autos(g)])) { const [art, nr] = x.split(" "), z0 = wert(b, /^(?:fahrzeug|auto|wagen)$/iu), z = z0 && !autos(z0).length ? nameZu(z0, welt) : z0, wo = klein(z || K); if (z0 && !z) continue; if (!new RegExp(`${art}\\s*(?:nr\\.?\\s*)?0*${nr}(?!\\d)`, "iu").test(wo.replace(/(kasten|klein)\s+wagen/gu, "$1wagen")) && !(!z && autos(K).includes(x))) return nein("fahrzeug", z ? `Du sagst „${schoen(x)}“, auf der Karte steht ${z.split(" · ")[0]}.` : `Den ${schoen(x)} finde ich in „${titel}“ nicht wieder.`, ma && z ? [{ text: `${schoen(x)}: dem Büro schreiben`, frage: `Schreib dem Büro: ${schoen(x)}: ${selbst}` }, { text: `${z.split(" · ")[0].replace(/\s*\([^)]*\)/gu, "")} ist gemeint`, frage: selbst.replace(FZ, ` ${z.split(" · ")[0].replace(/\s*\([^)]*\)/gu, "")}`).trim() }] : [], { buero: !(ma && z) }); }
  const Wo = ma && welt && welt.ma && Array.isArray(welt.ma.weeks) ? { data: { weeks: welt.ma.weeks } } : welt; for (const ort of orteImSatz(s, Wo)) { const erst = klein(ort).split(/[\s-]+/u)[0]; if (!k.includes(erst)) return nein("ort", `${ort} finde ich in „${titel}“ nicht wieder.`); }
  for (const d of DINGE) if (klein(s).replace(/(absperr|warn|hand|funk)\s+(?=\p{L})/gu, "$1").includes(d) && !eng.includes(d.slice(0, Math.max(4, d.length - 1)))) return nein("artikel", `„${(new RegExp(`\\p{L}*${d}\\p{L}*`, "iu").exec(s) || [d])[0]}“ finde ich in „${titel}“ nicht wieder.`);
  for (const [name, re, ok] of SACHEN) if (re.test(s) && !ok.test(K)) return nein("sache", `„${name}“ finde ich in „${titel}“ nicht wieder.`, besser(s, welt, jetzt, kontext && kontext.drole));
  const gr = /(?:^|[\s,])(x{1,3}\s?l|xs)(?=[\s,.!]|$)/iu.exec(s); if (gr && !eng.includes(klein(gr[1]).replace(/\s/gu, ""))) return nein("zahl", `Die Größe ${gr[1].replace(/\s/gu, "").toUpperCase()} fehlt auf der Karte.`);

  const wort = txt(roh) || selbst, w = WENDE.exec(wort); if (w) {
    const danach = wort.slice(w.index + w[0].length), n = /^(\d{1,2})\.?(?=[\s,.!]|$)/u.exec(danach), t = new RegExp(`^(${TAGWORT})(?=$|[\\s,.!?])`, "iu").exec(datumZahlen(danach)), iso = t ? tagLesen(t[1], jetzt) : null;
    if (n && !iso && !new RegExp(`(?:^|\\D)0?${n[1]}(?!\\d)`, "u").test(K)) return nein("korrektur", `Du hast dich verbessert, ${n[0].trim()} steht nicht auf der Karte.`);
    if (relais && WENDE.test(` ${text}`) && text) return nein("korrektur", "Dein Versprecher würde mitgeschickt. Sag mir bitte nur den richtigen Satz.");
  }
  if (/^nachricht/iu.test(titel) && /\baber\s+(?:nicht|nit|net|ned|bitte\s+nicht)\s+(?:so|zu)\b|\b(?:trag|setz|schreib)\s+mich\b|^\s*(?:sag|schreib)\s+alle[ns]?\s/iu.test(Z.filter((z) => FREI.test(txt(z[0]))).map((z) => txt(z[1])).join(" . "))) return nein("text", "In der Nachricht stünde etwas, das nur für mich gemeint war.");
  const schicht = /wird\s+(\d{2}):(\d{2})\s*[-–]\s*(\d{2}):(\d{2})/u.exec(K); if (schicht) { const [a1, a2, b1, b2] = schicht.slice(1).map(Number), d = ((b1 * 60 + b2 - a1 * 60 - a2) + 1440) % 1440; if (d > 720) return nein("zeit", `Die Schicht ginge dann von ${schicht[1]}:${schicht[2]} bis ${schicht[3]}:${schicht[4]} Uhr, das sind ${Math.round(d / 60)} Stunden. Sag mir bitte auch das Ende.`); }
  if (tagDort && /\b(?:nächste|kommende)[rn]?\s+woche\b/iu.test(g)) { const h = berlinTag(jetzt), mo = berlinTagPlus(h, 7 - ((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7)); if (`${tagDort[3]}-${tagDort[2]}-${tagDort[1]}` < mo) return nein("tag", `Du sagst „nächste Woche“, auf der Karte steht der ${tagDort[0]}.`); }
  const erst = /\bnicht\s+(?:schon\s+)?vor\s+(\d{1,2})(?!\d|\.)/iu.exec(g); if (erst && !new RegExp(`\\b0?${erst[1]}(?::00)?\\s*uhr|\\b0?${erst[1]}:00\\b`, "iu").test(K)) return nein("zeit", `Du sagst „nicht vor ${erst[1]} Uhr“. Nach deinem Ja ginge es sofort raus.`);
  const N = zahlenIn(`${K} ${klar(K, jetzt)}`); for (const n of new Set([...nackteZahlen(s), ...nackteZahlen(g)])) if (!N.has(n) && !(String(n).length > 3 && K.replace(/\D/gu, "").includes(String(n)))) return nein("zahl", `Die ${n} finde ich in „${titel}“ nicht wieder.`, /\burlaub/iu.test(g) ? besser(g, welt, jetzt, kontext && kontext.drole) : []);
  const mon = /\b(?:anfang|mitte|ende)\s+(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\b/iu.exec(s); if (mon && !k.includes(klein(mon[0])) && !/\d{2}\.\d{2}\./u.test(fest)) return nein("tag", `„${mon[0]}“ finde ich in „${titel}“ nicht wieder.`);
  if (/ohne frist/iu.test(wert(b, /^bis$/iu))) { const t = new RegExp(`(?:^|[\\s,(])(?:am\\s+|bis\\s+(?:zum\\s+)?)?(${TAGWORT})(?=$|[\\s,.!?)])`, "iu").exec(datumZahlen(s)), iso = t ? tagLesen(t[1], jetzt) : null; if (iso) { const rest = txt(datumZahlen(text).replace(t[1], "")).replace(/^[\s,.]+|[\s,.]+$/gu, "").replace(/\s*,\s*,\s*/gu, ", "), an = EIGEN[kontext && kontext.drole] || null; return { ...nein("tag", `Den ${anzeigeTag(iso)} hast du genannt, die Aufgabe hätte keine Frist.`), ...(an && rest ? { wege: [{ text: `Mit Frist ${anzeigeTag(iso)}`, frage: `Weise ${an} eine Aufgabe zu: ${rest}, bis ${anzeigeTag(iso)}` }] } : {}) }; } }

  if (/^urlaub-beantragen/u.test(txt(a.id)) && !Z.length && !ma) { const l = besser(s, welt, jetzt, kontext && kontext.drole)[0], m = l && /vom (.+)$/u.exec(l.frage); if (m) return nein("tag", "Die Karte öffnet nur die Seite der Anträge. Deine Tage stünden dort nicht.", [{ text: `An die Verwaltung: ${l.text}`, frage: `Weise der Verwaltung eine Aufgabe zu: Urlaub für mich eintragen ${dauer(m[1])}, bis ${anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2))}` }]); }
  if (!ma && !Z.length && /^(?:urlaub-beantragen|krank-melden|material-anfragen)$/u.test(txt(a.id))) {   // MA-3 25.12 : ces formulaires vivent dans l'app du Mitarbeiter ; au bureau le « Ja » disait « durchgeführt » et rien ne s'ouvrait
    const an = /^material/u.test(txt(a.id)) ? "Materialwirtschaft" : kontext && kontext.drole === "verwaltung" ? "Geschäftsführung" : "Verwaltung", was = /^krank/u.test(txt(a.id)) ? "Ich bin krank. Könnt ihr es eintragen?" : `${selbst.replace(/[\s.!]+$/u, "").replace(/^\p{Ll}/u, (c) => c.toUpperCase())}. Könnt ihr euch bei mir melden?`;
    return nein("leer", /^urlaub/u.test(txt(a.id)) ? "Mir fehlen deine Tage. Schreib zum Beispiel: Ich möchte Urlaub vom 11.1. bis 15.1." : "Das Formular gibt es in deinem Profil nicht. Ich kann die Abteilung fragen.", [{ text: `Die ${an} fragen`, frage: `Frag die ${an}: ${was}` }]);
  }
  const an = wert(b, /^(?:an|kommt an|an \(\d+\))$/iu) || (/büro/iu.test(titel) ? "Büro" : ""), ziele = (a.schritte || []).filter((x) => x && x.args && /^ma:/u.test(txt(x.args.an))).length;
  if (/^(?:nachricht|erinner)/iu.test(titel) || (ma && /büro|disposition/iu.test(an))) {
    if (/\b(?:an\s+alle|allen|alle\s+(?:fahrer|leute|mitarbeiter|kollegen))\b/iu.test(selbst) && ziele < 2 && !/\bbüro\b|\(\d+\)|,/iu.test(an) && !Z.some((z) => /\(\d+\)/u.test(txt(z[0])))) return nein("empfaenger", `Du meinst alle, die Nachricht ginge nur an ${an || "eine Person"}.`, text ? [{ text: "An alle Mitarbeiter", frage: allen((/\bdass\s+.+$/iu.exec(selbst) || [text])[0]) }] : []);
    const wer = /\b(?:schreib|sag|funk|schick)\S*\s+(?:(?:mal|bitte|doch|an|am|em|dem|der|den)\s+)*(\p{L}{3,})/iu.exec(selbst), P = wer ? genannte(wer[1], leute)[0] || (ma && !KEIN_KOLLEGE.test(wer[1]) && /^\s*(?:,|:|i\b|ich\b|isch\b|dass\b|er\b|sie\b|das\b|wir\b)/iu.test(selbst.slice(wer.index + wer[0].length)) ? [wer[1].replace(/^\p{Ll}/u, (c) => c.toUpperCase())] : null) : null;
    if (P && an && !P.some((x) => klein(an).includes(klein(x)) || klein(an).includes(klein(x).split(/\s+/u)[0])) && ziele < 2) { const vor = P[0].split(/\s+/u)[0], rest = txt(selbst.slice(wer.index + wer[0].length)).replace(/^[\s,.:]+/u, ""); return nein("empfaenger", `Du meinst ${vor}, die Nachricht ginge an ${an}.`, rest ? [{ text: `An ${vor}`, frage: ma || P[0] === vor ? `Schreib ${vor}: ${rest}` : `Schick ${P[0]} eine Nachricht: ${rest}` }] : []); }
    if (ziele === 1 && text && /(?:^|[\s,])(?:er|sie)\s+(?:soll|solln?|muss|kann|darf|hat|möchte?)\b|(?:^|\s)ihr(?:e[nmrs]?|n)(?=\s)/iu.test(text) && !/\b(?:frau|herr)\s/iu.test(text)) {
      const du = text.replace(/(^|[\s,])(?:er|sie)\s+soll(?=[\s,.]|$)/giu, "$1du sollst").replace(/(^|[\s,])(?:er|sie)\s+muss(?=[\s,.]|$)/giu, "$1du musst").replace(/(^|[\s,])(?:er|sie)\s+kann(?=[\s,.]|$)/giu, "$1du kannst").replace(/(^|\s)ihrn(?=\s)/giu, "$1deinen").replace(/(^|\s)ihr(e[nmrs]?)?(?=\s)/giu, (_, v, e) => `${v}dein${e || ""}`), name = an.split(/\s+/u)[0];
      return nein("text", `Der Text spricht über ${name || "die Person"}, nicht mit ihr.`, du !== text && name ? [{ text: `„${du.length > 60 ? `${du.slice(0, 57)}…` : du}“`, frage: `${ma ? `Schreib ${name}:` : `Schick ${an} eine Nachricht:`} ${du.replace(/^erinnerung an\s+/iu, "Bitte denk an ")}` }] : []);
    }
  }
  if (!WENDE.test(selbst)) { const dort = `${K} ${klar(K, jetzt)} ${(a.schritte || []).map((x) => x && x.args && x.args.zeit && x.args.zeit.datum).filter(Boolean).map((d) => `${d.tag}.${d.monat}.`).join(" ")}`; for (const m of g.matchAll(/(\d{2})\.(\d{2})\.\d{4}/gu)) if (!new RegExp(`(?:^|\\D)0?${Number(m[1])}\\.\\s?0?${Number(m[2])}(?!\\d)|\\d{4}-${m[2]}-${m[1]}`, "u").test(dort)) return nein("tag", `Den ${m[1]}.${m[2]}. finde ich in „${titel}“ nicht wieder.`, besser(g, welt, jetzt, kontext && kontext.drole)); }
  if (/anlegen|aufnehmen/iu.test(titel)) { const name = wert(b, /^(?:name|kunde|artikel|baustelle|bezeichnung)$/iu); if (name && NAME_FALSCH.test(name)) return nein("name", `Den Namen habe ich falsch gelesen („${name}“).`, besser(s, welt, jetzt, kontext && kontext.drole)); }
  return null;
}
