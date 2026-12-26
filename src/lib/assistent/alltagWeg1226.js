// ============================================================
//  Z0 · 26.12.2026 (KI aus und an, 110 Fragen der Leitung : auch der sauber gesprochene Satz ging zur falschen Antwort, « Welche Tagesberichte fehlen » bekam die Abwesenheiten) —
//  DER GERADE WEG EINER FRAGE DES ALLTAGS. Die Antwort gibt es im Katalog schon ; hier steht nur, welche Nummer sie hat. Gelesen wird die Sache UND was man von ihr wissen will, nie ein ganzer Satz.
//  Nur Fragen, nie ein Auftrag, nie eine Meldung. Was hier nicht steht, geht den Weg von gestern. Rechte prüft der Katalog selbst. PUR.
// ============================================================
import { istFrageForm, normal } from "./planFrage1225.js";

const HAUS = "(?:unterkunft|unterkünfte|wohnung|pension|hotel|ferienhaus|haus|häuser|zimmer|apartment)", AUTO = /(?:^|\s)(?:autos?|wagen|bus(?:se)?|kombis?|transporter|sprinter|fahrzeuge?|karren?|kleinwagen|kastenwagen)(?=\s)/u;
const BISWANN = "(?:bis wann|wie lang\\p{L}*|bis zu welche[mrn]|wann (?:endet|läuft|ist .* (?:zu ende|aus|vorbei)))";
const w = (muster) => new RegExp(` (?:${muster})(?= )`, "u"), alles = (...m) => (s) => m.every((x) => x.test(s));
const PERSON = (s, o) => (o.personen || []).find((n) => { const T = String(n).toLowerCase().split(/\s+/u); return T.some((x) => x.length > 2 && s.includes(` ${x} `) && !(o.orte || []).some((y) => String(y).toLowerCase().startsWith(x))) || s.replace(/\s/gu, "").includes(T.join("")); }) || "";
const ORT = (s, o) => (o.orte || []).find((n) => { const x = String(n).toLowerCase().split(/\s+/u)[0]; return x.length > 3 && s.replace(/\s/gu, "").includes(x); }) || "";

/** Ein Auftrag mit einer Frage darin (« such mal, wer einspringen kann »), eine Berichtigung (« nicht wer, sondern wo ») : nicht dieser Weg. */
const NICHT = / (?:such\p{L}*|find(?:e|et)?|erinner\p{L}*|excel|erfass|schreib (?:der|dem|die|den|denen|allen)|schreib \p{L}+ (?:wann|zurück)|frag in|halt den|hau|sondern|moment nicht)(?= )|^ (?:schreib|mach|schick|frag|fragen|pack|trag|setz|leg|zieh|gib)(?= )/u;

