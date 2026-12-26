// ============================================================
//  JOSAN · FREIE SÄTZE IM BÜRO (MA-1, 25.12.2026, nach den Sätzen von Z0). PUR, ohne Datum und ohne Daten.
//  Niemand sagt seine Frage wie im Katalog : « wo brennts montag », « hat der Dario den gelben Schein schon abgegeben oder nicht ».
//  Eine Zeile ist eine Frage : jede Gruppe muss im Satz stehen, egal wo ; steht ein Wort aus « nie » darin, gilt die Zeile nicht. Kein ganzer Satz steht hier.
//  Ein neues Wort für dieselbe Sache kommt in die Gruppe, nicht in eine neue Zeile.
// ============================================================
import { ersetzeAlle, kannPassen, satzAnfang } from "./anfang1226.js"; import { anlauf } from "./anlauf1226.js"; import { merk } from "./lauf1226.js";   // Z2 26.12
import { normalisieren } from "./lesehilfe.js";
import { mundart } from "./mundart1225.js"; import { HAUS_ZEILEN } from "./freieSaetzeHaus1225.js"; import { ALLTAG_ZEILEN, BUERO } from "./freieSaetzeAlltag1225.js"; import { LEITUNG_ZEILEN } from "./freieSaetzeLeitung1225.js"; import { MODUL_ZEILEN } from "./regeln/index.js";

