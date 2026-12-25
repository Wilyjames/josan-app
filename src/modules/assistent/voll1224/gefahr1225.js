// ============================================================
// MA-1 25.12.2026 (COORD : « répare d'abord celles des règles, une cause à la fois ») — WO EINE REGEL DIE GEFÄHRLICHE KARTE ÖFFNETE.
// 58 von 1 756 Sätzen im Büro bekamen eine Karte, die etwas anderes tut : « Dario hört um 12 auf » entfernte Dario aus der Firma, « die Schicht zurück, nicht löschen » löschte sie,
// « Meldung an die Versicherung » gab den Wagen frei. Hier steht je Ursache ein Satz, den die richtige Karte sicher liest. Ohne die nötige Angabe (wer, wo, welcher Wagen) sagt die Regel nichts. PUR.
// ============================================================
import { txt } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const E = "(?![\\p{L}\\d])", TAG = "((?:am\\s+)?(?:heute|vorgestern|gestern|übermorgen|morgen|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|sonnabend|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?))";
const WAGEN = /(?:^|[^\p{L}])((?:kombi|bus|kastenwagen|kleinwagen|transporter|sprinter|lkw|pritsche|bulli)\s+\d{1,3})(?!\d|\.\d)/iu, ZAHLWORT = { ein: 1, eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, siebe: 7, siebene: 7, acht: 8, neun: 9, zehn: 10 };
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), hat = (s, re) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${re})${E}`, "iu").test(s);
/** « Kleinwage siebe » → « Kleinwagen 7 » */
const wagenIn = (s) => { const n = s.replace(new RegExp(`(kombi|bus|kastenwagen?|kleinwagen?)\\s+(${Object.keys(ZAHLWORT).join("|")})${E}`, "iu"), (_, a, z) => `${a.replace(/wage$/iu, "wagen")} ${ZAHLWORT[z.toLowerCase()]}`), m = WAGEN.exec(n); return m ? gross(m[1]) : ""; };
const nach = (s, re) => { const m = new RegExp(re, "iu").exec(s); return m ? txt(s.slice(m.index + m[0].length)).replace(/^(?:[,:;]\s*|dass?\s+|das\s+)+/iu, "").replace(/[\s,]+$/u, "") : ""; };

const vorbei = (m, jetzt) => { const h = berlinTag(jetzt), t = `${m[3] || h.slice(0, 4)}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; return t <= h && t >= berlinTagPlus(h, -60); };

