// WILY · FÜRWORT ODER ARTIKEL (Z0, 26.12.2026) — PUR, aufgerufen von gespraech1226.js und gespraechSache1226.js.
// « wer fährt den? » zeigt auf das Auto von eben. « wo treibt sich der bruno heut rum » zeigt auf niemanden : « der » gehört zu Bruno. Wer am Handy tippt, schreibt klein ;
// die alte Regel (« danach steht ein großes Wort ») nahm darum den Artikel für ein Fürwort und setzte den Menschen der Frage davor ein : « Wo treibt sich Falk Demowski bruno heut rum? ».
import { klein, txt } from "./handelnBueroHilfe.js";
const teile = (t) => klein(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean), L = (l) => (Array.isArray(l) ? l : []);
/** Was nach einem Fürwort stehen kann : kleine Wörter und gebeugte Verben. */
const FOLGT = new Set(("heute heut morgen gestern übermorgen vorgestern jetzt jetz gerade grad grade schon scho noch no nochmal mal ma denn dann da dort hier eigentlich überhaupt überall immer nie wieder bitte auch nicht net nich nix nichts alle alles alleine allein genau zuletzt zuerst bald gleich sofort spät früh "
  + "oft selbst eben so sonst nur zu zum zur in im ins am an auf aus bei beim bis für gegen mit nach ohne über um unter vom von vor ab seit statt durch wegen als wie und oder weil wenn dass ob uns euch mir dir ihm ihr ihnen ihn sie er es man wir ich du ihr was etwas jemand keiner einer jeder mehr weniger viel wenig "
  + "davor danach vorher nachher zurzeit momentan aktuell ungefähr insgesamt lange ein eine einen einem einer kein keine keinen keinem diese diesen dieser dieses letzte letzten letztes nächste nächsten nächstes sich mich dich sein seine seinen ihre ihren montag dienstag mittwoch donnerstag freitag samstag sonntag gültig teuer billig zuständig verfügbar pünktlich sauber sicher aktiv bereit richtig falsch neu alt zusammen "
  + "erreichbar einsetzbar belastbar nachts tagsüber abends morgens vormittags nachmittags wochenends das den die dem der " + "hin her weg raus rein rüber runter hoch rum dafür dazu dabei damit davon daran darauf drauf drin draußen krank frei fertig fällig kaputt offen voll leer dran los dabei zurück ein "
  + "ist sind war waren wird werden wurde wurden hat haben hatte hatten kann können darf dürfen muss müssen soll sollen will wollen mag braucht brauchen kommt kommen geht gehen fährt fahren steht stehen liegt macht machen arbeitet wohnt fehlt bleibt kostet gehört bekommt kriegt nimmt").split(/\s+/u));
/** Klein geschriebene Hauptwörter, die wie ein Verb enden. */
const DING = /(?:wagen|laden|kollegen|leuten?|frauen|herren|jungen|kunden|stunden|wochen|daten|karten|listen|schichten|stellen|strecken|ungen|heiten|keiten|schaften|ionen|innen|zeiten|zahlen|adressen|namen|posten|reifen|westen|jacken|betten|häusern|autos|kosten|preisen|löhnen|konten|akten|anträgen|scheinen|pausen|nächten|schaden|garten|boden|ofen|haken|schicht|fahrt|kunft|sicht|ort|amt|blatt|wert|zeit|heit|keit|schaft|nacht|licht|recht|dienst|post|last|richt|gerät|gehalt|gebiet|gerüst|geschäft|gewicht|geld|verbot|besuch|auftrag|antrag|vertrag)$/u;
/** « seit wann läuft das verfahren » ; « hat der urlaub », « kann die nachtschicht » : ein Hauptwort, das nach diesem Verb ohne Artikel steht, davor ist es ein Fürwort (S2 26.12). */
const DING_GANZ = /^(?:verfahren|vorhaben|schreiben|essen|leben|unternehmen|treffen|vertrauen|einkommen|angebot|bericht|verlust|verdienst|unterkunft|unterschrift|unterhalt)$/u;
/** « ist die minijobberin », « ist der rentner » : was jemand ist, ohne Artikel. */
const IST_WAS = /^(?:minijobber(?:in)?|vollzeit|teilzeit|vollzeitkraft|teilzeitkraft|rentner(?:in)?|student(?:in)?|werkstudent(?:in)?|azubi|leiharbeiter(?:in)?|volljährig|schwanger|verheiratet)$/u;
const OHNE_ARTIKEL = /^(?:(?:rest)?urlaub|geburtstag|dienst|feierabend|überstunden|stunden|schulden|platz|zeit|schicht|nachtschicht|frühschicht|spätschicht|tüv|sprit|diesel)$/u, HAT = /(?:^|\s)(?:hat|haben|braucht|bekommt|kriegt|nimmt|macht|kann|darf|will)$/iu;
const TUT = /^(?:krank(?:gemeldet|geschrieben)|(?:\p{L}{2,6})?ge\p{L}{2,}(?:t|en)|(?:be|ver|ent|er|zer|über|unter|ab|an|auf|aus|ein|mit|nach|vor|zu|um)\p{L}{2,}t|\p{L}{2,}(?:en|ern|eln|iert))$/u;