const flach = (t) => ` ${normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss")).replace(/[^a-z0-9]+/g, " ").trim()} `;
const TAG = "heute|morgen|ubermorgen|gestern|vorgestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|wochenende|woche", WER = "wer|jemand|einer|irgendwer|irgendjemand|leute|welche", AUTO = "(?:bus|kombi|kasten|kastenwagen|kleinwagen|transporter|sprinter|wagen|auto|fahrzeug) \\d+";
const SCHEIN = "krankmeldung|krankmeldungen|krankenschein|krankschreibung|gelbe[nrs]? (?:schein|zettel)|attest|au|bescheinigung", KLEID = "(?:warn|regen|winter)?(?:jacken?|westen?|hosen?)|helme?|handschuhe?|stiefel|schuhe?|sicherheitsschuhe";
/** « Er hat sie abgegeben » ist eine Nachricht, « hat er sie abgegeben » eine Frage. */
const FRAGT = "^ (?:und |aber |also |hey |servus )?(?:hat|ist|sind|haben|wurde|kam|war)\\b|\\?|\\boder (?:nicht|noch nicht|wieder nicht|doch nicht)\\b|\\bob\\b";
const MONATSWORT = "januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember";
const GERAET = "\\w*(?:lampen?|leuchten?|gitter|baken?|warngerate?|funkgerate?|signalhorn|signalhorner)", TANKEN = ["kraftstoff", "chefin", "master"], AUTOWORT = "(?:bus|kombi|kasten|kastenwagen|kleinwagen|transporter|sprinter) (?:\\d+|eins|zwei|drei|vier|funf|sechs|sieben|acht|neun|zehn|elf|zwolf)";
const TEAM = "(?:mein|unser)\\w* (?:team|truppe|mannschaft|kolonne|leute|jungs)", LNWORT = "lns?|leistungsnachweis\\w*";
const PERSON = "PERSON", KUNDE = "KUNDE", ORT = "ORT", HAUS = "HAUS";
/** [Frage, Gruppen, nie, { nur : Profile, dazu : Wort für den Leser, statt : [weg, neu], frage : nie ein Auftrag, vor : auch vor den genauen Regeln, satz : dieser Satz statt der Frage }] */
const ZEILEN = [
  ...MODUL_ZEILEN.filter((z) => z[3] && z[3].zuerst),
  // S5 25.12 : mein Team, montags und freitags, der letzte und der doppelte LN, das LV (leser/team1225.js)
  ["fg-f1", [TEAM, "welche\\w*|was fur|womit|kennzeichen", "autos?|wagen|bus|fahrzeuge?|kennzeichen|womit"], "tuv|werkstatt|frei|kosten", { nur: ["teamleiter", "einsatzleiter"], dazu: "team", vor: true, frage: true }],
  ["plan-f8", [TEAM, "anwesenheit\\w*|anwesend|gefehlt|fehlzeiten|fehltage|fehlt|abwesend\\w*", "monat|woche|wochen|jahr|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember"], "krank\\w*|auto|autos", { nur: ["teamleiter", "einsatzleiter"], dazu: "teamzeit", vor: true, frage: true }],
  ["plan-f8", [TEAM, "vollstandig|komplett|vollzahlig|nicht da|alle da|fehlt|fehlen|abwesend|anwesend|anwesenheit"], "krank\\w*|auto|autos|material|unterschrift|lns?|leistungsnachweis\\w*|schein|nachweise?", { nur: ["teamleiter", "einsatzleiter"], dazu: "team", vor: true, frage: true }],
  ["pers-f32", ["wer|welche|jemand", "montags?|freitags?", "fehlt|fehlen|gefehlt|krank|abwesend", "meisten|oft|ofter|oftesten|haufig|haufigsten|immer|standig|auffallig"], "PERSON", { nur: ["master", "chefin", "verwaltung", "lohn"], dazu: "mofr", vor: true, frage: true }],
  ["ln-f4", ["wer", LNWORT, "letzten?|letzter|letztes|zuletzt", "geandert|bearbeitet|angefasst|gepruft|hochgeladen|eingereicht|abgelehnt|angenommen|verandert"], "rechnung\\w*", { nur: ["lnb", "chefin", "master", "teamleiter"], dazu: "letzter", vor: true, frage: true }],
  ["ln-f4", [LNWORT, "doppelt|doppelte[nr]?|zweimal|dublette\\w*|duplikat\\w*"], "schicht buchen|losch\\w*|rechnung\\w*", { nur: ["lnb", "chefin", "master", "teamleiter"], dazu: "doppelt", vor: true, frage: true }],
  ["pro-f14", ["lv|leistungsverzeichnis\\w*|lv positionen|positionen", "lv|leistungsverzeichnis\\w*", "positionen|position|steht|enthalt|drin"], "nachtrag|reicht|budget|knapp|ubrig|aufgebraucht|ausgeschopft|erschopft|verbraucht", { nur: ["projektmanager", "chefin", "master", "teamleiter", "einsatzleiter", "statistiker", "lnb", "lohn", "verwaltung"], dazu: "positionen", vor: true, frage: true }],
  ["plan-f44", ["arbeiten wir|wird gearbeitet|arbeitet ihr|haben wir offen", `${TAG}|januar|feiertag\\w*|weihnachten|silvester|neujahr`], "wer|wie viel\\w*|wieviel\\w*|wo |mit |kunden?|auftraggeber", { vor: true }],
  ["wi-f30", ["offene posten|offenen posten", "summe|euro|betrag|geld|rechnung\\w*"], "schicht\\w*|leute", { nur: ["statistiker", "chefin", "master", "lohn", "projektmanager"], vor: true }],
  // S1 25.12 (die Sätze aus dem Lauf durch die App) : Vergangenes, Stunden eines Kunden, Zahlung, Eingang, Kosten
  ["plan-f1", ["wer", "war|waren", "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag", `vor ort|da|dabei|draussen|dort|${ORT}`], "krank\\w*|urlaub|chef|nicht|noch nie|fahrer|gefahren|unterschrieben|zu spat|vorher|sonst", { statt: [/^(.*?)\bwar(?:en)?\b(.*?)[?.\s]*$/iu, "$1hat$2 gearbeitet"], vor: true }],
  ["wi-f6", ["stunden|arbeitsstunden", "kunden?|auftraggeber", `${KUNDE}|infrago|fwd|fsg`], `${PERSON}|umsatz|rechnung\\w*|euro|kosten|geplant|mindest\\w*`, { nur: BUERO, vor: true }],
  ["wi-f6", ["stunden|arbeitsstunden", `${KUNDE}|infrago|fwd|fsg`, "fur|bei", "gearbeitet|geleistet|gemacht|hatten|haben wir"], `${PERSON}|umsatz|rechnung\\w*|euro|kosten|geplant`, { nur: BUERO, vor: true }],
  ["wi-f36", ["wie lange|wie viele tage|wieviele tage", "zahlt|bezahlt|zahlen|bezahlen|zahlung", "infrago|fwd|fsg"], `lohn|gehalt|vorschuss|miete|krank\\w*|offen|${KUNDE}`, { satz: "⇢wi-f36 Zahlungsdauer je Kunde", nur: ["chefin", "master", "statistiker"], vor: true }],
  ["wi-f30", ["rechnung|rechnungen", "storniert\\w*|storno\\w*|gutschriften?"], "stornier|material", { satz: "⇢koo-f7 stornorechnung", nur: ["lnb", "chefin", "master", "statistiker", "lohn"], vor: true }],
  ["ln-f7", ["lns?|leistungsnachweise?n?", "eingereichte?n?r?|reingekommen\\w*|abgegebene?n?", "heute|gestern|neue?|diese woche"], "nicht|fehl\\w*|noch|verschickt|geschickt|gesendet", { statt: [/^.*?(gestern|diese woche|heute|$).*$/iu, "Welche Leistungsnachweise sind $1 eingegangen"], nur: ["lnb", "chefin", "master"], vor: true }],
  ["wi-f9", ["kosten|ausgaben", "eigene?n?r?", "eingetragen|erfasst|hoch|welche|was|wie viel"], "baustelle|unterkunft|auto|fahrzeug|material|tank\\w*", { satz: "⇢wi-f9 Wie hoch sind die Kosten in diesem Monat", nur: ["chefin", "master", "statistiker"] }],
  ["wi-f9", ["kosten|ausgaben|ausgegeben|kostet|gekostet|kategorie|\\w+kosten", "verwaltung|verwaltungskosten|burokosten|leasing\\w*|fremdleistung\\w*|verpflegung\\w*|ausbildungskosten|versicherungskosten"], `baustelle|auto|fahrzeug|vertrag\\w*|lauft|endet|${PERSON}|${ORT}`, { nur: ["chefin", "master", "statistiker"], vor: true }],
  ["koo-f7", ["prognose|hochrechnung|voraussichtlich\\w*|vorhersage", "monat|monats|monatsende|jahr|jahres|umsatz|gewinn|ergebnis"], "projekt|stunden|baustelle|wetter", { satz: "⇢koo-f7 monatsprognose", nur: ["chefin", "master", "statistiker"], vor: true }],
  ["koo-f7", ["von wann|wie alt|wie aktuell|stand der|letzter stand", "daten|zahlen|zahl|auswertung"], "krank\\w*|rechnung\\w*", { satz: "⇢koo-f7 datenstand", vor: true }],
  ["sys-f1", ["prufungen?|checks?|tests?|kontrollen?", "rot|rote|fehlgeschlagen|schlecht"], "fahrzeug\\w*|tuv|uvv|ln|stunden|schulung\\w*", { satz: "⇢sys-f1 Ist das System gesund", nur: ["master"], vor: true }],
  // « Zeig mir die Woche », « Was sagt die Woche? » : der Plan der Woche in Zahlen, nie der Motor (COORD, 25.12.)
  ["plan-f11", ["^ (?:bitte |und )?(?:zeig(?: mir| uns| mal| bitte)*|wo (?:finde|sehe) ich|was sagt|wie (?:sieht|lauft|schaut)|uberblick(?: uber)?|ubersicht(?: uber)?) (?:(?:die|unsere|diese|der|fur die) )?(?:(?:nachste|nachsten|kommende|letzte|letzten|aktuelle) )?(?:woche|kw)(?: \\d+)?(?: aus| an| bitte)*(?: \\?)? $"], "", { statt: [/^.*?(?=(?:diese|nächste|kommende|letzte|aktuelle)\S*\s+woche|kw|woche)/iu, "Überblick "], vor: true }],
  // S1 25.12 (Z0, die 44 Sätze daneben) : das Thema steht im Tun, nicht im ersten Hauptwort
  ["sm-f8", ["geandert|gemacht|erledigt|ausgefuhrt|umgestellt", "wily|du|haste|ansage"], `wer|${PERSON}|warum|wie`, { satz: "⇢sm-f8 Was hast du heute für mich gemacht", vor: true }],
  ["plan-f1", ["wer", "fahrt|macht|schiebt|ubernimmt", "schicht|dienst|nachtschicht|fruhschicht|spatschicht", ORT], "auto|bus|wagen|mit|zulage|abgesagt", { statt: [/(?:\b|\B(?=[äöüÄÖÜ]))(?:fährt|macht|schiebt|übernimmt)\b/iu, "arbeitet"], vor: true }],
  ["plan-f1", ["wer", "steht da|steht dort|steht drauf|ist da|ist dort|vor ort", "los", ORT], "", { statt: [/^.*?\b(?:in|auf|bei)\s+(\S+(?:\s+(?:Gbf|Bf|Hbf|BÜ|Strecke|Tunnel))?)(?:\s+(heute|morgen|übermorgen))?.*$/iu, "Wer arbeitet $2 in $1"], vor: true }],
  ["frei-f1", ["los|passiert|geplant|lauft", "heute nacht|morgen nacht|diese nacht|in der nacht"], `${PERSON}|unfall|krank|auto|allein|selbst|automatisch|zwilling|wily`, { statt: [/^.*?\b(heute|morgen|diese)\s+nacht.*$/iu, "Auf welchen Baustellen wird $1 Nacht gearbeitet"], vor: true }],
  ["plan-f8", ["wer|wieviel|wie viele", "nicht da|nicht verfugbar|abwesend|weg", TAG], `vor ort|gemeldet|eingecheckt|auto|geld|${PERSON}`, { statt: [/\b(?:nicht da|weg)\b/iu, "abwesend"], vor: true }],
  ["plan-f8", ["wer", "frei|urlaub", "oder krank|und krank|krank oder|krank und|oder ist krank|oder im urlaub"], PERSON, { statt: [/\b(?:hat|ist)?\s*(.*?)\b(?:frei|krank|(?:im\s+)?urlaub)\s+(?:oder|und)\s+(?:ist\s+|hat\s+)?(?:frei|krank|(?:im\s+)?urlaub)\b/iu, " ist $1 abwesend"], vor: true }],
  ["plan-f2", ["freien|verfugbaren", `fur|am|${TAG}`, TAG], "tage|betten|platze|platz|autos|fahrzeuge|wagen|posten|zimmer|stunden", { statt: [/^.*?\bfreien\b/iu, "Wer ist frei"], vor: true }],
  ["plan-f2", ["wer", "luft|kapazitat|kapazitaten|leerlauf", TAG], "reifen", { statt: [/^.*?\bwer\b(.*?)\b(?:noch\s+)?(?:luft|kapazit\S+|leerlauf)\b.*$/iu, "Wer ist $1 frei"], vor: true }],
  ["plan-f6", ["zu wenig|zu wenige|unterbesetzt|zu knapp besetzt|zu dunn besetzt", "leute|personal|personen|mann|baustelle|baustellen|unterbesetzt"], `${PERSON}|stunden|lohn|material`, { statt: [/\b(?:zu wenige?\s+(?:leute|personal|personen|mann)|unterbesetzt|zu knapp besetzt|zu dünn besetzt)\b/iu, "offene Posten"], vor: true }],
  ["plan-f31", ["brennts|brennt es|brennt|klemmts|klemmt es|klemmt|hakts|hakt es|hakt", "wo"], `feuer|haus|auto|licht|lampe|tur|app|rauch|${TAG}`, { satz: "⇢plan-f31 Wo liegen die Probleme", nur: ["chefin", "master", "teamleiter", "einsatzleiter"], vor: true }],
  ["plan-f28", ["alles", "klar|startklar|in ordnung|fertig|geregelt|paletti|im griff", `${TAG}`], `${PERSON}|gesagt|verstanden|danke`, { statt: [/^.*?(?:\b|\B(?=[äöüÄÖÜ]))(heute|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b.*$/iu, "Ist für $1 alles bereit"], frage: true, vor: true }],
  ["plan-f1", [PERSON, "eingeteilt|eingeplant|eingesetzt|schichten", "nachste woche|nachster woche|diese woche|dieser woche|kw|nachsten monat|diesen monat", "wo|wann|welche|was"], "nicht|bestatigt|zugesagt|krank", { statt: [/^.*$/u, (g) => g.replace(/^\s*(?:und\s+)?(?:wo|wann|was|welche\s+schichten)\s+(?:ist|hat)\s+/iu, "Welche Schichten hat ").replace(/\s+(?:eingeteilt|eingeplant|eingesetzt)\b/iu, "")], vor: true }],
  ["ln-f12", ["abgerechnet|in rechnung gestellt", "ist|sind|wurde|wurden|schon|bereits|welche"], `nicht|kann|konnen|werden|lohn\\w*|stundennachweis|fahrt\\w*|spesen|tank\\w*|euro|viel|${PERSON}`, { nur: ["lnb"], vor: true }],
  ["wi-f30", ["stornorechnung\\w*|gutschriften?", "anzahl|wie viele?|wieviele?|welche|alle|liste|offene?"], "material", { satz: "⇢koo-f7 stornorechnung", nur: ["lnb", "chefin", "master", "statistiker", "lohn"], vor: true }],
  ["lohn-f17", ["stundenlohn|stundensatz", PERSON], "trag|ander|setz", { nur: ["material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft"], satz: "⇢lohn-f17 Welchen Stundensatz hat die Person", vor: true }],
  ["ma-f90", ["schwarzen? brett|schwarzes brett|aushang|aushange"], "augen|schichtbrett", { satz: "⇢koo-f7 brettma", vor: true }],
  ["lohn-f14", ["lohnkosten|personalkosten", `${MONATSWORT}|diesen monat|dieser monat|letzten monat|letzter monat`], `${PERSON}|${ORT}|${KUNDE}|projekt|vergleich\\w*|gegen|anteil|quote|prozent|umsatz`, { nur: ["chefin", "master"], statt: [/^.*$/u, (g) => /monat\b/iu.test(g) ? `Was waren die Lohnkosten ${/letzte/iu.test(g) ? "letzten" : "diesen"} Monat?` : `Was waren die Lohnkosten im ${(/\b(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+20\d\d)?/iu.exec(g) || ["Dezember"])[0]}?`], vor: true }],
  ["koo-f7", ["neue[n]? daten|daten von heute|zahlen von heute", "schon drin|da|drin|geladen|angekommen"], "krank\\w*|rechnung\\w*", { satz: "⇢koo-f7 datenstand", vor: true }],
  ["wi-f36", ["zahlungsdauer|zahldauer|zahlungsziel", "mittelwert|durchschnitt\\w*|schnitt|mittlere|wie lang|wie hoch"], "lohn|miete", { satz: "⇢wi-f36 Zahlungsdauer je Kunde", nur: ["chefin", "master", "statistiker"], vor: true }],
  ["plan-f1", ["mitarbeiter|leute|personen", "tatsachlich|wirklich|echt", "anwesend|da|gekommen|gearbeitet"], `${PERSON}|stunden`, { nur: ["statistiker", "chefin", "master"], statt: [/^.*$/u, (g) => `Wie viele Mitarbeiter haben ${(/\b(?:heute|gestern|vorgestern|(?:diese|letzte)[nr]?\s+(?:woche|monat)|(?:im|am)\s+\S+(?:\s+20\d\d)?)\b/iu.exec(g) || ["gestern"])[0]} gearbeitet?`], vor: true }],
  ["lohn-f3", ["krankheit|krank|krankgeschrieben|arbeitsunfahig", "sechs wochen|6 wochen|42 tage\\w*|42 kalendertage\\w*", "uber|mehr als|langer"], PERSON, { satz: "⇢pers-f32 Wer ist länger als sechs Wochen krank?", nur: ["lohn", "chefin", "master", "verwaltung"], vor: true }],
  ["pro-f14", ["posten|positionen?", "lv|leistungsverzeichnis\\w*", "unbenutzt\\w*|ungenutzt\\w*|nicht benutzt|nicht verwendet|nie benutzt"], "", { satz: "⇢koo-f7 leistungsverzeichnis", vor: true }],
  ["ln-f12", ["abrechnen|abrechenbar|abrechnungsreif|rechnungsreif|fakturieren|abgerechnet werden", "was|welche|kann|konnen"], `wie|fahrt\\w*|spesen|tank\\w*|lohn|ln|leistungsnachweise?|${ORT}|${PERSON}`, { satz: "⇢ln-f12 Welche Wochen sind bereit für die Rechnung", nur: ["chefin", "master", "lnb"], vor: true }],
  ["ln-f9", ["unterschrift|unterschreiben|unterschrieben|signatur", "wart\\w*|fehlt|fehlen|ausstehend|aussteht|stehen aus", "auf wen|wessen|wer|von wem"], `${PERSON}|schnitt|vertrag`, { statt: [/^.*$/u, (g) => `Welche Leistungsnachweise warten auf die Unterschrift ${(/\bA-?\s?\d{3,5}\b/iu.exec(g) || [""])[0]}`.trim()], nur: ["lnb", "chefin", "master"], vor: true }],
  ["koo-f7", ["wie lange|durchschnittlich\\w*|im schnitt", "unterschreib\\w*|unterschrift|unterschrieben"], PERSON, { satz: "⇢koo-f7 wartezeitunterschrift", nur: ["lnb", "chefin", "master", "statistiker"], vor: true }],
  ["koo-f7", ["kunde|kunden|auftraggeber", "zeit|zeiten|zeite|uhrzeit|uhrzeiten|schichtzeit\\w*|termin", "bestatigt|bestatigung|zugesagt|abgesegnet"], `rechnung|${PERSON}`, { satz: "⇢koo-f7 kundezeiten", vor: true }],
  ["koo-f7", ["kontrolle|kontrollen|kontrollieren|kontrolliert|qualitatskontrolle", `${ORT}|gestern|war|waren|schon`, "gefunden|ergebnis|herausgekommen|rausgekommen|war|waren|wann|festgestellt"], "fuhrerschein\\w*|zoll|fahrzeug\\w*|lohn|trag|plan|keine?|fehlt|seit|ohne", { satz: "⇢koo-f7 kontrolle", nur: ["qm", "chefin", "master", "teamleiter", "einsatzleiter"], vor: true }],
  ["pers-f13", ["zustandig|zustandige|verantwortlich|ansprechpartner", "buro", "wer|wen|an wen"], ORT, { statt: [/\bim büro\b/iu, ""], vor: true }],
  ["pers-f18", ["befristet\\w*|unbefristet\\w*", "wer|wie viele|wieviele"], `vertrage?|arbeitsvertrag\\w*|${PERSON}`, { satz: "⇢pers-f18 Welche Verträge sind befristet", nur: ["verwaltung", "chefin", "master"], vor: true }],
  ["sys-f8", ["rechten|rechte|berechtigung\\w*|zugriffsrechte\\w*", "gedreht|geandert|verstellt|geschraubt|angepasst|gefummelt", "wer|was|wann"], "", { satz: "⇢sys-f8 Wer hat Rechte geändert", nur: ["chefin", "master"], vor: true }],
  ["fg-f21", ["gleiche\\w*|selbe\\w*|dasselbe|denselben", "auto|wagen|fahrzeug|bus|kombi", "doppelt|zwei|zweimal|mehrere|eingeteilt|eingeplant"], `${PERSON}|zimmer|bett`, { satz: "⇢fg-f21 Sind Autos doppelt eingeteilt", vor: true }],
  ["wi-f31", ["gebracht|eingebracht|reingebracht|umgesetzt", `${KUNDE}|infrago|fwd|fsg`], "stunden", { statt: [/^.*$/u, (g) => `Umsatz ${g.replace(/\s+und\s.*$/iu, "")}`], nur: ["chefin", "master", "statistiker", "qm"], vor: true }],
  ["wi-f35", ["umsatz\\w*|erlos\\w*", `${KUNDE}|infrago|fwd|fsg`, `${MONATSWORT}|diesen monat|dieser monat|letzten monat|letzter monat|vorigen monat`], `stunden|vergleich\\w*|gegen|prozent|anteil|baustelle\\w*|${ORT}|${PERSON}`, { nur: ["chefin", "master", "statistiker", "qm"], vor: true }],   // S2 26.12 : der Monat ist gesagt, also die Zahl dieses Monats, nicht « nenne einen Monat »
  ["wi-f1", ["marge|deckungsbeitrag|rohertrag", "brauch\\w*|will|mocht\\w*|gib|zeig|sag|nenn|wie hoch|was ist"], "mindest\\w*|setz|ander|projekt\\w*", { frage: true }],
  ["pro-f20", ["marge|deckungsbeitrag|gewinn", "projekt", "brauch\\w*|will|mocht\\w*|gib|zeig|sag|nenn"], "mindest\\w*|setz|ander", { frage: true }],
  ["pro-f3", ["stunden", "projekt|p \\d+", MONATSWORT], `${PERSON}|geplant|uberstunden`, { vor: true, nur: ["lnb", "chefin", "master", "projektmanager", "statistiker", "teamleiter", "einsatzleiter"] }],
  ["plan-f47", ["los", ORT], `nacht|wer|warum|uhr|wann|${PERSON}`, { statt: [/\bwas\s+ist\s+los\b/iu, "Wie steht es"], nur: ["chefin", "master", "teamleiter", "einsatzleiter", "projektmanager"], vor: true }],
  ["koo-f7", ["lns?|l n|leistungsnachweise?s?", "geandert|verandert|anders|bearbeitet", "wer|was"], "trag|plan", { satz: "⇢koo-f7 lnaenderung", nur: ["lnb"], vor: true }],
  // Plan
  ["plan-f22", ["alle|jeder|vollzahlig", "erschienen|aufgetaucht|angetreten|eingetroffen"], "nachricht|bestellung"],
  ["plan-f8", [`${WER}`, "krankgemeldet|krank gemeldet", `${TAG}|neu`], `${PERSON}|schreib|trag`, { vor: true }],
  ["plan-f8", [PERSON, "gesund|gesundgeschrieben|wieder fit", `stimmt|${FRAGT}`], "nehmen|einplanen", { frage: true }],
  ["plan-f6", ["nachtschicht|fruhschicht|spatschicht|tagschicht", "besetzt|komplett|vollstandig|voll"], PERSON, { frage: true }],
  ["plan-f6", ["offene posten|lucken", "auftrage|projekte|baustellen"], "rechnung"],
  ["plan-f21", ["doppelt|doppelte|doppelt eingeplant", `${WER}|${PERSON}`, TAG], "auto|wagen|bett|betten|rechnung|beleg"],
  ["plan-f45", ["wie ?viele?|wieviele?", "leute|mann|personen", "brauchen|braucht|benotigt|notig", ORT], "betten?|auto|autos", { statt: [/$/u, " je Schicht"] }],
  ["plan-f44", ["baustellen|baustelle", "laufen|lauft|weiter|arbeiten|gearbeitet", "jahreswechsel|feiertage|weihnachten|silvester|neujahr|wochenende"], "kosten|umsatz"],
  ["plan-f1", ["wo|wohin", "mussen|muss|sollen", "hin|raus", TAG], "schicken|bringen", { frage: true }],
  ["plan-f1", ["kommt|jemand|einer", "allein|alleine|mit raus", `${TAG}|silvester|neujahr|heiligabend`], "wohn|zimmer|auto"],
  ["plan-f1", ["wie ?viele?|wieviele?", "leute|mann|personen", TAG, "baustelle|baustellen|draussen"], `brauchen|fehlen|frei|${ORT}`],
  ["frei-f1", ["wann|uhrzeit", "angefangen|begonnen|anfang", "aufgehort|ende|schluss|feierabend|fertig"], `projekt|${PERSON}`, { frage: true }],
  ["nb-f2", ["wann|um wie ?viel uhr", "los|losgehts|losgeht", `${TAG}`], "projekt|baustelle|erste[rn]?"],
  ["plan-f10", [PERSON, "schicht|einsatz", "geandert|anders|verandert|verschoben", "wer|wann"], "", { frage: true }],
  ["plan-f31", ["brennt|brennts|brenzlig", `${TAG}|einsatz|plan|baustellen?`], "lampe|licht|feuer"],
  ["plan-f8", ["fahrern?", "urlaub|krank|abwesend"], "antrag|antrage|welcher|fehlt"],
  ["plan-f29", ["genug|genugend|ausreichend", "leute|mann|personal|personen"], "betten?|autos?|platze?|platz|wagen|projekt|projekte|auftrag"],
  ["plan-f16", [PERSON, "PERSON2", "zusammen|miteinander|gemeinsam", "gearbeitet|arbeiten|schicht|baustelle|eingeteilt|geplant"], "auto|wagen|zimmer|wohnen|fahren"],
  ["plan-f21", ["zweimal|doppelt|gleichzeitig|2 mal|zwei mal", "geplant|eingeplant|eingeteilt|verplant"], "auto|wagen|bett|betten"],
  ["plan-f20", ["fehlt|fehlen|ohne", "aufsicht|sicherungsaufsicht|sakra"], `unterschrift|${PERSON}`],
  ["plan-f10", ["plan|wochenplan|einsatzplan", "anders|geandert|verandert|umgestellt", "seit|was|gestern"], "trag|bitte andern|muss ich|neu machen", { frage: true }],
  ["plan-f22", [`${WER}|${PERSON}`, "angekommen|vor ort|anzumelden|eingestempelt", `heute|gerade|schon|baustelle`], "konto|passwort|app anmelden|kunde|bestellung|nachricht|paket", { frage: true }],
  ["plan-f3", ["bahnubergang|bahnubergangs?schein|bup", "kann|konnte|frei|verfugbar", TAG], "", { dazu: "BÜP" }],
  ["plan-f8", [PERSON, "krank|krankgeschrieben|gesund|gesundgeschrieben", "wie lange?|bis wann|ab wann|wann"], "stunden|tage war|oft"],
  ["plan-f40", [WER, "meisten|top|ersten funf|ersten drei|spitze", "geschrubbt|geackert|malocht|geschuftet|gerackert|geschafft|geschuftet"], "auto|sprit"],
  // Leute
  ["pers-f14", [PERSON, "rolle|funktion|qualifikation", "was|welche|posten|aufsicht|hat"], "konto|app|recht|rechte"],
  ["pers-f14", ["welche|wer", "sicherungsaufsicht|sicherungsaufsichten|sakra|bup|bahnubergangsposten", "eingesetzt|einsetzbar|einsetzen|machen|durfen|qualifiziert"], `${PERSON}|${TAG}|fehlt`],
  ["pers-f36", [PERSON, "schulung|schulungen", "hat|gemacht|welche|was"], "trag|anmelden", { vor: true }],
  ["pers-f9", ["wie ?viele?|wieviele?", "leute|mann|mitarbeiter", "mit buro|insgesamt|gesamt|genau"], `${TAG}|${ORT}|plan|einsatz`],
  ["pers-f30", ["telefon|telefonnummer|handynummer|handynr|telefonnr|rufnummer|nummer|handy", PERSON], "schick\\w*|sende?|losch\\w*|auftrag|personalnummer|kennzeichen|konto|neue|andern|geandert|trag|eintragen|startpasswort|notfall|ans telefon|am telefon|ans handy", { dazu: "telefon", frage: true }],
  ["pers-f22", [PERSON, SCHEIN, "abgegeben|eingereicht|geschickt|gebracht|vorgelegt|da|angekommen|hochgeladen", FRAGT], "", { frage: true }],
  ["pers-f6", ["krankmeldung|krankmeldungen", "reingekommen|eingegangen|neue?|reinkommen|gekommen", "heute|gestern|schon|neue?"], `${PERSON}|schreib|trag`, { frage: true }],
  ["pers-f6", ["antrag|antrage|antragen", "liegt|liegen|offen|offene|wartet|warten"], `tank\\w*|kunde|${PERSON}|vorschuss|nachtrag`],
  ["lohn-f11", ["stundenzettel|stundennachweise?", "alle|vollstandig|komplett|fehlt|fehlen", "da|vorhanden|abgelegt|fehlt|fehlen"], PERSON, { nur: ["master", "chefin", "verwaltung"], frage: true }],
  ["pers-f32", [WER, "fehlt|gefehlt|ausgefallen", "ofter|oft|haufig|haufigsten"], "ln|unterschrift|leistungsnachweise?|auto"],
  ["pers-f30", ["adresse|adress|anschrift|wohnadresse", PERSON], "neue?|ander|andern|trag|geandert|baustelle|schick\\w*|sende?|raus|nemm|nimm|losch\\w*|jetzt|stimmt|unterkunft|haus", { dazu: "adresse", frage: true }],
  ["pers-f14", [PERSON, "darf|kann|ist", "sicherungsaufsicht|aufsicht|sakra|sicherungsposten|bup"], `${TAG}|eingeteilt|geplant|wo|wann|telefon`, { frage: true }],
  ["pers-f15", [PERSON, "angefangen|eingetreten|eingestellt|dazugekommen|eintritt|eintrittsdatum", "wann|seit|datum|eintritt|eintrittsdatum"], "schicht|heute|gestern"],
  ["pers-f9", ["wie ?viele?", "angestellt|beschaftigt|festangestellt"], "kunde|teilzeit|minijob"],
  ["pers-f38", [KLEID, "xs|s|m|l|xl|xxl|xxxl|3xl|4xl|3[6-9]|4\\d|5\\d|grosse", "da|dahaben|haben|gibt|lager|vorratig|noch"], `bekommt|gib|${PERSON}|ausgeben|brauche`, { frage: true }],
  // S1 25.12, in der App gemessen : eine Frage ging an den falschen Leser oder klang wie ein Auftrag
  ["unt-f10", ["welche\\w*", "haus|unterkunft|pension|wohnung|zimmer|bett", "teuer\\w*|gunstigste\\w*|billigste\\w*"], "nacht|person|personen|mann|baustelle|leute", { vor: true }],
  ["fg-f1", ["^ wer", "fahrt|fahren", "nach", ORT], "bus|kombi|kastenwagen|kleinwagen|antrag", { vor: true }],
  ["ln-f7", ["ln|lns|leistungsnachweise?", "ungepruft\\w*|nicht gepruft|noch prufen|zu prufen"], ORT, { vor: true }],
  ["qm-f14", ["beina?h\\w*unfall\\w*|beinahe unfall\\w*", "gemeldet|gab|gibt|hatten|war"], "ich|mir", { nur: ["qm", "chefin", "master"], statt: [/^.*?(?=(?:dies|heute|letzte|diese|im |die woche)|$)/iu, "neue Abweichungen "], vor: true, frage: true }],
  ["ln-f1", ["^ wer", "ln|lns|leistungsnachweise?", "nicht|keine?n?", "abgegeben|eingereicht|geschickt|hochgeladen"], "kunde|unterschrieben", { vor: true }],
  ["sys-f20", ["konten|konto|zugang|zugange", "nicht\\w* mehr|nich mehr|ausgeschieden|ausgetreten|weg sind|gegangen"], "", { nur: ["master", "chefin"], statt: [/^.*$/u, "ausgeschieden mit Konto"], vor: true }],
  ["sys-f20", [PERSON, "konto|benutzerkonto", "rolle|rechte|profil"], "gib|nimm", { nur: ["master", "chefin"], vor: true }],
  ["koo-f4", ["was|welche", "muss|soll", "ich", "entscheiden"], "antrag|antrage|tank\\w*", { nur: ["chefin"], vor: true }],
  ["pers-f20", ["unbezahlte?[rnms]?", "abwesenheit\\w*|frei|abwesend"], "rechnung\\w*", { vor: true }],
  ["frei-f7", ["wie ?viele?|wieviele?", "leute|mitarbeiter", "haben wir|gibt es bei uns", "gerade|grad|zur zeit|aktuell|zurzeit|$"], `${TAG}|${ORT}|frei|krank|urlaub|plan|einsatz|geplant|abwesend|konto`, { nur: ["lohn"], vor: true }],
  ["pers-f9", ["wie ?viele?|wieviele?", "leute|mitarbeiter", "haben wir|gibt es bei uns", "gerade|grad|zur zeit|aktuell|zurzeit|$"], `${TAG}|${ORT}|frei|krank|urlaub|plan|einsatz|geplant|abwesend|konto|dezember|november|januar|unter vertrag`, { nur: ["chefin", "master", "verwaltung", "teamleiter", "einsatzleiter"], vor: true }],
  ["pers-f7", ["psa|schutzausrustung|schutzkleidung|kleidung", "bestellung|bestellungen|bestellt", "offen|offene|offenen|laufen"], "", { nur: ["verwaltung", "chefin", "master"], vor: true }],
  ["mat-f3", ["reicht|reichen|genug", "das material|unser material"], "", { vor: true }],
  ["wi-f35", ["wie ?viele?|wieviele?", "stunden", "noch geplant|noch im plan|noch verplant"], `${PERSON}|${ORT}|${TAG}`, { satz: "⇢wi-f35 Wie viele Ist-Stunden haben wir?", nur: ["statistiker", "chefin", "master"], vor: true }],
  ["wi-f35", ["wie ?viele?|wieviele?", "ist stunden"], `${PERSON}|nachweis`, { nur: ["statistiker", "chefin", "master"], vor: true }],
  ["plan-f13", ["wie ?viele?|wieviele?", "einsatze|schichten", "haben wir|gibt es", `${TAG}`], "auto|autos|wagen|offen|frei|bestatigt", { vor: true }],
  ["nb-f6", ["wie ?viel|was|wieviel", PERSON, "freigegeben|genehmigt"], "", { nur: ["kraftstoff"], vor: true }],
  ["plan-f22", ["eingecheckt|eingestempelt", "nicht|wer|schon"], "", { vor: true }],
  ["plan-f31", ["welche\\w*|wo", "baustelle\\w*|muss ich", "nachfassen|nachhaken"], "", { vor: true, frage: true }],
  ["fz-f20", [AUTO, "schaden|steinschlag|kratzer|beule|delle|panne", "gemeldet|eingetragen", "ja oder nein|oder nicht|schon|\\?"], "ich|mir", { dazu: "schaden", vor: true, frage: true }],
  ["wi-f30", ["nummer|rechnungsnummer", "letzten?|neuesten?", "rechnung|rechnungen"], "beleg|tank\\w*", { vor: true, frage: true }],
  ["wi-f30", ["mahnung|mahnungen", "wann", "letzte mal|zuletzt|letztes mal"], "", { vor: true, frage: true }],
  ["pro-f3", ["stunden", "sind wir|liegen wir", "im soll|uber dem soll|unter dem soll|soll"], "setz\\w*|ander\\w*", { vor: true, frage: true }],
  ["koo-f7", ["stunden", "ln|leistungsnachweise?|nachweis|nachweise", "uberein\\w*|passen|stimmen|stimmt|gleich"], PERSON, { satz: "⇢koo-f7 lnstunden", nur: ["lnb", "chefin", "master"], vor: true }],
  // S1 25.12, in der App noch ohne Antwort : das Wort der Person führt zur Frage, die der Leser kennt
  ["plan-f26", ["bedarfsdeckung|deckungsgrad|deckungsquote|besetzungsgrad"], "", { satz: "⇢plan-f26 Wie viel Prozent der Posten sind besetzt?", nur: ["chefin", "master", "einsatzleiter", "teamleiter"], vor: true }],
  ["plan-f31", ["warnung|warnungen|scheitern|schiefgehen|schief gehen|kippen", "plan|wie ?viele?|wieviele?|welche|wo|gibt es"], `konto|lager|wetter|system|auto|${ORT}`, { satz: "⇢plan-f31 Wo gibt es Probleme im Plan?", nur: ["chefin", "master", "einsatzleiter", "teamleiter"], vor: true, frage: true }],
  ["plan-f31", ["risiko|risiken|gefahrdet", "baustelle|baustellen|plan|schichten"], `kunde|projekt\\w*|auftrag\\w*|${ORT}`, { satz: "⇢plan-f31 Wo gibt es Probleme im Plan?", nur: ["chefin", "master", "einsatzleiter", "teamleiter"], vor: true, frage: true }],
  ["plan-f10", ["was|welche", "anders", "als geplant|als im plan"], `${PERSON}|kosten|stunden|gearbeitet`, { satz: "⇢plan-f10 Was hat sich im Plan geändert?", nur: ["chefin", "master", "einsatzleiter", "teamleiter"], vor: true, frage: true }],
  ["plan-f8", [WER, "nicht verfugbar|unverfugbar"], `auto|autos|wagen|${ORT}|${TAG}`, { statt: [/nicht verfügbar|unverfügbar/iu, "diese Woche abwesend"], vor: true, frage: true }],
  ["plan-f8", [WER, "nicht verfugbar|unverfugbar"], `auto|autos|wagen|${ORT}`, { statt: [/nicht verfügbar|unverfügbar/iu, "abwesend"], vor: true, frage: true }],
  ["plan-f1", ["wie ?viele?|wieviele?", "aktive[nr]?|beschaftigte", "mitarbeiter|leute|personen", MONATSWORT], `neue?|${ORT}`, { nur: ["statistiker"], statt: [/^.*?(?=\b(?:im|in)\b)/iu, "Wie viele Mitarbeiter haben gearbeitet "], vor: true }],
  ["lohn-f30", ["grundlohn", PERSON], "stunde|stundensatz|setz\\w*|ander\\w*", { statt: [/grundlohn/iu, "Lohn"], vor: true }],
  ["pers-f11", ["wie|welche", "heisst|lautet|ist", "e mail|email|mailadresse|mail", PERSON], "schick\\w*|schreib\\w*|sende?|neue?", { statt: [/^.*?(?=\b(?:von|vom)\b)/iu, "Welche E-Mail-Adresse steht bei der Person "], vor: true, frage: true }],
  ["qm-f12", ["sofortmassnahme|sofortmassnahmen"], "", { satz: "⇢qm-f12 Welche Maßnahmen sind offen?", nur: ["qm", "chefin", "master"], vor: true }],
  ["fg-f3", ["fahrt|fahrten|abholung|abholungen", "weich\\w*|abweich\\w*|passen|passt", "plan|ab"], "", { satz: "⇢fg-f3 Welche Fahrt ist nach einer Planänderung zu prüfen?", nur: ["fuhrpark", "fahrgemeinschaft", "chefin", "master", "einsatzleiter"], vor: true }],
  ["pro-f3", ["wie ?viel|wieviel|was", "abgerufen|verbraucht"], `${PERSON}|material|diesel|sprit|lv|position|auftrags?|prozent|budget\\w*`, { satz: "⇢pro-f3 Wie viele Stunden sind vom Auftrag verbraucht?", nur: ["projektmanager"], vor: true }],
  ["koo-f7", ["anhangerkupplung\\w*|anhaengerkupplung\\w*|ahk|verbandskasten|verbandkasten|feuerloscher|warndreieck|winterreifen"], "bestell\\w*|abgelaufen|wo ist|wo is|lager", { satz: "⇢koo-f7 autoausstattung", nur: ["fuhrpark", "chefin", "master", "einsatzleiter", "fahrgemeinschaft"], vor: true }],
  ["koo-f7", ["nachtzuschlag|sonntagszuschlag|feiertagszuschlag|zuschlag|zuschlage", "rechnung|rechnungen", "drauf|drin|dabei|enthalten|mit drauf"], "", { satz: "⇢koo-f7 zuschlagrechnung", nur: ["lnb", "chefin", "master", "statistiker"], vor: true }],
  // Aufgaben, Meldungen
  ["zw-f1", ["wartet|warten|liegt", "auf mich|bei mir|mein ja|meine freigabe", "alles|was|heute|noch"], "antrag|antrage|nachricht|freigaben|entscheidungen", { nur: ["chefin"] }],
  ["kom-f1", ["neues|neuigkeiten", "buro|chat|zentrale"], "auto|mitarbeiter"],
  ["sys-f20", ["administrator\\w*|admin\\w*", "wer|welche", "hat|haben|ist|sind"], PERSON, { nur: ["master", "chefin"], statt: [/^.*$/u, "wer ist Administrator"], vor: true }],
  ["dok-f20", ["budget|rechnung|rechnungen", "geandert|verandert|rumgefuhrwerkt|angefasst|umgestellt", "wer|wann"], "", { nur: ["chefin", "master"], frage: true }],
  ["qm-f10", ["unfall|beinahunfall|beinahe? unfall|arbeitsunfall|unfalle", "meldung|meldungen|bericht|gemeldet|reingekommen", "gibt|gab|gibts|sind|ist|welche|kam|kamen"], PERSON, { frage: true }],
  ["koo-f20", ["aufgaben?|auftrage bekommen", PERSON, "fertig|erledigt|geschafft|abgehakt", FRAGT], "gib|weiter|haken", { statt: [/\b(?:seine[nrs]?|ihre[nrs]?|die|von|letzte[rn]?|diese[rn]?|woche)\b/giu, ""], frage: true }],
  ["kom-f20", [`${WER}|alle|keiner`, "nachricht|mitteilung|rundschreiben", "reagiert|gelesen|geantwortet|gesehen|bestatigt"], "kunde", { frage: true }],
  ["sys-f1", ["warteschlange|haengt fest|warteliste vom server"], "bett|betten"],
  ["sys-f20", [PERSON, "nachricht|nachrichten|benachrichtigung|benachrichtigungen|push|mitteilungen", "keine|nicht|nichts|abgeschaltet|ausgeschaltet", "kommt|kommen|bekommt|abgeschaltet|ausgeschaltet|eingestellt"], "kunde", { nur: ["master"], frage: true }],
  ["qm-f14", [`${WER}|was|etwas`, "gemeldet", "draussen|baustelle|baustellen|heute"], `krank|sich|angemeldet|${PERSON}`, { nur: ["qm"], frage: true }],
  ["koo-f21", [`${WER}|was|etwas`, "gemeldet", "draussen|baustelle|baustellen"], `krank|sich|angemeldet|${PERSON}`, { frage: true }],
  // Qualität
  ["qm-f15", ["kontrollieren|kontrolliert|kontrollen|kontrolle", "wo|welche|baustellen?", "nicht|fehlt|fehlen|noch"], "fuhrerschein|wirksamkeit|fuhrerscheine", { nur: ["qm", "chefin", "master"] }],
  ["qm-f9", ["audit", "wann|termin|datum"], "letzte[ns]?|war"],
  ["qm-f20", ["baustelle|baustellen", "schlecht\\w*|schlimm\\w*"], "marge|wetter|geld", { nur: ["qm"] }],
  // Projekte, Kunden, Geld
  ["ln-f7", ["lns?|leistungsnachweise?n?", "gepruft|prufen|tisch|zu prufen", "keiner|nicht|noch|offen|liegt"], "bezahlt|rechnung|ich|wurde|wurden|letzte\\w*|gestern", { nur: ["lnb", "chefin", "master"] }],
  ["ln-f2", ["rot|abgelehnt", "warum|wieso|weshalb"], "auto|wagen|person|projekt", { nur: ["lnb"] }],
  ["ln-f9", ["lns?|leistungsnachweise?|unterschreiber|unterzeichner", "unterschrieben|unterschrift|unterschreiber|unterzeichner|unterschreibt", `kunden?|${ORT}|${KUNDE}`], "rechnung|vertrag", { nur: ["lnb", "chefin", "master", "teamleiter"] }],
  ["ln-f10", [PERSON, "eingereicht|abgegeben|geschickt|hochgeladen", `lns?|leistungsnachweise?|${ORT}`, FRAGT], `${SCHEIN}|antrag|beleg|urlaub`, { nur: ["lnb"], frage: true }],
  ["nb-f11", ["abgezeichnet|abgehakt|freigezeichnet", "was|welche|alles|wie ?viele?", "wir|ich|heute"], PERSON, { nur: ["lnb"] }],
  ["pro-f3", ["soll|stunden|sollstunden", "[ap] \\d{3,6}|9\\d{3}", "druber|uber|schaffen|schaff|schaffen wir|noch|alle|aufgebraucht|ist"], "rechnung|umsatz|marge", { nur: ["lnb", "teamleiter", "einsatzleiter", "projektmanager", "chefin"], statt: [/(^|\s)(?:die|der|das|bei|projekt)?\s*(9\d{3})\b/iu, "$1 A-$2"] }],
  ["wi-f1", ["[ap] \\d{3,6}|9\\d{3}", "bleibt|verdienen|verdient|marge|gewinn"], "stunden|soll", { nur: ["chefin", "projektmanager", "master"] }],
  ["wi-f35", ["dieses jahr|dies jahr|das jahr|2026", "letztes jahr|vorjahr|letztem jahr|2025", "druber|uber|besser|mehr|drunter|schlechter"], `krank\\w*|kosten|stunden|sprit|urlaub|${PERSON}`, { nur: ["chefin", "statistiker"], satz: "Umsatz dieses Jahr gegen letztes Jahr" }],
  ["lohn-f30", ["lohnen|lohne|gehalter|gehaltern", "raus|auszahlen|uberweisen|zahlen|geht"], PERSON, { nur: ["chefin", "lohn"] }],
  ["wi-f11", ["nicht|noch nicht", "abgerechnet|berechnet|in rechnung"], `${PERSON}|lohn`, { frage: true }],
  ["pro-f13", ["sicherungsplan|sipla|betra", "gibt|haben|freigegeben|da|vorhanden|fehlt"], "erstell|schreib", { frage: true }],
  ["plan-f47", [ORT, "laufts|lauft es|wie lauft|stand|lage|sieht es aus|steht es"], `kosten|umsatz|stunden|${PERSON}|ln|lns`],
  ["plan-f40", ["stunden", "(?:pro|je|nach) baustellen?|monat fur monat|je monat|pro monat"], "budget|kunde|kosten|umsatz|krank", { nur: ["statistiker", "chefin", "einsatzleiter"] }],
  ["pro-f3", ["projekte?n?|auftrage?n?", "ruder|uber (?:dem )?soll|uberzogen|uberschritten"], ""],
  ["pro-f20", ["wie lange?|bis wann|wann", "dauert|lauft|geht|fertig|vorbei|beendet", ORT, "baustelle|einsatz|noch|nochmal"], `${PERSON}|schicht|pause|lohn|fahrt|urlaub|krank`],
  ["plan-f14", [ORT, "adresse|anschrift"], `${PERSON}|unterkunft|haus|pension|kunde`, { frage: true }],
  ["pro-f8", ["angebote?", "antwort|zusage|absage|ruckmeldung|draussen|raus|verschickt|liegt|liegts"], "schreib|erstell|neues|schick"],
  ["pro-f7", [KUNDE, "geplant|eingeplant|ansteht|vor"], "rechnung|stunden|mahnung"],
  ["wi-f10", [KUNDE, "limit|zahlungsziel|zahlungsmassig|kreditlimit"], ""],
  ["pro-f20", ["projekt\\w*|auftrag", "luft|spielraum|puffer", "stunden|stundenmassig|budget|noch"], "welche|resturlaub"],
  ["pro-f20", ["[ap] \\d{3,6}|9\\d{3}", "wann", "fertig|zu ende|ende|abgeschlossen|frist"], "", { statt: [/(^|\s)(?:die|der|das|projekt)?\s*(9\d{3})\b/iu, "$1P-$2"] }],
  // Fuhrpark, Fahrten
  ["fz-f4", ["fuhrerschein|fuhrerscheine|fuhrerscheinen|lappen", "lauft|laufen|ablauf\\w*|geht|kaputt|verlangern|ablaufen"], "", { vor: true }],
  ["fz-f6", [AUTO, "fahrer|fahrerin", `${TAG}|haben|wer`], "ohne|protokoll"],
  ["fz-f6", ["womit|mit welche[mn]", "fahren|fahrt|kommen"], "nach", { nur: ["fuhrpark", "einsatzleiter", "chefin", "master"] }],
  ["fz-f6", ["welches (?:auto|fahrzeug)|welche autos|welchen (?:wagen|bus)", "haben|bekommen|kriegen|fahren|nehmen"], "frei|werkstatt|tuv|kosten|kostet", { frage: true }],
  ["fz-f7", ["fuhrpark", "offen|ansteht|termine|anliegt"], "rechnung"],
  ["fz-f23", [AUTO, "zuletzt|vorher|davor|als letzter?", "gehabt|hatte|gefahren|fuhr"], "", { vor: true }],
  ["fz-f6", ["schlussel|schlussels", AUTO, "wer|hat"], "ersatzschlussel|nachmachen", { vor: true }],
  ["fz-f13", ["werkstatt|reparatur|reparaturen", "kostet|kosten|gekostet|bezahlt|ausgegeben"], `voranschlag|${AUTO}`],
  ["fz-f4", [PERSON, "darf|durfte", "fahren|bus|kombi|auto|wagen"], "heute|morgen|urlaub"],
  ["fz-f8", [AUTO, "wo", "steht|parkt|abgestellt"], "wer"],
  ["fg-f21", ["zwei|2|mehrere", "selben|gleichen|demselben", "auto|wagen|bus|fahrzeug"], "zimmer|bett"],
  ["fg-f1", ["fahrt|fahren", TAG, "jemand|einer|irgendwer|uberhaupt"], `urlaub|krank|nicht|${AUTO}|${PERSON}`, { nur: ["fahrgemeinschaft"] }],
  ["fuel-f4", ["sprit|diesel|tanken|kraftstoff|benzin", "ausgegeben|gekostet|schluckt|schlucken|verbraucht|verbrauchen", "woche|monat|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|jahr"], `${PERSON}|${AUTO}|vergleich|mehr|weniger|meisten`],
  // Unterkunft, Material
  ["unt-f2", ["betten?|schlafplatze", "genug|genugend|ausreichend|reichen|reicht"], "trag|buch", { frage: true }],
  ["mat-f20", ["\\w*bagger|mietgerate?|gemietete?s?|mietvertrag|\\w*buhne|\\w*stapler|gerate?", "zuruck|zuruckgeben|vermieter|vertrag|kostet|wie lange|bis wann|preis|lauft|miete"], "wohnung|haus|unterkunft|zimmer|bett|kaution|heizung|bescheid|lager", { nur: ["material", "projektmanager", "teamleiter", "einsatzleiter", "chefin", "master", "lnb"] }],
  ["mat-f8", ["wie ?viele?|wieviele?|welche|einer|jemand|was|etwas", "kaputt|defekt|defekte|verloren|verlust"], `${AUTO}|auto|wagen|heizung`, { nur: ["material"] }],
  ["koo-f7", ["wann|nachste mal|termin", "pruf\\w*|gepruft|prufung", "\\w*gerate?|\\w*lampen?|leitern?"], "ln|rechnung|beleg", { nur: ["material"], dazu: "geraetepruefung" }],
  ["koo-f7", ["gezahlt|zahlt|inventur", "wann|zuletzt|letzte"], "stunden|geld", { nur: ["material"], dazu: "inventur" }],
  ["mat-f25", ["bestellungen", "offene?n?|uberfallig\\w*|verspatet\\w*"], "kleidung"],
  ["mat-f4", [PERSON, "liste|alles|was", "zu hause|hat|bekommen"], `aufgabe|aufgaben|${SCHEIN}|schulung|schulungen|stunden|gesagt|geschrieben|urlaub`, { nur: ["material"] }],
  ["mat-f9", ["reicht|reichen|langt|genug", "bis|fur|noch"], "geld|leute|stunden|betten|zeit", { nur: ["material"] }],
  ["unt-f2", [HAUS, "betten?|zimmer|platze?", "leere?|freie?n?|unbelegte?|ubrig"], "trag|buch", { frage: true }],
  ["unt-f3", [PERSON, "zimmer|bett|unterkunft|haus|wohnung", "raus|ausgezogen|abgereist|weg", FRAGT], "trag|schick", { frage: true }],
  ["mat-f25", ["bestellung|bestellt|bestellte", "gekommen|angekommen|geliefert|eingetroffen|da", FRAGT], "stiefel fur", { frage: true }],
  // S5 25.12 (Z0, A-COTE-161) : das Lager und die Tankbelege, wie man sie am Telefon sagt
  ["mat-f25", ["warten|wartet|offen|ausstehend\\w*", "bestellungen|bestellung"], `kleidung|rechnung\\w*|${PERSON}`, { nur: ["material"], vor: true }],
  ["mat-f25", ["^ (?:sind|ist|wurden|haben wir)\\b", GERAET, "bestellt|nachbestellt|unterwegs"], PERSON, { nur: ["material"], frage: true, vor: true }],
  ["mat-f4", ["wer", "hat|haben", GERAET], `kaputt|defekt|verloren|bestellt|gemeldet|gebucht|letzte|zuletzt|${PERSON}`, { nur: ["material"] }],
  ["mat-f9", ["gibt es|haben wir|ist noch|sind noch|hat es", "batterien?|akkus?|ersatzakkus?"], `auto|wagen|bestellt|${PERSON}`, { nur: ["material"] }],
  ["mat-f9", ["brauch|brauche|brauchen|benotige", GERAET, "sind (?:die|sie|so viele|welche) (?:noch )?da|haben wir (?:die|so viele|genug|noch)|ist das da|reicht das|reichen die"], "", { nur: ["material"], frage: true, vor: true, dazu: "#menge" }],
  ["mat-f9", ["ersatz|ersatzgerat", GERAET], `${AUTO}|bestell`, { nur: ["material"], frage: true, vor: true, dazu: "#ersatz" }],
  ["fuel-f20", ["zweimal|2 mal|zwei mal|doppelt|mehrmals", "getankt|vollgetankt|tankung|tankungen"], "verdachtig\\w*|auffallig\\w*", { nur: TANKEN, vor: true, dazu: "#doppelt" }],   // « … oder sonst was Verdächtiges » : die ganze Prüfung (fuel-f5) ; ein « Nein, nie zweimal » verschwieg die auffällige Anfrage
  ["fuel-f20", ["summe|zusammen|insgesamt|gesamt", "diesel|sprit|kraftstoff|benzin|getankt|tanken|tankkosten", AUTOWORT], "liter|verbrauch", { nur: TANKEN, vor: true }],
  ...ALLTAG_ZEILEN, ...MODUL_ZEILEN.filter((z) => !(z[3] && z[3].zuerst)),
].map(zeile), EIGENE = [...HAUS_ZEILEN, ...LEITUNG_ZEILEN].map(zeile);
function zeile([id, muss, nie, o = {}]) { return { id, muss: muss.map(re), nie: nie ? re(nie) : null, ...o }; }
/** Der Satz wird ohne Umlaute gelesen : ein Wort der Zeile auch (S1 26.12 : « aufgehört », « gekündigt », « für » trafen nie). */
function re(q0) { const q = q0.replace(/[äöüß]/gu, (c) => ({ ä: "a", ö: "o", ü: "u" })[c] || "ss"); return /^\^|\\b/.test(q) ? new RegExp(q) : new RegExp(` (?:${q}) `); }

/** Das Büro mischt englische Wörter hinein (« staffing gaps », « overdue invoices kunde drei »). Nur in einem Satz, der sonst deutsch ist ; ein ganzer englischer Satz geht seinen eigenen Weg. */
const DENGLISCH = Object.entries({ "staffing gaps?": "offene Posten", "open positions?": "offene Posten", "double[- ]booked": "doppelt eingeplant", "overdue": "überfällige", "invoices": "Rechnungen", "invoice": "Rechnung", "billed|invoiced": "abgerechnet", "orders": "Aufträge", "changed": "geändert", "booked": "eingeplant", "incidents?": "Unfall", "reports?": "Bericht", "rental": "Miete", "deadline": "Frist", "shifts": "Schichten", "shift": "Schicht", "schedule": "Plan", "staff": "Leute", "pending": "offen", "approved": "genehmigt", "missing": "fehlt", "expenses": "Spesen", "revenue": "Umsatz", "overtime": "Überstunden", "quotes?": "Angebot", "supplier": "Lieferant", "delivered": "geliefert", "headcount": "Zahl der Mitarbeiter", "sick": "krank", "available": "frei", "clients?": "Kunde", "gaps?": "Lücken" }).map(([w, d]) => [new RegExp(`\\b(?:${w})\\b`, "giu"), d]);
const DEUTSCH = /(?:^|\s)(?:der|die|das|den|dem|ist|sind|hat|haben|wer|was|wann|wo|wie|welche\w*|noch|nicht|von|vom|bei|am|im|für|und|gibt|schon|kunde|diese|nächste|letzte)(?=\s|[,.?!]|$)/iu, ENGLISCH = /(?:^|\s)(?:the|who|what|which|when|where|is|are|has|have|does|how|for|of)(?=\s)/iu;
const denglisch = (t) => (DEUTSCH.test(t) && !ENGLISCH.test(t) ? ersetzeAlle(DENGLISCH, t) : t);
/** « Es tut mir leid, dass ich so spät noch frage, aber … », « Morgen Wily, … » : Höflichkeit und Gruß sind keine Zeit und kein Auftrag. */
const HOEFLICH = [/^\s*(?:guten\s+)?(?:morgen|moin|morjen|abend|tag|servus|hallo|hey)[,!]?\s+(?:wily|josan)\b[,!:.]*\s+(?=\S+\s+\S)/iu, /^\s*(?:es tut mir leid|tut mir leid|entschuldig\p{L}*|verzeih\p{L}*|sorry|pardon)(?=[\s,])[^?]*?,\s*(?:aber\s+)?(?=(?:wer|was|wann|wo|wie|welche\p{L}*|ist|sind|hat|haben|gibt|kann|können|darf|muss|bis|ab|warum)\s)/iu, /^\s*(?:mir ist (?:gerade )?entfallen|ich (?:bin|bin mir) (?:gerade )?nicht sicher|der kunde möchte es genau wissen|ich weiß es nicht mehr)\s*,\s*(?=\S+\s+\S)/iu];
const TAUSCH = [[/(^|\s)(kombi|bus|kastenwagen|kleinwagen|transporter|sprinter|pritsche)\s+(?:\d{1,3}|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)[\s,]+(?:äh+m?[\s,]+)?(?:nein|nee|ne|quatsch|äh+m?)[\s,]+(?:(?:der|den|dem)\s+)?(\d{1,3}|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)(?![\p{L}\d.:]|\s*(?:uhr|euro|€|km|liter|stunden|tage))/giu, "$1$2 $3"], [/^.*?\b(?:von|in|für|bei)\s+(\S+(?:\s\S+)?)\s+und\s+vergleich\p{L}*\s+(?:sie|das|die|ihn|es)\s+(?:dann\s+|danach\s+)?mit\s+(?=\S)/iu, "Vergleiche $1 mit "], [/\bwär(?:e|en)?\b(?=.*\b(?:frei|verfügbar)\b)/giu, "ist"], [/\b(?:des|dit|dat|det|dös)\s+(jahr|monat|woche)\b/giu, (g, w) => `${/woche/iu.test(w) ? "diese" : /monat/iu.test(w) ? "diesen" : "dieses"} ${w}`], [/\b(?:seinen|ihren|den)\s+letzten\s+freien\s+tag\b/giu, "zuletzt frei"], [/\b(quartal)\b(.*)\b((?:zum|dem|mit dem|gegen das)\s+(?:ersten|zweiten|dritten|vierten))(?!\s+quartal)(?=$|[\s?.!,])/giu, "$1$2$3 Quartal"], [/\b(?:dieses|das) jahr mehr als (?:fünf ?und ?zwanzig|25)\b/giu, "dieses Jahr mehr Umsatz als 2025"], [/\bzwischen (?:de[nr]?|die|da) jahr(?:e[nr]?)?(?![\p{L}])/giu, "zwischen den Jahren"], [/\bzwischen den tagen\b/giu, "zwischen den Jahren"], [/\btop (zwei|drei|vier|fünf|zehn)\b/giu, (_, z) => `top ${{ zwei: 2, drei: 3, vier: 4, "fünf": 5, zehn: 10 }[z.toLowerCase()]}`], [/\btop (\d+) kunde\b/giu, "top $1 Kunden"]];
/** « die Modellinger », « im Tunnel » : die Baustelle, wenn es nur eine so gibt. */
function ortKlar(t, woerter) {
  const l = ((woerter || {}).baustellen || []).map(String).filter(Boolean), wort = (n) => n.split(/\s+/u)[0]; if (!l.length) return t;
  let neu = t; for (const n of l) { const w = wort(n), arten = [w.replace(/en$/iu, ""), w.replace(/stadt$/iu, "städt"), w, w.replace(/hausen$/iu, "häus")].map((x) => `${x}ern?`); if (w.length > 4 && l.filter((x) => wort(x) === w).length === 1) neu = neu.replace(new RegExp(`(^|\\s)(?:die|den|der)\\s+(?:${arten.map((x) => x.replace(/[.*+^${}()|[\]\\]/gu, "\\$&")).join("|")})(?![\\p{L}-])`, "iu"), (g, v) => `${v}die Leute in ${n}`); }
  const tunnel = l.filter((n) => /\stunnel$/iu.test(n)); return tunnel.length === 1 && !l.some((n) => neu.toLowerCase().includes(wort(n).toLowerCase())) ? neu.replace(/(^|\s)(im|den|dem|zum|am)\s+tunnel(?![\p{L}])/iu, (g, v, p) => `${v}${/^(?:im|am)$/iu.test(p) ? "in " : /^zum$/iu.test(p) ? "nach " : ""}${tunnel[0]}`) : neu;
}
/** S1 25.12 : « vom 01.01. bis 24.12.2026 » : das Jahr am Ende gilt für beide Tage ; sonst las die App Januar 2027. Der Anfang liegt nie nach dem Ende. */
const jahrDazu = (text) => String(text == null ? "" : text).replace(/(\b\d{1,2})\.(\d{1,2})\.(\s*(?:bis(?:\s+zum)?|–|-)\s*)(\d{1,2})\.(\d{1,2})\.(20\d{2})/giu, (g, t, m, bis, t2, m2, j) => `${t}.${m}.${+m > +m2 || (+m === +m2 && +t > +t2) ? +j - 1 : j}${bis}${t2}.${m2}.${j}`);
/** Dialekt, Verbesserung, Höflichkeit, englische Wörter : danach steht der Satz so da, wie ihn die Leser kennen. */
/** « bei Übung Zwei » : das Projekt heißt « Projekt Übung Zwei ». Nur ein Name aus mehreren Wörtern, der keine Baustelle und keine Person ist, und nur, wenn « Projekt » fehlt. */
function projektKlar(t, woerter) {
  const w = woerter || {}, andere = new Set([...(w.baustellen || []), ...(w.personen || []), ...(w.kunden || []), ...(w.haeuser || [])].map((n) => flach(n).trim()));
  for (const p of w.projekte || []) { const kern = String(p).replace(/^projekt\s+/iu, "").trim(); if (!/\s/u.test(kern) || andere.has(flach(kern).trim())) continue; const re = new RegExp(`(^|[^\\p{L}])(projekt\\s+)?(${kern.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/\s+/gu, "\\s+")})(?![\\p{L}\\p{N}])`, "iu"), m = re.exec(t); if (m && !m[2]) return t.replace(re, (g, v) => `${v}Projekt ${kern}`); }
  return t;
}
export const geglaettet = (text, woerter = null) => merk("glatt", [text, woerter], () => projektKlar(geglaettetOrt(text, woerter), woerter));
const geglaettetOrt = (text, woerter = null) => ortKlar(ersetzeAlle(TAUSCH, denglisch(verbessert(HOEFLICH.reduce((t, r) => t.replace(r, ""), mundart(jahrDazu(text), woerter))))), woerter);

const teile = (l) => new Set((l || []).flatMap((n) => flach(n).trim().split(" ")).filter((w) => w.length > 2 && !/^\d+$/.test(w)));
/** « von übungsblick zur baustelle » : das eigene Wort eines Hauses reicht ; ein Wort, das auch Person, Baustelle oder Kunde ist, nicht. */
const HAUS_ART = /^(?:haus|pension|hotel|wohnung|gasthof|ferienwohnung|unterkunft|zimmer|apartment|appartement|probe|modell|bahnhof)$/, hausTeil = (w, f) => { const sonst = new Set([...teile(w.personen), ...teile(w.baustellen), ...teile(w.kunden)]); return [...teile(w.haeuser)].some((x) => x.length > 5 && !HAUS_ART.test(x) && !sonst.has(x) && f.includes(` ${x} `)); };
/** Der flache Satz ; wer, welcher Kunde und welches Haus darin stehen, steht als Zeichen am Ende. Ein Wort aus dem Namen eines Hauses (« Pension Probe ») ist keine Person. */
function zeichen(text, woerter) {
  let f = flach(text); const w = woerter || {}, ganz = (l) => (l || []).some((n) => { const k = flach(n); return k.trim().length > 3 && f.includes(k); });
  const haus = ganz(w.haeuser), kunde = ganz(w.kunden) || (w.kunden || []).some((n) => /^kunde /i.test(n) && f.includes(flach(n).replace(" kunde ", " kunden "))), weg = new Set([...(haus ? teile(w.haeuser) : []), ...teile(w.baustellen), ...(kunde ? teile(w.kunden) : [])]);
  const leute = teile(w.personen), da = new Set(f.trim().split(" ").map((x) => (leute.has(x) ? x : x.endsWith("s") && leute.has(x.slice(0, -1)) ? x.slice(0, -1) : "")).filter((x) => x && !weg.has(x)));
  const wen = (w.personen || []).filter((n) => flach(n).trim().split(" ").some((x) => da.has(x)));
  if (/\?/.test(String(text))) f += "? "; if (wen.length) f += `${PERSON} `; if (da.size > 1 && wen.length > 1) f += "PERSON2 "; if (kunde) f += `${KUNDE} `; if (haus || hausTeil(w, f)) f += `${HAUS} `; if ([...teile(w.baustellen)].some((x) => x.length > 4 && !/^(?:bahnhof|strecke|tunnel|gleis|brucke|baustelle)$/.test(x) && f.includes(` ${x} `))) f += `${ORT} `;
  return f;
}
const passt = (z, f, g) => z.muss.every((r) => kannPassen(r, g) && r.test(f)) && !(z.nie && kannPassen(z.nie, g) && z.nie.test(f));
/** → « ⇢Frage Satz » oder null. */
export function freieFrage(text, woerter = null, drole = null, nurVor = false) {
  const t = String(text == null ? "" : text).trim(); if (!drole || t.length < 6 || t.length > 260 || t.startsWith("⇢")) return null;
  const f = zeichen(t, woerter), g = satzAnfang(f), z = ZEILEN.find((x) => (!nurVor || x.vor) && (!x.nur || x.nur.includes(drole)) && passt(x, f, g)); if (!z) return null;
  if (z.satz) return z.satz;
  return `⇢${z.id} ${z.dazu ? `${z.dazu} ` : ""}${z.statt ? t.replace(z.statt[0], z.statt[1]).replace(/\s+/g, " ").trim() : t}`;
}
const ROH = new Map();
/** Der Satz der Person zu « ⇢Frage Satz » : die Leser prüfen darin Fürwörter und Reihenfolge ; ohne ihn lasen sie den Namen der Frage mit. */
export const rohVon = (t) => ROH.get(t) || t;
/** A5 25.12 : die Zeilen eines Profils (freieSaetzeHaus1225.js) gehen dort vor allen anderen. → « ⇢Frage Satz » oder null. */
export function eigeneFrage(text, woerter = null, drole = null) {
  const t = String(text == null ? "" : text).trim(); if (!drole || t.length < 6 || t.length > 260 || t.startsWith("⇢")) return null;
  if (BEFIEHLT.test(t) && !DOCH_FRAGE.test(t)) return null;   // « Tausch das Auto der Fahrt … gegen den Kombi 4 » ist ein Auftrag, auch mit allen Wörtern einer Frage
  const l = EIGENE.filter((x) => !x.nur || x.nur.includes(drole)), f = l.length ? zeichen(t, woerter) : "", g = satzAnfang(f), z = l.find((x) => passt(x, f, g)); if (!z) return null;
  const kern = z.statt ? t.replace(z.statt[0], z.statt[1]) : t, e = `⇢${z.id} ${z.vorn ? `${z.vorn} ` : ""}${kern.replace(/[?!.\s]*$/u, "").replace(/\s+/g, " ")}${z.rest ? ` ${z.rest}` : ""}`; if (ROH.size > 60) ROH.clear(); ROH.set(e, kern); return e;
}
/** Diese Sätze klingen für den Leser der Aufträge wie einer (« bestellung … gekommen oder nicht » bestellte nach) : sie fragen nur. Ohne die Namen gelesen : jedes Wort darf der Name sein. */
/** « Ändere die Telefonnummer von … auf … » trug alle Wörter einer Frage und verlor seine Karte : ein Befehl am Anfang bleibt ein Befehl. */
const BEFIEHLT = /^\s*(?:bitte\s+)?(?:änder|trag|setz|lösch|streich|stornier|korrigier|berichtig|erfass|buch|weise?\s|verschieb|verleg|verlänger|kündig|melde?\s|notier|genehmig|lehn|bestell|sperr|plane?\s|nimm|entfern|gib\s(?!mir|uns|es)|mach\s(?!mir|uns)|übernimm|vertag|brich\s|hak\s|lege?\s|erstell|eröffne|stell\s|bereite?\s|teile?\s|fordere?\s|markier|öffne|schließ|speicher|häng|löse?\s|heb\s|zieh\s|zahl\s|rechne\s(?!mir|uns)|zähle?\s+im\s+lohn|kläre?\s|verlang|beantrag\s|schick\s(?!mir|uns)|schreib\s|erinner|tausch|wechsel)[^?]*$/iu, DOCH_FRAGE = /(?:^|[^\p{L}])(?:ob|oder|wer|wie|wann|wo|warum|welche[rnms]?|wieso|liste|übersicht|(?:auswertung|aufstellung)\s+(?:pro|je|nach))(?![\p{L}])/iu;
export const istFreieFrage = (text) => { if (/^\s*(?:der|die|das)\s[^?]*\s(?:ist|sind)\s+(?:jetzt\s+|wieder\s+)?(?:repariert|behoben|gerichtet|ersetzt|ausgetauscht|geflickt|erledigt)\s*[.!]*$/iu.test(String(text || ""))) return false;   /* « Der Kratzer an Kombi 4 ist repariert » : eine Meldung, keine Frage */ if (/^\s*(?:bitte\s+)?frag(?:e|t)?\s+\p{Lu}[^:?]{3,}:\s+\S/u.test(String(text || "").replace(/^\s*frag/iu, "frag")) || /^\s*(?:bitte\s+)?frage?\s+(?:mal\s+|bitte\s+)*(?:den|die|das|beim?)\s+\p{L}+(?:\s+\p{L}+)?\s*,?\s+(?:ob|wann|wie|wer|was|wo|warum|welche\p{L}*)\s/iu.test(String(text || ""))) return false;   /* « Frag Arvid Brachfeld zur Abweichung in …: Wer hat abgesperrt? » : die Frage geht an die Person */ if (BEFIEHLT.test(String(text || "")) && !DOCH_FRAGE.test(String(text))) return false; if (/^\s*(?:bitte\s+)?(?:sag|teil)e?\s+(?:allen|den)\s+(?:\p{L}+\s+)?(?:mitfahrern?|fahrern?|leuten)(?!\p{L})/iu.test(String(text || ""))) return false;   /* « Sag allen Mitfahrern …, wann sie abgeholt werden » : eine Nachricht */ const f = `${zeichen(geglaettet(text), null)}${PERSON} `; return [...ZEILEN, ...EIGENE].some((z) => z.frage && z.muss.every((r) => r.test(f)) && !(z.nie && z.nie.test(f.replace(PERSON, "")))); };

const TAGNAME = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|heute|morgen|übermorgen|gestern", MONATE = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember", NEIN = "(?:ne+|nein|nö|nee|äh+|ah na|na|quatsch|falsch|sorry|halt|moment|stopp|warte|wart|besser|lieber|sagen wir|ich mein(?:e|te)?|ich korrigiere|das heißt nein|oder lass es|oder ne(?:in)?)";
const WAGENNR = "(?:kastenwagen|kleinwagen|kombi|bus|transporter|sprinter)\\s+\\d{1,3}", TAGNR = "\\d{1,2}\\.(?!\\d)(?:\\s?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember))?";
const BESSER = [TAGNAME, MONATE, WAGENNR, TAGNR, "\\d{1,2}\\.\\d{1,2}\\.(?:20\\d{2})?"].map((l) => new RegExp(`\\b(${l})(?![\\p{L}\\d])((?:(?!\\b(?:${l})(?![\\p{L}\\d]))[^,.?!]){0,30}?)[,.]?\\s+(?:${NEIN}[,.]?\\s+)+(?:(?:warte|quatsch|doch|nicht|am|den|im|vom|der|die|dem|das|oder|ich mein(?:e|te)?)[,.]?\\s+)*(${l})(?![\\p{L}\\d])(?:,?\\s+(?:mein(?:e|te)? ich|natürlich|sein))?`, "giu"));
/** Wer sich verbessert, meint das Letzte : « am Montag draußen, ne, Dienstag mein ich » → « am Dienstag draußen » ; auch Fahrzeuge und Tage (« am 12. Januar, ne wart, am 13. »). */
const ORDNUNG = "ersten zweiten dritten vierten fünften sechsten siebten achten neunten zehnten elften zwölften dreizehnten vierzehnten fünfzehnten sechzehnten siebzehnten achtzehnten neunzehnten zwanzigsten einundzwanzigsten zweiundzwanzigsten dreiundzwanzigsten vierundzwanzigsten fünfundzwanzigsten sechsundzwanzigsten siebenundzwanzigsten achtundzwanzigsten neunundzwanzigsten dreißigsten einunddreißigsten".split(" ");
/** « am zweiten Januar Urlaub, nee am vierten » : als Zahl ist es derselbe Tag. Ohne einen Monat im Satz (« am ersten Feiertag ») bleibt das Wort. */
const ORD_KURZ = ORDNUNG.map((w) => w.slice(0, -1)), ORD_LOSE = new RegExp(`(^|\\s)(?:(an)\\s+(${ORD_KURZ.join("|")})[nr]?|(am|ab|bis|seit|zum|vom|den)\\s+(${ORD_KURZ.join("|")})r?)\\s+(?=(?:${MONATE})(?![\\p{L}]))`, "giu");
const ORD_NACKT = new RegExp(`(,\\s*)(${ORD_KURZ.join("|")})[rn]?\\s+(?=(?:${MONATE})(?![\\p{L}]))`, "giu");   // « zur Unterweisung ein, achter Januar »
const tagWorte = (t0) => { const t = String(t0).replace(ORD_NACKT, (g, v, o) => `${v}am ${ORD_KURZ.indexOf(o.toLowerCase()) + 1}. `).replace(ORD_LOSE, (g, v, an, o1, w, o2) => `${v}${an ? "am" : w} ${ORD_KURZ.indexOf((o1 || o2).toLowerCase()) + 1}. `); return tagWorteStreng(t); };   // A5 25.12 : « ab vierte januar », « an erste januar »
const tagWorteStreng = (t) => (new RegExp(`\\b(?:am|vom|zum|den)\\s+(?:${ORDNUNG.join("|")})\\s+(?:${MONATE})(?![\\p{L}])`, "iu").test(t) ? t.replace(new RegExp(`\\b(am|vom|zum|den)\\s+(${ORDNUNG.join("|")})(?![\\p{L}])(?!\\s+(?!(?:${MONATE})(?![\\p{L}]))\\p{Lu})`, "giu"), (g, v, w) => `${v} ${ORDNUNG.indexOf(w.toLowerCase()) + 1}.`) : t);
export const verbessert = (text) => BESSER.reduce((t, r) => t.replace(r, (g, a, mitte, b) => `${/^\d{1,2}\.$/u.test(b) && /\p{L}/u.test(a) ? `${b} ${a.replace(/^\d{1,2}\.\s?/u, "")}` : b}${mitte}`), tagWorte(String(text == null ? "" : text))).replace(/,?\s*\bnicht\s+(?:der|die|das|den)\s+(?:von|vom|am)\s+[^,]{2,20},\s*sondern\s+(?:der|die|das|den)\s+(?=von|vom|am)/giu, " ");
anlauf([ZEILEN, HOEFLICH, TAUSCH, BESSER, DENGLISCH]);   // Z2 26.12 : in Ruhe vorbereitet, nicht erst beim ersten Satz (anlauf1226.js)