/** [Nummer oder (Satz, Welt) → Nummer, was alles im Satz stehen muss, was nicht darin stehen darf] ; das Besondere zuerst. */
const WEGE = [
  // Berichte und Stunden
  ["koo-f22", alles(w("tages ?berichte?|tagesbericht\\p{L}*"), w("fehl\\p{L}*|offen\\p{L}*|nicht|keinen?|aus ?steh\\p{L}*")), null],
  ["lohn-f4", alles(w("stunden|std|zeiten|ist ?zeiten|stundenzettel"), w("(?:noch )?(?:nicht|nich|ned|net|nix|keine?|alle|fehl\\p{L}*|jeder)"), w("ein ?getragen|ab ?gegeben|ein ?gereicht|gemeldet|erfasst|gestempelt|eintragen|abgeben|fehlen|fehlt")), /leistungsnach|kunde|rechnung|unterschr|überstund|satz|beleg|gegenüber|(?:^|\s)(?:ln|soll|meint|sagt|plan|ausgezahlt|konto)(?=\s)/u],
  // Krank, Urlaub : bis wann, wer
  [(s, o) => (PERSON(s, o) ? "plan-f8" : ""), alles(w(BISWANN), w("krank\\p{L}*|arbeitsunfähig|au")), /insgesamt|gewesen|(?:^|\s)(?:war|schon)(?=\s)|krankenkasse|lohn|geld|zahl|gefeiert|dieses jahr/u],
  // Wo jemand schläft, wie lange das Haus gemietet ist
  [(s, o) => (PERSON(s, o) ? "unt-f3" : ""), alles(w("wohnt|wohnen|schläft|schlafen|pennt|untergebracht|übernachtet|unterkunft"), w("wo|welche[mnrs]?|wer")), /adresse|anschrift|straße|privat|zu ?hause|gemeldet|zusammen|baustelle|kost|euro|bett frei|schick|schreib|senden|wissen lassen|(?:^|\s)(?:sags|nah|sag ihm|sag ihr)(?=\s)|nähe|nachbar|mitnehmen|stammblatt|akte|(?:^|\s)post(?=\s)|(?:^|\s)mit (?:wer|wem|em|dem|der)?/u],
  [(s, o) => (PERSON(s, o) ? "" : /(?:pension|haus|wohnung) (?!bis |noch |gemietet|gebucht|aus |denn |haben |geht |läuft |endet )\p{L}{4,}/u.test(s) ? "unt-f20" : "unt-f7"), alles(w(HAUS), w(BISWANN), w("gemietet|mietvertrag|vertrag|haben|geht|läuft|endet|noch|reserviert|gebucht")), new RegExp(`${AUTO.source}|schläft|wohnt|fahr|bagger|gerät|weg(?= )|krank`, "u")],
  // Baustellen und Projekte, die zu Ende gehen
  ["nb-f17", alles(w("baustellen?|projekte?"), w("welche|wie viele|was"), w("abgeschlossen|fertig ?geworden|sind (?:schon |alle )?fertig|beendet")), /bald|bis |nächst|januar|februar|wird|werden|bericht|abrechnung|zettel|nachweis/u],
  [(s, o) => (ORT(s, o) ? "" : "pro-f6"), alles(w("baustellen?|projekte?"), w("welche[rs]?|was|wie viele"), w("enden?|endet|fertig|auf ?hör\\p{L}*|hör\\p{L}* .*auf|läuft .*aus|laufen .*aus|aus ?laufen\\p{L}*|zu ende|abgeschlossen|vorbei")), /bericht|abrechnung|zettel|nachweis|vorgang|ruder|stunden|unterschr|schicht|feierabend|heute|uhr|leistungsnach|budget|soll|übrig|mar(?:ge|sche?)|gewinn|am ende (?!januar|februar|dezember|des)/u],
  // Was kaputt ist
  ["mat-f8", alles(w("geräte?n?|material|werkzeuge?|lampen?|leuchten?"), w("kaputt\\p{L}*|defekte?\\p{L}*|alles hin|schon hin|beschädigt\\p{L}*|verloren")), new RegExp(`${AUTO.source}|vertrag|(?:^|\\s)(?:wen|lohn|zweite)(?=\\s)|(?:^|\\s)hab(?=\\s)`, "u")],
  // Wer nicht zahlt
  ["wi-f30", (s) => (w("wer|welche[rn]?|wem|wen").test(s) || /^ (?:kunden?|jemand) /u.test(s)) && ((w("(?:mit|beim|im|in) (?:(?:dem|den|der|seinen|ihren) )?(?:zahl\\p{L}*|bezahlen|rechnung\\p{L}*)").test(s) && w("rückstand|verzug|überfällig|hinterher|hintendran|spät dran|im minus|säumig").test(s)) || (w("mahnung|mahnen|anmahnen").test(s) && w("schick\\p{L}*|schreib\\p{L}*|müss\\p{L}*|brauch\\p{L}*|fällig").test(s)) || (w("zahlt|bezahlt").test(s) && w("nicht|ned|net|nich").test(s) && w("kunden?").test(s))), /leistungsnach|(?:^|\s)ln(?=\s)|lohn|miete|wir (?:selber|selbst)/u],
  ["wi-f30", alles(w("geld|euro|summe|außenstände"), w("kunden?"), w("draußen|offen\\p{L}*|aus ?steh\\p{L}*"), w("wie ?viel|was|wie hoch")), null],
  // Was ich entscheiden und erledigen muss
  ["pers-f33", alles(w("urlaubs ?anträge?\\p{L}*|(?:anträge?|antrag) .*urlaub|urlaub .*anträge?"), w("offen\\p{L}*|wart\\p{L}*|entscheid\\p{L}*|genehmig\\p{L}*|frei ?geb\\p{L}*|bearbeit\\p{L}*|unbearbeitet\\p{L}*|liegen|reingekommen|neu\\p{L}*")), /abgelehnt|wie viel urlaub|stell/u],
  [(s, o) => (PERSON(s, o) ? "" : / aufgaben? /u.test(s) ? "koo-f20" : "koo-f1"), (s) => w("was").test(s) && w("ich|mir|mich").test(s) && w("erledig\\p{L}*|liegen ?geblieben|noch (?:alles )?(?:machen|tun)|zuerst|als erstes|ansteht|steht .*an").test(s), /urlaub|baustell|fahr|material|rechnung|schicht|unterschr|antrag|bestell|lohn|abschluss|(?:^|\s)(?:früh|spät|stunden|gestern|nacht|wily)(?=\s)|automatisch|turnus|besorg|regelmäßig|hab.* erledigt|erledigst|erledigt mein|längst/u],
  // Der Schein einer Person oder aller
  [(s, o) => (PERSON(s, o) && o.drole !== "einsatzleiter" ? "pers-f31" : "pers-f1"), (s) => w("scheine?|schein|ausweise?|nachweise?|sicherungsaufsicht|sakra ?schein|sipo ?schein|quali\\p{L}*|lehrgang|erste hilfe").test(s) && w("läuft .*ab|laufen .*ab|ab ?läuft|ab ?laufen|gilt|gültig\\p{L}*|gelten|bis wann|abgelaufen\\p{L}*").test(s), /führer ?schein|leistungsnach|tüv|vertrag|unterkunft|kunde|gelbe|schick|beleg|wofür/u],
  // Zweiter Teil : je Sache das, was man von ihr wissen will
  ["plan-f8", (s, o) => PERSON(s, o) && w("wann|ab wann|bis wann").test(s) && w("wieder (?:da|zurück|zruck|aus|hier|im dienst|gesund|fit|einsatzbereit)|zurück").test(s) && w("urlaub|krank\\p{L}*|abwesen\\p{L}*|wieder da").test(s), AUTO],
  [(s, o) => (PERSON(s, o) ? "" : "plan-f8"), alles(w("wer|welche leute"), w("urlaub"), w("genehmigt\\p{L}*|bekommen")), /antrag|anträge|zu bekommen|noch urlaub/u],
  ["pers-f32", (s, o) => PERSON(s, o) && w("krank\\p{L}*").test(s) && w("welche[nr]? tage?n?|wie oft|wie viele tage|wann war|war .* wann").test(s), null],
  ["pers-f19", alles(w("krank\\p{L}*"), w("mehr|weniger"), w("als|wie|oder")), null],
  ["pers-f5", alles(w("urlaub\\p{L}*"), w("wie viele?|wieviele?"), w("übrig|rest|noch|offen")), /antr[aä]g|genehmigt|waren/u],
  ["pers-f30", alles(w("wen|wem|welche nummer|wer"), w("anrufen|ruf\\p{L}* .*an|erreich\\p{L}*|informier\\p{L}*|bescheid"), w("was passiert|was passirt|etwas passiert|was zustößt|notfall")), null],
  ["pers-f15", (s, o) => PERSON(s, o) && ((w("als was").test(s) && w("angestellt|beschäftigt|eingestellt|arbeitet").test(s)) || (w("stunden|std").test(s) && w("vertrag|vertraglich|arbeitsvertrag").test(s) && w("woche|wöchentlich|wochenstunden").test(s))), null],
  ["pers-f18", (s, o) => PERSON(s, o) && w("vertrag|arbeitsvertrag").test(s) && w("unterschrieb\\p{L}*|unterzeichnet|unterschrift").test(s), /kunde|miet/u],
  ["pers-f21", alles(w("wer|wie viele?|wieviele?|welche"), w("gekündigt|davon ?gelaufen|aufgehört|ausgeschieden|ausgetreten|verlassen")), /wohnung|unterkunft|auftrag|miet|krank|baustell/u],
  [(s, o) => (ORT(s, o) || /baustelle|ein ?weisung/u.test(s) ? "pers-f4" : "pers-f37"), alles(w("ein ?weisung\\p{L}*|unter ?weisung\\p{L}*"), w("wer|wem|welche\\p{L}*"), w("nicht|fehl\\p{L}*|kein\\p{L}*|noch")), /unterschrift/u],
  ["plan-f10", alles(w("(?:\\p{L}*plan|planung|einsatzplan\\p{L}*)"), w("geändert|änderung\\p{L}*|umgestellt|verändert"), w("wer|was|hat|jemand|welche|seit")), /miet|bauablauf|fahrt|kenntnis|gelesen|mein/u],
  ["plan-f24", alles(w("(?:einsatz|wochen|dienst)?plan"), w("raus|verschickt|veröffentlicht|geschickt|rausgeschickt|rausgegangen|freigegeben"), w("schon|scho|bereits|is|ist|wurde")), /wer muss|fällt|schick\p{L}* (?:den|bitte)/u],
  [(s, o) => (ORT(s, o) ? "plan-f15" : ""), alles(w("ansprech ?part\\p{L}*|bauleiter\\p{L}*|bauleitung"), w("wer|welche[rn]?|wen|nummer|nr|telefon\\p{L}*|name|wie")), null],
  [(s, o) => (ORT(s, o) ? "plan-f19" : ""), (s) => w("(?:für|bei|zu) (?:welche[nmr]?|wem|wen)").test(s) && (w("kunden?|auftraggeber").test(s) || w("machen|arbeiten|sind|läuft|gehört").test(s)) || (w("wer|welche[rn]?").test(s) && w("(?:der )?(?:kunde|auftraggeber)").test(s) && w("ist|is|gehört").test(s)), /wie viel|umsatz|rechnung|stunden|schicht|leute|tag|ansprech|kosten|satz|projekt|person|mehr|will|weniger/u],
  ["plan-f22", alles(w("ein ?gestempelt|gestempelt|(?:nicht|nich|ned|net) (?:\\p{L}+ )?an ?gemeldet|ein ?gecheckt"), w("wer|wann|alle|wie viele?|hat|haben")), /krank|urlaub|schulung|abgemeldet|woche|stunden|alles was|muss ich/u],
  ["plan-f32", alles(w("wer|wen"), w("ein ?springen|ein ?springt|einspringer")), /(?:^|\s)(?:nicht|nur)(?=\s)/u],
  ["koo-f21", (s) => (w("verpasst|versäumt").test(s) && w("ich").test(s)) || (w("was").test(s) && w("heute|seit \\p{L}+").test(s) && w("passiert|geschehen|vorgefallen|losgewesen|los gewesen").test(s)), /baustell|unfall|termin|frist|chat|gruppe|kanal|(?:^|\s)(?:zug|bus|nacht)(?=\s)|ganz ohne/u],
  ["lohn-f23", alles(w("\\p{L}*zuschlag\\p{L}*|\\p{L}*zuschläge\\p{L}*|\\p{L}*zulagen?"), w("prozent|%|wieviel %")), null],
  ["lohn-f31", (s) => w("wer").test(s) && ((w("höchst\\p{L}*|meisten|am meisten|niedrigst\\p{L}*|wenigsten").test(s) && w("stundenlohn|stundensatz|lohn pro stunde").test(s)) || (w("mehr|weniger").test(s) && w("in der stunde|pro stunde|stundenlohn|stundensatz").test(s))), /kunde/u],
  ["lohn-f15", (s, o) => w("vorschuss|vorschuß|vorschüsse").test(s) && w("zurück\\p{L}*|zurück ?gezahlt|abgezogen|verrechnet|offen\\p{L}*|abbezahlt|getilgt|noch").test(s), /beantrag|genehmig|antrag|zahl .*aus|möchte|will/u],
  ["unt-f23", (s, o) => PERSON(s, o) && w("mit wem").test(s) && w("zimmer|wohnt|schläft|unterkunft|pension|haus|bude").test(s), null],
  [(s, o) => (ORT(s, o) ? "unt-f3" : ""), alles(w("leute|mannschaft|jungs|kollegen|alle"), w("schlafen|wohnen|untergebracht|pennen|übernachten|unterkunft"), w("wo|welche[mnr]?")), /kost|euro|bett frei|adresse/u],
  ["unt-f10", alles(w("was|wie viel|wie hoch"), w("betten|unterkünfte|häuser|wohnungen|miete\\p{L}*"), w("kost\\p{L}*|drauf|ausgegeben|ausgeben|zahlen"), w("monat\\p{L}*|insgesamt|zusammen|alle")), /gerät|bagger|maschine|auto|noch offen/u],
  [(s, o) => (ORT(s, o) ? "mat-f24" : ""), alles(w("was|welches|welche"), w("material|zeug|sachen|geräte|kram|(?:steht|liegt) .*(?:rum|herum|von uns)"), w("steht|liegt|haben|ist|sind|noch|rum")), /fehlt|brauch|bestell|bericht|plan|passiert|los|papier|unterlagen|auto/u],
  ["mat-f25", (s) => w("bestellt|bestelt|bestellung\\p{L}*").test(s) && w("schon|offen\\p{L}*|kommt|kommen|wann|welche|was|oder|noch|da").test(s), /essen|schuh|jacke|weste|psa|hose|bei uns|firma|kunde|nach ?bestellt|(?:^|\s)(?:bus|nicht die)(?=\s)|bestell\p{L}* (?:bitte|mir|uns)/u],
  ["mat-f23", alles(w("wer|was"), w("lager"), w("zuletzt|als letzte[rs]?|das letzte mal"), w("mitgenommen|genommen|geholt|entnommen|war|gebucht|raus")), /inventur/u],
  ["qm-f2", alles(w("mängel|mangel|abweichung\\p{L}*|maßnahmen?"), w("über (?:der|die) frist|überfällig\\p{L}*|frist (?:abgelaufen|vorbei|überschritten)|über ?zogen")), null],
  ["qm-f13", alles(w("audit\\p{L}*|prüfer|auditor"), w("bemängelt|beanstandet|ergeben|festgestellt|gefunden|rausgekommen|gesagt"), w("was|welche")), /würde|baustell/u],
  ["qm-f15", alles(w("wo|welche\\p{L}*|auf welche[rn]"), w("kein\\p{L}*|nicht|nie"), w("kontrolle|kontrolliert|kontrollen|qualitätskontrolle")), /fahr|auto|zoll|bahn|quittung|beleg|führerschein/u],
  [(s, o) => (ORT(s, o) ? "dok-f1" : ""), alles(w("papiere?|unterlagen|dokumente?"), w("fehl\\p{L}*")), /leistungsnach|(?:^|\s)ln(?=\s)|person|akte/u],
  ["pro-f8", alles(w("angebote?n?"), w("offen\\p{L}*|warten|antwort\\p{L}*|rückmeldung|entschieden|zugesagt")), /ausschreib|erstell|schreib/u],
  ["pro-f16", alles(w("nachträge?n?"), w("genehmigt\\p{L}*|reingeholt|rein ?geholt|extra|summe|zusammen|bewilligt"), w("wie viel|welche|was|wie hoch|dieses jahr")), /stell|schreib/u],
  ["wi-f33", alles(w("größte[rsn]?|gröste[rsn]?|höchste[rsn]?|meiste"), w("kosten ?block|kosten ?posten|kosten ?art|ausgaben ?posten|kosten")), /person|mitarbeiter|auto|schaden|wagen|baustell|projekt/u],
  [(s, o) => (PERSON(s, o) || ORT(s, o) ? "" : "wi-f34"), alles(w("unterm strich|unter dem strich|gewinn|übrig ?(?:ge)?blieb\\p{L}*"), w("was|wie viel|wie hoch|haben|hat")), /projekt|baustell|auftrag|urlaub|material|kunde|lohn|gehält|einsätze|frisst|verlust|umsatz|schätz|abschließ/u],
  ["wi-f14", alles(w("älteste\\p{L}*|am längsten"), w("rechnung\\p{L}*")), null],
];

