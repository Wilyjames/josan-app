// ============================================================
//  JOSAN · DER KERN EINES SATZES (S1, 25.12.2026, nach den Sätzen von Z0). PUR.
//  Leute sagen mehr als ihre Frage : « Wer hat nächste Woche Urlaub? Liste mit Zeitraum. », « du, ich bräuchte mal, wenn das geht, … », « …, chef fragt mich immer ».
//  Jedes Wort daneben zog die Antwort weg : « Zeitraum » wurde eine Person, « bis » ein Gerät aus dem Lager. Hier bleibt die Frage übrig :
//   · die Bestellung der Form (« Liste mit … », « Ja oder nein », « Anzahl. ») nach der Frage fällt weg ;
//   · die Klammer fällt weg, außer sie nennt ein Kennzeichen oder eine Nummer ; das Datum neben « heute » auch ;
//   · die Einleitung und das Nebenbei fallen weg, wenn darin nichts Sachliches steht ;
//   · « Anzahl der … », « Liste aller … », « Datum der letzten … » werden die Frage, die sie sind.
//  Ein Auftrag kommt nie hierher. Bleibt nichts übrig, bleibt der Satz.
// ============================================================
import { monatVon } from "./lesehilfe.js";
import { phraseLesen, sachWort } from "./themaWahl1224.js";

