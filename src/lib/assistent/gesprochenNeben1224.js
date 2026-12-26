// JOSAN · DIE ANTWORTEN NEBEN DER FRAGE (S1, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
// Ordre du Chef : « zéro faux, zéro pas compris ». Chaque phrase d'ici avait une réponse juste en soi, mais à une AUTRE question (542 phrases lues dans l'app montée). Lues les premières, avant la langue des sept profils :
// la règle prend la phrase entière et nomme la question exacte. Ce qui n'avait pas encore de lecteur est dans wissen/fragen/leser/neben1224.js.
import { kannPassen, satzAnfang } from "./anfang1226.js"; import { anlauf } from "./anlauf1226.js"; import { normalisieren } from "./lesehilfe.js";
import { berlinTag, berlinTagPlus, isoWeek } from "../dates.js";
const Z = (id, rest = "") => `⇢${id} ${rest}`;
const MON = "(?:jan(?:uar)?|feb(?:ruar)?|märz|apr(?:il)?|mai|juni?|juli?|aug(?:ust)?|sept?(?:ember)?|okt(?:ober)?|nov(?:ember)?|dez(?:ember)?)(?: 20\\d\\d)?";
const T = `((?: (?:heute|morgen|übermorgen|gestern|gerade|jetzt|diese woche|nächste woche|letzte woche|diesen monat|nächsten monat|letzten monat|im ${MON}|in kw ?\\d+|kw ?\\d+|am \\S+|(?:für|in der) (?:diese|nächste|letzte|dieser|nächsten|letzten) woche|dieses jahr|bisher))?)`;
const LEUTE = "(?:leute|mitarbeiter|personen|kollegen|mann)", LN = "(?:ln|lns|leistungsnachweise?|nachweise)", WER = `(?:wer|welcher mitarbeiter|welche ${LEUTE}|welche person)`, DA = "(?: noch| schon| gerade| denn| eigentlich| überhaupt| bisher| alles)*";
const KENNZ = "[a-zäöü]{1,3}[ -][a-zäöü]{1,2}[ -]?\\d{1,4}";
const R = (quelle, neu, nur = null, name = 0) => [new RegExp(`^(?:${quelle})$`, "i"), neu, nur, name];
const HAUS = "(?:haus|hotel|pension|wohnung|unterkunft|ferienwohnung)";
/** « diese Woche mit letzter Woche » : les deux numéros, le jour de Berlin. */
const zweiWochen = () => { const h = berlinTag(new Date()), kw = (iso) => isoWeek(new Date(`${iso}T12:00:00`)); return `Vergleiche KW ${kw(h)} mit KW ${kw(berlinTagPlus(h, -7))}`; };
const BUERO = [
  // Plan und Leute
  R(`(?:vergleiche|vergleich) (?:die |diese )woche mit (?:der )?(?:letzten?|letzter|vorigen?|voriger|vergangenen?) woche`, zweiWochen),
  R(`${WER} (?:hat|haben) (im ${MON})(?: noch)?(?: gar)? keinen? (?:einsatz|einsätze|schicht|schichten)`, "Welche Mitarbeiter haben $1 keine Schicht"),
  R(`${WER} (?:hat|haben|ist|sind)(?: sich)?${T}(?: neu| wieder)?${DA} krank(?: ?gemeldet| geworden)?`, Z("plan-f8", "krank$1")),
  R(`${WER} (?:ist|sind|war|waren) (?:schon )?am längsten (?:nicht|ohne) (?:eingeplant|im plan|im einsatz|schicht|einsatz)(?: gewesen)?`, Z("nb-f1")),
  R(`welche (?:schichten|einsätze) (?:haben|sind)${T}${DA} (?:keine|ohne) (?:uhrzeit|zeit|uhrzeiten)`, Z("frei-f2", "ohne uhrzeit$1")),
  R(`(?:wie lange|von wann bis wann) (?:geht|dauert|läuft|ist)${T} (?:die |unsere )?(?:schicht|arbeit|nachtschicht)${T}(?: (?:in|auf|bei) (?:der baustelle )?(.+?))?${T}`, Z("nb-f2", "$1$2$4 〔$3〕")),
  R(`(?:bis )?wann (?:ist|war|haben wir|geht|endet)(?: das| die| der| unsere)?${T} (?:schichtende|feierabend|schicht zu ende|schichtbeginn|arbeitsbeginn|ende der schicht)${T}(?: (?:in|auf|bei) (?:der baustelle )?(.+?))?${T}`, Z("nb-f2", "$1$2$4 〔$3〕")),
  R(`(?:wann|um wie viel uhr) (?:fangen|beginnen|starten|fängt|beginnt|startet|hören|endet|enden)${T}(?: wir| die schicht| die schichten| die arbeit| es)?${T}(?: an| auf| mit der arbeit)?(?: (?:in|auf|bei) (?:der baustelle )?(.+?))?${T}(?: an| auf)?`, Z("nb-f2", "$1$2$4 〔$3〕")),
  R(`wie viele (?:nachtschichten|nächte|nachteinsätze) (?:hat|hatte|macht|machte|arbeitet) (?!wir|ich)(.+?)${T}(?: gearbeitet| gemacht| gehabt| im plan)?`, Z("plan-f9", "〔$1〕$2"), null, 1),
  R(`${WER} (?:kann|darf|können|dürfen)(?: bei uns| alles)? (?:als |den |einen )?(büp|bahnübergangsposten|sipo|sicherungsposten|sakra|sicherungsaufsicht|sas|helfer|bahnerder|maschinenführer)(?: arbeiten| machen| sein| gehen| eingesetzt werden)?`, Z("pers-f14", "wer $1")),
  R(`${WER} (?:hat|haben|war|waren) noch (?:nie|nicht) (?:in|auf|bei) (?:der baustelle )?(.+?) (?:gearbeitet|gewesen|im einsatz|eingesetzt)`, Z("nb-f4", "〔$1〕")),
  R(`${WER} (?:ist|sind|arbeitet|steht)${T} in (?:meinem|unserem|dem) team`, "Wer arbeitet$1", ["teamleiter", "einsatzleiter", "chefin", "master"]),
  R(`${WER} (?:kommt|kommen|fehlt|fehlen|kann)${T} nicht(?: zur arbeit| zur schicht)?`, Z("plan-f8", "fehlt$1")),
  R(`wer ist(?: der| die)? (?:sakra|sicherungsaufsicht|sas)${T} (?:in|auf|bei) (?:der baustelle )?(.+?)${T}`, Z("plan-f23", "Sakra$1$3 〔$2〕")),
  R(`(?:welche |wie ist die |wie lautet die )?(?:telefonnummer|nummer|handynummer|telefon)(?: hat)? (?:der|vom|von dem|des|beim) (?:kunden?|ansprechpartners?)(?: von| in| auf| bei)? (.+)`, Z("plan-f15", "〔$1〕")),
  R(`ist (.+?) schon${T} (?:da|vor ort|angekommen|auf der baustelle|eingecheckt)`, Z("plan-f22", "〔$1〕$2"), ["einsatzleiter", "chefin", "master"], 1),
  // Fahrten
  R(`welche (?:fahrten (?:sind|gibt es|haben wir|stehen)|autos fahren)${T}(?: an| geplant| eingetragen)?`, Z("fg-f1", "$1")),
  R(`wie viele ${LEUTE} (?:sitzen|sind|fahren)${T} (?:im auto|bei|mit|im wagen)(?: von)? (.+?)${T}(?: mit| im auto)?`, Z("nb-f5", "〔$2〕$1$3"), null, 2),
  R(`(?:wie viele?|gibt es|ist|sind|hat)${T}${DA}(?: ein| einen)?(?: freie[rn]?)? (?:platz|plätze)(?: frei)?(?: gibt es| ist| sind| hat)?${T}${DA} (?:im|in dem|in|beim) (${KENNZ})${T}${DA}(?: frei| übrig)?`, Z("fg-f5", "$3$1$2$4")),
  R(`(?:ist|sind|gibt es|hat|haben)${T} (?:im|in dem|der|das|dem) (${KENNZ})${T}${DA}(?: ein| einen)?(?: freier| freien| freie)? (?:platz|plätze)${T}(?: frei| übrig)?`, Z("fg-f5", "$2$1$3$4")),
  R(`${WER} (?:ist|sind|war)${T}(?: wieder)? zu spät (?:losgefahren|abgefahren|gestartet)`, Z("koo-f7", "abfahrt")),
  R(`(?:welche|für wen|wem) (?:fahrt|fahrten|mitfahrt)?(?: )?(?:fehlt|fehlen)${DA}${T}(?: eine fahrt| die fahrt)?`, Z("fg-f2", "$1"), ["fahrgemeinschaft"]),
  R(`welche[rs]? (?:fahrgemeinschaft|fahrgemeinschaften|autos?|fahrt|fahrten|wagen) (?:ist|sind)${T}${DA} (?:voll|besetzt|ausgebucht)`, Z("fg-f5", "besetzt$1")),
  R(`(?:gibt es|haben wir)${T}(?: irgendwelche)? probleme (?:bei|mit) (?:den |einer )?(?:fahrten|autos|fahrgemeinschaften)${T}`, "Welche Autos haben Probleme", ["fahrgemeinschaft"]),
  // Kraftstoff
  R(`(?:was|welche (?:anfragen|tankanfragen)) habe ich${T}${DA} (?:genehmigt|freigegeben|bezahlt|ausgezahlt)`, Z("nb-f6", "$1"), ["kraftstoff"]),
  R(`welche (?:tankungen|tankanfragen|tankbelege) (?:sind|waren|haben|gibt es) (?:ohne|keine) (?:schicht|einsatz)`, Z("nb-f7"), ["kraftstoff", "chefin", "master"]),
  R(`wie viele (?:tankanfragen|kraftstoffanfragen|anfragen) (?:gab|gibt|hatten|haben|kamen|sind)(?: es| wir)?${T}(?: gekommen| gestellt| eingegangen)?`, Z("nb-f8", "$1"), ["kraftstoff", "chefin", "master", "teamleiter", "lohn", "qm"]),
  R(`${WER} (?:bekommt|kriegt|wartet auf|bekommen)${DA} (?:geld|auszahlung)(?: für)?(?: den| das)? ?(?:sprit|benzin|kraftstoff|diesel|tanken)?`, Z("fuel-f1", "auszahlung"), ["kraftstoff"]),
  R(`(?:welche (?:tank)?belege|welche tankbelege) (?:sind|wurden|gibt es)${DA} doppelt(?: eingereicht| abgegeben| vorhanden)?|gibt es doppelte (?:tank)?belege`, Z("nb-f9"), ["kraftstoff", "chefin", "master"]),
  // Leistungsnachweise
  R(`welche baustellen? (?:hat|haben) die meisten (?:offenen|fehlenden) ${LN}`, Z("nb-f10")),
  R(`(?:was|welche ${LN}|wie viele ${LN}) habe ich${T}${DA} geprüft`, Z("nb-f11", "$1"), ["lnb"]),
  R(`(?:welcher kunde|welche kunden|wer) (?:unterschreibt|unterschreiben)${DA} nicht`, Z("ln-f9")),
  R(`welche ${LN} (?:aus|von|der|in)(?: der)? (kw ?\\d+)(?: sind| haben wir)${DA} (?:fertig|da|komplett|geprüft|angenommen)|(?:ist|sind)(?: die)?(?: ${LN}(?: der| aus| von)?)? ?(kw ?\\d+)${DA} (?:komplett|vollständig|fertig|abgeschlossen)`, Z("ln-f11", "$1$2"), ["lnb", "chefin", "master"]),
  R(`(?:welche|wie viele) stunden stehen (?:im|auf dem|in dem) ${LN}(?: .+)?|(?:welche ${LN} |stimmen die ${LN} |passen die ${LN} )(?:stimmen |passen )?(?:nicht )?(?:mit dem plan|zum plan|mit den stunden)(?: nicht)?(?: überein)?`, Z("koo-f7", "lnstunden")),
  // Lohn und Personal
  R(`${WER} (?:hat|haben|hatte|hatten) (?:mehr als|über) (\\d{3}|[6-9]\\d) (?:stunden|std)(?: gearbeitet| gemacht)?`, Z("plan-f18", "mehr als $1 stunden diesen monat")),
  R(`(?:wessen lohn|welcher lohn|bei wem)(?: ist| hat sich)?(?: der lohn)? (?:gestiegen|höher geworden|erhöht)`, Z("lohn-f13", "vergleich mehr")),
  R(`(?:wessen lohn|welcher lohn|bei wem)(?: ist| hat sich)?(?: der lohn)? (?:gesunken|gefallen|niedriger geworden|weniger geworden)`, Z("lohn-f13", "vergleich weniger")),
  R(`wie viele (?:urlaubstage|tage urlaub) (?:hatte|hat|nahm) (.+?)(?: (?:dieses jahr|bisher|schon|in diesem jahr))*(?: genommen| gehabt| gemacht)?`, Z("pers-f5", "genommen 〔$1〕"), null, 1),
  
  // System
  R(`${WER} (?:ist|sind)${DA} (?:online|angemeldet|eingeloggt|in der app)${DA}`, Z("sys-f4", "online")),
  R(`(?:welche rolle|welche rollen|welches profil|welche profile|wer) (?:darf|dürfen|kann|können) (?:den |die |das )?(.+?) (?:schreiben|bearbeiten|ändern)`, Z("nb-f13", "$1"), ["master", "chefin"]),
  R(`(?:gibt es|haben wir|welche)(?: irgendwo)? doppelte (?:${LEUTE}|personalakten|akten)(?: gibt es| haben wir)?|(?:ist|sind) (?:jemand|${LEUTE}) doppelt(?: angelegt)?`, Z("sys-f5", "akten")),
  R(`welche (?:daten|angaben|informationen) fehlen${DA}(?: uns)?`, Z("nb-f14"), ["master", "chefin", "verwaltung"]),
  // Material
  R(`${WER} hat${DA} (?:material|geräte|werkzeug|sachen) von (?:uns|der firma)`, Z("mat-f11")),
  // Qualität
  R(`welche baustellen? (?:wurde|wurden|haben wir|ist|sind)(?: schon)? (?:lange|länger|am längsten) nicht(?: mehr)? (?:kontrolliert|geprüft|besucht|auditiert)(?: worden)?`, Z("koo-f7", "kontrolle"), ["qm", "chefin", "master"]),
  R(`wie lange (?:brauchen|benötigen) wir (?:für|bei) (?:eine|einer|die) abweichung(?:en)?`, Z("frei-f4", "wie lange dauert eine abweichung")),
  R(`${WER} (?:hat|haben|macht|machen) die meisten (?:abweichungen|fehler)`, "Wo passieren die meisten Fehler"),
  R(`(?:welche|was für) (?:lehren|erkenntnisse|erfahrungen) (?:haben wir|gibt es|wurden|stehen)(?: daraus| schon)?(?: gezogen| festgehalten| aufgeschrieben| gesammelt)?|was haben wir (?:daraus )?gelernt`, Z("nb-f16")),
  // Unterkunft
  R(`welche (?:unterkunft|unterkünfte|häuser|wohnungen|pension|pensionen) (?:ist|sind)${T}${DA} (?:voll|ausgebucht|komplett belegt|voll belegt)|welches haus ist${T}${DA} (?:voll|ausgebucht)`, Z("unt-f2", "voll$1$2")),
  R(`(?:wer ist|wie heißt)(?: der| die| unser)? (?:ansprechpartner(?:in)?|kontakt|vermieter(?:in)?)(?: von| für| in| bei| im)?(?: der| dem| das)? (${HAUS} .+)`, Z("unt-f13", "〔$1〕")),
  R(`wie viele (?:nächte|tage) (?:war|hat|schlief|wohnte|ist) (.+?)${T}(?: in)? (?:im|in der|in einem|in einer|auf) ?${HAUS}(?: geschlafen| gewohnt| gewesen| übernachtet)?`, Z("nb-f3", "〔$1〕$2"), null, 1),
  // Projekte
  R(`welche (?:projekte|aufträge) (?:sind|haben wir)${DA} (?:fertig|abgeschlossen|beendet|erledigt|zu ende)`, Z("nb-f17"), ["projektmanager", "chefin", "master"]),
];
const MA = [
  R(`(?:kann|darf|könnte) ich${T}(?: etwas| ein bisschen)? (?:früher|eher) (?:gehen|weg|los|heim|nach hause|aufhören|feierabend machen)(?: gehen)?`, Z("ma-f90", "frueher")),
  R(`(?:hat sich|gibt es|gab es)(?: an)?(?: etwas| was)?(?: an| in| bei)?(?: meinem| mein| im| der| eine| meine[rn]?)? ?(?:plan|wochenplan|schichtplan|dienstplan|planänderung|änderung|schicht|schichten)${T}(?: etwas| was)? ?(?:geändert|verändert|im plan|in meinem plan|am plan)?`, Z("ma-f30", "geaendert")),
  R(`(?:wurde|ist|wird|fällt)(?: meine| die| eine)? schicht${T}(?: meine)? (?:abgesagt|gestrichen|storniert|ausgefallen|aus)(?: worden)?|(?:wurde|ist) mir(?: eine)? schicht abgesagt(?: worden)?`, Z("ma-f30", "abgesagt$1")),
];
const flach = (t) => normalisieren(String(t || "").replace(/ß/g, "ss"));
const istMensch = (name, leute) => { const w = flach(name).split(/[^a-z0-9]+/).filter((k) => k.length >= 2 && !["herr", "herrn", "frau"].includes(k)); return w.length > 0 && leute.some((l) => { const t = flach(l).split(/[^a-z0-9]+/); return w.every((k) => t.includes(k) || (k.endsWith("s") && t.includes(k.slice(0, -1)))); }); };
/** La phrase entière → la question exacte, ou null (la suite de gesprochen.js lit comme avant). */
export function nebenFrage(text, woerter = null, drole = null) {
  const kern = String(text == null ? "" : text).trim().replace(/[?!.\s]+$/, "").replace(/\s+/g, " ").replace(/^(?:wily|josan)[,:]? /i, ""), leute = (woerter && woerter.personen) || [];
  if (!kern || kern.length > 160) return null; const vorn = satzAnfang(kern);
  for (const [re, neu, nur, name] of drole ? BUERO : MA) {
    if ((nur && !nur.includes(drole)) || !kannPassen(re, vorn)) continue; const m = re.exec(kern); if (!m) continue;
    if (name && !istMensch(m[name], leute) && !/^\p{Lu}[\p{L}-]+ \p{Lu}[\p{L}-]+$/u.test(m[name] || "")) continue;
    return (typeof neu === "function" ? neu() : neu.replace(/\$(\d)/g, (_, n) => m[+n] || "")).replace(/ ?〔〕/g, "").replace(/\s+/g, " ").trim();
  }
  return null;
}
anlauf(BUERO, "buero"); anlauf(MA, "ma");   // Z2 26.12 : in Ruhe vorbereitet, nicht erst beim ersten Satz (anlauf1226.js)
