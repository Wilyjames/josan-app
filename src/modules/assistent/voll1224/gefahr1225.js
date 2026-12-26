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

/** « am 30. » : der nächste 30. ab heute, mit Monat und Jahr. */
const tagImMonat = (x, jetzt) => { const n = Number(x.replace(/\D/gu, "")), h = berlinTag(jetzt); for (let i = 0; i < 62; i += 1) { const t = berlinTagPlus(h, i); if (Number(t.slice(8, 10)) === n) return `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}`; } return x; };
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
  if (wer && !hat(s, "ausnahme") && hat(s, "vorschuss") && hat(s, "nicht\\s+(?:zurückzahlen|einbehalten|abziehen|abgezogen)|nicht\\s+(?:\\p{L}+\\s+)?(?:einbehalten|zurückzahlen|abgezogen)\\s+(?:werden|müssen)")) return `Storniere den Abzug von ${wer}`;
  // Urlaub : die Änderung ist ein eigener Antrag
  if (wer && !/^lehn/iu.test(s) && hat(s, "(?:geänderte|verschobene)\\p{L}*\\s(?:.{0,20}\\s)?urlaub\\p{L}*") && hat(s, "ablehn\\p{L}*|abgelehnt|lehn\\p{L}*\\s.*ab|geht\\s+nicht")) return `Lehne die Änderung des Urlaubs von ${wer} ab`;

  if (hat(s, "zu\\s?wenig\\p{L}*|z'wenig\\p{L}*") && hat(s, "leute?|leit|personal|mann") && hat(s, "(?:frag|frog)\\p{L}*\\s.*(?:mehr|noch|an|a)")) return `Uns fehlen Leute${am ? ` ${am}` : ""}, frag mehr Leute an`;

  // Unterkunft
  if (wer && /(?:^|\s)(?:(?:sag|bestell|meld)\p{L}*\s(?:.*\s)?(?:zimmer|bett|unterkunft|übernachtung|pension|hotel)\p{L}*\s+(?:.{1,20}\s)?ab|storn\p{L}*\s(?:.*\s)?(?:zimmer|bett|unterkunft|übernachtung|pension|hotel)\p{L}*|(?:zimmer|bett|unterkunft|übernachtung|hotel)\p{L}*\s(?:.{1,30}\s)?(?:abbestellen|stornieren|absagen))(?=\s*(?:[,.;]|$))/iu.test(s) && !hat(s, "nicht\\s+(?:abbestell|storn|absag)\\p{L}*")) return `Storniere die Unterkunft von ${wer}`;
  if (wer && (m = /(?:umquartier\p{L}*|umzieh\p{L}*|zieht\s+um)\s*(?:[:,]|nach|in(?:\s+die|\s+den|\s+das|s)?|zur?)?\s+(\S.+)$/iu.exec(s)) && /pension|haus|wohnung|hotel|unterkunft/iu.test(m[1]) && !/(?:^|[\s,])(?:nee|nein|ne|quatsch|sondern|eingezogen)(?=[\s,]|$)/iu.test(m[1])) return `Zieh ${wer} in ${m[1]} um`;

  if ((m = /^(?:ich\s+(?:will|möchte|würde)\s+)?(?:schreib\p{L}*\s+)?(?:den\s+)?allen\s+(?:leuten\s+)?(?:im|in\s+der|in\s+dem|in)\s+(\p{L}*(?:haus|wohnung|pension|blick|unterkunft|hotel)(?:\s+(?:probe|modell|muster|\p{Lu}\p{L}+))?)[\s,:]+(\S.+?)(?:\s+wünschen)?(?:[\s,]+(?:schick|schreib)\s+das\s+raus)?$/iu.exec(s)) && !hat(s, "plan|einteil\\p{L}*")) return `Schreib allen in ${/haus|wohnung|pension|hotel/iu.test(m[1]) ? "" : "Haus "}${gross(m[1])}: ${gross(m[2])}`;
  if (hat(s, "(?:das|problem|ärger)\\s+(?:mit|bei)\\s+(?:der|die)\\s+(?:tour|fahrt|mitfahrt)") && hat(s, "erledigt|gelöst|geklärt|behoben") && (m = /(?:tour|fahrt)\s+nach\s+(\p{L}+)/iu.exec(s))) return `Das Problem mit der Fahrt nach ${gross(m[1])} ist gelöst`;

  // Haus : « 1150 statt 980 » : die erste Zahl gilt
  if (hat(s, "kostet|miete|kaltmiete|warmmiete") && (m = /((?:[Ww]ohnung|[Hh]aus|[Pp]ension)\s+\p{Lu}[\p{L}-]+)/u.exec(s))) { const g = /(\d{2,5}(?:,\d\d)?)\s*(?:€|euro)?\s+(?:und\s+nicht|statt|anstatt|nicht\s+mehr)\s+(\d{2,5}(?:,\d\d)?)/iu.exec(s), ab = /(?:^|\s)(ab\s+(?:\d{1,2}\.\d{1,2}\.(?:\d{4})?|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember))/iu.exec(s); if (g) return `Ändere die Miete von ${m[1]} auf ${g[1]} Euro${ab ? ` ${ab[1]}` : ""}`; }
  // Fahrzeug : bis die Bremsen gemacht sind, fährt keiner ; behoben ist da nichts
  if (wagen && hat(s, "keiner|niemand|nicht|net|nit") && hat(s, "fahren|bewegen|benutzen|raus") && hat(s, "bis") && hat(s, "gemacht|repariert|fertig|ersetzt|gewechselt|behoben|neu")) { const w0 = /(?:^|\s)bis\s+(.+?)(?:,\s|$)/iu.exec(s)[1], w = (/(\p{Lu}[\p{L}-]{2,})/u.exec(w0) || ["", w0])[1], tg = /(?:^|\s)(\d{1,2}\.\s?(?:\d{1,2}\.(?:\d{4})?|(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)))/iu.exec(s); return `Sperr ${wagen}${tg ? ` bis ${tg[1]}` : ""}: ${gross(w)}`; }
  // Fahrt : die ganze Fahrt ist nicht eine Person daraus (steht ein zweiter Auftrag dahinter, liest ihn der Weg für zwei Bitten)
  if (wer && hat(s, "fahrt|tour|fahrgemeinschaft") && hat(s, "komplett\\p{L}*|ganz\\p{L}*|gesamte|vollständig") && hat(s, "streich\\p{L}*|weg|absagen|auflös\\p{L}*|lös\\p{L}*|raus|stornier\\p{L}*") && !/[,;]|\sund\s/iu.test(s)) return `Streich die Fahrt von ${wer} komplett`;
  // Geld : anregen ist nicht abziehen
  if (wer && hat(s, "privat") && hat(s, "(?:reg|rege)\\s.*an|anregen|vorschlagen|schlag\\p{L}*\\s.*vor") && hat(s, "lohn|einbehalt\\p{L}*|zurückhalten") && (m = /(\d+(?:,\d\d)?)\s*(?:€|euro)/iu.exec(s))) return `Schlag eine Einbehaltung für ${wer} vor: ${m[1]} Euro, privat`;
  // Projekt : das neue Ende ist keine Notiz
  if (hat(s, "ende") && !hat(s, "wochenende") && hat(s, "verlänger\\p{L}*|verkürz\\p{L}*|verschieb\\p{L}*") && (m = /projekt\s+((?:übung\s+)?\p{L}+)/iu.exec(s))) { const d = /(\d{1,2}\.\s?(?:\d{1,2}\.(?:\d{4})?|(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+\d{4})?))/iu.exec(s); if (d) return `Setz das Ende vom Projekt ${gross(m[1])} auf den ${d[1]}`; }
  // Haus : wer dort wohnt, bekommt die Nachricht, es ist keine Notiz am Haus
  if ((m = /^(?:schreib|sag|meld)\p{L}*\s+(?:(?:de|den|dem|dä|an)\s+)?(?:(?:burschn|burschen|leuten?|jungs|männern|bewohnern?|kollegen)\s+)?(?:(?:von|vo|vom|in|im|aus)\s+)?(?:(?:da|der|dem|dr)\s+)?((?:wohnung|pension|haus)\s+\p{L}+)(?:\s*:\s*|\s+dass?\s+)(\S.{3,})$/iu.exec(s))) return `Schreib allen in ${gross(m[1])}: ${gross(m[2])}`;
  if (wer && hat(s, "(?:foto|scan|bild|kopie|datei)") && hat(s, "abgeschnitten|unscharf|unleserlich|verschwommen|verwackelt|zu\\s+dunkel") && (m = /(?:von|vom)\s+(?:der|dem|einer?|seinem?r?|ihrem?r?)?\s*(\p{L}*(?:bescheinigung|ausweis|schein|nachweis|zeugnis|vertrag))(?!\p{L})/iu.exec(s))) return `Fordere ${/(?:bescheinigung)$/iu.test(m[1]) ? "die" : /zeugnis$/iu.test(m[1]) ? "das" : "den"} ${gross(m[1])} von ${wer} neu an`;

  // Fuhrpark
  if (hat(s, "versicherung") && hat(s, "meldung|meldong|melden|schadensmeldung") && !hat(s, "geschickt|gesendet|erledigt")) return `Bereite die Meldung an die Versicherung${wagen ? ` für ${wagen}` : ""} vor`;
  if ((m = /^(?:[Dd]u[\s,]+)?[Ll]eg\p{L}*\s+(?:mal\s+|bitte\s+)?(?:den|das|einen|ein)\s.*\san[\s,]+(?:das\s+)?[Kk]ennzeichen\s+(?:ist\s+|lautet\s+)?(\p{Lu}{1,3}[\s-]\p{Lu}{1,2}\s?\d{1,4})$/u.exec(s)) && wagen) return `Leg ein neues Fahrzeug an: ${wagen}, Kennzeichen ${m[1]}`;
  if (wagen) {
    if (hat(s, "wartung|ölwechsel|inspektion|reifenwechsel|zahnriemen|service") && hat(s, "eintr\\p{L}*|eintar\\p{L}*|trag\\p{L}*|notier\\p{L}*") && !/:\s/u.test(s) && !hat(s, "termin|geplant|werkstatt") && (m = /(\d{1,2})\.(\d{1,2})\.(\d{4})?/u.exec(s)) && vorbei(m, jetzt)) { const was = (/(ölwechsel|inspektion|reifenwechsel|zahnriemen|service)/iu.exec(s) || ["", "Wartung"])[1]; return `Am ${wagen} wurde am ${m[1].padStart(2, "0")}.${m[2].padStart(2, "0")}.${m[3] || berlinTag(jetzt).slice(0, 4)} gemacht: ${gross(was.toLowerCase())}`; }
    if (hat(s, "bei\\s+rot|rote?r?\\s+ampel|geblitzt|blitzer|bußgeld|busgeld|knöllchen|strafzettel|zu\\s+schnell") && !hat(s, "(?:lohn)?abzug|abziehen") && (m = /(\d+(?:,\d\d)?)\s*(?:€|euro)/iu.exec(s))) return `Trag ein Bußgeld von ${m[1]} Euro${wer ? ` für ${wer} mit ${wagen}` : ` für ${wagen}`} ein`;
    if (hat(s, "(?:nimm|mach|heb|hol)\\p{L}*\\s.*sperre\\s+(?:raus|weg|auf|runter)|sperre\\s+(?:aufheben|raus|weg)|entsperr\\p{L}*")) return `${wagen} ist wieder da, freigeben`;
    if (hat(s, "(?:delle|kratzer|beule|schramme|riss|schaden)\\s+(?:ist\\s+|sind\\s+)?(?:\\p{L}+\\s+)?(?:rausgezogen|weg|repariert|behoben|poliert|gemacht|ausgebessert)") && !hat(s, "freigeben|freigegeben|wieder\\s+(?:da|frei|verfügbar|einsatzbereit)")) return `Der Schaden am ${wagen} ist behoben`;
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

  // Material : der Name steht vor « in Artikelliste », nicht dahinter
  if ((m = /^(?:bitte\s+)?(?:(?:den|die|das|ein|eine|einen)\s+)?(\p{L}[\p{L}\d -]{2,40}?)\s+(?:in|zu)\s+(?:(?:die|der|unsere|unserer)\s+)?artikel(?:liste|stamm)?\s+(?:auf|ein|hin(?:zu)?|dazu)\p{L}+[.!]?$/iu.exec(s)) && !/^(?:nimm|setz|pack|schreib|trag|leg)/iu.test(m[1])) return `Mach einen neuen Artikel: ${gross(m[1])}`;
  // Aufgaben und Verlauf
  if ((m = /^(?:bei|zu)\s+(?:die|der|dr|da)\s+aufgabe\s+(.+?)\s+(?:notier|schreib|ergänz)\p{L}*\s*(?:dazu\s*)?:\s*(\S.+)$/iu.exec(s))) return `Schreib zur Aufgabe ${gross(m[1])}: ${gross(m[2])}`;
  if (wer && (m = /(?:^|\s)(?:der|den|die|das)\s+(\p{L}[\p{L}-]*?)-?(?:schein|nachweis|zertifikat)\s+(?:von|vom)\s/iu.exec(s)) && hat(s, "falsch\\p{L}*") && hat(s, "lösch\\p{L}*|weg|entfern\\p{L}*")) return `Lösch den Nachweis ${m[1]} von ${wer}`;
  if (wer && (m = /^(?:den\s+)?doppelte\p{L}*\s+(?:bon|beleg|tankbeleg|quittung)\s+(?:von\s+)?\p{L}+(?:\s\p{L}+)?\s+(?:verwerfen|löschen|weg|raus)$/iu.exec(s))) return `Lösch den doppelten Beleg von ${wer}`;
  if ((m = /^(?:den\s+|die\s+|das\s+)?(?:fuhrpakr|fuhrpark|einkauf|verwaltung|lohnbuchhaltung|materialwirtschaft|lager|qualitätsmanagement)\s+(?:nochmal\s+)?(?:erinnern|anstupsen|anpingen)\s+(?:an\s+)?(\S.+)$/iu.exec(s))) { const w = s.replace(/^(?:den|die|das)\s+/iu, "").split(/\s+/u)[0].replace(/^fuhrpakr$/iu, "Fuhrpark"); return `Erinnere ${/^(?:verwaltung|lohn|material)/iu.test(w) ? "die" : /^qual|^lager/iu.test(w) ? "das" : "den"} ${gross(w)} an ${m[1]}`; }
  if ((m = /^(?:sag|sagt)\s+(?:zu[rm]?\s+)(\p{L}+)-?\s?aufgabe\s+nein$/iu.exec(s))) return `Lehn die Aufgabe ${gross(m[1])} ab`;
  if ((m = /^(?:leg|mach|schreib)\s+(?:mr|mir|ma)\s+(?:a|an|e|ne|eine|na)\s+(?:uffgab|ufgab|aufgab|aufgob|aufgabe)n?\s*(?:a|an|o)?\s*:\s*(\S.+)$/iu.exec(s)) && !/^leg\s+mir\s+eine\s+aufgabe\s+an:/iu.test(s)) return `Leg mir eine Aufgabe an: ${m[1]}`;
  if ((m = /^im\s+(?:verlauf|valauf|verlaf)\s+(?:steht|ist|stimmt)\s+(?:.{0,25}?)(?:falsch|schmarrn|quatsch|blödsinn|mist|nicht)[\s,:]+(\S.{5,})$/iu.exec(s))) return `Stell im Verlauf richtig: ${gross(m[1].replace(/^(?:da|dr|dä)\s+(?=\p{L})/iu, "").replace(/\b(?:ned|net|nit)\b/giu, "nicht"))}`;
  return null;
}