const FORM = "(?:kurze |aktuelle[rs]? |genaue |voraussichtliche[rs]? |letzte[rs]? )*(?:liste|übersicht|auflistung|aufstellung|name[n]?|anzahl|summe|datum|uhrzeit|betrag|restbetrag|ja oder nein|vergleich|rangliste|tabelle|bestand|status|enddatum|stand|baustelle|ort|zahl|höhe|gesamtsumme|resturlaub|urlaubstag|unterkunft|fahrer|kennzeichen|die neueste|bis wann|mein kontakt|nach)\\b";
const NACH_FRAGE = new RegExp(`\\?\\s*\\(?\\s*${FORM}[^?]*$`, "iu");
const BEHALTEN = /\b[ap]-?\d{3,6}\b|(?:\b|\B(?=[äöüÄÖÜ]))[a-zäöü]{1,3}-[a-z]{1,2} ?\d{1,4}\b/iu;
const TAGE = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)", DATUM = "\\d{1,2}\\.\\s?(?:\\d{1,2}\\.(?:\\d{2,4})?|(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?: \\d{4})?)";
const NEBEN_HEUTE = new RegExp(`(?:\\b|\\B(?=[äöüÄÖÜ]))(heute|morgen|gestern|übermorgen|vorgestern)(?:,\\s*(?:(?:am|den|dem)\\s+)?${TAGE})?,?\\s*(?:den |dem |am )?${DATUM}(?:,(?=\\s))?`, "giu");
const TAG_DATUM = new RegExp(`\\b${TAGE},?\\s+(?:den |dem )?(${DATUM}),?(?=\\s|$|[?.!])`, "giu");
/** « am Dienstag …, nicht Montag? » : der verneinte Tag ist nicht der gefragte. */
const NICHT_TAG = new RegExp(`,\\s*(?:also )?nicht (?:am |den )?${TAGE}(?=[\\s,?!.]|$)`, "giu");
/** Was vor der Frage steht und nichts sagt. Von vorn, immer wieder, bis nichts mehr passt. */
const EINLEITUNG = [
  /^(?:hallo|hi|hey|moin|servus|grüß gott|guten (?:morgen|tag|abend)|entschuldigung|sorry|bitte|du|wily|josan|sag mal|sag ma|hör mal|pass auf|na|ähm?|öhm?|hm+|also|so|naja|ach|ok|okay|ja|und|aber|eigentlich|übrigens|schnell|kurz|mal|jetzt|ma)[,:!.]*\s+(?=\S+\s+\S)/iu,
  /^(?:(?:könn(?:t)?est|kannst|würdest|magst) du|könn(?:t)?en sie|können wir)(?: mir| uns)?(?: bitte| mal| kurz| eben| schnell| vielleicht)*\s*(?:(?:auf)?listen|sagen|zeigen|aufschlüsseln|verraten|nennen|raussuchen|nachsehen|nachschauen|gucken|schauen|prüfen|erklären)?[,:]*\s+(?=(?:wer|was|wie|wo|wann|ob|welche\w*|wem|wen|bei|wessen|warum|von|in|auf)\b)/iu,
  /^(?:mich würde(?:n)?(?: \S+){0,2} interessieren|ich (?:hätte|würde|wollte|wüsste|möchte|will|muss|bräuchte|brauch(?:e)?|bräucht)(?: \S+){0,4} (?:gewusst|wissen|schauen|gucken|sehen)|ich bin mir (?:\S+ ){0,3}(?:nicht|nich|net) sicher|ich frage mich|(?:wir|ich) müssen? wissen|sag(?:e|st)? (?:mir|uns)(?: \S+){0,3}?|zeig(?:e|st)? (?:mir|uns)(?: mal| bitte| ma)*|kannst du mir sagen|weißt du|weisst du)[,:]+\s*(?=\S)/iu,
  /^(?:ich (?:bräuchte|bräucht|brauche|brauch|hätte gern|hätte gerne|möchte|will|wollte)(?: gerne?| mal| bitte| jetzt| eben| nur| kurz| noch)*(?:, (?:also )?(?:wenn das geht|nur grob|nur kurz|bitte))?,?)\s+(?:(?:eine[n]?|ne|die) (?:übersicht|liste|aufstellung)[,:]?\s+)?(?=(?:was|wie|wer|wo|wann|welche\w*|ob)\b)/iu,
  /^(?:wäre es möglich|ist es möglich|geht das|gibt es (?:die|eine) möglichkeit),?\s*(?:mir|uns)?\s*(.+?)\s+zu (?:nennen|sagen|zeigen|geben)\s*,?\s*/iu,
];
/** Was am Ende steht und nichts sagt. */
const SCHLUSS = [
  /[,\s]+(?:mein ich|meine ich|meinte ich|sag ich mal|oder so|oder was|oder wie|oder nicht\?*|oder nich|oder|geht das|bitte|danke|zahl reicht|reicht mir|einfach nur die (?:zahl|differenz|summe)|wenns geht|wenn das geht|kurz und knapp|grob|nur grob|stand heute|das (?:würde|würd|wär|wäre)[^,]*|das kommt [^,]*|damit ich [^,]*|bevor ich [^,]*)\s*([?!.]*)\s*$/iu,
  /,?\s+mit (?!mir\b|uns\b|wem\b)(?:mitarbeiter|person(?:en)?|fahrer|wagen|datum|uhrzeit|betrag|beträgen|menge[n]?|grund|frist|verbrauch|zeitraum|status|zuständig\w*|summe|rang(?:liste|folge)|stundenzahl|anzahl|preis|kunde|namen?|fahrzeug|angabe|abweichung|differenz|offene[mnr]? betrag|den \w+ \w+)(?:(?:,| und| oder) (?:\w+ ){0,3}\w+)*\s*([?!.]*)\s*$/iu,
];
/** Hauptwort zuerst → die Frage, die es ist. */
const NOMINAL = [
  [/^(?:die )?(?:gesamt)?(?:anzahl|zahl) (?:der|aller|von)\s+/iu, "Wie viele "], [/^(?:eine )?(?:liste|übersicht|auflistung) (?:aller|der|von|des|über)\s+(?:bis\b)?/iu, (m) => (/bis$/i.test(m) ? "Welche bis" : "Welche ")],
  [/^(?:die )?mitarbeiter(?=,? (?:deren|dessen|bei denen|die|mit|ohne)\b)/iu, "Welche Mitarbeiter"], [/^(?:datum(?: und uhrzeit)?|zeitpunkt) (?:der|des) (?=letzten|nächsten)/iu, "Wann war die "],
  [/^namen? (?:der|des|aller) (?:person|personen|mitarbeiters?),? die\s+/iu, "Wer "], [/^ob\s+(.+?)\s+(hinterlegt|eingetragen|vorhanden|abgerechnet|bezahlt|da) (?:ist|sind|wurde)\b.*$/iu, (_, s, p) => `Ist ${s} ${p}?`], [/^welche[rs]? (?:mitarbeiter|person|kollege) (?=hat|ist|war|arbeitet|kann|fährt|braucht)/iu, "Wer "],
];
const BEFEHLT = / (?:einplanen|eintragen|austragen|anlegen|erstellen|verschicken|schicken|senden|bestellen|zuweisen|krankmelden|stornieren|verschieben|freigeben|ablehnen|genehmigen|markieren|unterbringen|ausbuchen|tauschen|nehmen|geben|zurücksetzen|ersetzen|stellen|absagen|ändern|erhöhen|buchen|erfassen|löschen|kündigen)\s*[.!]?\s*$/iu;

