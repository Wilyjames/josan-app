// JOSAN · DIE SÄTZE DES ZWILLINGS (JUMEAU-2, 24.12.2026) : was die Zeile « Wily fragen » auf den drei Seiten vorschlägt, und dieselbe Frage mit anderen Worten. PUR.
// Jede Regel trifft den ganzen Satz ; Ziel : leser/zwilling.js. Sie stehen VOR denen von Smart : « mein Ja » zählt die Aufträge des Zwillings und die eigenen zusammen.
const ZW = "(?:der |mein |unser )?(?:digitaler? )?(?:zwilling|jumeau)";
const ALLEIN = "(?: ganz)?(?: allein(?:e)?| von allein(?:e)?| von selbst| selbst| selbstständig| automatisch)?";
/** « Was soll ich bei „Schicht ohne Besetzung“ tun? » : die Frage nach EINER Sache der Liste. In den Anführungszeichen steht ihr Titel : ein Wort daraus (« Schicht », « fällt aus ») ist keine Meldung. */
export const SACHE_FRAGE = /^\s*was (?:soll|muss|kann) ich (?:bei|mit) [„"»“].+[“"«”„] (?:tun|machen)\s*[?.!]*\s*$/iu;
/** COORD 24.12., 20:26 : « was muss ich freigeben » und « welche Abläufe hängen » haben bei manchen Profilen schon ihre eigene Liste (Belege, Prozessketten). Die kommt zuerst ;
 *  was beim Zwilling dazu wartet, steht darunter in einer Zeile (wissen/fragen/index.js). Wer « mein Ja » oder den Zwilling nennt, meint den Zwilling. → "zw-f1" | "zw-f4" | null */
export const zwillingDazu = (text) => { const t = String(text == null ? "" : text); if (/\bmein ja\b|zwilling|zustimmung|jumeau/i.test(t)) return null; return /^\s*was (?:muss|soll) ich\b.*(?:freigeben|genehmigen|bestätigen)/iu.test(t) ? "zw-f1" : /\babl(?:äu|au|aeu)f(?:e|en)?\b.*\b(?:häng|haeng|hang|steh|stock|verzug|blockiert|weiter)|\bhängt\b.*\babl(?:au|äu)f/iu.test(t) ? "zw-f4" : null; };
export const zwillingSaetze = ({ B: b, Z }, B = (q, ...r) => b(`(?:${q})`, ...r)) => [
  B("was wartet(?: gerade| noch| heute| alles)*(?: auf)? (?:mein ja|meine zustimmung)|(?:worauf|wozu) fehlt(?: noch)? mein ja|wo fehlt(?: noch)? mein ja", Z("zw-f1", "")),
  B("(?:was|welche freigaben|welche sachen) (?:muss|soll|müssen|sollen) ich(?: heute| noch| alles| jetzt)* (?:freigeben|genehmigen|bestätigen)|(?:was|welche freigaben) (?:wartet|warten)(?: gerade| noch| heute| alles)* auf (?:mich|meine freigabe)", Z("sm-f17", "")),
  B(`was (?:tut|macht|erledigt|schickt) ${ZW} (?:heute nacht|diese nacht|in der nacht|über nacht)(?: noch| alles)*${ALLEIN}|was (?:passiert|läuft|geht)(?: beim zwilling)? (?:heute nacht|diese nacht|über nacht)(?: beim zwilling)?${ALLEIN}(?: raus)?`, Z("zw-f7", "")),
  B(`(?:was|wie viel) hat ${ZW}(?: heute)?(?: schon| alles)*${ALLEIN}(?: für mich)?(?: heute)?${ALLEIN} (?:getan|gemacht|erledigt|ausgeführt|geschafft)(?: heute)?`, Z("zw-f2", "")),
  // SMART-1 26.12 : ein anderer Tag, und was er vorgeschlagen hat ; den Tag liest der Leser
  B(`(?:zeig(?: mir)?(?: mal)?,? )?(?:was|wie viel) hat ${ZW}(?: heute?| gestern| vorgestern| diese woche| letzte woche| diesen monat| am \\S+| für mich| alles| schon)*${ALLEIN}(?: alles)? (?:getan|gemacht|erledigt|ausgeführt|geschafft|entschieden|vorgeschlagen)|(?:zeig(?: mir)?(?: mal)?,? )?was ${ZW}(?: heute?| gestern| vorgestern| diese woche| letzte woche| diesen monat| am \\S+| alles| schon)*${ALLEIN}(?: alles)? (?:getan|gemacht|erledigt|ausgeführt|geschafft|entschieden|vorgeschlagen) hat`, Z("zw-f2", "")),
  B(`was (?:tut|macht|erledigt) ${ZW}(?: gerade| jetzt| heute)?(?: für mich)?(?: von allein(?:e)?| von selbst| automatisch| selbst)?|was läuft(?: gerade| heute)? (?:von allein(?:e)?|von selbst|automatisch)`, Z("zw-f3", "")),
  B("(?:welche|wie viele) abläufe (?:hängen|stehen|stocken|sind in verzug|sind blockiert|kommen nicht weiter|gehen nicht weiter)(?: gerade| jetzt| heute| noch)*(?: in verzug| still)?|welcher ablauf hängt(?: gerade| jetzt)?|hängt(?: gerade)? ein ablauf|wo hängt es(?: gerade)?(?: in den abläufen| bei den abläufen)?", Z("zw-f4", "")),
  B("(?:bei wem|wo) liegt der nächste schritt(?: gerade| jetzt)?|wer (?:hat|macht) den nächsten schritt|bei wem (?:liegen|hängen) die abläufe(?: gerade)?", Z("zw-f5", "")),
  B("was (?:soll|muss|kann) ich (?:bei|mit) [„\"»“](.+)[“\"«”„] (?:tun|machen)", Z("zw-f6", "sache")),
];
