// ============================================================
//  Z0 · 25.12.2026 (80 Fragen der Leitung, die niemand kannte : 30 der 58 Fehler fragten nach einer Sache, für die es in der App kein Feld gibt, und bekamen eine Antwort zu etwas anderem) —
//  DIE FRAGE NACH EINER ANGABE, DIE DIE APP NICHT FÜHRT. Das Wort sagt, worum es geht, die Zeile in FUEHRT_NICHT (wissen/fragen/leser/fuehrtNicht.js) sagt es ehrlich.
//  Jede Sache ist im Code nachgesehen (kein Feld, keine Tabelle). Kommt das Feld dazu, wird die Zeile hier und dort gelöscht. Nur Fragen, nie ein Auftrag und nie eine Meldung. PUR.
// ============================================================
import { istFrageForm } from "./planFrage1225.js";

const HAUS = /unterkunft|unterkünft|wohnung|pension|hotel|ferienhaus|(?:^|\s)haus(?=\s)|zimmer|monteur/u, AUTO = /auto|wagen|(?:^|\s)bus(?=\s)|kombi|transporter|sprinter|fahrzeug|karre|(?:^|\s)kfz(?=\s)|kennzeichen/u, LN = /leistungsnach|(?:^|\s)ln[sw]?(?=\s)|stundenzettel/u;
const WANN = /(?:^|\s)(?:wann|datum|termin|nächste\p{L}*|geplant|welche[mr] tag|steht|gibt)(?=\s)/u, WORTSINN = /wofür|bedeutet|heißt das|was ist (?:ein|wort|das)|soll.n det|wackelt|kaputt|fehlt/u;
/** [Schlüssel in FUEHRT_NICHT, das Wort, was dabei nicht im Satz stehen darf, was dabei stehen muss] */
const SACHEN = [
  ["parken", /(?:^|\s)(?:\p{L}*park(?:en|platz|plätze|möglichkeit\p{L}*))(?=\s)/u, new RegExp(`${HAUS.source}|bleibe|fahrzeuge?(?=\\s)|(?:^|\\s)bus|ungenutzt|treffpunkt`, "u")],
  ["streckennummer", /strecken\s?(?:nr|nummer|kilometer)|(?:^|\s)strecke km(?=\s)|(?:^|\s)(?:bahn|bau)?\s?(?:kilometrierung|kilometerbereich|gleisnummer|gleis\s?nr)|(?:^|\s)km von bis(?=\s)|von (?:welchem |km |kilometer )(?:km |kilometer )?bis/u, new RegExp(`${AUTO.source}|${HAUS.source}`, "u")],
  ["zuggeschwindigkeit", /(?:^|\s)vmax(?=\s)|(?:wie schnell|geschwindigkeit|tempo|km\/h).*(?:züge?|gleis|bahnübergang)|(?:züge?|gleis).*(?:wie schnell|geschwindigkeit|tempo|km\/h)/u, WORTSINN],
  ["sicherungsart", /sicherungs\s?(?:verfahren|art|maßnahme)|(?:^|\s)wie (?:wird|ist|sichern|werden)(?=\s).*(?:\s)(?:gesichert|abgesichert|wir ab|sichern)(?=\s)|(?:feste|mit|oder) absperrung/u, WORTSINN],
  ["teamleiterplan", /(?:^|\s)(?:schicht\p{L}*|baustelle\p{L}*|einsatz|einsätze|kolonne\p{L}*)(?=\s)(?:.*)\s(?:ohne|fehlt|fehlen|kein\p{L}*)\s(?:\S+\s){0,3}teamleit\p{L}*(?=\s)/u],
  ["bauarbeiten", /(?:^|\s)(?:was|wat|was für arbeiten|welche arbeiten|welche bauarbeiten)(?:\s\S+){0,4}\s(?:bauen|gebaut|bau?t|bauarbeiten|gewerk\p{L}*)(?=\s)|(?:^|\s)bauarbeiten(?=\s)|(?:^|\s)gewerke?(?=\s)|(?:^|\s)was (?:machen|macht) (?:die|der kunde|man)(?: \S+){0,3} (?:da|dort) (?:eigentlich|überhaupt)/u, /wie weit|(?:^|\s)stand(?=\s)|wann/u],
  ["baustelleneinrichtung", /(?:^|\s)(?:bau|aufenthalts|mannschafts|pausen|wohn|büro)?\s?container(?=\s)|toilette|(?:^|\s)(?:klos?|wc|dixi\p{L}*|pausenraum|aufenthaltsraum|sozialraum|duschen?|umkleide|strom\s?anschluss|wasser\s?anschluss|kantine|imbiss)(?=\s)/u, new RegExp(`${HAUS.source}|miet|kost|löhn|euro|zahl|wie viele|zähl|bestand`, "u")],
  ["fahrdienstleiter", /fahr\s?dienst\s?leit|(?:^|\s)fdl(?=\s)/u, null],
  ["abnahme", /(?:^|\s)(?:bau|end|schluss|teil)?\s?abnahme\p{L}*(?=\s)/u, new RegExp(`${LN.source}|noch nicht erledigt|offen`, "u"), WANN],
  ["krankenhaus", /(?:nächste[rs]?|welche[rs]?|wo ist|adresse) (?:\S+ ){0,2}krankenhaus|(?:nächste[rs]?|welche[rs]?) (?:klinik|arzt|apotheke)|rettungs\s?(?:zufahrt|weg|punkt)|defibrillator|(?:^|\s)defi(?=\s)/u, /unfall|verletz|blut|gestürzt/u],
  ["verzug", /(?:hinterm?|hinter dem|vorm?|vor dem|im|dem|unserem|nach) (?:zeit|bau)\s?plan(?=\s)|baustell.*(?:^|\s)(?:verzug|rückstand)(?=\s)/u, /zahl|rechnung|begehung|minuten/u],
  ["krankenkasse", /kranken\s?kass?e|(?:^|\s)(?:aok|barmer|dak|ikk)(?=\s)/u, /zahl|ab wann|lohnfortzahlung|pfänd|(?:^|\s)krank(?=\s)|überweist|wir oder|bescheid|karte|formular/u],
  ["persoenlich", /familienstand|(?:^|\s)(?:verheiratet|ledig|geschieden|konfession|kirchensteuer|blutgruppe|allergi\p{L}*|hausarzt|hobbys?|raucher)(?=\s)|(?:^|\s)(?:wie viele |hat .*)kinder(?=\s)/u, null],
  ["abmahnung", /ab\s?mahnung|abgemahnt|ermahnung|verwarnung(?=\s)/u, /rechnung|kunde|zu schnell|fuhrpark/u],
  ["gespraech", /(?:mitarbeiter|personal|feedback|jahres|entwicklungs|beurteilungs|gehalts|vier.augen.|kritik)\s?gespräch|zielvereinbarung/u, /beantragt|wunsch|antrag|möchte|will ein|für das|fürs|vor dem/u],
  ["wunschfrei", /wunsch\s?frei|wunsch\s?tage?|freiwunsch|(?:wunsch|gewünscht) .*(?:frei|freien tag)|(?:frei|freien tag\p{L}*) gewünscht/u, null],
  ["zeugnis", /arbeits\s?zeugnis|zwischenzeugnis|führungszeugnis/u, /(?:^|\s)(?:leg|gib|will das|will ein|die weiter)(?=\s)|leere seite/u],
  ["buerotermin", /betriebs\s?(?:versammlung|feier|ausflug|fest)|weihnachts\s?feier|sommer\s?fest|firmen\s?(?:feier|fest|jubiläum)|team\s?(?:sitzung|besprechung|meeting)|(?:^|\s)(?:büro|leitungs|dienst|bau)?\s?besprechung(?=\s)|(?:^|\s)meeting(?=\s)|jour fixe/u, /zuständig|entscheidung|krankenstand|angeschrieben|gelesen/u, WANN],
  ["buerodienst", /büro\s?dienst|telefon\s?dienst|(?:^|\s)(?:ruf)?\s?bereitschaft(?:sdienst)?(?=\s)|(?:^|\s)notdienst|(?:im|ins) büro(?=\s)(?!.*(?:gemeldet|bescheid|melden|geschickt|schreib))/u, /zuständig|wofür|verantwortlich|dafür da|(?:^|\s)war(?=\s)|anschauen|beschlossen|tankkarte|macht im büro|für (?:den|die|das|d)/u, /büro\s?dienst|telefon\s?dienst|bereitschaft|notdienst|(?:^|\s)(?:wer|jemand|einer)(?=\s)/u],
  ["firmenzertifikat", /(?:unser|firmen|qm|iso|scc|vom qualitäts\s?management|der firma)\p{L}*\s(?:\S+\s){0,2}zertifikat|zertifikat (?:vom|für das|fürs|der|unserer) (?:qualitäts|qm|iso|scc|firma)|(?:^|\s)(?:iso|scc|sccp)(?=\s|\d)|zertifiziert|rezertifizierung/u, null],
  ["nachunternehmer", /(?:nach|sub)\s?unternehmer|(?:^|\s)subs?(?=\s)|fremd\s?firm|leiharbeit|zeitarbeits/u, null, /kost|bezahl|zahl|ausgegeben|ausgeben|rechnung|euro|geld/u],
  ["rechnunggekuerzt", /rechnung\p{L}*(?=\s).*(?:gekürzt|kürzung|beanstandet|reklamiert|bemängelt|abgezogen)|(?:gekürzte|beanstandete|reklamierte) rechnung/u, LN],
  ["eingangsrechnung", /(?:eingangs|lieferanten)\s?rechnung|rechnung\p{L}* .*(?:von|vom|der|an) (?:\S+ )?(?:lieferant|vermieter|werkstatt|steuerberater)\p{L}*(?=\s)|(?:müssen|muss|müss|sollen|haben|sind) (?:wir|mir|mer|ich)(?=\s)(?=.*(?:rechnung|(?:^|\s)selbe?r|selbst)).*(?:zu zahlen|zu bezahlen|(?:^|\s)(?:be|über)?(?:zahlen|begleichen|überweisen))(?=\s)|rechnung\p{L}* (?:müssen|sollen|haben) (?:wir|mir|mer) .*(?:bezahlen|zu zahlen|begleichen|überweisen)(?=\s)|(?:^|\s)(?:schulden|schuldn) (?:wir|mir|mer)(?=\s)|rechnungen .*(?:bei uns|bei mir) (?:liegen|rumliegen|eingegangen)/u, /lohn|gehalt|vorschuss|strafe|kunden? .*(?:bezahlt|zahlen)|tank/u],
  ["endeverschoben", /(?:ende|termin|fertigstellung)(?=\s).*(?:nach hinten|verschoben|geschoben|verlängert|vorgezogen)/u, /schicht|urlaub|miet|vertrag/u],
  ["sicherungsplan", /sicherungs\s?(?:plan|pläne)(?=\s).*(?:freigegeben|freigabe|genehmigt|hängt|unterschrieben)/u, null],
  ["einweisung", /(?:einweisung|eingewiesen|unterwiesen).*(?:unterschrieben|gemacht|darf|ran)|(?:unterschrieben|darf).*einweisung/u, /schulung|(?:^|\s)trag/u],
  ["ausruestungort", /(?:mitnehmen|mitbringen|anziehen).*|besonderes (?:mit|an)/u, /material|(?:^|\s)wer(?=\s)|auto|wagen|bus/u, /(?:baustelle|tunnel|bahnhof|strecke|bahnübergang|gleis).*(?:besonderes|bestimmtes|extra)|(?:besonderes|bestimmtes|extra)/u],
  ["einschraenkung", /(?:etwas|was|gibt es).*(?:nicht (?:machen|arbeiten|heben|tragen) darf|nicht darf)|einschränkung/u, /auto|schein/u],
  ["schichtkosten", /(?:kostet|kosten).*(?:eine|pro|je|die) (?:nacht|tag|früh|spät|sonntags)?\s?schicht(?=\s)/u, null],
  ["kmkosten", /(?:kostet|kosten|preis).*(?:kilometer|km)(?=\s)|(?:kilometer|km)(?=\s).*(?:kostet|kosten)/u, /pauschale|entfernt|sprit|kraftstoff|diesel|benzin|tank/u],
  ["alter", /(?:über|unter|älter als|jünger als) (?:die )?\d\d(?=\s)(?!\s*(?:stunden|std|euro|prozent|km|tage|liter|jahre dabei))|(?:^|\s)(?:geburtstag|geburtsdatum)(?=\s)/u, /stunden|std|euro|prozent|betten|kilometer|schicht|rechnung|jahre dabei|wann hat|geburtstag/u, /leut|personen|mitarbeiter|wer|alt/u],
  ["auftragswert", /(?:fest )?(?:beauftragt|auftragsbestand|auftragsvolumen)(?=\s)/u, null, /€|euro|geld|wert|auftragsbestand|auftragsvolumen|(?:^|\s)(?:in|für\s+20\d\d)(?=\s)/u],
  ["zahlungsziel", /zahlungs\s?(?:ziel|frist)|(?:wie lang|wie lange|wie viele tage).*(?:zeit|frist).*(?:zahlen|bezahlen|überweisen)/u, /miete|strafe|lohn|vorschuss/u],
  ["arbeitserlaubnis", /arbeits\s?erlaubnis|aufenthalts\s?(?:titel|erlaubnis|genehmigung)|(?:^|\s)visum(?=\s)/u, null],
  ["appnutzung", /(?:app|äpp)(?=\s).*(?:nie|noch nicht|noch nie|zuletzt).*(?:aufgemacht|geöffnet|benutzt|angemeldet|eingeloggt|genutzt)/u, null],
  ["fahrzeugkauf", /(?:auto|wagen|fahrzeug|bus|kombi)\p{L}*(?=\s).*(?:gekauft|kauft|angeschafft)(?=\s)/u, null],
  ["kontostand", /konto\s?stand|(?:auf dem|aufm|unser) (?:firmen|geschäfts|bank)\s?konto(?=\s)|wie ?viele? geld .*(?:auf dem|aufm|am) konto(?=\s)|(?:^|\s)liquidität(?=\s)|(?:^|\s)kredite?(?=\s)|(?:^|\s)darlehen/u, /stunden|urlaub|azk|zeitkonto|(?:^|\s)von \p{Lu}|berichtig/u],
  ["einmalzahlung", /weihnachts\s?geld|(?:^|\s)(?:bonus|prämien?|boni|dreizehntes)(?=\s)|13\.? gehalt/u, /fahrten|feiertag|fest tag/u],
  ["lohnlauf", /(?:^|\s)wann (?:\S+\s){0,3}(?:lohn|löhne|gehalt|gehälter|geld)(?=\s).*(?:raus|ausgezahlt|überwiesen|drauf|aufs konto|bezahlt|gezahlt|auszahl\p{L}*)|auszahlungs\s?(?:tag|termin)|zahltag/u, /rechnung|kunde|vorschuss/u],
  ["autoschluessel", /(?:zweit|ersatz|reserve)\s?schlüsse?l/u, null],
  ["autoausstattung", /verbands?\s?kasten|verbandskästen|feuer\s?löscher|warndreieck|anhänger\s?kupp?lung|(?:^|\s)ahk(?=\s)|winter\s?reifen|(?:^|\s)(?:klimaanlage|sitzheizung|dachgepäckträger|dachträger|dashcam|schnee\s?ketten?|freisprech\p{L}*|rückfahrkamera)(?=\s)/u, /baustell|lager|(?:^|\s)büro|adresse|unterkunft|haus|pension|wohnung/u],
  ["mietwagen", /(?:leih|miet|ersatz)\s?(?:wagen|fahrzeug|auto)/u, /kosten|kostet|euro|keiner mehr|steht da(?=\s)/u],
  ["baujahr", /baujahr|erst\s?zulassung|(?:^|\s)wie alt (?:ist|sind|is|isch)(?=\s)/u, null, /baujahr|zulassung|auto|wagen|(?:^|\s)bus(?=\s)|kombi|transporter|sprinter|fahrzeug|karre/u],
  ["privatnutzung", /privat(?:e|er|en)?\s?(?:nutz\p{L}*|gefahren|fahrt\p{L}*|gebrauch|unterwegs|fahren|benutz\p{L}*)|(?:1|ein)\s?(?:%|prozent)\s?(?:regel|versteuer)/u, null],
  ["plakette", /umwelt\s?plakette|vignette|(?:^|\s)maut(?=\s)|park\s?ausweis/u, null],
  ["garantie", /garantie(?=\s)|gewährleistung|serien\s?nummer|kauf\s?datum|(?:^|\s)wann (?:\S+\s){0,3}(?:gekauft|angeschafft)(?=\s)/u, null],
  ["haustier", /haustier|(?:^|\s)hunde?(?=\s)|(?:^|\s)rauchen(?=\s)/u, null, /wohnung|unterkunft|unterkünft|pension|zimmer|haus|erlaubt/u],
  ["funk", /funk\s?(?:kanal|kanäle|frequenz|gruppe)|rufgruppe/u, /lager|ausgegeben|kaputt/u],
  ["rettungsplan", /(?:rettungs|evakuierungs|notfall|flucht)\s?(?:plan|pläne)/u, null],
  ["nebenjob", /neben\s?(?:job|tätigkeit|beruf)/u, null],
  ["betriebsferien", /betriebs\s?(?:ferien|urlaub|ruhe)/u, null],
  ["umsatzsteuer", /(?:umsatz|mehrwert|gewerbe|körperschaft|vor)\s?steuer|(?:^|\s)(?:ust|mwst)(?=\s)|ans finanz\s?amt/u, /lohn|tank|beleg/u],
  ["ausschreibung", /ausschreibung/u, null, /verlor|gewonn/u],
  ["mahnung", /mahn\s?(?:gebühr|gebür|kosten)/u, null],
  ["zufriedenheit", /(?:wie )?zufrieden(?:heit)?(?=\s)|(?:^|\s)motiviert|(?:^|\s)stimmung(?=\s)/u, /reklam|beschwer|vorfall|erklärung|akte/u, /(?:^|\s)(?:wie|wer|sind)(?=\s)/u],
];