/** Ein Teil zwischen zwei Kommas, der nichts Sachliches sagt. */
const leer = (teil, woerter) => { if (/\b(?:azk|lv|ln|tüv|psa)\b/iu.test(teil) || /^\s*(?:obwohl|außer|ausser|sondern|trotz|ohne|falls)\b/iu.test(teil)) return false; const p = phraseLesen(teil, woerter); return !p.dinge.size && !p.worte.some((w) => sachWort(w) || /\d/.test(w) || monatVon(w) || /^(?:heute|morgen|gestern|vorgestern|ubermorgen|woche|monat|jahr|quartal|sommer|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende|nachts?|nachste\w*|letzte\w*|monaten|jahren|tagen|wochen)$/.test(w)); };
const FRAGEWORT = /\b(?:wer|was|wie|wieviele?|wo|wann|wem|wen|wessen|warum|wieso|welche\w*|ob)\b|^(?:hat|haben|ist|sind|kann|können|gibt|muss|darf|war|wurde|läuft|passt|reicht|stimmt) /iu;

/** Die Frage ohne das Drumherum. */
export function satzKern(text, woerter = null) {
  const roh = String(text == null ? "" : text); if (!roh.trim() || roh.length > 500 || roh.startsWith("⇢") || BEFEHLT.test(roh)) return roh;
  let t = roh.replace(/\s+/g, " ").trim().replace(/,\s*(?:sagen wir(?: mal)?|wie gesagt|wenn (?:es|das) geht|sozusagen|glaub(?:e)? ich|weißt du)\s*,/giu, "");
  t = t.replace(/\s*\(([^()]*)\)/gu, (alles, innen) => (BEHALTEN.test(innen) && !/bereich/i.test(innen) ? ` ${innen.trim()}` : "")).replace(NACH_FRAGE, "?");
  t = t.replace(NICHT_TAG, "");
  t = t.replace(/((?:^|\s)(?:et)?was),\s+(das|was)\s+(ich|wir|man)(?=\s)/iu, "$1 $2 $3");   // S1 25.12 : « Gibt es was, das ich noch klären muss? » : der Nebensatz ist die Frage
  t = t.replace(NEBEN_HEUTE, "$1").replace(TAG_DATUM, "$1").replace(/\bin der (KW \d+), (?=\S)/giu, "in der $1 ");
  for (let i = 0; i < 6; i++) { const v = t; for (const re of EINLEITUNG) t = t.replace(re, (m, g) => (typeof g === "string" ? `${g}, ` : "")); if (t === v) break; }
  for (let i = 0; i < 4; i++) { const v = t; for (const re of SCHLUSS) { const n = t.replace(re, (m, z) => z || ""); if (n.trim().split(" ").length >= 2) t = n; } if (t === v) break; }
  { const teile = t.split(/,\s+|\s+[–-]\s+/u); if (teile.length > 1) { const bezug = (x) => /^(?:der|die|das|den|dem|deren|dessen|(?:bei|von|mit|für) (?:der|dem|denen|wem)|wo) /u.test(x || ""), voll = teile.map((x, i) => !leer(x, woerter) || bezug(teile[i + 1]) || /\b(?:soll|ist) (?:gegen |und )?(?:ist|soll)\b/iu.test(x)); if (!teile.some((x, i) => voll[i] && FRAGEWORT.test(x))) { const q = teile.findIndex((x, i) => !voll[i] && FRAGEWORT.test(x)); if (q >= 0) voll[q] = true; } if (voll.some(Boolean) && !voll.every(Boolean)) { const n = teile.filter((x, i) => voll[i]); if (n.length) t = n.join(", "); } } }
  t = t.replace(/,\s*(?:also|d\. ?h\.|das heißt|sprich|nämlich)\s+[^,?]*(?=[,?]|$)/iu, (m) => (leer(m, woerter) || /(?:also|heißt|sprich|nämlich) (?:noch |bisher )?(?:nicht|kein\w*|un\w+)\b/iu.test(m) ? "" : m));
  for (const [re, neu] of NOMINAL) if (re.test(t)) { t = t.replace(re, neu); break; }
  if (t === roh.replace(/\s+/g, " ").trim()) return roh;
  t = t.replace(/\s+([?!.,])/g, "$1").replace(/^[\s,;:.]+|[\s,;:]+$/g, "").trim();
  return t.length >= 3 && t.split(" ").length >= Math.min(2, roh.trim().split(/\s+/).length) ? t[0].toUpperCase() === t[0] || /^\p{Lu}/u.test(roh) ? t[0].toUpperCase() + t.slice(1) : t : roh;
}