/** Steht das Wort, das bei `nach` endet, für sich (Fürwort)? `nach` : was danach kommt, so wie es gesagt wurde. */
export function istFuerwort(wort, nach, vor = "") {
  if (/^ihr$/iu.test(txt(wort)) && /(?:^|\s)(?:hab|hob|hät|seid|sads|könn|kenn|woll|woit|müss|dürf|soll|mach|geb|schick|braucht|kommt|zahlt|sucht|nehmt)\p{L}*ts?$/iu.test(txt(vor))) return false;   // « was habt ihr » : ihr alle, nicht ihr, der Kollegin
  if (/^es$/iu.test(txt(wort)) && /(?:^|\s)(?:gibt|trifft|läuft|geht|steht|sieht|schaut|heißt|brennt|klemmt|hakt|regnet)$/iu.test(txt(vor))) return false;   // « wen trifft es », « wo läuft es », « gibt es » : zeigt auf nichts
  if (/^(?:der|die|das|den|dem)$/iu.test(txt(wort)) && /(?:^|\s)\p{L}{4,}(?:en|er|e)$/iu.test(txt(vor)) && txt(vor).split(/\s+/u).length > 2 && /\s(?:hat|haben|ist|sind|kann|können|war|waren|wird|werden)\.?$/iu.test(txt(nach))) return false;   // « Korrekturen, die nicht funktioniert haben »
  if (!/^(?:der|die|das|den|dem)$/iu.test(txt(wort))) return true; const roh = txt(nach).split(/\s+/u).filter(Boolean); if (!roh.length || /^[,.!?]/u.test(txt(nach))) return true;
  if (/^\d/u.test(roh[0])) return true; if (/^\p{Lu}/u.test(roh[0])) return false; const w = klein(roh[0]).replace(/[^\p{L}]+$/u, ""), danach = klein(roh[1] || "").replace(/[^\p{L}]+$/u, "");
  if (/^das$/iu.test(txt(wort)) && (/^mit$/u.test(w) || /^(?:und\s+)?(?:kann|darf|soll|muss|will|hat)\s+(?:der|die|ein|eine|unser|unsere)\s+\p{L}+$/iu.test(txt(vor)))) return false;   // « wie funktioniert das mit dem vorschuss », « kann der zwilling das allein »
  if (/en$/u.test(w) && !danach && !FOLGT.has(w) && !/^ge\p{L}/u.test(w) && !/(?:^|\s)(?:kann|kannst|können|muss|müssen|soll|sollen|will|wollen|darf|dürfen|möchte|möchten|wird|werden|würde|lass|lassen|hat|haben|hatte|ist|sind|war|waren|wurde|wurden|geht|gehen|hilft|helfen|bitte|zum|zu)(?=\s|$)/iu.test(txt(vor))) return false;   // « wer verteilt die schutzbrillen » : ohne Hilfsverb davor ist « …en » ein Hauptwort
  if (OHNE_ARTIKEL.test(w) && HAT.test(txt(vor)) && !/^(?:und\s+)?wer\s/iu.test(txt(vor))) return true;   // « wer hat die nachtschicht » : wer ist schon der Mensch
  if (/^den$/iu.test(txt(wort)) && /(?:^|\s)(?:mit|bei|von|aus|zu|nach|seit|in|an|auf|unter|zwischen)$/iu.test(txt(vor)) && !FOLGT.has(w)) return false;   // « mit den baken » : ein Fürwort hieße hier « denen » oder « dem »
  if (roh.length === 1 && /^(?:weg|ab|zurück|los)$/u.test(w)) return true;   // « nimm ihm den weg »
  if (/^(?:neue|andere|frische|mehr)$/u.test(w) && /^(?:reifen|bremsen|winterreifen|sommerreifen|papiere|schlüssel|sachen|stiefel|schuhe|handschuhe|stunden|geld)$/u.test(danach) && roh.length < 3 && /(?:^|\s)(?:braucht|bekommt|kriegt)$/iu.test(txt(vor))) return true;   // « braucht der neue reifen »
  if (IST_WAS.test(w) && /(?:^|\s)(?:ist|war|wäre)$/iu.test(txt(vor))) return true;
  if (/^(?!(?:kost|test|leist|fast|rast|tast|auflist)en$)\p{L}{3,}ste[nrs]?$/u.test(w)) return false;   // « den weitesten weg », « die teuersten »
  return FOLGT.has(w) || (TUT.test(w) && !DING.test(w) && !DING_GANZ.test(w) && (!danach || FOLGT.has(danach)));
}
/** Nennt der Satz selbst einen dieser Namen, auch klein und nur mit einem Teil (« bruno », « probeheim »)? */
export const nenntTeil = (namen, k) => { const w = teile(k); return L(namen).some((n) => teile(n).some((t) => t.length > 2 && !/^(?:haus|pension|wohnung|bahnhof|hbf|gbf|baustelle|strecke|tunnel|kunde|projekt|gleis|halle)$/u.test(t) && w.includes(t))); };
