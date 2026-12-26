// ============================================================
//  APP DER LEUTE: WAS EIN SAKRA ODER SIPO VOM GLEIS AUS SAGT (MA-3, 26.12.2026). PUR. 120 neue Sätze, nach der Ursache geordnet.
//  Gemessen am 26.12. : « einer läuft ohne weste rum » wurde « Ich brauche eine neue Weste », « urlaub vom 2. bis 13. februar » begann im Januar, « geld is noch nicht da » suchte einen Kollegen.
//  → Text des klaren Satzes oder null. Jede Meldung geht mit den Worten des Menschen hinaus.
// ============================================================
import { uhrAus } from "./tlSprache1226.js";
const E = "(?![\\p{L}])", R = (x) => new RegExp(x, "iu"), gross = (t) => { const x = String(t || "").trim(); return x ? x[0].toUpperCase() + x.slice(1) : ""; };
const MON = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember", WT = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag";
const TAG = `(?:heute|morgen|übermorgen|nächste\\s+woche|(?:am\\s+|ab\\s+)?(?:${WT}))`, PSA = "(?:warn)?(?:weste|helm|psa|schutzhelm|sicherheitsschuhe|sicherheitsschuh|schutzbrille|gehörschutz|warnkleidung|handschuhe)";
/** « is » → « ist », Wochentag und Monat groß : mehr wird an seinen Worten nicht geändert. */
const rein = (t) => gross(String(t).replace(/(^|\s)is(?=\s|$)/giu, "$1ist").replace(/(^|\s)(?:net|ned|nich)(?=\s|$)/giu, "$1nicht").replace(R(`(^|\\s)(${WT}|${MON})(?=\\s|$)`), (g, a, b) => a + gross(b)));
const dispo = (t) => `Schreib der Disposition: ${rein(t)}`, problem = (t) => `Problem auf der Baustelle: ${rein(t)}`, anliegen = (t) => `Mein Anliegen: ${rein(t)}`;
/** « vom 2. bis 13. Februar » : der Monat gilt für beide Tage. Der erste Tag bekam sonst den nächsten Monat, der kommt. */
export const monatBeide = (t) => String(t || "").replace(R(`(^|\\s)(vom|von|ab)\\s+(\\d{1,2})\\.?\\s*(bis(?:\\s+zum)?|-|–)\\s*(\\d{1,2})\\.?\\s*(${MON})${E}`), (g, a, v, x, b, y, m) => (Number(x) <= Number(y) ? `${a}${v} ${x}. ${gross(m)} bis ${y}. ${gross(m)}` : g));
const ZAHL = { drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14 };
const FRAGE = R(`^(?:wer|wen|wem|wie|wo|wohin|wann|warum|wieso|was|welche\\p{L}*|ist|sind|hat|gibt|(?:bin|hab|habe|darf|muss|soll)\\s+ich)\\s|\\?$`);
export function maSagt(roh) {
  const s = String(roh || "").replace(/\s+/gu, " ").trim().replace(/[\s.!]+$/u, ""); if (!s || s.length > 160 || /:\s/u.test(s)) return null;
  const hat = (x) => R(`(?:^|[^\\p{L}])(?:${x})${E}`).test(s), geht = (x) => R(x).test(s); let m;
  { const b = monatBeide(s); if (b !== s && hat("urlaub|frei|krank\\p{L}*")) return b; }
  if (hat("verletzt\\p{L}*|unfall|blut\\p{L}*|bewusstlos|notarzt|112")) return null;
  const fragt = FRAGE.test(s), tagWort = R(`(?:^|\\s)(${TAG})${E}`).exec(s), tag = tagWort ? rein(tagWort[1]).replace(/^(?:Am|Ab|Heute|Morgen|Übermorgen|Nächste)/u, (x) => x.toLowerCase()) : "";
  const AUS = "(?:geht|gehen|funktioniert|funktionieren|geht\\s+an)\\s+(?:gar\\s+|schon\\s+wieder\\s+|immer\\s+|noch\\s+)*(?:nicht|net|ned|nich)|kaputt|defekt|leer|ausgefallen|spinnt|piept|piepst|pfeift|tot|stumm|kein\\p{L}*\\s+(?:ton|signal|saft)";
  //  Jemand anders ohne Schutz : eine Meldung, keine Bestellung für sich selbst
  if (!fragt && hat(`ohne\\s+(?:\\p{L}+\\s+)?${PSA}`) && !hat("ich|mein\\p{L}*|bin|hab|habe") && geht("^(?:hier\\s+|da\\s+)?(?:einer|eine|jemand|der|die|zwei|drei|vier|leute|paar|ein\\s+paar|bagger\\p{L}*|baufirma|kunde|\\d|\\p{Lu})")) return problem(s);
  if (!fragt && geht(`^(?:hier\\s+|da\\s+)?(?:einer|jemand|der|die|zwei|drei|leute|baufirma|\\d+)\\s.*(?:hat|haben|trägt|tragen)\\s+(?:gar\\s+)?kein\\p{L}*\\s+${PSA}`)) return problem(s);
  //  Die Bahn, der Fahrdienstleiter : am Telefon, nicht im Auto
  if (!fragt && hat("fahrdienstleiter\\p{L}*|fdl|betriebszentrale|leitstelle|stellwerk") && hat("nicht|net|ned|niemand|keiner|besetzt|weg")) return problem(s);
  //  Die Warnanlage
  if (!fragt && hat("(?:rotten)?warnanlage|warnsystem|atws|typhon|tyfon|sirene") && hat(AUS)) return problem(s);
  //  Das Wetter am Gleis
  if (!fragt && hat("nebel|nebelig|schneesturm|schneit|glatteis|sturm|gewitter|hagel") && !hat("wegen|gestern|abgebrochen|aufgehört|ich|spät\\p{L}*|bus|auto|stau")) return problem(s);
  //  Die Ablösung ist kein Name
  if (hat("ablösung|ablöse|abgelöst") && !hat("sag|frag|schreib")) {
    if (geht("^(?:wann|wer|wo|um\\s+wie\\s*viel)\\s")) return `Schreib der Disposition: ${rein(s.replace(/\?+$/u, ""))}?`;
    if (hat("nicht|net|ned|keine?|fehlt|niemand|noch\\s+nicht")) return dispo(s.replace(/^ablöse?(?:ung)?(?=\s)/iu, "Meine Ablösung").replace(/^(?:die|meine)\s+ablöse?(?:ung)?/iu, "Meine Ablösung"));
  }
  //  Papiere der Sicherung, die nicht in seiner App liegen
  if ((m = R("(?:^|\\s)(betra|sicherungsplan|sicherheitsplan|sperrplan|fahrplananordnung|fplo|sicherungsanweisung|gleisplan|bauablaufplan)$").exec(s)) && geht("^(?:wo|ich|brauch|brauche|hat|hab|schick\\p{L}*|kann|bitte|mir|uns)\\s") && !hat("gelesen|dabei|bekommen")) return `Schreib der Disposition: Ich brauche ${/betra|anordnung|fplo|anweisung/iu.test(m[1]) ? "die" : "den"} ${/fplo/iu.test(m[1]) ? "Fplo" : gross(m[1].toLowerCase())}`;
  //  Wer heute mit ihm da ist
  if (geht(`^wer\\s+(?:ist|is|macht)\\s+(?:heute?\\s+|morgen\\s+)?(?:(?:mein|unser|bei\\s+(?:mir|uns)|der|die)\\p{L}*\\s+)?(?:heute?\\s+|morgen\\s+)?(?:sipo|sicherungsposten|sakra|sicherungsaufsicht|bediener|posten|büp)(?:\\s+(?:heute?|morgen))?$`)) return `Mit wem arbeite ich ${hat("morgen") ? "morgen" : "heute"}?`;
  //  Eine Bitte zur Schicht : die Disposition entscheidet, der Satz bleibt eine Frage
  if (geht(`^(?:kann|könnte|darf|dürfte)\\s+ich\\s+(?:.*\\s)?${TAG}${E}`) && hat("länger|statt|anstatt|nur|lieber|als\\s+(?:sipo|sakra|sicherungsposten|sicherungsaufsicht|bediener|büp)") && !hat("urlaub|frei|auto|bus|zimmer|hotel|unterkunft|geld|euro|sehen|wissen")) return `Schreib der Disposition: ${rein(s.replace(/\?+$/u, ""))}?`;
  if (geht("^(?:kann|könnte)\\s+(?:mich|uns)\\s+(?:.*\\s)?(?:wer|jemand|einer|irgendwer)\\s.*(?:mitnehmen|abholen|fahren|holen)") || geht("^(?:kann|könnte|nimmt|holt)\\s+(?:wer|jemand|einer|irgendwer)\\s+(?:mich|uns)\\s")) return `Schreib der Disposition: Kann ${hat("uns") ? "uns" : "mich"}${tag ? ` ${tag}` : ""} jemand ${hat("abholen|holt|holen") ? "abholen" : "mitnehmen"}?`;
  if (!fragt && (geht("(?:muss|bin)\\s+(?:mal\\s+)?(?:kurz|eben|schnell)\\s+weg") || hat("wer\\s+übernimmt") && !geht("^wer"))) return dispo(s.replace(/^(?=muss)/iu, "Ich "));
  if (!fragt && hat("einweisen|einweisung|eingewiesen|belehren|belehrt") && hat("neue\\p{L}*|leute|mann|kollege\\p{L}*")) return dispo(s);
  if (!fragt && geht(`^(?:das\\s+)?gleis(?:\\s+\\p{L}+)?\\s+(?:ist\\s+|is\\s+)?(?:jetzt\\s+|wieder\\s+)*(?:frei|gesperrt|freigegeben|befahrbar)(?:\\s+gemeldet)?$`) && !hat("nicht|net|ned|noch")) return dispo(s);
  if (geht("^(?:ich\\s+)?(?:bin|steh|stehe)\\s+(?:jetzt\\s+)?auf\\s+(?:meinem\\s+)?posten$")) return "Schreib der Disposition: Ich bin auf Posten";
  //  « bin halb acht da » kündigt an, dass er kommt ; vor Ort ist er noch nicht
  if (geht("^(?:ich\\s+)?(?:bin|komm|komme)\\s+(?:heute\\s+)?(?:(?:so|erst|ca\\.?|circa|etwa|ungefähr|um|gegen)\\s+)*(?:(?:halb|dreiviertel|viertel\\s+(?:nach|vor))\\s+(?:\\p{L}{3,6}|\\d{1,2})|\\d{1,2}[:.]\\d\\d)(?:\\s*uhr)?(?:\\s+(?:erst|später|da|an))*$") && uhrAus(s) && !hat("morgen|gestern|fertig|weg|gegangen|gekommen|zu\\s+hause")) return hat("erst|später|verspät\\p{L}*") ? `Ich komme heute später, um ${uhrAus(s)} Uhr` : `Schreib der Disposition: Ich bin um ${uhrAus(s)} Uhr da`;
  //  « gestern waren es zehn Stunden, nicht acht » : die Karte fragt nur noch von wann bis wann
  if ((m = R(`^(?:am\\s+)?(heute|gestern|vorgestern|${WT})\\s+(?:waren?\\s+(?:es\\s+|das\\s+)?|warens\\s+|hab(?:e)?\\s+ich\\s+)(\\p{L}+|\\d{1,2})\\s+(?:stunden|std)(?:\\s+(?:gemacht|gearbeitet))?[\\s,]+(?:und\\s+)?(?:nicht|net|statt)\\s+(?:\\p{L}+|\\d{1,2})(?:\\s+stunden)?$`).exec(s)) && (ZAHL[m[2].toLowerCase()] || Number(m[2]))) return `Trag ${new RegExp(WT, "iu").test(m[1]) ? `am ${gross(m[1].toLowerCase())}` : m[1].toLowerCase()} ${ZAHL[m[2].toLowerCase()] || Number(m[2])} Stunden ein`;
  //  Er selbst : Lohn, Adresse, Rückkehr, Termin, Unterkunft, Streit, Tankkarte
  if (geht(`^(?:(?:mein|das|der)\\p{L}*\\s+)?(?:geld|lohn|gehalt|vorschuss)\\s+(?:(?:ist|is|war|kam|kommt)\\s+)?(?:(?:immer|noch|schon|wieder|heute|diesen\\s+monat)\\s+)*(?:nicht|net|ned|nich)\\s+(?:da|gekommen|drauf|angekommen|auf\\s+dem\\s+konto|überwiesen)$`)) return `Mein Anliegen: Mein ${hat("vorschuss") ? "Vorschuss" : hat("gehalt") ? "Gehalt" : "Lohn"} ist noch nicht da`;
  if (geht("^(?:bitte\\s+)?(?:(?:die\\s+)?adresse|(?:schick|gib|sag)\\p{L}*\\s+(?:mir\\s+)?(?:bitte\\s+)?(?:nochmal\\s+)?(?:die\\s+)?adresse)(?:\\s+(?:bitte|nochmal|noch\\s+mal|noch\\s+einmal|schicken|senden|geben|morgen|heute|für|von|der|baustelle|mir))*$")) return hat("morgen") ? "Wo arbeite ich morgen?" : "Wie ist die Adresse der Baustelle?";
  if ((m = R(`^(?:ich\\s+)?(?:bin|komm|komme|arbeite)\\s+(?:(?:wieder|dann)\\s+(?:da|zurück|im\\s+dienst|fit|gesund)?\\s*)?(?:ab\\s+)(${WT}|morgen|übermorgen|\\d{1,2}\\.(?:\\s*\\d{1,2}\\.)?)(?:\\s+wieder)?(?:\\s+(?:da|zurück|im\\s+dienst|fit|gesund|arbeiten))?$`).exec(s)) && hat("wieder")) return `Schreib der Disposition: Ich bin ab ${/^(?:morgen|über)/iu.test(m[1]) ? m[1].toLowerCase() : gross(m[1].toLowerCase())} wieder da`;
  if (!fragt && hat("arzt\\p{L}*|termin|zahnarzt\\p{L}*|amt|behörde|kita|schule") && geht("(?:früher|eher)\\s+(?:weg|gehen|los|heim|nach\\s+hause|aufhören|fertig)|(?:muss|geh|gehe)\\s+(?:heute\\s+)?(?:früher|eher)")) return dispo(s.replace(/^hab(?=\s)/iu, "Ich habe").replace(/\s+(?=muss\s)/iu, ", "));
  if (geht("^(?:wo|welches|was|wie)\\s") && hat("hotel|unterkunft|pension") && !hat("arbeit\\p{L}*|schlüssel|auschecken|buchung|wem") && hat("wo|welches|heiß\\p{L}*")) return "Wo ist meine Unterkunft?";
  if (!fragt && geht("^(?:der\\s+|mein\\s+|ein\\s+)?(?:kolleg\\p{L}*|teamleiter|chef|vorarbeiter)\\s.*(?:schlecht\\s+mit\\s+mir|beleidig\\p{L}*|beschimpf\\p{L}*|schrei\\p{L}*\\s+(?:mich|rum)|respektlos|mobb\\p{L}*|droht|bedroht)")) return anliegen(s);
  if (!fragt && hat("tank|tankkarte|karte") && hat("karte") && geht("karte\\s+(?:geht|funktioniert|wird)\\s+(?:nicht|net|ned)") && hat("tank\\p{L}*")) return dispo(s.replace(/^tank\s+leer\s+karte/iu, "Der Tank ist leer, die Tankkarte"));
  return null;
}