/** Die Frage als « ⇢Nummer Satz », oder leer. */
export function alltagWeg(satz, o = {}) {
  const roh = String(satz || ""); if (!roh.trim() || roh.length > 220 || roh.includes("⇢")) return "";
  const s = normal(` ${roh.toLowerCase().replace(/[.,;:!?"„“]+(?=\s|$)/gu, " ").replace(/\s+/gu, " ").trim()} `).replace(/ (?:äh|ähm|ähem|also|denn|mal|halt|eigentlich|jetzt|jetz|eben|grad|gerade|so) /gu, " ").replace(/ (?:äh|ähm|denn|mal|noch|no) /gu, (x) => (/no/u.test(x) ? " noch " : " "));
  if (NICHT.test(s)) return ""; if (!istFrageForm(roh) && !/ (?:bis wann|ab wann|wann|wie lange?|was|wer|wem|wen|wo|welche[rnms]?|wie viele?) /u.test(s)) return "";
  for (const [id, muss, nicht] of WEGE) { if (!muss(s, o) || (nicht && nicht.test(s))) continue; const n = typeof id === "function" ? id(s, o) : id; if (n) return `⇢${n} ${roh.trim()}`; }
  return "";
}

const SAG_MAL = /^\s*(?:(?:äh|ähm|du|also|wily)[,\s]+)*sa[gch]+e?\s+(?:mir\s+)?(?:mal|ma|amal|amol|emol|einmal)[,\s]+(?=\S)/iu, FRAGT_DANN = /(?:^|\s)(?:wer|wie|was|wann|wo|wohin|wen|wem|welche[rnms]?|wieviele?)\s+(?:\S+\s+){0,2}?(?:hat|hatte|war|waren|ist|is|isch|sind|haben|ham|muss|kann|geht|kommt|macht|arbeitet|wird|steht|kriegt|läuft|fährt|wohnt|fehlt|gibt)(?=\s)/iu;
/** « Sag mal, der Arvid, wann hat der frei » fragt Wily ; « sag mal der Cleo, wann sie kommen soll » ist eine Nachricht (das Verb steht am Ende). Der Satz ohne den Anfang, oder leer. */
export function sagMal(satz) { const x = String(satz || ""), r = x.replace(SAG_MAL, ""); return r !== x && FRAGT_DANN.test(` ${r} `) && !/(?:^|\s)(?:dass|soll|sollen|bescheid)(?=\s|$)/iu.test(r) ? r : ""; }
