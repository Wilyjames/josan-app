// JOSAN · DIE SÄTZE DES ZWILLINGS (JUMEAU-2, 24.12.2026) : was die Zeile « Wily fragen » auf den drei Seiten vorschlägt, und dieselbe Frage mit anderen Worten. PUR.
// Jede Regel trifft den ganzen Satz ; Ziel : leser/zwilling.js. Sie stehen VOR denen von Smart : « mein Ja » zählt die Aufträge des Zwillings und die eigenen zusammen.
const ZW = "(?:der |mein |unser )?(?:digitaler? )?(?:zwilling|jumeau)";
/** « Was soll ich bei „Schicht ohne Besetzung“ tun? » : die Frage nach EINER Sache der Liste. In den Anführungszeichen steht ihr Titel : ein Wort daraus (« Schicht », « fällt aus ») ist keine Meldung. */
export const SACHE_FRAGE = /^\s*was (?:soll|muss|kann) ich (?:bei|mit) [„"»“].+[“"«”„] (?:tun|machen)\s*[?.!]*\s*$/iu;
export const zwillingSaetze = ({ B: b, Z }, B = (q, ...r) => b(`(?:${q})`, ...r)) => [
  B("was wartet(?: gerade| noch| heute| alles)*(?: auf)? (?:mein ja|meine zustimmung|meine freigabe)|(?:worauf|wozu) fehlt(?: noch)? mein ja|wo fehlt(?: noch)? mein ja|was (?:muss|soll) ich(?: heute| noch)? (?:freigeben|genehmigen|bestätigen)", Z("zw-f1", "")),
  B(`was hat ${ZW}(?: heute)?(?: schon| alles)*(?: für mich)?(?: heute)? (?:getan|gemacht|erledigt|ausgeführt)`, Z("zw-f2", "")),
  B(`was (?:tut|macht|erledigt) ${ZW}(?: gerade| jetzt| heute)?(?: für mich)?(?: von allein(?:e)?| von selbst| automatisch| selbst)?|was läuft(?: gerade| heute)? (?:von allein(?:e)?|von selbst|automatisch)`, Z("zw-f3", "")),
  B("(?:welche|wie viele) abläufe (?:hängen|stehen|stocken|sind in verzug|sind blockiert|kommen nicht weiter|gehen nicht weiter)(?: gerade| jetzt| heute| noch)*(?: in verzug| still)?|welcher ablauf hängt(?: gerade| jetzt)?|hängt(?: gerade)? ein ablauf|wo hängt es(?: gerade)?(?: in den abläufen| bei den abläufen)?", Z("zw-f4", "")),
  B("(?:bei wem|wo) liegt der nächste schritt(?: gerade| jetzt)?|wer (?:hat|macht) den nächsten schritt|bei wem (?:liegen|hängen) die abläufe(?: gerade)?", Z("zw-f5", "")),
  B("was (?:soll|muss|kann) ich (?:bei|mit) [„\"»“](.+)[“\"«”„] (?:tun|machen)", Z("zw-f6", "sache")),
];
