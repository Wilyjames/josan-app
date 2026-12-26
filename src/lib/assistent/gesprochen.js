// ============================================================
//  JOSAN · GESPROCHENES DEUTSCH (S1-FRAGEN, 23.12.2026, clé josan:zwilling_eins_1223 : l'appelant la lit). PUR.
//  « wer hat noch nich zugesagt », « ham wir », « wer is morgen in beispielh. » : la grammaire lit l'allemand écrit. Ici, et seulement ici, la phrase parlée devient la phrase écrite.
//   · un mot n'est changé que s'il n'a qu'un sens ; une phrase d'une autre langue reste telle quelle (« Who is sick? ») ;
//   · un lieu ou un nom abrégé devient le mot entier seulement si un seul mot de la maison commence ainsi : jamais deviné ;
//   · la bulle montre toujours la phrase de la personne, jamais celle-ci.
// ============================================================
import { kannPassen, satzAnfang } from "./anfang1226.js"; import { anlauf } from "./anlauf1226.js"; import { merk } from "./lauf1226.js";   // Z2 26.12
import { wochenWort } from "./wochenWort1225.js";
import { mitZeitstueck, nameMitZeit } from "./wissen/fragen/zeitStueck1225.js";
import { katalogFest } from "./katalogWort1225.js"; import { freieFrage, eigeneFrage, geglaettet } from "./freieSaetze1225.js"; import { satzKern } from "./satzKern1225.js"; import { lohnKurzFrage } from "./gesprochenLohnKurz1224.js"; import { hausFahrtFrage } from "./gesprochenHausFahrt1224.js";
import { bueroZiel, ohneArtikel } from "./bueroVerstehen1224.js";
import { normalisieren } from "./lesehilfe.js";
import { phraseLesen, themaZiel, wortBekannt, auftragAmEnde } from "./themaWahl1224.js"; import { fastGleich } from "./grammatik.js"; import { unbekannteFrage } from "./wissen/fragen/personFrage.js"; import { SMART_KATALOG } from "../smart/katalog.js"; import { FRAGEN_NEU } from "../smart/katalogNeu1223.js"; import { zwillingDazu } from "./gesprochenZwilling1224.js"; import { verwaltungFrage } from "./gesprochenVerwaltung1224.js"; import { mehrFragen, fremdeFragen } from "./gesprochenMehr.js"; import { maMehr } from "./gesprochenMa1224.js"; import { geldFragen } from "./gesprochenGeld.js"; import { ressourcenFragen } from "./gesprochenRessourcen.js"; import { zahlFragen } from "./gesprochenZahl1224.js"; import { personalFragen } from "./gesprochenPersonal.js"; import { istSieben, siebenFrage, siebenWorte } from "./gesprochenSieben1224.js"; import { nebenFrage } from "./gesprochenNeben1224.js"; import { lohnSaetze } from "./gesprochenLohn.js"; import { hausSaetze } from "./gesprochenHaus.js";

const flach = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss"));
const WORTE = Object.freeze({
  nich: "nicht", ned: "nicht", net: "nicht", nichtmehr: "nicht mehr", nix: "nichts", is: "ist", isn: "ist ein", hab: "habe", ham: "haben", hamm: "haben", hamwa: "haben wir", hamma: "haben wir", hamse: "haben sie", hamn: "haben",
  grad: "gerade", heut: "heute", morgn: "morgen", ubermorgn: "übermorgen", jetz: "jetzt", jez: "jetzt", aufm: "auf dem", aufn: "auf den", mitm: "mit dem", furn: "für den", beim: "beim", inner: "in der", vonner: "von der",
  gibts: "gibt es", isses: "ist es", wers: "wer es", wieviele: "wie viele", wieviel: "wie viel", offn: "offen", offne: "offene", fehln: "fehlen", fehlnd: "fehlend", arbeitn: "arbeiten", stundn: "stunden", schichtn: "Schichten", rechnungn: "Rechnungen", leistungsnachweisse: "Leistungsnachweise",
  schafft: "arbeitet", malocht: "arbeitet", ackert: "arbeitet", kreuzt: "kreuzt", autos: "Autos", sprit: "Sprit", nochn: "noch ein", werd: "werde", konnt: "könnte", mussn: "müssen", mussen: "müssen", kriegn: "kriegen", zugesacht: "zugesagt", bezalt: "bezahlt", besezt: "besetzt", wan: "wann", kan: "kann", mus: "muss", anfangn: "anfangen", anfang: "anfange", schickn: "schicken", nechste: "nächste", nechsten: "nächsten", ubrstunden: "Überstunden", wochenend: "Wochenende",
});
const DEUTSCH = /^ (lns?|leistungsnachweise?|fehlen|reichen|reicht|langen|langt|schaffen|klappt|wessen|alles|läuft|lauft|geht|kilometerstand|spesen|urlaub|resturlaub|stunden|plan|lohn|abrechnung|lohnabrechnung|nachweise|zeig|zeige|nenn|nenne|sag|mussen|muessen|muss|arbeitet|kommt|darf|merk|merke|vergiss|losch|losche|lösch|lösche|leg|lege|offne|öffne|hilft|schalt|schalte|ubergib|übergib|verschieb|verschiebe|bist|arbeitest|beende|ki|nutzt|benutzt|verwendest|woher|woran|worauf|wobei|wozu|woraus|stimmt|wurde|wurden) |(^| )(von|habe|ich|wer|wen|wem|was|wo|wie|wieviele?|welche[rsmn]?|wann|warum|wieso|hat|haben|ham|hamwa|hab|fehlt|fehln|gibt|gibts|gab|gabs|kann|muss|sind|nich|nicht|noch|kein|keine[nr]?|der|die|das|ist|und)( |$)/;
const FREMD = /(^| )(who|which|how|the|are|does|qui|quoi|est|les|kim|kto|jest|cine|este)( |$)/;
const ORT_VOR = new Set(["in", "auf", "bei", "nach", "aus", "von", "zu", "richtung"]);

/** « Wer hat am Sonntag … ? » : la phrase devenue ⇢question garde son passé, sinon le dimanche serait le prochain (erkennen.js#VORBEI). */
const GESTERN = /\b(?:war|waren|hatte|hatten|wurde|wurden)\b|\b(?:hat|haben|ist|sind)\b.*(?:\b|\B(?=[äöüÄÖÜ]))(?:gearbeitet|gefahren|gefehlt|ausgefallen|gekommen|gewesen|abgesagt|getankt|gemacht|passiert|ausgegeben|bekommen|verdient|eingegangen|geschlafen|gewohnt|übergeben|verschickt)$/i, WOCHENTAG = /\bam (?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|wochenende)\b/i;
/** Le mot entier de la maison que cette abréviation commence, ou null (aucun, ou plusieurs). */
function ganz(kurz, namen) {
  const k = flach(kurz); if (k.length < 4) return null;
  const da = new Map(); for (const n of namen) for (const w of String(n || "").split(/[\s,/]+/)) { const f = flach(w); if (f === k) return null; if (f.length > k.length + 1 && f.startsWith(k)) da.set(f, w); }
  return da.size === 1 ? [...da.values()][0] : null;
}