/** Eine Notiz, eine Nachricht, ein Schaden : keine Frage. Wenige Wörter ohne Verb (« dario krankenkasse ») fragen wie ein Telegramm. */
const MELDET = /:|(?:^|\s)(?:notiz|notitz|hinweis|nachricht|nachicht|bemerkung|merken|vermerk\p{L}*|kaputt|defekt|tot|spinnt|gesperrt|ändern|bereite|beantrag\p{L}*|schreib\p{L}*|sag ihnen|fra[gc]h? den|will wissen|brauch\p{L}*)(?=\s)/u, KURZ = /^ (?:\S+ ){1,8}$/u, KURZ_GILT = new Set(["streckennummer", "zuggeschwindigkeit", "fahrdienstleiter", "abnahme", "krankenkasse", "kontostand", "baujahr", "firmenzertifikat", "abmahnung"]);
/** Auch ohne Fragezeichen eine Frage : « wie … », « … darf der … », « … hat der … ». */
const DREHT = /(?:^|\s)(?:wie|von wann|bis wann)(?=\s)|\s(?:darf|hat|haben|gibt|gibts|kann|gilt) (?:der|die|das|er|sie|es|da|man|wir|den|unser\p{L}*|eigentlich)(?=\s)|\s(?:ist|is|sind|läuft) .* (?:oder|noch gut|noch gültig|schon alt)(?=\s)|\s(?:müssen|muss) (?:die|wir|sie|ich|er|man) .*(?:mitnehmen|mitbringen|anziehen)(?=\s)|(?:^|\s)wie ?viele?(?=\s)/u;
/** Der Schlüssel der Sache, nach der gefragt wird, oder leer ; « qm-f10 » : diese Frage hat ihren Leser, nur unter einem anderen Wort. */
export function feldFrage(satz) {
  const s = ` ${String(satz || "").toLowerCase().replace(/[.,;!?"„“]+(?=\s|$)/gu, " ").replace(/\s+/gu, " ").trim()} `; if (s.length > 170 || MELDET.test(s) || /^ (?:von|bei) \S+(?: \S+)? fehlt mir /u.test(s)) return ""; const fragt = istFrageForm(satz) || (DREHT.test(s) && !/^ (?:bitte |trag|setz|mach|gib|schick)/u.test(s));
  if (fragt && /(?:beinah\p{L}*|fast) (?:\S+ ){0,2}(?:passiert|geschehen|schief ?gegangen)(?=\s)/u.test(s)) return "qm-f10";
  if (/(?:^|\s)wie ?viele? (?:mitarbeiter|leute?|beschäftigte|angestellte|personen|kollegen|mann)(?=\s)/u.test(s) && (/(?:^|\s)(?:angestellt|beschäftigt|unter vertrag|auf der gehaltsliste)(?=\s)/u.test(s) || /^ (?:\S+ ){0,3}wie ?viele? (?:mitarbeiter|leute?|beschäftigte|kollegen) (?:arbeiten|schaffen) (?:\S+ )?(?:bei uns|in der firma|für uns)(?: (?:insgesamt|überhaupt|eigentlich|zurzeit))* $/u.test(s) || /^ (?:\S+ ){0,3}wie ?viele? (?:mitarbeiter|leute?|beschäftigte|kollegen) (?:haben|sind|san|ham|hat) (?:wir|die firma|mir|mer)(?: (?:denn|eigentlich|überhaupt|insgesamt|zurzeit|gerade|grad|aktuell|momentan|jetzt|so|alles|in|allem|bei|uns|der|firma|im|moment))* $/u.test(s))) return "pers-f9";
  for (const [key, re, nicht, noetig] of SACHEN) if ((fragt || (KURZ.test(s) && KURZ_GILT.has(key))) && re.test(s) && !(nicht && nicht.test(s)) && !(noetig && !noetig.test(s))) return key; return "";
}
export const FELD_SCHLUESSEL = SACHEN.map(([k]) => k);