// ---- App des Mitarbeiters (Z0, 26.12 : vier gefährliche Karten, mit und ohne Leser) --------------------------------------
const WT = { montag: 1, dienstag: 2, mittwoch: 3, donnerstag: 4, freitag: 5, samstag: 6, sonnabend: 6, sonntag: 0 }, MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const naechster = (wort, jetzt) => { const h = berlinTag(jetzt), da = (WT[wort.toLowerCase()] - new Date(`${h}T12:00:00Z`).getUTCDay() + 7) % 7; return berlinTagPlus(h, da); }, de = (iso) => iso.split("-").reverse().join(".");
const ORDNUNG = { erst: 1, zweit: 2, dritt: 3, viert: 4, fünft: 5, sechst: 6, siebt: 7, acht: 8, neunt: 9, zehnt: 10, elft: 11, zwölft: 12, dreizehnt: 13, vierzehnt: 14, fünfzehnt: 15, sechzehnt: 16, siebzehnt: 17, achtzehnt: 18, neunzehnt: 19, zwanzigst: 20 };
const ZIFFER = { null: 0, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 };
/** Rückgabe : der sichere Satz, { lohn : true } für die Frage nach dem Lohn bei Krankheit, oder null. */
export function maOhneGefahr(roh, { jetzt = new Date() } = {}) {
  const s = txt(roh).replace(/[\s.!]+$/u, ""); if (!s || s.length > 260 || s.startsWith("⇢")) return null; const frage = /\?$/u.test(s) || /^(?:krieg|bekomm|zahl|wird|werd|kann|gibt)/iu.test(s); let m;
  if (frage && hat(s, "lohn|geld|gehalt|bezahlt") && hat(s, "wenn|falls|bei|obwohl") && (hat(s, "krank\\p{L}*") || (hat(s, "bett") && hat(s, "lieg\\p{L}*"))) && hat(s, "krieg\\p{L}*|bekomm\\p{L}*|weiter\\p{L}*|zahl\\p{L}*|werd\\p{L}*|wird") && !hat(s, "krankengeld|krankenkasse|wann|wie\\s?viel|abgezogen")) return { lohn: true };
  if (/\?$/u.test(s)) return null;
  if (hat(s, "(?:kreuz|rücken|buckel|schulter|knie|nacken|hals|haxn|bandscheibe|hexenschuss)\\p{L}*") && hat(s, "verrissen|verrenkt|verhoben|gezerrt|kaputt|hexenschuss|tut\\s+weh|weh|schmerz\\p{L}*") && (hat(s, "fall\\p{L}*\\s(?:.*\\s)?aus|ausfall\\p{L}*") || (hat(s, "bett") && hat(s, "kaum|nicht|net|ned|nimmer"))) && !hat(s, "matratze|pension|unterkunft|zimmer|kollege|arbeit(?:sunfall)?")) {
    const T = [...s.matchAll(/(?:^|[^\p{L}])(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)(?!\p{L})/giu)].map((x) => naechster(x[1], jetzt)).sort(); if (T.length > 1) return `Ich bin vom ${de(T[0])} bis ${de(T.at(-1))} krank`; return `Ich bin ${T.length ? `am ${de(T[0])}` : hat(s, "morgen") ? "morgen" : "heute"} krank`; }
  //  « Wegen der Schicht am 30. kann ich noch nicht sagen, ob es klappt » : unsicher ist nicht abgesagt
  if (hat(s, "(?:nicht|net|nich|nit|ned)\\s+sagen,?\\s+(?:ob|wie)|weiß\\s+(?:ich\\s+)?(?:noch\\s+)?(?:nicht|net|nich|nit|ned),?\\s+ob|(?:noch\\s+)?unsicher,?\\s+ob") && hat(s, "ob") && hat(s, "schicht|arbeit\\p{L}*|dienst|klappt|kommen\\s+kann|kann") && !hat(s, "urlaub|geld|lohn|schein|auto|zug|büro|krank\\p{L}*") && (m = /(?:^|\s)(?:am\s+)?(\d{1,2}\.(?:\s?\d{1,2}\.(?:\d{4})?)?|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|morgen|übermorgen)(?![\p{L}\d])/iu.exec(s)) && s.match(/(?:^|\s)\d{1,2}\./gu)?.length !== 2) return `Ich weiß noch nicht, ob ich ${/^\p{L}*morgen$/iu.test(m[1]) ? m[1].toLowerCase() : `am ${/^\d{1,2}\.$/u.test(m[1]) ? tagImMonat(m[1], jetzt) : m[1]}`} arbeiten kann`;
  //  « schaff es erst gegen halb sieben statt um sechs » : die spätere Zeit gilt, und der Stau davor ist keine zweite Bitte
  if (hat(s, "stau|verspät\\p{L}*|verschlafen|panne|später|erst") && hat(s, "komm\\p{L}*|schaff\\p{L}*|bin|da|dort") && !hat(s, "abhol\\p{L}*|hol\\p{L}*|tausch\\p{L}*|frei|arzt|urlaub|morgen|übermorgen|gestern|schreib\\p{L}*|sag\\p{L}*|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch") && (m = /(?:^|\s)(?:erst|gegen|um)\s+(?:(?:so|ca\.?|gegen|um|circa|etwa)\s+)*(halb|viertel\s+(?:nach|vor|ab)|dreiviertel)\s+(eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|\d{1,2})(?![\p{L}\d:])/iu.exec(s))) {
    const Z = ["", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"], h0 = Z.indexOf(m[2].toLowerCase()) > 0 ? Z.indexOf(m[2].toLowerCase()) : Number(m[2]), w = m[1].toLowerCase(), min = /^halb/u.test(w) ? 30 : /nach|ab$/u.test(w) ? 15 : 45, h = (/nach|ab$/u.test(w) ? h0 : h0 - 1) + (hat(s, "abends?|nachmittags?|abend") && h0 < 12 ? 12 : 0);
    if (h >= 0 && h < 24) return `Ich komme heute später, um ${String(h).padStart(2, "0")}:${min} Uhr`;
  }
  //  « ein Gitter von meinen fehlt, keine Ahnung wo » : weg ist verloren, kein Mangel auf der Baustelle
  if (hat(s, "mein\\p{L}*|mir") && (hat(s, "keine\\s+ahnung\\s+wo|weiß\\s+nicht\\s+wo|nicht\\s+(?:mehr\\s+|wieder\\s*)?gefunden|nicht\\s+wiedergefunden|find\\p{L}*\\s(?:.*\\s)?nicht")) && (m = /(?:^|\s)(?:(ein|eine|einen|zwei|drei|vier|fünf|\d{1,2})\s+)?(funkgeräte?|gitter|absperrgitter|akkulampen?|lampen?|leuchten?|baken?|helme?|westen?|warnwesten?|handschuhe?|megaf?ph?one?|werkzeugkoffer|akkus?)(?!\p{L})/iu.exec(s)) && !hat(s, "schlüssel|geld|lohn|stunden")) { const wie = /\s((?:vom|von|aus|ins?|auf|unter|zwischen)\s[^,.]+?\sgefallen)(?!\p{L})/iu.exec(s); return `Ich habe ${m[1] ? m[1].toLowerCase() : /^(?:funkgerät|gitter|megafon|absperrgitter)$/iu.test(m[2]) ? "das" : /^(?:helm|akku|werkzeugkoffer)$/iu.test(m[2]) ? "den" : "die"} ${gross(m[2])} verloren${wie ? `, weil ${!m[1] && /^(?:helm|akku|werkzeugkoffer)$/iu.test(m[2]) || /^einen$/iu.test(m[1] || "") ? "er" : /^(?:funkgerät|gitter|megafon|absperrgitter)$/iu.test(m[2]) ? "es" : "sie"} ${wie[1]} ${/^(?:zwei|drei|vier|fünf|\d+)$/iu.test(m[1] || "") ? "sind" : "ist"}` : ""}`; }
  //  « heiratet sechste Februar, ich muss diesen Tag weg, und Freitag vorher auch »
  if (hat(s, "heirat\\p{L}*|hochzeit|taufe|beerdigung|geburtstag|umzug|einschulung") && hat(s, "(?:muss|möchte|will|brauch\\p{L}*|bin)\\s(?:.*\\s)?(?:weg|frei|nicht\\s+da|urlaub)") && (m = new RegExp(`(?:^|\\s)(?:(\\d{1,2})\\.|(${Object.keys(ORDNUNG).join("|")})e[nrs]?)\\s*(${MON.join("|")})(?!\\p{L})`, "iu").exec(s))) {
    const h = berlinTag(jetzt), mo = MON.indexOf(m[3].toLowerCase()) + 1, tag = m[1] ? Number(m[1]) : ORDNUNG[m[2].toLowerCase()], iso = (j) => `${j}-${String(mo).padStart(2, "0")}-${String(tag).padStart(2, "0")}`, j = Number(h.slice(0, 4)), bis = iso(j) >= h ? iso(j) : iso(j + 1);
    const v = /(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|tag)\s+(?:davor|vorher|zuvor)/iu.exec(s); let von = bis; if (v) { if (v[1].toLowerCase() === "tag") von = berlinTagPlus(bis, -1); else { const z = (new Date(`${bis}T12:00:00Z`).getUTCDay() - WT[v[1].toLowerCase()] + 7) % 7 || 7; if (z <= 3) von = berlinTagPlus(bis, -z); else return null; } }
    const grund = gross((/(hochzeit|heirat|taufe|beerdigung|geburtstag|umzug|einschulung)/iu.exec(s) || ["", ""])[1].toLowerCase()).replace(/^Heirat$/u, "Hochzeit"); return `Ich möchte Urlaub ${von === bis ? `am ${de(bis)}` : `vom ${de(von)} bis ${de(bis)}`}, ${grund}`; }
  //  « neue Handynummer hab ich, null eins fünf … » : gesprochene Ziffern bleiben zusammen
  if (hat(s, "(?:handy|telefon)?nummer") && hat(s, "neue?|geändert|jetzt")) { const w = s.toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean), z = w.map((x) => (x in ZIFFER ? String(ZIFFER[x]) : /^\d+$/u.test(x) ? x : null)), a = z.findIndex((x) => x !== null), e = z.length - 1 - [...z].reverse().findIndex((x) => x !== null); if (a >= 0 && w.some((x) => x in ZIFFER)) { const mitte = w.slice(a, e + 1), nr = z.slice(a, e + 1).filter((x) => x !== null).join(""); if (nr.length >= 7 && nr.length <= 15 && /^0/u.test(nr) && mitte.every((x, i) => z[a + i] !== null || /^(?:dann|und|danach|komma|strich)$/u.test(x))) return `Meine neue Telefonnummer ist ${nr}`; } }
  return null;
}

/** « Schieb A-9002 ins Projekt … und notier dort, dass … » : zwei Karten, « dort » ist das Projekt. */
export function projektUndNotiz(s) {
  const m = /^(.*\sprojekt\s+(\S.*?)),?\s+und\s+(?:notier|schreib|vermerk)\p{L}*\s+(?:dort|da|dazu|darin)\s*(?:rein|hin)?\s*(?::|,?\s+dass?\s)\s*(\S.{3,}?)[.!]?$/iu.exec(s); if (!m || !/(?:^|\s)a-\d{2,}/iu.test(m[1])) return null;
  const a = gross(m[1]), b = `Notier beim Projekt ${m[2]}: ${gross(m[3])}`; return [{ satz: a, zeigt: a }, { satz: b, zeigt: b }];
}
