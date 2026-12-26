// MA-3, 26.12.2026 (Ordre des Chefs, 15:06 : AUFTRAG-VIER-APPS-1226.md) — VON WILY WEITER IN SMART, TEAM UND ZWILLING, auf dieselbe Sache.
// Hier steht nur, WAS gesagt ist : { app, tut, sache, name }. `sache` "das" : worum es gerade ging ; "name" : was im Satz steht ; "nichts" : nur die Anwendung.
// Geöffnet wird mit den Türen, die es gibt ; ins Team geht nichts ohne Karte und « Ja ». Eine Frage ÜBER den Zwilling (« was hat er getan ») bleibt eine Frage. PUR.
const txt = (s) => String(s == null ? "" : s).replace(/\s+/gu, " ").trim();
const W = (l) => new RegExp(`(?:^|\\s)(?:${l})(?![\\p{L}\\d])`, "iu"), flach = (s) => txt(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/gu, "").replace(/ß/gu, "ss");
/** Die Anwendung, auch vertippt oder im Dialekt gesprochen ; « Team » nur als App, nicht die Leute (« mein Team », « mit dem Team »). */
const APPS = [["zwilling", "(?:digital\\p{L}*\\s+)?zwill?ing(?:s?-?(?:stadt|app|ansicht))?"], ["smart", "smar[td](?:-?\\s?app)?|smrt"], ["team", "teamm?(?:-?\\s?(?:app|chats?))?|tema"]];
const AUF = W("zeig\\p{L}*|zeich\\p{L}*|zeij\\p{L}*|zoig\\p{L}*|wies|anzeigen|einblenden|darstellen|\\p{L}*öffne?\\p{L}*|open|\\p{L}*offen|geh\\p{L}*|go|jank|spring\\p{L}*|flieg\\p{L}*|wechs\\p{L}*|bring\\p{L}*|führ\\p{L}*|hol\\p{L}*|such\\p{L}*|raussuchen|\\p{L}*ruf\\p{L}*|schalt\\s+um|\\p{L}*seh(?:en|n)?|sinn|seng|\\p{L}*schau\\p{L}*|\\p{L}*guck\\p{L}*|weiter\\p{L}*|\\p{L}*mach\\p{L}*|m[ao]a?k|start\\p{L}*|auf|uff|op|off|hin|rein|rin|rüber|röver|erüvver|ab|bitte|bidde|lesen|gern\\p{L}*|vor\\s+mir|dahin|dorthin");
const SCHREIB = W("schreibs?|schreiben|schriev\\p{L}*|post(?:e|en)?|schick\\p{L}*|stell|stelle|stellen|teil|teile|teilen|leit|leite|setz\\p{L}*|pack\\p{L}*|gib|hau|reinschreiben|reinstellen|mitteilen|veröffentlich\\p{L}*|(?:als|eine)\\s+nachricht|übernehmen");
/** Kein Auftrag : eine Frage über die App, eine Verneinung, kaputt, Vertrauen, an und aus. */
const NICHT = W("nicht|nich|net|nix|nie|kein\\p{L}*|funktionier\\p{L}*|vertrau\\p{L}*|ausschalten|einschalten|abschalten|kaputt|hängt|lädt|erklär\\p{L}*|bedeutet|kostet|soll|sollte|aktiv|sto?pp\\p{L}*|paus\\p{L}*|automati\\p{L}*|stürzt|abgestürzt|stand|stehen|war|waren|warum|geladen|ewig|dauernd|falsch\\p{L}*|alleine?"), AN_AUS = /(?:^|\s)(?:schalt|stell|mach)\p{L}*\s.*(?:^|\s)(?:aus|ab|an)$|(?:^|\s)ist\s.*\s(?:an|aus)$/iu;
const FRAGT = /^(?:(?:und|also|sag\s+mal|du|wily)\s+)*(?:was|warum|wieso|weshalb|wer|wen|wem|wie\s*viele?|wann|welche\p{L}*|wie|wo|hat|hatte|ist|sind|gibt|darf|soll|arbeitet|läuft)(?=\s)/iu, GETAN = W("getan|gemacht|gelernt|geändert|entschieden|vorgeschlagen|vorschl\\p{L}*|gerechnet|geplant");
const DANN_AUF = /(?:[,.?!]|\s)\s*(?:mach|bring|zeig|öffne|geh|spring)(?:'?s|e|en)?(?:\s+(?:mal|mir|mich|bitte|da|den|die|das|es|chat|verlauf|gruppe|auf|hin))*\s*[.!?]*$/iu, KANN_ER = /^(?:kann|kannst|könnte|darf)\s+(?:der|die|das|ich|i|man)\s.*(?:planen|vertraun|vertrauen|verschicken|lernen|löschen|rechnen|entscheiden|benutzen|installieren)/iu;
/** Worum es gerade ging. */
const DAS = W("das|dat|des|dit|dös|es|dies\\p{L}*|damit|domet|dazu|darüber|davon|dahin|dorthin|daran|darum|dran|de\\s+sach|sache|selb\\p{L}*|dieselbe\\p{L}*|gleiche\\p{L}*|vorgang|fall|thema|punkt|antwort|zusammenfassung|schreibs|von\\s+(?:eben|grad\\p{L}*|gerade|vorhin)|(?:eben|grad\\p{L}*)\\s+(?:be|ge)\\p{L}+|(?:das|für)\\s+(?:\\p{L}+\\s+)?hier|dem\\s+was|stelle|alles"), DAVON = W("(?:von|wo)\\s+(?:eben|grade?|gerade|vorhin)|dazu|darüber|zu\\s+(?:diese[mr]|der|dem)\\s+(?:sache|vorgang|thema|fall|punkt)");
/** Dinge mit Namen, auch wenn der Name selbst nicht in der Liste steht. */
const DING = W("(?:\\p{L}*schicht|\\p{L}*baustelle|bus|bulli|transporter|sprinter|wagen|auto|fahrzeug|kunden?|kundin|rechnung|\\p{L}*beleg|\\p{L}*antrag|unterkunft|\\p{L}*nachweis|person|kanal|mitarbeiter\\p{L}*|kollegen?|plan|bahnhof|strecke|gleis|aufgabe)");

export function andereApp(roh, { namen = [] } = {}) {
  const s = txt(txt(roh).replace(/[,.]\s*(?:ich\s+glaub\p{L}*|damit)\s.+$/iu, "").replace(/[„“"«»]+/gu, " ").replace(/\bd'(?=\p{Lu})/gu, "")), k = txt(s.replace(/[?.!,;]+(?=\s|$)/gu, " ")); if (k.length < 5 || k.length > 180 || /:\s*\S/u.test(s) || s.startsWith("⇢")) return null;
  for (const [app, w] of APPS) {
    const m = new RegExp(`(?:^|\\s)((?:im|in'?n?|ins|innen|en|em|i|zum|zu|zur|nach|noh|na|auf|bei|über|an|am|vom)\\s+)?((?:de[nmrs]?|dn|dä|dem|das|die|mein\\p{L}*|unser\\p{L}*|sein\\p{L}*|ihr\\p{L}*|as)\\s+)?(?:${w})(?![\\p{L}\\d])`, "iu").exec(k); if (!m) continue;
    const vor = txt(m[1]).toLowerCase(), art = txt(m[2]).toLowerCase(), rest = txt(k.replace(m[0], " ")), hinten = DANN_AUF.test(s);
    if (NICHT.test(rest) && !/^nee?\s+nicht\s+hier/iu.test(rest) || AN_AUS.test(k) || KANN_ER.test(k)) return null; if ((FRAGT.test(k) || GETAN.test(rest)) && !hinten) return null;
    if (app === "team" && (/^(?:mein|unser|sein|ihr)/u.test(art) || !vor && /^(?:dem|der)$/u.test(art) || new RegExp(`(?:^|\\s)(?:mit|vom|beim|fürs?|von)\\s+(?:dem\\s+|unserem\\s+|meinem\\s+)?${m[0].trim().split(" ").pop()}`, "iu").test(k))) return null;
    if (app === "team" && (/^(?:bitte\s+)?(?:sag|sog|meld|informier|lob|frag)\p{L}*(?=\s)|(?:^|\s)(?:informier\p{L}*|komplett|vollständig|weitergeben\s+ans?)(?=\s|$)/iu.test(k))) return null;   // die Leute, nicht die App
    const schreibt = app === "team" && !!vor && (SCHREIB.test(rest) || /(?:^|\s)gehört(?=\s)/iu.test(rest)) && !/(?:^|\s)geschrieben|mich\s.*(?:schicken|stellen)/iu.test(k); if (schreibt && /(?:^|\s)dass?\s+(?:der|die|das|ich|wir|er|sie)\s/iu.test(rest) && !/(?:^|\s)(?:poste|teile?|schreib|schriev)\p{L}*\s+(?:das|dat|es)(?=\s)/iu.test(rest)) return null;   // « Schreib Alba, dass … » : eine Nachricht mit eigenem Text
    if (!schreibt && !AUF.test(rest) && !vor && rest.split(" ").length > 3) return null;
    const f = ` ${flach(rest)} `, nam = namen.map(txt).filter(Boolean).find((n) => f.includes(` ${flach(n)} `) || f.includes(` ${flach(n)}s `) || flach(n).split(/[\s-]+/u)[0].length > 3 && new RegExp(` ${flach(n).split(/[\s-]+/u)[0].replace(/[^a-z0-9]/gu, "")}s?\\s`, "u").test(f)), ding = !!nam || DING.test(rest) && !DAVON.test(k);
    return { app, tut: schreibt ? "schreiben" : "oeffnen", sache: schreibt ? (ding && !DAS.test(rest) ? "name" : "das") : ding ? "name" : DAS.test(rest) ? "das" : "nichts", name: ding ? nam || rest : "" };
  }
  return null;
}