/** Des tournures entières : la phrase de tous les jours → la question que la maison connaît. Le temps et les noms dits restent. */
const ZEIT = "(?:heute|gerade|jetzt|morgen|übermorgen|diese woche|nächste woche|am \\S+)";
const WENDUNGEN = [
  [/^was (?:kann|darf|können|dürfen) (?:ich|wir)(?: .*)? (?:abrechnen|in rechnung stellen|fakturieren)$/i, "Welche Baustellen haben noch keine Rechnung"],
  [/^wer hat (?:uns )?(?:noch )?(?:immer )?nicht (?:bezahlt|gezahlt|überwiesen)$/i, "Welche Rechnungen sind überfällig"],
  [/^(?:wie viel (?:verdiene|bekomme|kriege) ich(?: .*)?|(?:was|wie viel) habe ich(?: .*)? verdient|(?:warum|wieso) (?:habe|bekomme|kriege) ich(?: .*)? (?:weniger|mehr)(?: geld| lohn)?(?: bekommen| gekriegt| verdient)?(?: als .+)?)$/i, "Ist meine Lohnabrechnung da"],
  [/^was (?:mach|mache|machen|tu|tue|tun) (?:ich|wir)(?: denn| dann| jetzt)?,? wenn (?:der |die |herr |frau )?(.+?) (ausfällt|fehlt|krank wird|krank ist|nicht kommt)$/i, "Was passiert, wenn $1 $2"],
  [/^wie viele (?:leute|mann|mitarbeiter|personen|kollegen)(?: (?:habe ich|haben wir|sind))?(.*?) (?:dr[ae]u(?:ss|ß)en|unterwegs|im einsatz|auf (?:dem )?bau|auf (?:der )?arbeit)(.*)$/i, "Wer arbeitet$1$2"],
  [new RegExp(`^was (?:steht|liegt|ist)( ${ZEIT})(?: noch)?(?: so)? an$`, "i"), "Wer arbeitet$1"],
  [new RegExp(`^was ist( ${ZEIT}) los$`, "i"), "Wer arbeitet$1"],
];
/** Les questions du bureau (S1-FRAGEN, 23.12.) : chaque ligne était répondue à côté. Troisième case : seulement pour ces profils, le même mot n'y a qu'un sens. */
const WANN = "((?: (?:heute|morgen|übermorgen|gestern|diese woche|nächste woche|letzte woche|diesen monat|nächsten monat|am \\S+))?)", NOCH = "(?: (?:noch|gerade|jetzt|schon|immer))*";
const B = (quelle, neu, nur = null) => [new RegExp(`^${quelle}$`, "i"), neu, nur];
/** Le temps dit, plus large que WANN : « im Dezember », « in KW 52 », « am 24.12. ». */
const ZEITEN = "((?: (?:heute|morgen|übermorgen|gestern|gerade|jetzt|diese woche|nächste woche|letzte woche|diesen monat|nächsten monat|letzten monat|im (?:jan(?:uar)?|feb(?:ruar)?|märz|apr(?:il)?|mai|juni?|juli?|aug(?:ust)?|sept?(?:ember)?|okt(?:ober)?|nov(?:ember)?|dez(?:ember)?)(?: 20\\d\\d)?|in kw ?\\d+|am \\S+))?)", OHNE_LAGER = ["master", "chefin", "einsatzleiter", "verwaltung", "lohn", "projektmanager", "fuhrpark", "unterkunft", "kraftstoff", "fahrgemeinschaft", "lnb", "statistiker", "qm", "teamleiter"], LEUTE = "(?:leute|mann|mitarbeiter|personen|kollegen)", HAUS = "(?:pension|hotel|haus|wohnung|ferienwohnung|unterkunft|hostel)";
/** La question elle-même, par son nom : le reste ne porte que les noms et le temps (erkennen.js#ZIEL_MARKE). 〔…〕 : un nom ; s'il n'est à personne ici, la réponse le dit au lieu de répondre pour tous. */
const Z = (id, rest = "") => `⇢${id} ${rest}`;
/** Seulement si le nom capté ($n) est quelqu'un d'ici : « Ist der Bus 6 frei? » n'est pas une question sur une personne. */
const P = (quelle, neu, stelle) => [...B(quelle, neu), stelle];
const PSA_WORT = "(?:psa|schutzausrüstung|schutzkleidung|arbeitskleidung|warnkleidung)", KM = "(?:kilometer|km)", DAS = "(?:der |das |die |dem |den |unser |unsere )?";
const istLeute = (name, leute) => { const w = flach(name).split(/[^a-z0-9]+/).filter((k) => k.length >= 2 && !["herr", "herrn", "frau"].includes(k)); return w.length > 0 && leute.some((l) => { const t = flach(l).split(/[^a-z0-9]+/); return w.every((k) => t.includes(k) || (k.endsWith("s") && t.includes(k.slice(0, -1)))); }); };
/** L'ALLTAG de tous les profils (24.12.) : chaque ligne perdait le jour, le lieu ou la personne, ou n'avait pas de réponse. Lues avant les autres. */
const ALLTAG = [
  // Eine Person
  P(`ist (.+?)${ZEITEN}(?: noch| schon| gerade)? (?:frei|verfügbar|da|im urlaub|abwesend|krank|weg|eingeplant|im einsatz)${ZEITEN}`, Z("plan-f17", "〔$1〕$2$3"), 1),
  P(`(?:arbeitet|kommt) (.+?)${ZEITEN}`, Z("plan-f17", "〔$1〕$2"), 1),
  P(`wann (?:fängt|beginnt|startet|arbeitet) (.+?)${ZEITEN}(?: an)?`, Z("plan-f17", "〔$1〕$2"), 1),
  P("wann (?:ist|hat|arbeitet) (?:die )?(?:nächste schicht von |nächste schicht |)(.+?)(?: (?:die |seine |ihre )?nächste schicht| wieder| das nächste mal)", Z("plan-f17", "〔$1〕 nächste"), 1),
  P("(?:wann|wo) ist die nächste schicht (?:von |für )(.+)", Z("plan-f17", "〔$1〕 nächste"), 1),
  P(`(?:wer (?:arbeitet|ist)${ZEITEN}(?: zusammen)? mit|mit wem (?:arbeitet|ist)) (.+?)${ZEITEN}(?: zusammen| eingeteilt| eingeplant| im team)?`, Z("plan-f16", "〔$2〕$1$3"), 2),
  P("seit wann (?:ist|arbeitet) (.+?)(?: schon)?(?: bei uns| hier| dabei)?", Z("pers-f15", "〔$1〕 eintritt"), 1),
  P("wann (?:hat|ist) (.+?) (?:angefangen|eingetreten|gekommen)", Z("pers-f15", "〔$1〕 eintritt"), 1),
  P("(?:welchen vertrag hat|was für einen vertrag hat|wie ist der vertrag von) (.+)", Z("pers-f15", "〔$1〕 vertrag"), 1),
  P("(?:wann hat (.+?) geburtstag|wann ist der geburtstag von (.+))", Z("pers-f15", "〔$1$2〕 geburtstag"), 1),
  P("wer wohnt(?: zusammen)? mit (.+?)(?: zusammen)?", Z("unt-f3", "〔$1〕"), 1),
  // Eine Person, und nur sie : ces phrases tombaient dans la réponse de toute la maison (relecture C4-ABNAHME-2).
  P("(?:welche|wie viele|hat|gibt es)(?: offene)? ?(?:abzüge|abzug) (?:hat|hatte|gibt es bei|bei|von|für) (.+?)" + ZEITEN, Z("lohn-f14", "abzug 〔$1〕$2"), 1),
  P("hat (.+?)" + ZEITEN + "(?: noch)? (?:einen abzug|abzüge)", Z("lohn-f14", "abzug 〔$1〕$2"), 1),
  P(`(?:zeig|zeige|sag|nenn)(?: mir)?(?: mal)? (?:den lohn|die abrechnung|die lohnabrechnung) von (.+?)${ZEITEN}`, "Wie hoch ist der Lohn von $1$2", 1),
  P(`(?:lohn|abrechnung|lohnabrechnung)(?: von)? (.+?)${ZEITEN}`, "Wie hoch ist der Lohn von $1$2", 1),
  P("hat (.+?)(?: schon| noch)?(?: einen| den)? stundennachweis(?: bekommen| erhalten)?", "Hat $1 einen Stundennachweis", 1),
  P("(?:hat|wurde) (.+?) (?:eine reklamation|stunden)(?: offen| reklamiert)", "Welche Stunden-Reklamation ist offen von $1", 1),
  P(`(?:hat (.+?)${ZEITEN} urlaub|urlaub(?: von)? (.+)|ist der urlaub von (.+?) genehmigt|wie lange ist (.+?)(?: noch)? (?:weg|abwesend|im urlaub|krank))`, Z("plan-f8", "〔$1$3$4$5〕$2"), 1),
  P("(?:welche nachweise (?:fehlen|hat|braucht)|was fehlt|sind die nachweise von|nachweise(?: von)?|welche (?:dokumente|scheine|papiere) (?:hat|fehlen)|ist) (.+?)(?: noch)?(?: planbar| einplanbar| gültig)", Z("pers-f3", "〔$1〕"), 1),
  P("(?:welche nachweise fehlen(?: bei)?|nachweise(?: von)?|welche (?:nachweise|dokumente|scheine|papiere) (?:hat|fehlen|braucht)|warum ist) (.+?)(?: noch)?(?: nicht planbar)?", Z("pers-f3", "〔$1〕"), 1),
  P("hat (.+?)(?: noch)? einen(?: gültigen)? führerschein", Z("fz-f4", "〔$1〕"), 1),
  P("(?:wann läuft|läuft) der führerschein von (.+?) ab", Z("fz-f4", "〔$1〕"), 1),
  P("hat (.+?)(?: noch)? (?:einen |eine |den |die )?(?:gültigen |gültige )?(?!führer|krank|tank|gut|liefer|beleg)(erste[- ]hilfe.*|[a-zäöüß0-9-]+?-?(?:schein|lehrgang|zertifikat))", Z("pers-f12", "$2 von 〔$1〕"), 1),
  P(`stunden(?: von)? (.+?)${ZEITEN}`, Z("plan-f12", "〔$1〕$2"), 1),
  P("(?:wie (?:ist|steht) )?(?:das )?stundenkonto(?: von)? (.+)", Z("lohn-f8", "〔$1〕"), 1),
  P("(?:wann läuft|läuft|bis wann gilt|wie lange gilt) (?:der |die |das )(?!führer|krank|tank)(\\S+-?(?:schein|lehrgang|zertifikat)) von (.+?)(?: ab)?", Z("pers-f12", "$1 von 〔$2〕"), 2),
  P(`hat (.+?)${ZEITEN} (?:genug|zu wenig) (?:ruhe|ruhezeit)${ZEITEN}`, "Hat $1 zu wenig Ruhezeit$2$3", 1),
  P(`hat (.+?)(?: (?:schon|die|seine|ihre))* ?(?:schicht |schichten )?(?:bestätigt|zugesagt|geantwortet)`, Z("plan-f4", "〔$1〕"), 1),
  P(`hat (.+?)(?: (?:die|seine|ihre) (?:schicht|schichten))?${ZEITEN} (abgesagt|abgelehnt)`, Z("plan-f4", "〔$1〕$2 abgesagt"), 1),
  P(`(?:plan(?: von)?|was macht) (.+?)${ZEITEN}`, Z("plan-f17", "〔$1〕$2"), 1),
  P("wann zieht (.+?) aus", Z("unt-f3", "bis 〔$1〕"), 1),
  P("(?:hat (.+?) ein (?:bett|zimmer)|wann zieht (.+?) (?:aus|ein))", Z("unt-f3", "〔$1$2〕"), 1),
  P("was muss (.+?)(?: noch)? (?:zurückgeben|zurückbringen|abgeben)", Z("mat-f4", "〔$1〕"), 1),
  P("welche(?: offenen)? anträge hat (.+?)(?: offen| gestellt)?", Z("pers-f6", "〔$1〕"), 1),
  P("hat (.+?)(?: einen| ihren| seinen)? urlaubsantrag(?: gestellt| offen)?", Z("pers-f6", "nur Urlaub 〔$1〕"), 1),
  B(`wer (?:verdient|bekommt|kostet)${ZEITEN} (?:am|den) (?:meisten|wenigsten|höchsten|niedrigsten)(?: lohn| geld)?${ZEITEN}`, Z("lohn-f14", "$1$2 rangliste")),
  B(`wer (?:hat|hatte|bekam)${ZEITEN} (?:am|den|die) (?:meisten|wenigsten|höchsten?|niedrigsten?|meiste|wenigste)(?: lohn| geld| auszahlung| gehalt)?(?: verdient| bekommen| gekriegt)${ZEITEN}`, Z("lohn-f14", "$1$2 rangliste")),
  B(`wer (?:hat|hatte|bekam)${ZEITEN} (?:am|den|die) (?:meisten|wenigsten|höchsten?|niedrigsten?|meiste|wenigste) (?:lohn|geld|auszahlung|gehalt)${ZEITEN}`, Z("lohn-f14", "$1$2 rangliste")),
  // Comparer : le mot dit (am meisten, am wenigsten, zuerst, zuletzt) reste, index.js le lit dans la phrase d'origine.
  B(`wer hat${ZEITEN} (?:am|die) (?:meisten|wenigsten) aufgaben${ZEITEN}`, Z("koo-f5")),
  B(`wer hat${ZEITEN} (?:am|die) (?:meisten|wenigsten) (?:nächte|nachtschichten)${ZEITEN}`, Z("plan-f9", "$1$2")),
  B(`wer hat${ZEITEN}(?: noch)? (?:am|den|die) (?:meisten|wenigsten) (?:urlaub|resturlaub|urlaubstage)${ZEITEN}`, Z("pers-f5")),
  B("welche miete ist am (?:höchsten|niedrigsten|teuersten|günstigsten)", Z("unt-f10", "teuerste")),
  B(`welche baustelle (?:endet|ist|hört)${ZEITEN} (?:zuerst|zuletzt|als erste[sr]?|als letzte[sr]?)(?: fertig| auf| zu ende)?`, Z("plan-f11", "endet")),
  B("wer (?:ist|hat|kam)(?: bei uns)? (?:zuletzt|als letzte[sr]?|zuerst|als erste[sr]?)(?: bei uns)? (?:eingetreten|angefangen|gekommen|dazugekommen)", Z("pers-f15", "eintritt")),
  // Planung
  B(`wer hat${ZEITEN} (?:am meisten|die meisten|am wenigsten|die wenigsten)(?: stunden| schichten)?(?: gearbeitet| geleistet| geplant)?${ZEITEN}`, Z("plan-f18", "$1$2 gearbeitet")),
  B(`wer arbeitet${ZEITEN} am (?:meisten|wenigsten)${ZEITEN}`, Z("plan-f18", "$1$2")),
  B(`wer (?:hat|haben)${ZEITEN} (?:abgesagt|abgelehnt|nein gesagt)${ZEITEN}`, Z("plan-f4", "$1$2 abgesagt")),
  B(`welche (?:schichten|plätze|stellen) (?:sind|bleiben|stehen)${ZEITEN}(?: noch)? (?:offen|frei|unbesetzt|leer|nicht besetzt)${ZEITEN}`, Z("plan-f6", "$1$2")),
  B(`wie viele ${LEUTE} (?:brauchen wir|fehlen uns|fehlen|suchen wir)${ZEITEN}(?: noch)?${ZEITEN}`, Z("plan-f6", "$1$2")),
  B("(?:haben|sind) wir genug (?:leute|personal|mitarbeiter)(?: für| im)?((?: (?:heute|morgen|übermorgen|diese woche|nächste woche|(?:im )?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)))?)", Z("plan-f6", "$1")),
  B(`wie viele stunden (?:haben wir|wurden|sind)${ZEITEN}(?: insgesamt)? (?:gearbeitet|geleistet|gemacht|gebraucht|verbraucht)(?: worden)?`, Z("plan-f11", "$1 stunden geleistet")),
  B(`wie viele stunden (?:haben wir|wurden|sind|hat)${ZEITEN}(?: (?:auf|in|bei|für))(?: der baustelle| die baustelle)? (.+?)${ZEITEN}(?: bis jetzt| schon| insgesamt)* (?:gearbeitet|geleistet|gemacht|gebraucht|verbraucht|gekostet)(?: worden)?`, Z("plan-f11", "$1$3 stunden geleistet auf $2")),
  B("(?:welcher|welche) (?:kunde|auftraggeber) (?:bringt|gibt)(?: uns)? am (?:meisten|wenigsten)(?: arbeit)?", "Welcher Kunde hat die meisten Aufträge"),
  B(`wer (?:kommt|ist)${ZEITEN} (?:wieder zurück|zurück|wieder da|aus dem urlaub zurück)`, Z("plan-f8", "$1 zurück")),
  B(`welche baustellen? (?:beginnt|beginnen|startet|starten|fängt|fangen)${ZEITEN}(?: neu)?(?: an)?`, Z("plan-f11", "$1 beginnt")),
  B(`wer ist${ZEITEN} (?:der |die )?(?:schichtleiter|schichtleiterin|aufsicht|verantwortlich|verantwortliche|sicherungsaufsicht) (?:in|auf|bei) (.+)`, "Wer arbeitet heute$1 auf $2"),
  B("(?:welche (?:a-?nummer|nummer|auftragsnummer) hat|(?:wer ist|wie heißt) der (?:kunde|auftraggeber) (?:von|für|auf|bei|in)|für wen arbeiten wir (?:in|auf|bei)) (?:der )?(?:baustelle )?(?!projekt )(.+)", Z("plan-f19", "〔$1〕")),
  B("wie viele (sis?|sipos?|sicherungsposten|sakras?|sicherungsaufsichten|aufsichten|sas|büps?|helfer|flapos?) (?:haben wir|gibt es|sind bei uns)(?: insgesamt| bei uns)?", Z("pers-f14", "$1")),
  B(`(?:wie viele büro-?${LEUTE} (?:haben wir|gibt es)|wie viele ${LEUTE} (?:sind|arbeiten|haben wir) im büro|wer arbeitet im büro)`, Z("pers-f13", "Büro")),
  B(`(?=.* (?:heute|morgen|übermorgen|gestern|woche|kw|am|baustellen|arbeiten)\\b)wie viele ${LEUTE}(?: sind| haben wir| arbeiten)${ZEITEN}(?: auf (?:den |unseren )?(?:baustellen|allen baustellen))?${ZEITEN}`, "Wer arbeitet$1$2"),
  B(`wie viele ${LEUTE}(?: sind| haben wir| habe ich| arbeiten)${ZEITEN} (?:auf|in|bei) (?:der baustelle )?(?!der |dem |den |uns\\b|${HAUS}|urlaub|deutschland)(.+?)${ZEITEN}`, "Wer arbeitet$1$3 auf $2"),
  B(`(?=.* (?:heute|morgen|übermorgen|gestern|woche|kw|monat|am|im)\\b)(?:welche|wie viele) baustellen (?:haben wir|sind|gibt es|laufen)(?: offen| aktiv| geplant)?${ZEITEN}(?: offen| aktiv| geplant)?`, Z("plan-f11", "$1")),
  B(`wer (?:arbeitet|hat|ist|macht)${ZEITEN} (?:nachts|in der nacht|nachtschicht|nachtschichten|in der nachtschicht)${ZEITEN}`, Z("plan-f9", "$1$2")),
  B(`wie viele (?:schichten|einsätze) (?:hat|macht|arbeitet)${ZEITEN} (?!jede|der |die |das |ein )(.+?)${ZEITEN}`, Z("plan-f13", "〔$2〕$1$3")),
  B(`wann (?:hat|ist|geht|nimmt) (?!der |die |das |wer)(.+?)(?: im| in den)? urlaub`, Z("plan-f8", "〔$1〕")),
  B(`wie viele ${LEUTE} (?:sind|haben)${ZEITEN}(?: im| in)? urlaub${ZEITEN}`, Z("plan-f8", "$1$2 jetzt")),
  B(`wie viele ${LEUTE} sind${ZEITEN} (?:abwesend|weg|nicht da)${ZEITEN}`, Z("plan-f8", "$1$2 jetzt")),
  B("wer (?:ist|fehlt) (?:über|an|zu) silvester(?: weg| nicht da| abwesend| im urlaub)?", Z("plan-f8", "am 31.12.")),
  B("wer (?:ist|fehlt) (?:über|an|zu) neujahr(?: weg| nicht da| abwesend| im urlaub)?", Z("plan-f8", "am 01.01.")),
  B("(?:welche|wie viele|gibt es)(?: noch)?(?: offene| neue)? urlaubsanträge?(?: sind| gibt es| warten| haben wir)?(?: noch)?(?: offen| neu)?", Z("pers-f6", "nur Urlaub")),
  B(`(?:wer hat|gibt es)${ZEITEN}(?: bald| demnächst| einen)? geburtstage?${ZEITEN}`, Z("pers-f16", "$1$2")),
  B("was fehlt(?: uns| mir)?(?: noch)? (?:für den|zum|für die) (?:monatsabschluss|abschluss|lohnabschluss)", "Was blockiert den Abschluss des Monats", ["lohn"]),
  B("wer hat(?: gerade)? urlaub", Z("plan-f8", "jetzt")),
  B(`wer hat${ZEITEN} urlaub${ZEITEN}`, Z("plan-f8", "$1$2")),
  // Kontakte
  B(`(?:welche adresse hat|wie (?:ist|lautet) die adresse (?:von|der|des)|wo (?:ist|liegt|steht)|wie komme ich (?:zu|zur|zum|in)) (?:die |der |das |dem )?(${HAUS} .+)`, Z("unt-f11", "〔$1〕")),
  B("(?:welche adresse hat|wie (?:ist|lautet) die adresse (?:von|der|des)|adresse(?: von| der)?|wo liegt die baustelle|wie komme ich (?:zur baustelle|nach|zu)) (?:die |der |das )?(?:baustelle )?(.+)", Z("plan-f14", "〔$1〕")),
  B("(?:wer ist|wie heißt)(?: der| die| unser| unsere| mein)? (?:ansprechpartner|ansprechpartnerin|bauleiter|bauleiterin|bauleitung|kontakt)(?: (?:bei|beim|von|für|auf|in|vom|am))?(?: der| dem)?(?: baustelle)? (.+)", Z("plan-f15", "〔$1〕")),
  B("(?:wie|wo) erreiche ich (.+)", Z("plan-f15", "〔$1〕")),
  B("(?:welche|wie (?:ist|lautet) die) (?:e-?mail|mail|e-?mail-?adresse|mail-?adresse)(?: hat| von) (.+)", Z("pers-f11", "〔$1〕 mail")),
  B("(?:wer ist|wie heißt)(?: hier| bei uns)? (?:unser|unsere|der|die) (einsatzleiter|einsatzleiterin|einsatzleitung|teamleiter|teamleiterin|lohnbuchhaltung|lohnbuchhalter|lohnbuchhalterin|projektmanager|projektmanagerin|geschäftsführung|geschäftsführer|geschäftsführerin|chef|chefin|verwaltung|fuhrparkleiter|materialwart|qualitätsmanager|statistiker)", Z("pers-f13", "$1")),
  B("wen (?:rufe|frage|kontaktiere) ich(?: an)? (?:für|bei|wegen|zu|zum|zur)(?: fragen)?(?: zum| zur| zu| wegen)?(?: dem| der| den)? (.+?)(?: an)?", Z("pers-f13", "$1")),
  B("wer ist(?: bei uns| hier)? (?:für (?:die |den |das )?(.+?) zuständig|zuständig für (?:die |den |das )?(.+))", Z("pers-f13", "$1$2")),
  // Nachweise
  B(`(?:wer|wen|welche ${LEUTE}) (?:darf|dürfen|kann|können|soll)(?: ich| wir)?(?: noch| gerade| aktuell)? nicht (?:eingeplant werden|einplanen|verplanen|eingeteilt werden|eingesetzt werden|einsetzen)`, Z("pers-f2")),
  B(`wie viele ${LEUTE} sind(?: gerade| aktuell)? nicht (?:planbar|einsetzbar)`, Z("pers-f2")),
  B("hat (.+?)(?: schon| noch)? alle(?: nötigen| pflicht-?)? ?(?:nachweise|scheine|papiere|dokumente|unterlagen)", Z("pers-f3", "〔$1〕")),
  B(`(?:wer hat|wer ist|welche ${LEUTE} haben|wie viele ${LEUTE} haben|wie viele haben)(?: einen| eine| den| die| gültigen| gültige| gültiger)* (?!führer|krank|tank|gut|liefer|urlaub|beleg)(erste[- ]hilfe.*|ersthelfer.*|[a-zäöüß0-9-]+?-?(?:schein|lehrgang|zertifikat))`, Z("pers-f12", "$1")),
  B("(?:wer hat|bei wem fehlt|wem fehlt)(?: noch)? (?:keinen|keine|kein|der|die) (?!führer|krank|tank|gut|liefer|urlaub|beleg)(erste[- ]hilfe.*|[a-zäöüß0-9-]+?-?(?:schein|lehrgang|zertifikat))", Z("pers-f12", "ohne $1")),
  // Fuhrpark
  B(`wie viele (?:fahrzeuge|autos|wagen) (?:sind|fahren)${ZEITEN} (?:unterwegs|vergeben|im einsatz|draußen|belegt)${ZEITEN}`, Z("fz-f6", "$1$2 unterwegs")),
  B("(?:wer hat|bei wem fehlt|wem fehlt)(?: noch)? (?:kein(?:en)?|der|ein)(?: gültigen| gültiger)? führerschein(?: eingetragen)?", Z("fz-f4", "ohne")),
  B(`welche (?:fahrzeuge|autos|wagen) (?:brauchen wir|fahren|werden gebraucht)${ZEITEN}`, Z("fz-f6", "$1 unterwegs")),
  B(`wie viele ${KM} (?:hat|haben) (?:alle|unsere|die) (?:fahrzeuge|autos|wagen)(?: gefahren| drauf| runter)?`, Z("fz-f9")),
  B(`welche[srn]? (?:fahrzeug|auto|wagen|bus|transporter)(?: \\S+)? (?:hat|fuhr|ist)${ZEITEN}(?: die| am)? (meisten|wenigsten) ${KM}(?: gefahren| drauf| runter)?`, Z("fz-f9", "$1 $2")),
  B(`wie viele ${KM} (?:hat|ist|fuhr) ${DAS}(.+?)${ZEITEN}(?: schon| jetzt| gerade)?(?: gefahren| drauf| runter)?`, Z("fz-f9", "〔$1〕$2")),
  B(`(?:wie (?:ist|hoch ist|lautet) |zeig(?: mir)? |was ist )?(?:der |den )?(?:kilometerstand|km-stand|tacho|tachostand)(?: (?:von|vom|der|des|bei|beim))? ${DAS}(.+)`, Z("fz-f9", "〔$1〕")),
  B(`(?:wie (?:ist|sind|hoch sind) )?(?:der |die )?(?:kilometerstand|kilometerstände|km-stand)(?: (?:von allen|aller) fahrzeugen?| aller fahrzeuge)?`, Z("fz-f9")),
  B(`wann (?:muss|soll|kommt|geht|hat|ist) ${DAS}(.+?)(?: das nächste mal| wieder| nächstes mal)? (?:in die werkstatt|zur (?:wartung|inspektion|reparatur)|(?:den |einen )?(?:nächsten )?(?:werkstatt-?termin|wartungstermin)|in der werkstatt dran)`, Z("fz-f10", "〔$1〕")),
  B(`wann (?:war|ist) ${DAS}(.+?)(?: zuletzt| das letzte mal| letztes mal) (?:in der werkstatt|(?:zur|in|bei der) (?:wartung|inspektion|reparatur)|gewartet worden|repariert worden)`, Z("fz-f10", "〔$1〕")),
  B(`(?:welche[r]?|gibt es|haben wir|steht|wann ist|wann sind)(?: der| die| ein| eine| einen)?(?: nächste[rn]?)? (?:termine?|werkstatt-?termine?|wartung|wartungen|wartungstermine?|inspektion|inspektionen)(?: (?:steht|stehen|sind|gibt es|ist|haben wir))?(?: (?:in der|für die) werkstatt)?${ZEITEN}(?: (?:in der|für die) werkstatt)?(?: an| geplant| eingetragen| fällig)?`, Z("fz-f10", "$1")),
  B("wer darf(?: den| das| die| ein| einen)? (?:bus|auto|wagen|fahrzeug|transporter|sprinter)(?: \\S+)? fahren", "Wer hat einen gültigen Führerschein"),
  // Material
  B("(?:welches material|welche geräte|welche artikel|was für material) (?:liegt|liegen|ist|sind|steht)(?: noch| gerade)* (?:auf|in|bei) (?:der )?(?:baustelle )?(?!lager|der |dem |den )(.+)", Z("mat-f4", "〔$1〕")),
  B(`was (?:ist|haben wir|fehlt)${NOCH}(?: alles)? nicht zurück(?:gekommen|gegeben|bekommen)?`, Z("mat-f11")),
  B("(?:was|welches material|welche geräte)(?: ist| sind| haben wir)(?: gerade| noch| alles)* (?:ausgegeben|draußen|ausgeliehen)", Z("mat-f11")),
  B("wie viele (?:verschiedene )?(?:artikel|geräte|materialien) (?:haben wir|gibt es|sind|liegen)(?: insgesamt| gerade)?(?: im lager| auf lager| im bestand)?", Z("mat-f10")),
  B(`(?:welche|was für|welches|was an) ${PSA_WORT} (?:hat|haben) (.+?)${ZEITEN}(?: schon| alles| noch)?(?: bekommen| erhalten| gekriegt)?`, Z("pers-f17", "〔$1〕$2")),
  B(`hat (.+?)${ZEITEN}(?: schon| noch)?(?: seine| ihre| die| eine| keine| neue)* ${PSA_WORT}(?: schon| noch)? (?:bekommen|erhalten|gekriegt|unterschrieben)`, Z("pers-f17", "〔$1〕$2")),
  B(`(?:welche|was an|wie viel) ${PSA_WORT} (?:ist|wurde|haben wir)${ZEITEN}(?: schon| alles)? (?:ausgegeben|verteilt)(?: worden)?${ZEITEN}`, Z("pers-f17", "$1$2")),
  B(`wer hat${ZEITEN}(?: schon| noch)?(?: seine| neue| keine| die)? ?${PSA_WORT}(?: noch)?(?: nicht)? (?:bekommen|erhalten|unterschrieben)`, Z("pers-f17", "$1")),
  B(`(?:welche|was für|wann kommt|kommt|wann kommen|kommen|gibt es)(?: die| eine| nächste| neue| offene)* (?:lieferung|lieferungen|ware|bestellung|bestellungen)(?: (?:kommt|kommen|ist|sind|gibt es|haben wir))?${ZEITEN}(?: noch)?(?: an| offen| unterwegs| geplant| nicht da)?`, Z("pers-f7", "offen lieferung")),
  B("(?:was|welches material|welche artikel) (?:ist|sind|haben wir)(?: noch| gerade| schon| alles)* (?:bestellt|unterwegs|nicht geliefert)", Z("pers-f7", "offen lieferung")),
  // Leistungsnachweise, Lohn, Qualität, Kosten
  B(`(?:was|welche (?:ln|leistungsnachweise)|wie viele (?:ln|leistungsnachweise)) (?:wurden?|sind|ist|haben wir|habe ich)${ZEITEN}(?: schon| alles| bereits)*${ZEITEN}(?: (?:an|zu)[mn]? ?(?:den |die )?kunden?)? (?:verschickt|versendet|versandt|rausgegangen|rausgeschickt|geschickt)(?: worden)?`, Z("ln-f8", "$1$2")),
  B(`(?:wann|wurde|ist)(?: wurde| ist)? (?:der letzte |das letzte )(?:ln|leistungsnachweis) (?:verschickt|versendet|rausgegangen)(?: worden)?`, Z("ln-f8", "letzte")),
  B(`(?:wie hoch (?:sind|waren)|wie viel (?:sind|waren|zahlen wir an)|was (?:sind|kosten)(?: uns)?|zeig(?: mir)?) (?:die |unsere )?(?:spesen|verpflegung|verpflegungskosten|auslösen|auslöse|verpflegungsgelder)${ZEITEN}(?: von (.+?))?${ZEITEN}`, Z("lohn-f19", "〔$2〕$1$3")),
  B(`(?:wie viel|welche|was)(?: an)? (?:spesen|verpflegung|auslöse) (?:hat|bekommt|bekam|kriegt) (.+?)${ZEITEN}(?: bekommen)?`, Z("lohn-f19", "〔$1〕$2")),
  B(`wer (?:hat|bekommt|bekam)${ZEITEN}(?: die| am)?(?: (meisten|wenigsten))? (?:spesen|verpflegung|auslöse)${ZEITEN}(?: bekommen)?`, Z("lohn-f19", "$1 $2$3")),
  P(`hat (.+?)${ZEITEN}(?: schon| noch)?(?: seine| ihre| die| den| keine)* (?:lohn-?)?(?:abrechnung|lohnzettel|lohnabrechnung)${ZEITEN}(?: schon| noch)?(?: nicht)? (?:bekommen|erhalten|gekriegt)`, Z("lohn-f20", "〔$1〕$2$3"), 1),
  P(`ist die (?:lohn-?)?(?:abrechnung|lohnabrechnung) (?:von|für) (.+?)${ZEITEN}(?: schon)? (?:da|abgelegt|hochgeladen|verschickt)`, Z("lohn-f20", "〔$1〕$2"), 1),
  B(`(?:wer hat|haben alle|wem fehlt|bei wem fehlt)${ZEITEN}(?: schon| noch)?(?: seine| ihre| die| den| keine)* (?:lohn-?)?(?:abrechnung|abrechnungen|lohnzettel|lohnabrechnung|lohnabrechnungen)${ZEITEN}(?: schon| noch)?(?: nicht)?(?: (?:bekommen|erhalten|gekriegt))?`, Z("lohn-f20", "$1$2")),
  B("(?:welche|wie viele|gibt es|haben wir)(?: noch)?(?: offene| unbezahlte)? rechnungen(?: (?:sind|haben wir|gibt es))?(?: noch| gerade| immer)*(?: (?:offen|unbezahlt|nicht bezahlt))?", Z("wi-f10")),
  B("(?:(?:welche[r]?|wie viele|gibt es|haben wir)(?: noch)?(?: überfällige)? rechnung(?:en)?(?: (?:ist|sind|haben wir|gibt es))?(?: noch| gerade| schon)*(?: überfällig)?|(?:wer|welche[r]? kunden?) (?:hat|haben)(?: uns)?(?: noch)?(?: immer)? nicht (?:bezahlt|gezahlt|überwiesen)|wer schuldet uns(?: noch)?(?: was| geld)?)", Z("wi-f10", "überfällig")),
  B("(?:welche|wie viele|bei welchen|gibt es)(?: aktive[n]?)? baustellen? (?:hat|haben|sind|ist|fehlt|fehlen)?(?: noch)? ?(?:keine rechnung|ohne rechnung|die rechnung|eine rechnung)(?: noch)?", Z("wi-f11")),
  B("(?:welche rechnungen fehlen|wo fehlt(?: noch)? (?:die|eine) rechnung|was (?:kann|können|darf|dürfen) (?:ich|wir)(?: .*)? (?:abrechnen|in rechnung stellen|fakturieren)|was ist(?: noch)? nicht (?:abgerechnet|fakturiert))(?: noch)?", Z("wi-f11")),
  B("welche maßnahmen? (?:hat|haben|war|waren|ist|sind)(?: noch)? (?:nicht (?:gewirkt|geholfen|wirksam|gebracht)|nichts (?:gebracht|genützt)|unwirksam|wirkungslos)(?: gewesen)?", Z("qm-f11")),
  B("was hat(?: uns)? (?:josan|w[iy]l+(?:[iy]e?|ey))(?: bisher| schon| uns)* (?:eingespart|gespart|gebracht|geholfen|gerettet|verhindert)", Z("wi-f7")),
  B(`(?:wie hoch (?:sind|waren)|was sind|was kosten uns|wie viel (?:sind|waren|kosten)) (?:die |unsere )?(fahrt|reise)(?:kosten)?${ZEITEN}(?: insgesamt)?`, Z("wi-f9", "$1 $2")),
  B(`(?:was sind |wie sind |zeig(?: mir)? )?(?:die |unsere |alle )?(fahrt|reise)kosten${ZEITEN}(?: insgesamt| zusammen)?`, Z("wi-f9", "$1 $2")),   // « Fahrtkosten im November »
  B(`wer ist${ZEITEN} (?:im|in meinem|in unserem) team${ZEITEN}`, "Wer arbeitet$1$2"),   // A5 24.12 : im Büro steht niemand selbst auf der Baustelle
  B(`(?:(?:zeig(?:e|t)?|nenn(?:e|t)?|sag)(?: mir| uns)?(?: bitte)? |wie sind |was sind )?(?:die |unsere |alle )?(?:gesamt)?(?:kosten|ausgaben)${ZEITEN}(?: insgesamt| zusammen)?`, Z("wi-f9", "$1")),   // « Kosten im November » : seule, elle ne continue pas la question d'avant
  B(`(?:was|wie viel) haben wir${ZEITEN}(?: insgesamt| alles| zusammen)? ausgegeben${ZEITEN}`, Z("wi-f9", "$1$2"), OHNE_LAGER),   // l'argent ; au Material, « ausgegeben » est son mot pour le matériel
  B(`wie viel geld (?:haben wir|ist|wurde)${ZEITEN}(?: insgesamt| schon)? (?:ausgegeben|weggegangen|raus)(?: worden)?${ZEITEN}`, Z("wi-f9", "$1$2")),
  B(`wie hoch (?:sind|waren) (?:die |unsere |alle )?(?:gesamt)?(?:kosten|ausgaben)${ZEITEN}(?: insgesamt| zusammen)?`, Z("wi-f9", "$1")),
  // Unterkunft
  B(`(?:wer|wie viele ${LEUTE}) (?:wohnt|wohnen|schläft|schlafen|ist|sind)${ZEITEN} (?:in|im)(?: der| dem)? (${HAUS} .+?)${ZEITEN}`, Z("unt-f3", "〔$2〕$1$3")),
  B(`(?:was|wie viel) kost(?:et|en)${ZEITEN}(?: uns)? (?:die |alle |unsere )*(?:unterkunft|unterkünfte|häuser|wohnungen|hotels)(?: insgesamt| zusammen)?${ZEITEN}`, Z("unt-f10", "$1$2")),
  B("welche[s]? (?:unterkunft|haus|pension|wohnung|hotel) (?:ist|kostet) (?:am|die|das) (?:teuersten|teuerste|meisten|günstigsten|günstigste|billigsten|billigste|wenigsten)", Z("unt-f10", "teuerste")),
  B("(?:wann ist die nächste miete(?: fällig)?|welche miete (?:ist|wird) als nächstes? fällig)", Z("unt-f9", "nächste")),
  B(`wie hoch (?:ist|sind) (?:die )?(?:miete|mieten|gesamtmiete|unterkunftskosten)(?: insgesamt)?${ZEITEN}`, Z("unt-f10", "$1")),
  B(`(?:welche|wie viele) (?:buchungen|unterkünfte|häuser|wohnungen|mietverträge) (?:enden|laufen)${ZEITEN}(?: aus| ab)?`, Z("unt-f7", "$1")),
  // Projekte
  B("wie viele stunden (?:sind|wurden|haben wir|hat)(?: schon| bisher)? (?:im |auf dem |für das |beim |in |das )?((?:projekt ).+?)(?: schon| bisher)?(?: geleistet| gearbeitet| verbraucht| gemacht)?(?: worden)?", Z("pro-f3", "〔$1〕")),
  B("welche baustellen? (?:gehört|gehören|sind|gibt es|hat|haben)(?: alles)? (?:zu |zum |im |in |beim )?(?:dem )?(projekt .+)", Z("pro-f10", "〔$1〕")),
  B("welche[s]? projekte? (?:ist|sind|liegt|liegen) über (?:dem |dem geplanten )?(?:soll|budget|plan)", Z("pro-f3")),
  B("wie (?:weit ist|steht|steht es um|steht es mit|weit sind wir (?:bei|mit|im))(?: das| dem)? (projekt .+)", Z("pro-f3", "〔$1〕")),
  B("(?:wer ist|wie heißt) der (?:kunde|auftraggeber) (?:von|für|bei|vom) (?:dem )?(projekt .+)", Z("pro-f10", "〔$1〕 kunde")),
  B("(?:zu welchem projekt gehört)(?: die baustelle)? (.+)", Z("pro-f10", "〔$1〕")),
];
/** Au téléphone de l'Einsatzleitung (24.12., « zwanzig neue Fragen ») : lues avant l'ALLTAG. */
const FUNKTION = "(sis?|sipos?|sicherungsposten|sakras?|sicherungsaufsichten|sas|büps?|helfer)", WANN_MEHR = ZEITEN.replace("am \\S+", "am wochenende|dieses wochenende|nächstes wochenende|letztes wochenende|an silvester|an neujahr|an heiligabend|(?:an |über )?weihnachten|zwischen den jahren|am \\S+");
const TELEFON = [
  B(`wen (?:kann|könnte|soll) ich${WANN_MEHR}(?: noch)?(?: (?:nach|in|auf|zu) .+?)?${WANN_MEHR}(?: noch)? (?:schicken|einsetzen|einteilen|einplanen|nehmen|anrufen)`, "Wer ist frei$1$2"),
  B(`(?:welche|bei welcher|in welcher|gibt es eine?|haben wir eine?|auf welcher)(?: offene)? (?:schicht|schichten|baustelle|baustellen)(?: (?:hat|haben|ist|sind|fehlt|läuft|laufen))?${WANN_MEHR}(?: noch)? (?:keinen sakra|ohne sakra|ein sakra|der sakra|kein sakra)${WANN_MEHR}`, Z("plan-f20", "$1$2")),
  B(`wo (?:fehlt|fehlen|ist|haben wir)${WANN_MEHR}(?: noch)? (?:ein |der |kein |keinen )?sakras?${WANN_MEHR}`, Z("plan-f20", "$1$2")),
  B(`(?:wer hat|hat (?:jemand|einer|wer)|haben welche)(?: für)?${WANN_MEHR} (?:zwei|2|mehrere|doppelte) schichten${WANN_MEHR}(?: am selben tag| an einem tag)?`, Z("plan-f21", "$1$2")),
  B(`(?:wer|ist (?:jemand|einer|wer)|wen habe ich) (?:ist|hat|habe ich)?${WANN_MEHR} ?(?:doppelt|zweimal) (?:eingeplant|verplant|eingeteilt|drin)${WANN_MEHR}`, Z("plan-f21", "$1$2")),
  B(`(?:wer|sind alle|ist jeder|ist jemand) ?(?:ist|sind|kam|war)?${WANN_MEHR}(?: schon| alle)? ?(?:zu spät|unpünktlich|pünktlich)(?: gekommen| da| angekommen| dran| vor ort| gewesen)?`, Z("plan-f22", "$1 zu spät")),
  B(`(?:wer|haben sich alle|hat sich jeder|haben alle sich|wer von den leuten) ?(?:hat sich|ist)?${WANN_MEHR}(?: schon| noch)?(?: nicht)? (?:vor ort)(?: gemeldet)?`, Z("plan-f22", "$1")),
  B(`(?:wer hat sich|haben sich alle|hat sich jeder)(?=.* (?:heute|gestern|eingecheckt))${WANN_MEHR}(?: schon| noch)?(?: nicht)? (?:eingecheckt|gemeldet)`, Z("plan-f22", "$1")),
  B(`(?:sind|wer ist|wer ist noch nicht|ist)(?: schon| alle| meine leute| die leute)+${WANN_MEHR} (?:vor ort|angekommen|auf der baustelle)`, Z("plan-f22", "$1")),
  B(`(?:welche[rs]?|wer (?:ist|von den)|gibt es|haben wir|ist|habe ich)(?: noch)?(?: ein| einen| als)? ?${FUNKTION}(?: ist| sind| hat| haben)?${WANN_MEHR}(?: noch)? (?:frei|verfügbar|nicht eingeplant)${WANN_MEHR}`, Z("plan-f23", "$1$2$3 frei")),
  B(`(?=.* (?:heute|morgen|übermorgen|gestern|woche|wochenende|kw|am|an|im einsatz|eingeplant|draußen|im plan)\\b)(?:wie viele|welche[r]?|wer (?:ist|arbeitet|kommt|macht)(?: der| als)?) ?${FUNKTION}(?: (?:habe ich|haben wir|sind|arbeiten|arbeitet|ist|gibt es|kommen|brauchen))${WANN_MEHR}(?: (?:auf|in|bei) (.+?))?(?: im einsatz| eingeplant| draußen| da| im plan)?`, Z("plan-f23", "$1$2 〔$3〕")),
  B(`(?:wer ist|wer macht)${WANN_MEHR}(?: der| den| als)? ${FUNKTION}(?: (?:auf|in|bei) (.+?))?${WANN_MEHR}`, Z("plan-f23", "$2$1$4 〔$3〕")),
  B(`(?:wurde|ist|haben (?:wir|alle)|hast du|haben die leute)(?: schon)?(?: der| den)? plan(?: für)?(?: die)?${WANN_MEHR}(?: schon| auch)? (?:verschickt|gesendet|raus|rausgegangen|versendet|bekommen|geschickt|draußen)(?: worden)?`, Z("plan-f24", "$1")),
  B(`(?:wer|wem) (?:hat|haben|fehlt)(?: noch)?(?: den| der| seinen| sein| keinen)? plan(?: für)?(?: die)?${WANN_MEHR}(?: noch)?(?: nicht)?(?: bekommen| erhalten| gekriegt)?`, Z("plan-f24", "$1")),
  B(`wer (?:hat|kommt auf|arbeitet|ist)${WANN_MEHR} (?:mehr als|über) (\\d{1,3}) (?:stunden|std|h)(?: gearbeitet| geplant| im plan| in der woche| pro woche)?${WANN_MEHR}`, Z("plan-f18", "$1$3 mehr als $2 stunden")),
  B(`(?:wo|bei wem|auf welcher baustelle|wer) (?:fehlt|fehlen)${WANN_MEHR}(?: noch)? (?:einer|jemand|eine person|ein mann|leute|personal|wer|noch wer)${WANN_MEHR}`, Z("plan-f6", "$1$2")),
  B(`(?:ist|sind|haben wir) (.+?)${WANN_MEHR}(?: voll| komplett| ganz| vollständig)? (?:besetzt|voll|komplett)${WANN_MEHR}`, Z("plan-f6", "〔$1〕$2$3")),
  B(`wer war${WANN_MEHR} (?:in|auf|bei) (?:der baustelle )?(.+?)${WANN_MEHR}`, "Wer hat$1$3 auf $2 gearbeitet"),   // MA-1 25.12 : « arbeitet am 22. » war der nächste Monat
  B(`(?:wann|um wie viel uhr) (?:fängt|beginnt|startet|geht) (?:die schicht|es|die baustelle|die arbeit)${WANN_MEHR} (?:in|auf|bei) (.+?)${WANN_MEHR}(?: an| los)?`, "Wer arbeitet$1$3 auf $2"),
  B(`wer (?:kommt|fährt)${WANN_MEHR} mit welchem (?:auto|wagen|bus|fahrzeug)${WANN_MEHR} (?:nach|zu|auf|in) (.+?)${WANN_MEHR}`, Z("fg-f1", "〔$3〕$1$2$4")),
];
/** Les mêmes tournures dites par un Mitarbeiter : toujours sur lui. */
const ALLTAG_MA = [...maMehr({ B, Z, ZEIT: WANN_MEHR }),
  B(`(?:habe|arbeite|muss|mache|bin) ich${WANN_MEHR}(?: noch| eine| mal| wieder)* ?(?:nachtschichten|nachtschicht|nachts|in der nacht|nachtdienst)(?: arbeiten| gehabt)?${WANN_MEHR}`, Z("ma-f1", "$1$2")),
  B(`(?:wie viele|welche) (?:nächte|nachtschichten|nachtstunden|schichten) (?:habe|hatte|mache|arbeite|muss) ich${WANN_MEHR}(?: noch)?${WANN_MEHR}(?: arbeiten)?`, Z("ma-f1", "$1$2")),
  B(`(?:bin|mache|arbeite) ich${WANN_MEHR}(?: der| als| ein)? (?:sakra|sipo|sicherungsposten|sicherungsaufsicht|sas|büp|helfer)${WANN_MEHR}`, Z("ma-f1", "$1$2")),
  B(`als was (?:arbeite|bin) ich${WANN_MEHR}(?: eingeteilt| eingeplant)?`, Z("ma-f1", "$1")),
  B(`(?:wann|um wie viel uhr) (?:muss|fange|beginne|starte|soll) ich${WANN_MEHR}(?: mit der arbeit| arbeiten)?(?: anfangen| an| beginnen| da sein| auf der baustelle sein)?`, Z("ma-f1", "$1")),
  B(`(?:habe|bekomme|nehme|fahre) ich${WANN_MEHR}(?: wieder| noch)? (?:das gleiche|dasselbe|das selbe|mein|ein anderes|ein) (?:auto|fahrzeug|wagen)${WANN_MEHR}`, Z("ma-f18", "$1$2")),
  B(`(?:um wie viel uhr|wann) (?:ist|fahren wir|geht es|fährt das auto)${WANN_MEHR}(?: die)?(?: abfahrt| ab| los)?`, Z("ma-f8", "$1")),
  B("(?:wann (?:kommt|bekomme ich|kriege ich|gibt es|ist)(?: mein| das| endlich)? (?:geld|lohn|gehalt|lohnabrechnung|abrechnung|zahltag)|(?:was|wie viel) verdiene ich.*|wie hoch ist mein (?:lohn|gehalt).*)", Z("ma-f13", "wann")),
  B(`(?:wie viele?|habe ich|welche|was ist mit meinen) ?(?:überstunden|plusstunden|minusstunden)(?: habe ich| hab ich)?${WANN_MEHR}(?: gemacht| gesammelt)?`, Z("ma-f5", "$1 Überstunden")),
  B(`ich (?:habe|hab) (?:überstunden|plusstunden|minusstunden)${WANN_MEHR},? wie ?viele?`, Z("ma-f5", "$1 Überstunden")),
  B("wie (?:ist|steht) mein (?:stundenkonto|zeitkonto)|was (?:steht|ist)(?: bei mir)? auf(?: dem| meinem)? überstundenkonto(?: bei mir)?", Z("ma-f5", "Überstunden")),
  B("(?:kann|darf|möchte|will|wie kann|wie) (?:ich )?(?:.+ )?(?:schicht|dienst) (?:tauschen|abgeben|wechseln)", Z("ma-f10", "schicht tauschen")),
  B(`(?:wann )?habe ich${ZEITEN}(?: noch)? urlaub`, "Wie viel Urlaub habe ich noch"),
  B("(?:welches material|welche geräte|welches werkzeug|was)(?: habe ich| liegt| ist)(?: noch| gerade| alles)*(?: (?:bei mir|ausgeliehen|vom lager|auf meinen namen|an material))+|welche[s]? (?:material|geräte|werkzeug|artikel) habe ich(?: noch| gerade| alles)*|(?:was|welches material|welche geräte) muss ich(?: noch| alles)*(?: ans lager| im lager)? (?:zurückgeben|zurückbringen|abgeben)|habe ich(?: noch)? material(?: bei mir)?", Z("ma-f21")),
  B(`(?:welche|was für|welches|was an) ${PSA_WORT} (?:habe|bekomme) ich(?: schon| noch| alles)*(?: bekommen| erhalten| unterschrieben)?`, Z("ma-f23")),
  B("(?:wie (?:ist|lautet) (?:die )?|welche |was ist die |ich brauche die |gib mir die )?(?:telefon|handy)?-?(?:nummer|telefonnummer|handynummer)(?: hat| von| der| vom| des| für)*(?: die| den| dem| der)? (?:einsatzleitung|einsatzleiter|büro|geschäftsführung|chef|chefin|dispo|disposition|firma|sakra)", Z("ma-f22")),
  B("(?:wen (?:kann|soll|muss|rufe) ich(?: an)?(?: im notfall| bei problemen| bei fragen)?(?: anrufen| an)?|(?:wie|wo) erreiche ich (?:die einsatzleitung|den einsatzleiter|das büro|die geschäftsführung|den chef|die chefin|meinen sakra)|wen rufe ich an(?: im notfall)?|welche nummer(?:n)? (?:kann|soll) ich(?: im notfall)? anrufen|(?:wie|wo) kann ich (?:die einsatzleitung|das büro) (?:anrufen|erreichen))", Z("ma-f22")),
  B("(?:wie viele (?:kilometer|km) hat mein (?:auto|wagen|fahrzeug|bus)(?: gefahren| drauf)?|(?:wie ist (?:der )?|welchen )?kilometerstand(?: hat| von)? mein(?:em)? (?:auto|wagen|fahrzeug))", Z("ma-f18")),
  B(`mit wem (?:(?:hab|habe|hatte|war|bin) ich (?:am )?(?:letzten )?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?: zusammen)? (?:gearbeitet|dienst|schicht|eingeteilt|eingeplant|unterwegs|da)|arbeitete ich (?:am )?(?:letzten )?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))`, Z("ma-f17", "am letzten $1$2")),
  B(`mit wem (?:hab|habe|hatte|war|bin) ich${ZEITEN}(?: zusammen)? (?:gearbeitet|dienst|schicht|eingeteilt|eingeplant|unterwegs|da)`, Z("ma-f17", "$1")),   // FONCTIONS-2, 25.12. : le passé garde « mit wem »
  B(`(?:mit wem arbeite(?:te)? ich|wer arbeitet${ZEITEN} mit mir|wer ist${ZEITEN} (?:mit mir )?(?:im|in meinem) team|wer ist mein team)${ZEITEN}(?: zusammen)?`, Z("ma-f17", "$1$2$3")),
  B(`welche[s]? (?:auto|fahrzeug|wagen) (?:habe|fahre|nehme|bekomme) ich${ZEITEN}`, Z("ma-f18", "$1")),
  B("(?:(?:wann|an welchen tagen|welche tage) habe ich(?: wieder| das nächste mal| mal| als nächstes)* frei|wann ist mein(?: nächster)? freier tag)", Z("ma-f19")), B(`(?:wann|an welchen tagen|welche tage) (?:habe|hab|bin) ich${ZEITEN}(?: noch| mal| wieder)* frei${ZEITEN}`, Z("ma-f1", "frei$1$2")),   // 26.12 (ZWILLING-SMART-4) : mit einem Zeitraum die freien Tage darin
  B(`(?:welche adresse hat|wie (?:ist|lautet) die adresse von|wo (?:ist|liegt)) (?:meine|meiner) (?:nächste |nächsten |neue )?baustelle${ZEITEN}`, Z("ma-f20", "$1")),
  B(`(?:wer ist${ZEITEN} (?:mein|der) (?:ansprechpartner|bauleiter)(?: auf (?:der|meiner) baustelle)?|wen rufe ich auf (?:der|meiner) baustelle an)${ZEITEN}`, Z("ma-f20", "$1$2 ansprechpartner")),
];
const MEHR = [...zahlFragen({ B, Z, ZEIT: WANN_MEHR }), ...lohnSaetze({ B, Z, ZEIT: WANN_MEHR }), ...hausSaetze({ B, P, Z, ZEIT: WANN_MEHR }), ...ressourcenFragen({ B, P, Z, ZEIT: WANN_MEHR }), ...geldFragen({ B, Z, ZEIT: WANN_MEHR }), ...personalFragen({ B, P, Z, ZEIT: WANN_MEHR, LEUTE }), ...mehrFragen({ B, P, Z, ZEIT: WANN_MEHR, LEUTE, HAUS, FUNKTION })];
const FREMDE = fremdeFragen({ B, Z });
const GELD = null;   // chez tout le bureau : sans le droit, la réponse est le refus, jamais un texte à côté ; le droit se vérifie dans la question (darfLohnGeld)
const BUERO = [
  // Lohn
  B(`welche (?:ist-?)?(?:zeiten|stunden)(?: sind)?${WANN}${NOCH} (?:nicht|un)[- ]?(?:geprüft|entschieden|freigegeben)`, "Welche Ist-Zeiten fehlen noch$1"),
  B(`(?:bei wem|wo) (?:weicht|weichen) (?:die )?(?:zeit|zeiten|stunden|ist-zeit|ist-zeiten)${WANN} vom plan ab`, "Welche Ist-Zeit weicht vom Plan ab$1"),
  B("(?:bei wem|wo) (?:stimmt|stimmen|passt|passen) die (?:zeit|zeiten|stunden)(?: noch)? nicht", "Welche Ist-Zeit weicht vom Plan ab"),
  B("wie viele (?:leute|mann|kollegen) (?:haben wir|sind wir|gibt es)(?: insgesamt| bei uns)?", "Wie viele Mitarbeiter haben wir"),
  B("(?:was|wie viel) (?:verdient|bekommt|kriegt) (.+?)(?: im monat| pro stunde| die stunde)?", Z("lohn-f14", "〔$1〕")),
  B(`(?:welche |bei wem sind )(?:zeiten|stunden|ist-zeiten)(?: sind)?${WANN}${NOCH} (?:offen|nicht genehmigt|nicht bestätigt)`, "Welche Ist-Zeiten fehlen noch$1", ["lohn"]),
  B("(?:wer hat|bei wem fehlt|wem fehlt)(?: noch)? (?:keinen|der|ein|den)? ?(?:nachweis|stundennachweis|lohnnachweis)(?: bekommen| erhalten)?", "Für wen fehlt der Stundennachweis", ["lohn"]),
  B("(?:was hält uns auf|was fehlt noch|warum können wir nicht abschließen|können wir (?:den monat )?(?:abschließen|zumachen|schließen)|ist der monat fertig|sind wir fertig)", "Was blockiert den Abschluss des Monats", ["lohn"]),
  B(`welche (?:zeiten|stunden) muss ich${WANN}${NOCH} (?:prüfen|freigeben|entscheiden)`, "Welche Ist-Zeiten fehlen noch$1", ["lohn"]),
  B(`wer hat${WANN} (?:nachts|in der nacht) gearbeitet${WANN}`, "Wie viele Nächte gab es$1$2", ["lohn"]),
  B("was fällt(?: (?:im|in) (\\S+))? auf", "Prüfe den Monat $1 und sag mir, was auffällt", ["lohn"]),
  B("ist der (?:monat )?(\\S+)(?: schon)? (?:geschlossen|abgeschlossen|zu)", "Was blockiert den Abschluss im $1", ["lohn"]),
  B("(?:welche|gibt es)(?: lohn-?)? ?(?:fragen|klärungen|fälle|klärfälle|rückfragen)(?: sind)?(?: noch)? (?:offen|ungeklärt)", "Welche Lohn-Klärungen sind offen", ["lohn"]),
  B("(?:warum|wieso) (?:hat|bekommt|kriegt|verdient) (.+?)((?: (?:diesen monat|letzten monat|im \\S+))?) (?:weniger|mehr)(?: geld| lohn)?(?: bekommen| gekriegt| verdient)?(?: als .+)?", Z("lohn-f13", "〔$1〕$2"), GELD),
  B("(?:warum|wieso) (?:ist|hat sich) (?:der |die )?(?:lohn|betrag|abrechnung|auszahlung)(?: von)? (.+?)((?: (?:diesen monat|letzten monat|im \\S+))?) (?:geändert|anders|niedriger|höher|gesunken|gestiegen|weniger|mehr)", Z("lohn-f13", "〔$1〕$2"), GELD),
  B("(?:wessen lohn|bei wem) (?:ist|fehlt)(?: der lohn| die freigabe| noch)*(?: noch)? ?(?:nicht freigegeben|nicht frei)?", "Wessen Lohn freigegeben, wer nicht", GELD),
  B("ist (?:der lohn|die abrechnung) von (.+?)(?: schon)? freigegeben", Z("lohn-f16", "〔$1〕"), GELD),
  B("(?:was|wie viel) hat (.+?)((?: (?:diesen monat|letzten monat|im \\S+))?) (?:verdient|bekommen)", Z("lohn-f14", "〔$1〕$2"), GELD),
  B("wer hat(?: noch)? (?:keinen stundensatz|keinen satz)", "Wem fehlt der Stundensatz", GELD),
  B("wie (?:hoch|viel) (?:ist|sind|macht) (?:die |der )?(?:lohnsumme|löhne|lohn insgesamt|gesamte lohn)(.*)", "Wie hoch ist die Lohnsumme$1", GELD),
  B("(?:welche|gibt es|wie viele)(?: noch)?(?: offene)? (?:abzüge|abzug)(?: (?:gibt es|sind|haben wir|offen|noch|diesen monat|letzten monat|im \\S+))*", "Welcher Vorschuss ist offen", GELD),
  B("(?:welche|gibt es)(?: neue| offene)? (?:reklamationen|stunden-reklamationen|beschwerden)(?: sind| gibt es)?(?: noch)?(?: offen| neu)?", "Welche Stunden-Reklamation ist offen", ["lohn"]),
  B("(?:welche|wessen) stunden (?:sind|wurden|werden) reklamiert", "Welche Stunden-Reklamation ist offen"),
  // Kunden und Angebote
  B(`(?:wer|welcher) ist unser (?:größter|bester|wichtigster) (?:kunde|auftraggeber)${WANN}`, "Welcher Kunde hat$1 die meisten Aufträge"),
  B(`wie viele aufträge (?:hat|haben wir (?:von|für|bei)) (?!wir\\b)(.+?)${WANN}`, "Wie viele Aufträge je Kunde bei $1$2"),
  B(`(?:wie viele aufträge haben wir|welche kunden haben wir)${WANN}`, "Wie viele Aufträge je Kunde$1"),
  B(`für (?:welchen kunden|wen) arbeiten wir${WANN} am (?:meisten|wenigsten)`, "Welcher Kunde hat$1 die meisten Aufträge"),
  B(`(?:welcher|welche) (?:kunde|auftraggeber) (?:hat|bringt|gibt)(?: uns)?${WANN} (?:die |am )?(?:meisten?|wenigsten?) (?:aufträge|arbeit)${WANN}`, "Welcher Kunde hat$1$2 die meisten Aufträge"),
  B("(?:gibt es|welche|haben wir)(?: neue| offene)? anfragen(?: vom kunden| von kunden| sind neu| sind offen)?", "Welche Projektanfrage ist neu", ["projektmanager"]),
  // Fuhrpark
  B("gab es(?: .+)? (?:einen )?(?:unfall|unfälle)(?: .+)?", "Welche Fahrzeug-Ereignisse sind offen", ["fuhrpark"]),
  B(`wer darf${WANN}(?: ein auto| autos)? fahren`, "Wer hat einen gültigen Führerschein"),
  B(`(?:welche |stehen |gibt es )?(?:reparatur|reparaturen)(?: stehen| sind| gibt es)?${WANN}${NOCH}(?: an| offen| fällig)?`, "Welche Fahrzeug-Ereignisse sind offen"),
  B(`welche[s]? (?:auto|autos|fahrzeug|fahrzeuge|wagen) (?:wird|werden|ist|sind)${WANN}${NOCH} nicht (?:benutzt|gebraucht|genutzt|im einsatz|vergeben)`, "Welche Fahrzeuge sind frei$1"),
  // Unterkunft
  B(`wer (?:zieht|ziehen|reist|reisen)${WANN}${NOCH} (?:aus|ab)`, "Welcher Auszug steht an$1"),
  B(`wer (?:zieht|ziehen|reist|reisen)${WANN}${NOCH} (?:ein|an)`, "Welcher Einzug steht an$1"),
  B(`wer kommt${WANN}${NOCH} an`, "Welcher Einzug steht an$1", ["unterkunft"]),
  B("welche verträge (?:laufen|enden)(?: bald| demnächst)?(?: aus| ab)?", "Welche Unterkunft endet bald", ["unterkunft"]),
  B("(?:bis )?wann (?:müssen|muss) (?:wir|man|ich) (?:aus|in) (?:der |dem |die |das )?(.+?) (?:raus|ausziehen|räumen)(?: sein)?", "Wann endet die Unterkunft $1"),
  B("(?:sind|haben) wir (?:irgendwo |ein haus )?überbelegt", "Welches Haus ist überbelegt"),
  B(`(?:haben|hat) (?:alle|jeder)(?: leute)? (?:in|auf|bei) (.+?) (?:ein bett|ein zimmer|einen schlafplatz)`, "Wo schlafen die Leute in $1"),
  B(`was kostet (?:die |das |der )?((?:pension|hotel|haus|wohnung|ferienwohnung|unterkunft) .+)`, "Was kostet die Unterkunft $1"),
  // Verwaltung
  B(`(?:bei wem|wem) (?:fehlt|fehlen)${NOCH} (?:ein |der |die )?(?:nachweis|nachweise|schein|scheine|pflicht-nachweis)`, "Wer ist nicht planbar"),
  B(`wer (?:braucht|muss)${NOCH} (?:eine |zur )?(?:neue )?(?:untersuchung|vorsorge)`, "Welche Untersuchung läuft ab"),
  B(`ist (?:der|die|das) (?:ausweis|nachweis|schein|sipo-schein|zertifikat)(?: von)? (.+?)${NOCH} gültig`, "Welche Nachweise von $1 laufen ab"),
  B(`welche (?:schulung|schulungen) (?:stehen|steht|sind|kommen|gibt es)${WANN}${NOCH}(?: an| geplant| offen)?`, "Welche Schulung endet wann"),
  B("welche (?:dokumente|scheine|unterlagen) (?:muss|soll) ich(?: noch)? prüfen", "Welche Dokumente sind noch nicht geprüft"),
  B("welche post (?:ist|liegt|gibt es)(?: noch| gerade)*(?: offen| da| neu)?", "Welcher Posteingang ist offen"),
  // Kraftstoff
  B("welche baustelle (?:braucht|verbraucht|frisst|hat) am (?:meisten|wenigsten) (?:sprit|diesel|benzin|kraftstoff)(?: verbraucht)?", "Welche Baustelle hat am meisten Kraftstoff gekostet"),
  B("wer hat (?:zu viel|auffällig viel) getankt", "Was ist beim Kraftstoff auffällig"),
  B("was hat (.+?) getankt", "Wie oft hat $1 getankt"),
  B("welche belege (?:muss|soll) ich(?: noch)? prüfen", "Welche Tankbelege muss ich prüfen", ["kraftstoff"]),
  B(`welche (?:anfragen|tankanfragen) (?:habe ich|haben wir|wurden|sind)${WANN}${NOCH} genehmigt(?: worden)?`, "Wer hat$1 getankt", ["kraftstoff"]),
  // Material
  B(`was muss${WANN} (?:raus|hinaus|mit)`, "Was geht$1 hinaus", ["material"]),
  B("(?:was|welches (?:gerät|material)) (?:ist|sind) (?:kaputt|defekt|beschädigt)", "Welches Material ist defekt oder verloren", ["material"]),
  B("welche[s]? (?:gerät|geräte|material) (?:muss|müssen)(?: noch)? (?:geprüft|repariert) werden", "Welches Material ist defekt oder verloren"),
  B("(?:wer hat|was wurde|was ist) (?:etwas |material |ein gerät )?verloren(?: gegangen| worden)?", "Welches Material ist defekt oder verloren", ["material"]),
  B("(?:was|welches material) liegt(?: noch)? (?:auf|in|bei) (?:der )?(?:baustelle )?(.+)", "Wer hat das Material auf $1", ["material"]),
  B(`was (?:braucht|benötigt) (?:die baustelle )?(.+?)${WANN}(?: an material)?`, "Was geht$2 hinaus nach $1", ["material"]),
  B(`ist(?: für)?${WANN}${NOCH} alles (?:bereit|fertig|gepackt|da)`, "Welches Material fehlt$1", ["material"]),
  // Fahrgemeinschaft
  B(`wer hat${WANN}${NOCH} (?:keine (?:fahrt|mitfahrt|mitfahrgelegenheit)|kein auto|keinen fahrer)`, "Wer hat$1 keinen Platz im Auto", ["fahrgemeinschaft"]),
  B("(?:wo|in welchem auto|bei wem) (?:ist|sind|gibt es)(?: noch)? (?:ein |plätze |einen )?(?:platz|plätze)? ?frei(?:e plätze|en platz)?", "In welchem Auto ist noch ein Platz frei", ["fahrgemeinschaft"]),
  B(`welche (?:autos|fahrten|wagen) sind${WANN}${NOCH} (?:voll|besetzt)`, "In welchem Auto ist$1 noch ein Platz frei"),
  B(`wie viele (?:autos|fahrten|wagen) (?:fahren|gibt es|haben wir)${WANN}`, "Wer fährt$1 von wo", ["fahrgemeinschaft"]),
  B(`wann (?:muss|fährt|soll) (.+?)${WANN} (?:los|ab|losfahren|abfahren)`, "Wer fährt$2 mit $1 von wo"),
  B(`wer (?:holt|nimmt) (.+?)${WANN} (?:ab|mit)`, "Wer fährt$2 mit $1 von wo"),
  B(`wo ist${WANN} (?:der |unser )?treffpunkt (?:für|in|bei) (.+)`, "Wer fährt$1 nach $2 von wo"),
  B(`wer kann${WANN}(?: ein auto| autos)? fahren`, "Wer hat einen gültigen Führerschein"),
  // Projekte und Statistik
  B("was fehlt(?: uns)?(?: noch)? (?:für|bei|auf) (?!morgen|heute|diese|nächste|am |deine|meine|den |die |das )(.+)", "Was fehlt uns für diesen Auftrag $1", ["projektmanager", "chefin", "master"]),
  B("wie viele stunden (?:sind|haben wir|bleiben)(?: noch)? (?:übrig |frei |offen )?(?:bei|für|in|auf) (.+?)(?: noch)?(?: übrig| frei| offen)?", "Wie steht Soll gegen Ist bei $1", ["projektmanager", "chefin", "master", "statistiker"]),
  // LN-Management
  B("(?:welche|was) muss ich(?: heute| noch)* prüfen", "Welche Leistungsnachweise muss ich prüfen", ["lnb"]),
  B(`(?:was|welche ln|welche leistungsnachweise) (?:ist|sind)${WANN} (?:reingekommen|hereingekommen|eingegangen|angekommen|gekommen|neu)`, "Welche Leistungsnachweise sind eingegangen$1", ["lnb"]),
  B("(?:wen|wem) (?:muss|soll) ich(?: heute| noch)* (?:erinnern|anmahnen|nachfragen)", "Welche Leistungsnachweise fehlen", ["lnb"]),
  B(`auf (?:welche|wessen) (?:unterschrift|unterschriften) (?:warten|wartet)(?: wir| man)?${NOCH}`, "Welche Unterschrift vom Kunden fehlt"),
  B(`(?:wer|welcher kunde) (?:muss|müssen|soll|sollen)${NOCH}(?: heute| diese woche)?(?: den| die)?(?: ln| leistungsnachweise?)? unterschreiben`, "Welche Unterschrift vom Kunden fehlt", ["lnb", "chefin", "master", "projektmanager", "einsatzleiter"]),
  B(`(?:von wem|bei wem|wem) (?:fehlt|fehlen)${WANN}${NOCH} (?:der|die|ein|noch)? ?(?:ln|leistungsnachweise?)${WANN}`, "Welche Leistungsnachweise fehlen$1$2"),
  B("welche (?:ln|leistungsnachweise) (?:kann|können|darf|dürfen) (?:ich|wir) (?:an den |zum |dem )?kunden? (?:schicken|senden|geben)", "Was fehlt den Entwürfen der Leistungsnachweise"),
  B(`(?:welcher kunde|wer) wartet${NOCH} auf (?:den|einen|seinen|die) (?:ln|leistungsnachweise?)`, "Was fehlt den Entwürfen der Leistungsnachweise"),
  B("(?:welche|gibt es) (?:ln|leistungsnachweise)(?: sind| fehlen)?(?: schon)? (?:älter als|seit mehr als|über) (?:eine|einer|1) woche(?: offen)?", "Welche alten Leistungsnachweise fehlen"),
];
/** « Kosten im November » : ohne Verb, und doch deutsch. */
const KURZ = /^ (?:die |unsere |alle )?(?:fahrt|reise|gesamt|lohn|arbeits|personal)?(?:kosten|ausgaben|gewinn|umsatz)(?: |$)/;
/** Kraftstoff (Belege) und Projektmanager (Prozessketten) haben zu diesen Sätzen ihre eigene Liste ; die Zeile vom Zwilling kommt darunter. */
const EIGENE_LISTE = /^⇢(?:fuel-f1|pro-f5)\b/;
/** La phrase parlée → la phrase écrite. `woerter` : { baustellen, personen } de la maison (woerterDerWelt), ou null ; `drole` : le profil du bureau (null : un Mitarbeiter, ses phrases restent). */
const BEFEHL = /^ (?:bitte |wily |josan |hey |hallo )*(?:trag|trage|meld|melde|schick|schicke|sende|send|erstell|erstelle|schreib|schreibe|leg|lege|losch|losche|losch|setz|setze|ander|andere|buch|buche|plan|plane|storniere|genehmige|genehmig|lehn|lehne|offne|mach|mache|stell|stelle|verschieb|verschiebe|nimm|teil|teile|weise|bestell|bestelle|erinner|erinnere|bestatige|sperr|sperre|gib frei|druck|drucke|ruf|(?:allen|alle|jedem|jeder|uns|ihm|ihr|ihnen) (?:sagen|bescheid|schreiben|schicken|melden)|informier|informiere|sag allen|kannst du|konntest du|ich mochte|ich will|ich brauche urlaub|ich bin krank|ich habe(?! mein (?:passwort|kennwort))|entfern|entferne|reservier|reserviere|korrigier|korrigiere|starte|start|beende|prufe|mahne|zahl|zahle|ubernimm|tausch|tausche|kundige|kundig|verlanger|verlangere|hol|hole|bring|bringe|notier|notiere|verteil|verteile) /;
const ZAHLNAME = { eins: 1, zwei: 2, drei: 3, vier: 4, "fünf": 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, "zwölf": 12 };
/** Was das Mikrofon trennt oder ausschreibt : « Bus sechs » → « Bus 6 », « Probe Heim » → « Probeheim » (nur ein Ort, den es gibt), « zurück gegeben » → « zurückgegeben ». */
function zusammen(text, woerter) {
  const orte = new Map([...((woerter && woerter.baustellen) || []), ...((woerter && woerter.haeuser) || [])].flatMap((n) => String(n).split(/[^\p{L}]+/u)).filter((w) => w.length > 6).map((w) => [flach(w), w]));
  let t = String(text).replace(/\binf(?:o|ra) ?go\b/giu, "InfraGo").replace(/\b(bus|kombi|kasten|kastenwagen|kleinwagen|transporter|sprinter|wagen) (eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)e?(?=$|[\s?.,!])(?!\s+(?:leute|mann|personen|plätze|wochen|tage))/giu, (_, a, z) => `${a} ${ZAHLNAME[z.toLowerCase()]}`)
    .replace(/\b(?:de[rnms]|die) kleinen? (zwei|drei|vier|fünf|sechs|sieb|acht|neun|zehn)e?ner\b|\b(?:de[rnms]) kleinen? (zwei|drei|vier|fünf|sechs|sieb|acht|neun|zehn)er\b/giu, (_, a, b) => { const z = (a || b).toLowerCase(); return `Kleinwagen ${ZAHLNAME[z === "sieb" ? "sieben" : z]}`; })
    .replace(/\b((?:bus|kombi|kasten|kastenwagen|kleinwagen|transporter|sprinter|wagen) \d+) (?=(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\b)/giu, "$1 im ")   // « kasten 1 november » : der Wagen 1, nicht der 1. November
    .replace(/(^|\s)(zurück|ab|ein|hoch|frei|raus|rein|an|auf|aus) (ge(?:geben|bracht|holt|laden|reicht|schickt|nommen|tragen|bucht|sagt|räumt|liefert|meldet))(?=$|[\s?.,!])/giu, "$1$2$3");
  if (orte.size) { const W = t.split(" "); for (let k = 0; k < W.length - 1; k++) { const m = /^(\p{L}{3,})([?.,!]*)$/u.exec(W[k + 1]), ort = /^\p{L}{3,}$/u.test(W[k]) && m && (orte.get(flach(W[k] + m[1])) || orte.get(`${flach(W[k])}s${flach(m[1])}`)); if (ort) W.splice(k, 2, ort + m[2]); } t = W.join(" "); }
  return t;
}
/** S1 25.12 : Mundart → Schriftdeutsch, dann der Kern des Satzes. Ein Satz des Katalogs und ein Auftrag bleiben, wie sie sind. Auch der Faktenraum liest diesen Satz : was in der Klammer stand, darf keine Zeit setzen. */
export function reinerSatz(roh, woerter = null) { return merk("rein", [roh, woerter], () => reinerSatzLesen(roh, woerter)); }
function reinerSatzLesen(roh, woerter) {
  const text = wochenWort(roh), t = String(text == null ? "" : text); if (!t.trim() || t.startsWith("⇢") || KATALOGSATZ().has(flach(t).replace(/[^a-z0-9]+/g, " ").trim())) return text;
  const m = zusammen(geglaettet(t, woerter), woerter); return BEFEHL.test(` ${flach(m).replace(/[^a-z0-9]+/g, " ").trim()} `) && !/\?/.test(m) && !/^\s*ich (?:möchte|will|habe|hätte) (?:gern\w* )?(?:wissen|gewusst)/iu.test(m) ? m : satzKern(m, woerter);
}
/** Les règles d'abord ; puis le sujet lu par idées (themaWahl1224.js) quand il est sûr : aucune règle n'a parlé, ou elle n'a fait que recopier la phrase. Un ordre n'est jamais lu ici. */
export function schriftlich(gesagt0, woerter = null, drole = null) { return merk("schriftlich", [gesagt0, woerter, drole], () => schriftlichEinmal(gesagt0, woerter, drole)); }
function schriftlichEinmal(gesagt0, woerter, drole) { const s = schriftlichFrei(gesagt0, woerter, drole); return drole ? katalogFest(gesagt0, s, drole) : s; }   // S5 25.12 : der Satz des Katalogs, Wort für Wort, bleibt in seinem Bereich
function schriftlichFrei(gesagt0, woerter = null, drole = null) {
  let text = String(wochenWort(gesagt0) ?? "").replace(/(^|\s)sicherungs\s+(aufsicht|posten)(?!\p{L})/giu, "$1Sicherungs$2");   // « einundfünfzigste Kalenderwoche » → KW 51
  if (/^⇢[a-z]+-f\d+ /.test(String(text || ""))) return text;   // A5 25.12 : schon gelesen ; ein zweites Mal gelesen bekam « ⇢unt-f2 doppelt … » eine andere Frage davor
  text = reinerSatz(text, woerter);
  if (drole) { const e = !KATALOGSATZ().has(` ${flach(text).replace(/[^a-z0-9]+/g, " ").trim()} `.trim()) && eigeneFrage(text, woerter, drole); if (e) return e; }   // A5 25.12 : Fahrt, Unterkunft, Kraftstoff, Lohn (freieSaetzeHaus1225.js)
  if (drole === "lohn") { const l = lohnKurzFrage(text, woerter, drole); if (l) return l; }   // A5 25.12 : der Lohn, nach dem Thema des Satzes ; bei der Geschäftsführung erst nach den genauen Sätzen
  text = zeitWorte(drole ? ohneArtikel(text, woerter) : text, woerter); const roh = text, f = ` ${flach(roh).replace(/[^a-z0-9]+/g, " ").trim()} `, opt = { woerter, ma: !drole, drole }, frei = !(BEFEHL.test(f) && !/\?\s*$/.test(roh)) && !auftragAmEnde(roh) && !KATALOGSATZ().has(f.trim());
  if (drole && /^ (?:welche|was fur) (?:gultigen? )?(?:nachweise?|scheine?|qualifikationen) (?:hat|besitzt) (?!wer |noch |keine?)/.test(f) && !/ (?:nicht|noch keinen?|fehl\w*|ablauf\w*|abgelaufen\w*) /.test(f) && phraseLesen(roh, woerter).arten.has("P")) return `⇢pers-f31 ${roh}`;   // K7 26.12 : die Nachweise dieser Person, nicht nur « ist planbar » (Wily schlägt den Satz selbst vor)
  if (drole && /^ wie viele stunden (?:sind|haben|stehen)(?: wir)?(?: in)? dieser? woche (?:geplant|im plan) $/.test(f)) return `⇢plan-f11 ${roh}`;   // COORD2 : die Stunden der Woche kommen aus dem Wochenplan, nicht vom Zwilling
  const r0 = nachRegeln(text, woerter, drole), r = (drole && nameMitZeit(r0) && mitZeitstueck(roh, (q) => nachRegeln(q, woerter, drole))) || r0;   /* MA-1 25.12 : « sind über die Feiertage alle Schichten besetzt » : das Zeitstück ist kein Name */ const fremd = !!drole && !!(woerter && (woerter.personen || []).length) && (fremderName(r, woerter) || fremderMensch(r, woerter)) && !phraseLesen(roh, woerter).arten.has("J"), vor = frei && !fremd && themaZiel(roh, opt, VORRANG); if (/^⇢plan-f15 〔[^〕]* (?:AG|GmbH|KG|SE|OHG)〕/i.test(r)) return r;
  if (drole && /^⇢lohn-f14\b/.test(r) && /\b(?:(?:die|je|pro|in der)\s+stunde|stundenlohn)\b/iu.test(roh)) return r.replace("⇢lohn-f14", "⇢lohn-f17 satz");   // MA-1 24.12 : « was verdient Max die Stunde » : der Satz, nicht der Monat
  if (drole && !fremd && frei) { const fr = !KATALOGSATZ().has(f.trim()) && (freieFrage(roh, woerter, drole, true) || (!FEST && freieFrage(roh, woerter, drole))); if (fr) return fr; }   // MA-1 25.12 : freie Sätze, nach Gruppen von Wörtern (freieSaetze1225.js) ; eine genaue Regel geht vor
  if (FEST && !(vor && ((DING_VOR.test(vor) && !DING_GUT.test(r)) || (/^⇢fz-f4\b/.test(vor) && /^⇢pers-f12\b/.test(r))))) return r; if (vor && !regelBleibt(r, vor, f)) { const b = drole && !r.startsWith("⇢") ? bueroZiel(roh, woerter, drole, true) : null; return b && regelBleibt(b, vor, f) ? b : vor; }
  if (drole && !r.startsWith("⇢") && /^ wo (?:schlaft|pennt|ubernachtet) /.test(f) && !/ (?:letzte[sn]? mal|zuletzt|baustelle) /.test(f) && phraseLesen(roh, woerter).arten.has("P")) return `⇢unt-f3 ${roh}`;   // A5 25.12 : « wo schläft Max » meint sein Bett, nie seine Adresse
  return r.startsWith("⇢") ? r : (drole && mitZeitstueck(roh, (q) => nachRegeln(q, woerter, drole))) || lohnKurzFrage(text, woerter, drole) || (frei && !fremd && themaZiel(roh, opt)) || (drole && bueroZiel(roh, woerter, drole, true)) || r;   // zuletzt die Ideen von MA-1 (bueroVerstehen1224.js)
}
/** A5 25.12 : hier hat die Regel recht, das Thema überliest ein Wort (« letzte Unterkunft » wurde die jetzige, « wo pennt Ben » der Arbeitsort, « genug Plätze » der Fahrten die Betten). */
const BLEIBT = [[/^⇢plan-f6\b/, / wo fehlt /, /^⇢plan-f8/], [/^⇢fz-f3\b/, / tuv /, /^⇢fz-f22/], [/^⇢unt-f6\b/, / letzte[sn]? mal | letzte unterkunft | zuletzt /], [/^⇢unt-f3\b/, / (?:pennt|schlaft|schlafen|wohnt|ubernachtet) /, /^⇢(?:plan|nb|pers)-/], [/^⇢fg-f9\b/, / plat/, /^⇢unt-/], [/^⇢fg-f1\b/, / abgeholt /, /^⇢mat-/], [/^⇢fz-f6\b/, / (?:mit was|womit|was) fahrt /, /^⇢fg-/], [/^⇢mat-f4\b/, / (?:sachen|zeug|material|kleidung) /, /^⇢koo-/], [/^⇢mat-f6\b/, / (?:letztes mal|gebraucht|verbraucht) /, /^⇢mat-f9/], [/^⇢mat-f3\b/, / wo fehlt /, /^⇢mat-/], [/^⇢mat-f13\b/, / wird .*abgeholt /, /^⇢mat-/], [/^⇢pro-f1\b/, / (?:nehmen|annehmen|stemmen|gestemmt|schaffen) /, /^⇢pro-/]];
const regelBleibt = (r, vor, f) => (/^⇢(?:unt-f3|fz-f4)\b/.exec(vor) || ["-"])[0] === (/^⇢\S+/.exec(r) || [""])[0] || BLEIBT.some(([regel, wort, statt]) => regel.test(r) && wort.test(f) && (!statt || statt.test(vor)));
/** Ab diesem Wert geht das Thema vor den alten Regeln : zwei Ideen und jedes Wort erklärt. */
const VORRANG = 20; let FEST = false;   // eine Regel für den ganzen Satz ist genauer als das Thema ; das Thema geht vor der losen Suche
/** Ein genanntes Ding (Haus, Projekt, Kunde, Konto, Person) mit eigener Karte schlägt auch die ganze Regel, die seinen Namen nicht kennt. */
/** Ein Name, den niemand kennt, irgendwo im Satz : groß geschrieben, oder in einem kurzen Satz ; ein Fachwort oder ein bekannter Kunde ist keiner. */
const fremderMensch = (r, w) => { const satz = r.replace(/^⇢\S+\s*/, ""), n = unbekannteFrage(satz, w); if (!n) return false; const p = phraseLesen(satz, w), k = flach(n).split(/[^a-z0-9]+/).filter((x) => x.length > 2 && !p.worte.some((y, i) => y === x && /[FJHK]/.test(p.dinge.get(i) || ""))); return k.length > 0 && k.every((x) => !wortBekannt(x) && !/^(?:infrago|fwd|fsg|uns|kam|dies\w*|alle\w*)$/.test(x)) && (/^[A-ZÄÖÜ]/u.test(n) || satz.trim().split(/\s+/).length <= 4 || ` ${flach(satz)} `.search(new RegExp(` (?:hat|ist|war|arbeitet|kommt|verdient|von|wohnt|schlaft|fahrt) ${k[0]}[ ?]|^ ${k[0]} (?:arbeitet|hat|ist|kommt|fahrt|schlaft|wohnt|fehlt|war) `)) >= 0); };
/** Eine Regel fand einen Namen (〔Krause〕), den niemand kennt : das muss die Antwort sagen, kein Thema darf ihn schlucken. */
const fremderName = (r, w) => { const m = /〔([A-ZÄÖÜ][^〕]*)〕/u.exec(r) || /^(?:⇢\S+ )?(?:wo ist|wo arbeitet|wann kommt|wie lange ist|mit wem arbeitet|was macht|ist|hat|war|kommt|arbeitet|kann) ([A-ZÄÖÜ]\p{L}+)(?= )/iu.exec(r); if (!m || !/^[A-ZÄÖÜ]/u.test(m[1])) return false; { const p = phraseLesen(r, w), k = flach(m[1]).split(/[^a-z0-9]+/)[0]; if (p.worte.some((y, i) => y === k && /[FJHK]/.test(p.dinge.get(i) || ""))) return false; } const da = new Set([...((w && w.personen) || []), ...((w && w.baustellen) || []), ...((w && w.kunden) || []), ...((w && w.haeuser) || [])].flatMap((n) => flach(n).split(/[^a-z0-9]+/))); return flach(m[1]).split(/[^a-z0-9]+/).filter((k) => k.length > 2).every((k) => !da.has(k) && !wortBekannt(k)); };
const DING_VOR = /^⇢(?:fz-f21|mat-f20|sys-f20|pro-f2[02]|pers-f3[024]|unt-f2[03])\b|^⇢plan-f40 .*(?:schnitt|schichten hat)|^⇢wi-f13 .*bringt|^⇢pro-f12 .*meisten/i, DING_GUT = /^⇢(?:wi-f17|unt-f1?\d|fg-f1?\d|pers-f15|pro-f3)\b/;
const ZEITWORT = ["morgen", "gestern", "heute", "übermorgen", "vorgestern", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag", "woche", "nächste", "letzte"], KURZZEIT = { heut: "heute", morgn: "morgen", mrogen: "morgen", mogen: "morgen", morgem: "morgen", gester: "gestern", nächst: "nächste", wochenede: "Wochenende" };
/** Ein vertippter Tag bleibt ein Tag (COORD2 : « morgn » wurde heute, ohne ein Wort). Ein bekanntes Wort und ein Name bleiben, wie sie sind. */
function zeitWorte(text, woerter) {
  const t = String(text == null ? "" : text); if (t.length > 400) return t; const namen = new Set([...((woerter && woerter.personen) || []), ...((woerter && woerter.baustellen) || [])].flatMap((n) => flach(n).split(/[^a-z0-9]+/)));
  return t.replace(/[\p{L}]{4,11}/gu, (w) => { const k = w.toLowerCase(), n = flach(w); if (KURZZEIT[k]) return KURZZEIT[k]; if (namen.has(n) || wortBekannt(n) || ZEITWORT.some((z) => flach(z) === n)) return w; const z = ZEITWORT.find((s) => Math.abs(s.length - k.length) <= 1 && flach(s)[0] === n[0] && fastGleich(n, flach(s))); return z || w; });
}
let KS = null; const KATALOGSATZ = () => (KS ||= new Set([...SMART_KATALOG, ...FRAGEN_NEU].filter((e) => e.art === "frage").map((e) => flach(e.satz).replace(/[^a-z0-9]+/g, " ").trim())));
export function nachRegeln(text, woerter = null, drole = null) {
  FEST = false; if (drole) { const hf = hausFahrtFrage(text, woerter, drole); if (hf.startsWith("⇢")) { FEST = true; return hf; } if (hf) text = hf; }   // A5 24.12 : Unterkunft und Fahrgemeinschaft, nach dem Thema des Satzes
  { const v = verwaltungFrage(text, woerter, drole); if (v) { FEST = true; return v; } }   // A6 24.12 : die kurzen Fragen der Verwaltung
  { const n = nebenFrage(text, woerter, drole); if (n && n.startsWith("⇢")) FEST = true; if (n) return n.startsWith("⇢") || n === text ? n : nachRegeln(n, woerter, drole); }   // S1 24.12 : die Sätze, die eine Antwort neben der Frage bekamen
  if (istSieben(drole)) { text = siebenWorte(text, woerter); const s7 = siebenFrage(text, woerter, drole, true); if (s7.startsWith("⇢")) return s7; }   // MA-2 : die kurzen und die vertippten Wörter der sieben Profile zuerst
  const roh = String(text == null ? "" : text), f = ` ${flach(roh).replace(/[^a-z0-9]+/g, " ").trim()} `;
  if (drole) { const k = roh.replace(/[?!.\s]*$/, "").trim(), ak = satzAnfang(k), r = FREMDE.find(([re, , nur]) => (!nur || nur.includes(drole)) && kannPassen(re, ak) && re.test(k)); if (r) return k.replace(r[0], r[1]).replace(/\s+/g, " ").trim(); }
  if (!(DEUTSCH.test(f) || KURZ.test(f)) || FREMD.test(f)) return siebenFrage(roh, woerter, drole);
  const orte = (woerter && woerter.baustellen) || [], leute = (woerter && woerter.personen) || [];
  let vor = "";
  let satz = roh.replace(/([\p{L}\p{N}]+)(\.(?=\s|$|\?))?/gu, (alles, wort, punkt = "", stelle = 0) => {
    const w = flach(wort), v = vor; vor = w;
    if (Object.hasOwn(WORTE, w) && !(w === "offne" && (/^(?:ö|oe)/iu.test(wort) || v === "" || v === "wily" || v === "josan" || v === "bitte"))) return WORTE[w] + punkt;   // Z0 24.12 : « Öffne den 22.12. im Plan » ist ein Auftrag, kein « offene »
    if (roh[stelle - 1] === "-" || roh[stelle + alles.length] === "-" || /^\s+(?:AG|GmbH|KG|SE|OHG|UG|mbH)(?![\p{L}])/u.test(roh.slice(stelle + alles.length))) return alles;   // « Muster-Projekt », « Muster AG » : nie ein halber Name
    if (!punkt && /^\s+(?!(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)(?![\p{L}]))(?:\p{Lu}\p{Ll}|\d)/u.test(roh.slice(stelle + alles.length))) return alles;   // S1 25.12 : « bei Übung Zwei » ist ein Projekt mit zwei Wörtern, nicht die Baustelle Übungstal
    if (punkt || ORT_VOR.has(v)) { const g = ORT_VOR.has(v) ? ganz(wort, orte) : ganz(wort, [...orte, ...leute]); if (g) return g; }
    return alles;
  });
  satz = satz.replace(/\bfür (?:den |diesen |kommenden |nächsten )?(?=(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)\b)/gi, "am ");   // « Ist für Montag alles bereit? » : ein Tag, nie ein Name
  satz = satz.replace(/\bwie viel (?=(?:stunden|leute|schichten|personen|autos|fahrzeuge|rechnungen|baustellen|mitarbeiter|kollegen)\b)/i, "wie viele ");
  if (drole) satz = satz.replace(/^\s*ich bin [^.!?]{2,60}[.!]\s+(?=\S)/i, "").replace(/^\s*und (?=(?:was|wie viel|wie hoch|wann|wo|warum|welche[rsn]?) \S+ \S)/i, "");   // qui le dit ne change aucun droit : le profil vient de la connexion
  satz = satz.replace(/\b(der|den|dem|das) (\d{2,4})er(?=\s|$|[?!.,])/giu, "$1 $2");   // « der 103er » : das Auto mit der 103 im Kennzeichen
  const ende = /[?!.\s]*$/.exec(satz)[0], kern = satz.slice(0, satz.length - ende.length), vorn = satzAnfang(kern);   // Z2 26.12 : eine Regel, die anders beginnt, wird nicht geprüft (anfang1226.js)
  for (const [re, neu, nur, stelle] of drole ? [...MEHR, ...TELEFON, ...ALLTAG, ...WENDUNGEN, ...BUERO] : [...ALLTAG_MA, ...WENDUNGEN]) if ((!nur || nur.includes(drole)) && kannPassen(re, vorn) && re.test(kern) && (!stelle || (typeof stelle === "function" ? stelle(re.exec(kern).slice(1).find((g) => g) || "", { orte, leute, ist: istLeute }) : istLeute(re.exec(kern).slice(1).find((g, i) => i >= stelle - 1 && g) || "", leute)))) { FEST = true; const f = kern.replace(re, neu).replace(/\s+/g, " ").trim(); if (/^⇢zw-f[14]\b/.test(f) && istSieben(drole) && zwillingDazu(kern)) { const s = siebenFrage(satz, woerter, drole); if (EIGENE_LISTE.test(s)) return s; } return f.startsWith("⇢") ? (GESTERN.test(kern) && WOCHENTAG.test(f) ? `${f} war` : f) : `${f}?`; }
  return siebenFrage(satz, woerter, drole);   // was keine Regel davor kennt
}
anlauf([WENDUNGEN]); anlauf([ALLTAG, TELEFON, MEHR, FREMDE, BUERO], "buero"); anlauf(ALLTAG_MA, "ma");   // Z2 26.12 : in Ruhe vorbereitet, nicht erst beim ersten Satz (anlauf1226.js)