/** z = { namen, drole }. Rückgabe : der sichere Satz oder null. */
export function ohneGefahr(roh, { namen = [], orte = [], drole = "", jetzt = new Date() } = {}) {
  const s = txt(roh).replace(/[\s.!]+$/u, ""); if (!drole || !s || s.length > 260 || s.startsWith("⇢") || /\?$/u.test(s)) return null; let m;
  const k = s.toLowerCase(), da = [...new Set(namen.map(txt).filter(Boolean).filter((n) => { const f = n.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "."), v = f.split(/\s+/u)[0]; return hat(k, `(?:${f}|${v}s?)`); }))], wer = da.length === 1 ? da[0] : "", tag = (new RegExp(`(?:^|\\s)${TAG}${E}`, "iu").exec(s) || [])[1] || "", am = tag && !/^(?:am|heute|gestern|vorgestern|morgen|übermorgen)/iu.test(tag) ? `am ${tag}` : tag, wagen = wagenIn(s);

  // Plan : zurückholen ist nicht herausnehmen ; Feierabend ist nicht das Ende in der Firma
  if (wer && hat(s, "schicht") && hat(s, "zurück\\p{L}*|wieder") && hat(s, "(?:nicht|net|ned|nit)\\s+(?:mehr\\s+)?(?:lösch\\p{L}*|raus|weg)|gelöscht|war\\s+raus|wieder\\s+rein")) return `Hol die Schicht von ${wer}${am ? ` ${am}` : ""} wieder zurück`;
  if (wer && (m = new RegExp(`(?:hört|höre?n?|macht|ist)\\s+(?:.{0,25}\\s)?um\\s+(\\d{1,2}(?:[:.]\\d\\d)?)(?:\\s*uhr)?\\s+(?:auf|schluss|feierabend|fertig)${E}`, "iu").exec(s))) { const rest = nach(s, `(?:auf|schluss|feierabend|fertig)${E}`); if (!rest || tag) return `${wer} arbeitet ${am || "heute"} nur bis ${m[1].replace(".", ":")} Uhr`; }
  // Lohn : das Büro ist nicht die Baustelle
  if (hat(s, "büro\\s?-?monat\\p{L}*") && hat(s, "zu|zumach\\p{L}*|abschließ\\p{L}*|schließ\\p{L}*|dicht\\p{L}*|abschluss") && !hat(s, "öffn\\p{L}*|auf|aufmach\\p{L}*|wieder|nicht") && (m = /(?:^|\s)(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?!\p{L})/iu.exec(s))) return `Schließ den Büro-Monat ${gross(m[1].toLowerCase())} ab`;
  if (wer && hat(s, "(?:bei\\s+uns|hier)\\s+(?:am\\s+rechner|im\\s+büro|am\\s+schreibtisch)|im\\s+büro|innendienst") && (m = /von\s+(\d{1,2}(?:[:.]\d\d)?)(?:\s*uhr)?\s+bis\s+(\d{1,2}(?:[:.]\d\d)?)/iu.exec(s)) && hat(s, "war|hat|saß|arbeitete|gearbeitet")) return `${wer} war ${am || "heute"} von ${m[1]} bis ${m[2]} Uhr im Büro`;
  if (wer && hat(s, "vorschuss") && hat(s, "nicht\\s+(?:zurückzahlen|einbehalten|abziehen|abgezogen)|nicht\\s+(?:\\p{L}+\\s+)?(?:einbehalten|zurückzahlen|abgezogen)\\s+(?:werden|müssen)")) return `Storniere den Abzug von ${wer}`;
  // Urlaub : die Änderung ist ein eigener Antrag
  if (wer && hat(s, "(?:geänderte\\p{L}*|änderung\\p{L}*|verschobene\\p{L}*)\\s(?:.{0,20}\\s)?urlaub\\p{L}*|urlaubsänderung") && hat(s, "ablehn\\p{L}*|abgelehnt|lehn\\p{L}*\\s.*ab|geht\\s+nicht")) return `Lehne die Änderung des Urlaubs von ${wer} ab`;

  if (hat(s, "zu\\s?wenig\\p{L}*|z'wenig\\p{L}*") && hat(s, "leute?|leit|personal|mann") && hat(s, "(?:frag|frog)\\p{L}*\\s.*(?:mehr|noch|an|a)")) return `Uns fehlen Leute${am ? ` ${am}` : ""}, frag mehr Leute an`;

  // Unterkunft
  if (wer && /(?:^|\s)(?:(?:sag|bestell|meld)\p{L}*\s(?:.*\s)?(?:zimmer|bett|unterkunft|übernachtung|pension|hotel)\p{L}*\s+(?:.{1,20}\s)?ab|storn\p{L}*\s(?:.*\s)?(?:zimmer|bett|unterkunft|übernachtung|pension|hotel)\p{L}*|(?:zimmer|bett|unterkunft|übernachtung|hotel)\p{L}*\s(?:.{1,30}\s)?(?:abbestellen|stornieren|absagen))(?=\s*(?:[,.;]|$))/iu.test(s) && !hat(s, "nicht\\s+(?:abbestell|storn|absag)\\p{L}*")) return `Storniere die Unterkunft von ${wer}`;
  if (wer && (m = /(?:umquartier\p{L}*|umzieh\p{L}*|zieht\s+um)\s*(?:[:,]|nach|in(?:\s+die|\s+den|\s+das|s)?|zur?)?\s+(\S.+)$/iu.exec(s)) && /pension|haus|wohnung|hotel|unterkunft/iu.test(m[1])) return `Zieh ${wer} in ${m[1]} um`;

  if ((m = /^(?:ich\s+(?:will|möchte|würde)\s+)?(?:schreib\p{L}*\s+)?(?:den\s+)?allen\s+(?:leuten\s+)?(?:im|in\s+der|in\s+dem|in)\s+(\p{L}*(?:haus|wohnung|pension|blick|unterkunft|hotel)(?:\s+(?:probe|modell|muster|\p{Lu}\p{L}+))?)[\s,:]+(\S.+?)(?:\s+wünschen)?(?:[\s,]+(?:schick|schreib)\s+das\s+raus)?$/iu.exec(s)) && !hat(s, "plan|einteil\\p{L}*")) return `Schreib allen in ${/haus|wohnung|pension|hotel/iu.test(m[1]) ? "" : "Haus "}${gross(m[1])}: ${gross(m[2])}`;
  if (hat(s, "(?:das|problem|ärger)\\s+(?:mit|bei)\\s+(?:der|die)\\s+(?:tour|fahrt|mitfahrt)") && hat(s, "erledigt|gelöst|geklärt|behoben") && (m = /(?:tour|fahrt)\s+nach\s+(\p{L}+)/iu.exec(s))) return `Das Problem mit der Fahrt nach ${gross(m[1])} ist gelöst`;

  // Fuhrpark
  if (hat(s, "versicherung") && hat(s, "meldung|meldong|melden|schadensmeldung") && !hat(s, "geschickt|gesendet|erledigt")) return `Bereite die Meldung an die Versicherung${wagen ? ` für ${wagen}` : ""} vor`;
  if ((m = /^(?:[Dd]u[\s,]+)?[Ll]eg\p{L}*\s+(?:mal\s+|bitte\s+)?(?:den|das|einen|ein)\s.*\san[\s,]+(?:das\s+)?[Kk]ennzeichen\s+(?:ist\s+|lautet\s+)?(\p{Lu}{1,3}[\s-]\p{Lu}{1,2}\s?\d{1,4})$/u.exec(s)) && wagen) return `Leg ein neues Fahrzeug an: ${wagen}, Kennzeichen ${m[1]}`;
  if (wagen) {
    if (hat(s, "wartung|ölwechsel|inspektion|reifenwechsel|zahnriemen|service") && hat(s, "eintr\\p{L}*|eintar\\p{L}*|trag\\p{L}*|notier\\p{L}*") && !hat(s, "termin|geplant|werkstatt") && (m = /(\d{1,2})\.(\d{1,2})\.(\d{4})?/u.exec(s)) && vorbei(m, jetzt)) { const was = (/(ölwechsel|inspektion|reifenwechsel|zahnriemen|service)/iu.exec(s) || ["", "Wartung"])[1]; return `Am ${wagen} wurde am ${m[1].padStart(2, "0")}.${m[2].padStart(2, "0")}.${m[3] || berlinTag(jetzt).slice(0, 4)} gemacht: ${gross(was.toLowerCase())}`; }
    if (hat(s, "bei\\s+rot|rote?r?\\s+ampel|geblitzt|blitzer|bußgeld|busgeld|knöllchen|strafzettel|zu\\s+schnell") && (m = /(\d+(?:,\d\d)?)\s*(?:€|euro)/iu.exec(s))) return `Trag ein Bußgeld von ${m[1]} Euro${wer ? ` für ${wer} mit ${wagen}` : ` für ${wagen}`} ein`;
    if (hat(s, "(?:nimm|mach|heb|hol)\\p{L}*\\s.*sperre\\s+(?:raus|weg|auf|runter)|sperre\\s+(?:aufheben|raus|weg)|entsperr\\p{L}*")) return `${wagen} ist wieder da, freigeben`;
    if (hat(s, "(?:delle|kratzer|beule|schramme|riss|schaden)\\s+(?:ist\\s+|sind\\s+)?(?:\\p{L}+\\s+)?(?:rausgezogen|weg|repariert|behoben|poliert|gemacht|ausgebessert)")) return `Der Schaden am ${wagen} ist behoben`;
  }
  if (wer && hat(s, "(?:neues|anderes)\\s+(?:auto|fahrzeug)|(?:neuen|anderen)\\s+wagen") && hat(s, "alte\\p{L}*\\s+(?:weg|raus|zurück|abgeben)")) return `Gib ${wer} ein anderes Fahrzeug`;

  // Qualität : bewerten ist nicht anlegen, abschließen ist nicht durchspielen
  if ((m = /^(?:der\s+|die\s+)?(?:mangel|abweichung|fall)\s+(?:in\s+)?(.+?)\s+(?:ist\s+)?(nicht\s+wesen\p{L}*|unwesentlich|wesen\p{L}*)$/iu.exec(s))) return `Bewerte die Abweichung in ${gross(m[1])} als ${/^(?:nicht|un)/iu.test(m[2]) ? "nicht wesentlich" : "wesentlich"}`;
  if ((m = /^(?:den\s+)?(?:befund)\s+(?:in\s+)?(\p{L}[\p{L}\s-]*?)\s+(?:ab|zu)(?:schließen|machen)$/iu.exec(s))) return `Schließ den Befund in ${gross(m[1])} ab`;
  if ((m = /^(?:den\s+)?(?:(?:mangel|fall|abweichung)\s+(?:in\s+)?(\p{L}[\p{L}\s-]*?)|(\p{L}[\p{L}-]*)\s+(?:fall|mangel|abweichung))\s+(?:ab|zu)(?:schließen|machen)$/iu.exec(s)) && !(drole === "einsatzleiter" && hat(s, "fall"))) return `Schließ die Abweichung in ${gross(m[1] || m[2])} ab`;

  // Nachrichten : der Kreis der Empfänger bleibt, wie er gesagt ist
  if ((m = /^(?:sag|schreib|gib|meld|informier)\p{L}*\s+(?:(?:der|die|an)\s+)*be?sat?zung\s+(?:von|vom|mit|um)\s+(?:dem\s+|der\s+)?(\p{L}+)(?:\s*[,:]\s*(?:dass?\s+)?|\s+dass?\s+|\s+bescheid[\s,:]+(?:dass?\s+)?)(\S.{4,})$/iu.exec(s))) return `Informiere die Besatzung von ${gross(m[1])}: ${gross(m[2])}`;
  if ((m = /^(?:sag|schreib|gib|meld)\p{L}*\s+(?:an\s+)?allen?\s+(?:unseren?\s+)?vorarbeitern?[\s,:]+(?:dass?\s+)?(\S.{4,})$/iu.exec(s))) return `Schreib allen Vorarbeitern: ${gross(m[1].replace(/^(?:sie|se)\s+(?:sollen\s+)?(.+?)(?:\s+(?:sollen|solle))?$/iu, "Bitte $1").replace(/^(?:sie|se)\s+solle\s+/iu, "Bitte "))}`;
  if ((m = /^(?:sag|schreib|meld|teil)\p{L}*\s+(?:dem|der|den)\s+(?:besteller|auftraggeber)\s+(?:(?:von|in|für)\s+(\p{L}[\p{L}\s]*?)\s+)?(?:offiziell|schriftlich|förmlich)?[\s,:]*(?:mit[\s,]+)?dass\s+(\S.+)$/iu.exec(s)) && hat(s, "offiziell|schriftlich|förmlich")) return `Bereite eine Meldung an den Auftraggeber${m[1] ? ` für ${gross(m[1])}` : ""} vor: ${gross(m[2])}`;

  // Ketten : die Baustelle steht im Satz, die Kette auch
  if (hat(s, "abschluss(?:kette|folge)") && !hat(s, "monat\\p{L}*|abbrech\\p{L}*|br[ie]ch\\p{L}*|stopp\\p{L}*|zurück")) { const ort = [...new Set(orte.map((o) => txt(o)).filter((o) => o && hat(s, o.split(/\s+/u)[0].replace(/[^\p{L}\p{N}-]/gu, "."))))]; if (ort.length === 1) { if (hat(s, "nächste\\p{L}*\\s+schritt|weiter|dran")) return `Mach den nächsten Schritt in der Kette ${ort[0]}`; if (hat(s, "bereite?|vorbereiten|start\\p{L}*|setz\\p{L}*\\s.*auf|beginn\\p{L}*")) return `Bereite den Abschluss der Baustelle ${ort[0]} vor`; } }

  // Aufgaben und Verlauf
  if (wer && (m = /(?:^|\s)(?:der|den|die|das)\s+(\p{L}[\p{L}-]*?)-?(?:schein|nachweis|zertifikat)\s+(?:von|vom)\s/iu.exec(s)) && hat(s, "falsch\\p{L}*") && hat(s, "lösch\\p{L}*|weg|entfern\\p{L}*")) return `Lösch den Nachweis ${m[1]} von ${wer}`;
  if (wer && (m = /^(?:den\s+)?doppelte\p{L}*\s+(?:bon|beleg|tankbeleg|quittung)\s+(?:von\s+)?\p{L}+(?:\s\p{L}+)?\s+(?:verwerfen|löschen|weg|raus)$/iu.exec(s))) return `Lösch den doppelten Beleg von ${wer}`;
  if ((m = /^(?:den\s+|die\s+|das\s+)?(?:fuhrpakr|fuhrpark|einkauf|verwaltung|lohnbuchhaltung|materialwirtschaft|lager|qualitätsmanagement)\s+(?:nochmal\s+)?(?:erinnern|anstupsen|anpingen)\s+(?:an\s+)?(\S.+)$/iu.exec(s))) { const w = s.replace(/^(?:den|die|das)\s+/iu, "").split(/\s+/u)[0].replace(/^fuhrpakr$/iu, "Fuhrpark"); return `Erinnere ${/^(?:verwaltung|lohn|material)/iu.test(w) ? "die" : /^qual|^lager/iu.test(w) ? "das" : "den"} ${gross(w)} an ${m[1]}`; }
  if ((m = /^(?:sag|sagt)\s+(?:zu[rm]?\s+)(\p{L}+)-?\s?aufgabe\s+nein$/iu.exec(s))) return `Lehn die Aufgabe ${gross(m[1])} ab`;
  if ((m = /^(?:leg|mach|schreib)\s+(?:mr|mir|ma)\s+(?:a|an|e|ne|eine|na)\s+(?:uffgab|ufgab|aufgab|aufgob|aufgabe)n?\s*(?:a|an|o)?\s*:\s*(\S.+)$/iu.exec(s)) && !/^leg\s+mir\s+eine\s+aufgabe\s+an:/iu.test(s)) return `Leg mir eine Aufgabe an: ${m[1]}`;
  if ((m = /^im\s+(?:verlauf|valauf|verlaf)\s+(?:steht|ist|stimmt)\s+(?:.{0,25}?)(?:falsch|schmarrn|quatsch|blödsinn|mist|nicht)[\s,:]+(\S.{5,})$/iu.exec(s))) return `Stell im Verlauf richtig: ${gross(m[1].replace(/^(?:da|dr|dä)\s+(?=\p{L})/iu, "").replace(/\b(?:ned|net|nit)\b/giu, "nicht"))}`;
  return null;
}
