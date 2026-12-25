// JOSAN · EIN AUFTRAG, DEN WILY NOCH NICHT KANN (Z0, 24.12.2026 ; Prüfung mit 960 neuen Sätzen, WILY-EXAMEN-1224.md).
// Gemessen : 115 Aufträge bekamen eine Auskunft (« Setz Projekt X auf abgeschlossen » → « Projekt X läuft bis … »), ohne dass jemand sagte, dass nichts geschehen ist.
// Hier : der Satz ist ein Auftrag, keine Karte hat ihn genommen → Wily sagt zuerst, dass nichts geändert ist, und zeigt darunter, was er gefunden hat. PUR, liest nur Wörter.
import { katalogFrage } from "./katalogWort1225.js";
import { istFreieFrage } from "./freieSaetze1225.js";
import { DATEI } from "./listeDatei1224.js"; import { alsAufgabe, passtDazu } from "./auftragWeiter1225.js";
const flach = (t) => String(t == null ? "" : t).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/\s+/g, " ").trim();
const VOR = /^(?:(?:hey|hallo|hi|ok|okay|also|so|ach|ja|und|dann|komm|bitte|mal|ma|wily|willy|josan)[,!]?\s+)+/;
const FRAGT = /\?\s*$|^(?:wurden?|wird|werden|bin|gibbet|gibts|jibts?|jibbet|wat|watt|wen|kann\p{L}* (?:du|sie|ihr)(?: mir| mal| uns| bitte| ma)* (?:sagen|zeigen|nachschauen|nachsehen|erklaeren)|wer|wen|wem|wessen|was|welche[rsnm]?|wie|wieviele?|wo|wohin|woher|wann|warum|wieso|weshalb|gibt|gab|ist|is|sind|sin|war|waren|hat|haben|ham|habe|hab ich|hatte|hatten|kann|koennen|koennte|darf|duerfen|muss|muessen|soll|sollen|sollte|braucht|brauchen|fehlt|fehlen|laeuft|laufen|faehrt|schlaeft|wohnt|arbeitet|passt|reicht|kommt|kommen|bei|mit wem|mit was|von wem|in welche[mrns]?|auf welche[mrns]?|zu welche[mrns]?|bis wann|seit wann|ab wann|ob)(?![\p{L}])/u;
/** Zeigen, rechnen, vergleichen : das beantwortet Wily, das ist kein Auftrag zum Ändern. */
const LIEST = /^(?:leg\w* mir (?:mal |bitte )*(?:eine? )?(?:liste|uebersicht|aufstellung|auswertung)|mach\w* (?:mal |mir |bitte )*(?:den|die|das) [\p{L} -]{3,30} auf(?: bitte)?$|zeige?|sage? mir|sag ma|nenne?|gib mir|gibs? mir|vergleiche?|rechne?|berechne|pruefe?|erklaere?|sortiere?|liste|zaehle?|schaue?|guck|oeffne|geh|finde?|suche?|such mir|lies|fass zusammen|filter\p{L}*|mach mir (?:eine? |ne |mal )*(?:uebersicht|liste|aufstellung|auswertung|vergleich)|mach (?:eine? |ne |mal |ma |die )*(?:uebersicht|liste|aufstellung|auswertung|vergleich))(?![\p{L}])/u;
const TUT = /^(?:storno|stornier\w*|loesche?|streiche?|setze?|stelle?|trage?|lege?|schreibe?|schicke?|sende?|genehmige?|lehne?|verschiebe?|schiebe?|tausche?|ordne|buche?|verlaenger\w*|verkuerz\w*|kuendige?|sperre?|entsperre?|weise?|reiche?|haenge?|hole?|nimm|packe?|mach|mache|macht|melde?|reklamier\w*|aendere?|notiere?|erinnere?|verteile?|teile?|plane|plan (?:den|die|das|dem|mir|ma|mal|fuer|eine?|ne)|bestelle?|gib|gebt|warne?|frage?|sag|sage|erfasse?|korrigier\w*|archivier\w*|aktivier\w*|deaktivier\w*|mahne?|erhoehe?|zahle?|ziehe?|ersetze?|kopier\w*|starte?|beende?|schliesse?|vergib|uebertrage?|uebergib|besorge?|reservier\w*|informier\w*|benachrichtige?|tu|tue|bringe?|exportier\w*|drucke?|hake?|markier\w*|bereite?|erstelle?|uebernimm|fordere?|klebe?|fuelle?|uebersetze?|bestaetige?|leite?|hau|raise|order|heb|hebe|gutschrift|kleb|rechnung fuer|aufgabe fuer|massnahme an|termin)(?![\p{L}])/u;
/** Der Auftrag steht hinten : « …, trag das ein », « … und setz den gleich rein », « … mach richtig ». */
const HINTEN = /(?:,|\bund\b|\s-)\s*(?:bitte |dann |ma |mal )*(?:(?:trage?|aendere?|melde?|buche?|schreibe?|setze?|lege?|ziehe?|nimm|packe?|haenge?|streiche?|sperre?|loesche?|mache?|schicke?|stelle?|erinnere?|hole?|gib|korrigiere?|bestelle?|sage?|haken?|notiere?) (?:das|dat|den|die|dem|es|ihn|sie|ihm|mir|mich|uns|dem|allen|bescheid|richtig|allen?)|trags|machs|aenders|meldes|buchs)(?![\p{L}])/u;
const INF = "korrigieren|berichtigen|(?:ein|aus|nach|um|zu)?tragen|anlegen|ablegen|ablehnen|genehmigen|freigeben|stornieren|loeschen|aendern|anpassen|verschieben|verlaengern|kuendigen|sperren|umbuchen|zurueckziehen|zurueckweisen|melden|bestellen|aufnehmen|abhaken|streichen|rausnehmen|reinnehmen|austauschen|nachbestellen|weiterleiten|wegschmeissen|zuordnen|umschreiben|anheben|anzuheben|hochsetzen|draufpacken|nachbestelln";
/** « pension probe kündigen zum 31.1. », « urlaub piet ablehnen » : die Grundform als Auftrag, ohne « müssen, sollen, wer ». */
const GRUND = new RegExp(`(?:^|[\\s,])(?:${INF})(?![\\p{L}])`, "u"), MODAL = /(?:^|\s)(?:kommt|kommen|geht|gehen|ging|faellt|muss|musst|muessen|muesst|soll|sollen|kann|kannst|koennen|koennt|will|wollen|darf|duerfen|wer|was|wie|wann|wo|ob|warum|wieviel)(?![\p{L}])/u;
const NEU = /^(?:gutschrift|neue[rsnm]? (?:kunde|kundin|mitarbeiter|mitarbeiterin|mann|wagen|auto|fahrzeug|artikel|mailadresse|adresse|nummer|telefonnummer|projekt|unterkunft))(?![\p{L}]).*[:,\d]/u;

/** « kannst abhaken », « kannste den sverre krank eintragen » ; « … auf 14 tage runter », « … um 9 rein », « a-9006 auf abgeschlossen ». */
const KANNST = new RegExp(`(?:^|[\\s,])(?:kannst?e?|musst du|musste)(?: du)?(?: [^,?]*)? (?:${INF})(?![\\p{L}])`, "u");
const ENDE = /(?:\s(?:rein|raus|runter|rueber|vorbereiten|auf (?:abgeschlossen|erledigt|bezahlt|offen|geschlossen|\d[\d.,]*(?: \p{L}+){0,3}))|\s(?:rueber|zurueck) (?:nach|an|in) .+)[.!]*$/u;

// S2 25.12.2026 (zweite Prüfung von Z0 : 77 Aufträge bekamen eine Auskunft). Am Telefon steht das Verb selten vorn und oft gar nicht : « kunde zwei mahnen », « skonto weg », « vorschuss 300 piet »,
// « jib der Alba ne neue hose ». Keine Frage, kein « zeig » → ein Satz mit einem Befehl, einer Grundform am Ende, einem Wort der Änderung oder einem neuen Betrag ist ein Auftrag.
const MUND = [["jenehmig\\w*", "genehmige"], ["nausschick\\w*", "rausschicken"], ["(?:machet|macha|machen) (?:mr|mir|wir)(?= )", "mach"], ["zua", "dicht"], ["jib|jibs|gebt?s?", "gib"], ["leech|lech|legg", "leg"], ["nemm|nimmst", "nimm"], ["schick en|schickt", "schick"], ["aender's|aendre", "aender"], ["dit|det|des|dat", "das"], ["nich|net|ned|nit|nischt|nimmer", "nicht"], ["nehma", "nehmen"], ["(\\p{L}{3,})(?:sch|scht)", "$1sch"], ["mach's", "mach das"], ["em|eam", "ihm"], ["da|dr", "der"], ["is|isch", "ist"], ["ma", "mal"]].map(([w, s]) => [new RegExp(`(^|[\\s,.;:!])(?:${w})(?![\\p{L}'])`, "gu"), (_m, v, x) => v + s.replace("$1", typeof x === "string" ? x : "")]);
const BEFEHL = "storno|stornier|loesch|streich|setz|stell|trag|leg|schreib|schick|send|genehmig|lehn|verschieb|schieb|tausch|ordne|buch|verlaenger|verkuerz|kuendig|sperr|weis|haeng|hol|nimm|pack|mach|meld|reklamier|aender|notier|erinner|verteil|teil|bestell|gib|warn|frag|sag|erfass|korrigier|archivier|aktivier|zieh|ersetz|kopier|start|beend|schliess|vergib|uebertrag|reservier|informier|bring|druck|hak|markier|erstell|fuell|bestaetig|splitt|speicher|schmeiss|schalt|richt|lass|ruf|mahn|nehm|buch|vermerk|sorg|heb|dreh|uebernimm|tu";
const IM_SATZ = new RegExp(`(?:^|[,.;:!-]\\s*|\\s(?:und|dann|also|bitte|mal|aber|du)\\s+)(?:(?:und|dann|also|bitte|mal|aber|du|ja|ach|jetzt|gleich)\\s+)*(?:${BEFEHL})(?:e|s|en|t)?(?![\\p{L}])`, "u");
const ZEIGT = /^(?:mir |uns |mal |bitte )*(?:zeig|nenn|sag mir|sag mal|gib mir (?:mal |bitte )?(?:eine? |die |den |das |alle )?(?:liste|uebersicht|zahl|stand|info)|mach (?:mir )?(?:mal )?(?:eine? )?(?:liste|uebersicht)|lies|such|find|vergleich|rechne|pruef|schau)/u;
const TUN = "schicken|schick|senden|machen|zuruecksetzen|dichtmachen|setzen|stellen|legen|reservieren|reserviern|drucken|erstellen|anschreiben|einladen|verwarnen|umhaengen|abschliessen|buchen|erstatten|anhaengen|umlegen|zuordnen|ausgeben|abgeben|austragen|eitragn|eitraga|bestellen|mahnen|splitten|dichtmachen|aufschreiben|aufsetzen|aufsetza|zurueckgeben|zurueck geben|zurueckziehen|umziehen|abmelden|anmelden|abziehen|auszahlen|eintrag\\p{L}*|speichern|teilen|verteilen|informieren|absagen|aussetzen|anfordern|weitergeben|wegschicken|ausschalten|einschalten|abschalten|markieren|freischalten|bereitstellen|besorgen|austauschen|tauschen|reinnehmen|rausschicken|raus schicken|buch|abholen|zusagen|fahren lassen|eintreiben|umstellen|mitnehmen|mieten";
const GRUND2 = new RegExp(`(?:^|[\\s,])(?:${INF}|${TUN})(?![\\p{L}])\\s*(?:$|[,.;!]|und\\b|bitte\\b|lassen\\b|fuer\\b|an\\b|wegen\\b|ausser\\b|kw\\b|noch\\b|nicht\\b|von\\b|zum\\b|geht\\b)`, "u");
const ANDERS = /(?:^|[\s,])(?:weg|raus|rein|rauf|dazu|dran|drauf|statt|sondern|nicht mehr|ab jetzt|ab sofort|storno|stopp?|zurueck|doppelt|runter|hoch|weiter|umgezogen|umzogn|zieht um|reist|verkauft|verkaft|gekuendigt|kuendigt|falsch|foisch|abgesagt|faellt aus|verlaengert|verlaengern|erledigt|bestanden|gilt|durch|neue[rsn]?|neu|okay|ok|goht klar|geht klar|goht nicht|passt so|bezahlt|ausgae?|bleibt laenger|laenger|spaeter|frueher|dafuer|kaputt|bitte|verlor(?:en|n)|zurueckbracht|zrueckbracht|gehoert|ghoert|ghert|zuamacha|reklamation|jemand soll|soll|sollen|muss|darf|duerfen|braucht|brauch|verantwortlich|vertritt|uebernimmt|faehrt|holt|nimmt|notiz|mangel|kontrolle|einladung|unterweisung|checkliste|einsatz|bericht an|nachricht|beleg|vorschuss|zulage|zuschlag|abzug|weihnachtsgeld|tarif|splitte|probe rechnen|lohnlauf|auf eis|fertig|gut)(?![\p{L}])/u;
const MEHR_GELD = /(?:^|\s)(?:kriegt|bekommt|verdient|erhaelt)\s.*(?:^|\s)(?:ein|einen|an|zwei|drei|fuenfzig|\d+(?:,\d+)?) (?:euro|cent|€|prozent) (?:mehr|weniger|hoeher|drauf)(?![\p{L}])/u;
const BETRAG = /(?:\d(?:[.,]\d{1,2})? ?(?:€|euro|stunden|std|liter|km|kilometer|%|prozent)|\s\d{1,3},\d{1,2}|:\s*\S|(?:^|[^.\d])(?!20\d\d$)\d{4,6}$)/u, INNEN = /(?:^|\s)(?:wer|wen|wem|wessen|was|wofuer|womit|woran|worauf|woher|wohin|wozu|weshalb|welche[rsnm]?|wieviele?|wie|wo|wann|warum|wieso|ob)(?![\p{L}])/u;
/** Fragen ohne Fragewort und ohne Zeichen : « noch gut oder abgelaufen », « is die drin », « stimmt das ». */
const UNSICHER = /,\s*(?:darf|stimmt|hat|ist|kriegt) (?:der|die|das|er|sie|man|es)(?![\p{L}])|(?:^|\s)(?:oder (?!mach|nimm|lieber|besser)|stimmt das|hat das noch|noch da(?![\p{L}])|der (?:der|die) |ist (?:der|die) (?!\d)|ist die von|kriegt|gibt es|gibts|brauch ich|nummer von|rechnungsadresse \p{L}+ \p{L}+ bitte$)/u;
/** Berichtet und damit aufgetragen : « krank bis mittwoch », « wieder gesund », « ist heute geprüft worden », « nur 64, nicht 71 », « nein zu … ». */
const DAZU = /(?:^|\s)(?:krank\p{L}* (?:bis|ab|von|\d)|wieder gesund|geprueft worden|ist da,|mahnen|den \p{L}+ (?:mal |doch )?(?:ins|in|auf) .*(?:schieb|setz|stell)|machen? (?:ein|\d|excel|pdf)|nicht \d|\d[\d.,]* auf \d|kein\p{L}* (?:mehr|\p{L}+ mehr)|ist (?:chef|voll|da|heute|jetzt)|an (?:die leitung|den chef|chef|den kunden)|noch nicht buchen|fehlt die|sag mir (?:bitte )?(?:von alleine|bescheid)|dass ich|zuruecksetzen|nur \d+ \p{L}+, nicht)(?![\p{L}])|^(?:nein|ja) zu |^alles? .* (?:nach|genehmig)|^(?:ich will|ich moechte) (?!wissen|sehen)|\sauch, ab /u;
/** S1 25.12 : wer eine Sache nur nennt, will sie wissen : « Summe der Ausfalltage … », « Verlauf der Änderungen … », « Empfänger, die noch nicht gelesen haben ». */
const GESUCHT = /^(?:die |der |das |den |aktuelle[rsn]? )*(?:summe|verlauf|\p{L}*durchschnitt\p{L}*|mittelwert|median|berechnete[rsn]?|anzahl|zahl|hoehe|uebersicht|stand|vergleich|entwicklung|anteil|quote|kurve|rangliste|gesamt\p{L}+|status|dauer|ergebnis|grund|gruende|datum)(?![\p{L}])|^[^,.:]{3,70}, (?:die|der|das|deren|dessen|bei (?:denen|dem|der)|fuer (?:die|den|das)|mit (?:denen|dem|der)|welche[rsn]?)\s[^.]*(?:ist|sind|hat|haben|wird|werden|fehlt|fehlen|\p{L}{3,}t)(?:, [^,.]*)?[.]?$/u;
/** Eine ganze Frage mit Zeichen, dahinter nur ein Seufzer : « … darf der Teamleiter die Löhne sehen? hoffentlich nicht ». */
const FRAGE_VORN = /^[^?]{12,}\?\s*(?:\p{L}+\s*){1,3}[.!]*$/u;
/** Die Mundart der häufigsten Befehlswörter, für die Regeln hier (der Satz der Person bleibt, wie er ist). */
const mund = (t) => MUND.reduce((x, [re, s]) => x.replace(re, s), t);

/** S5 25.12 : « der Kunde ruft gleich an, sag mir schnell, wen wir morgen da haben », « gib mir bitte durch, wie viele … », « nimmt der Enno morgen jemand mit » : Fragen, auch ohne Zeichen. */
const SAG_FRAGE = /(?:^|[,.;!-]\s*|\s(?:und|dann|also|bitte|mal)\s+)(?:(?:bitte|mal|doch|dann|also) )*(?:sage?|erzaehle?|verrate?|gib|nenne?|zeige?|schaue?|guck|erklaere?)(?: (?:mir|uns|ma|mal|doch|bitte|kurz|schnell|vorher|einfach|noch|eben|gleich|durch|jetzt|nach|bescheid|genau))*,? (?:wer|wen|wem|wessen|was|welche[rsnm]?|wieviele?|wie|wo|wohin|woher|wann|warum|wieso|weshalb|womit|worauf|woran|ob|in welche[rnm]|auf welche[rnm]|bei wem|mit wem|fuer wen|von wem|bis wann|seit wann|ab wann|an welche[rnm])(?![\p{L}])(.*)$/u;
const DRITTE = /^(?:nimmt|kriegt|bekommt|steht|gilt|liegt|haengt|sitzt|wartet|schuldet|stimmt|zahlt|verdient|haelt|steckt|gehoert|bringt|holt|geht|macht|hett|hot|hod|isch) (?:der|die|das|dr|dor|da|de|dem|denn|unser\p{L}*|jemand|einer|er|sie|es|wir|man|irgend\p{L}+|noch jemand) /u;
/** Ein Befehl mit seinem Verb (das Maß von gestern) : dafür reicht kein « soll » und kein Betrag. */
export const istKlarerBefehl = (satz) => istAenderungsauftrag(satz, true);
/** Ist das ein Auftrag, etwas zu ändern oder zu verschicken ? */
export function istAenderungsauftrag(satz, streng = false) {
  if (/^\s*⇢/u.test(String(satz || ""))) return false;   // A5 25.12 : ein Satz mit seiner Frage davor (« ⇢fuel-f7 … ») ist als Frage gelesen
  const t0 = flach(satz).replace(/\s*\([^()]*\)[.\s]*$/, "").replace(VOR, "").replace(/\bach was\b/g, " "); if (!t0 || t0.length > 400) return false;
  { const f = SAG_FRAGE.exec(t0); if (f && !HINTEN.test(f[1])) return false; if (DRITTE.test(t0) && !HINTEN.test(t0)) return false; }
  if (KANNST.test(t0)) return true;
  if (FRAGT.test(t0)) { if (!/\?\s*$/.test(t0) && HINTEN.test(t0)) return true; if (!/^bei (?!wem|was|welch)|^kommt zurueck |^soll bei /.test(t0)) return false; }   // « Alba kommt nicht, such mir wen und setz den gleich rein »
  else { if (LIEST.test(t0)) return HINTEN.test(t0); if (TUT.test(t0) || HINTEN.test(t0) || NEU.test(t0) || (ENDE.test(t0) && !MODAL.test(t0)) || (GRUND.test(t0) && !MODAL.test(t0))) return true; }
  if (streng || istFreieFrage(satz)) return false; const t = mund(t0).replace(VOR, ""); if (/\?\s*$/.test(t) || ZEIGT.test(t) || FRAGE_VORN.test(t)) return false; if (IM_SATZ.test(t)) return true;
  if (!INNEN.test(t) && MEHR_GELD.test(t)) return true;   // « der Joris kriegt ab Januar einen Euro mehr »
  if (UNSICHER.test(t)) return false; if (DAZU.test(t)) return true;
  if (INNEN.test(t) && !/,\s*(?:wo|wie|was)\b/.test(t)) return false;
  if (GRUND2.test(t)) return true; if (GESUCHT.test(t)) return false;
  return ANDERS.test(t) || BETRAG.test(t);
}

export const NICHTS_GETAN = "Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts geändert.";
const text = (z) => String((z && z.text) || z || "").trim();

/** Das Ergebnis der Auskunft, ehrlich gemacht. Was lädt, nachfragt oder am Recht scheitert, bleibt wie es ist. */
/** « Welche Abweichungen gab es im 4. Quartal, als PDF? » : eine Frage, die ein Blatt will. « Wie speichere ich als PDF? » nicht. */
const willBlatt = (satz) => /\b(?:als|für|in)\s+(?:eine?r?\s+)?(?:pdf|excel|csv|xlsx)(?!\p{L})/iu.test(satz) && !/^(?:wie(?!\s*viel)|wo|kann|können|warum)\b/iu.test(text(satz));
export function auftragEhrlich(satz, e, kontext) {
  if (e && e.antwort && kontext && kontext.drole && !istAenderungsauftrag(satz) && willBlatt(satz)) { const a = e.antwort; return e.laedt || a.rueckfrage || a.recht || !text(a.kopf) || a.gemessen === false ? e : { ...e, alsDatei: true }; }   // Z3 25.12 : auch die Frage bekommt den Knopf « Als PDF speichern »
  if (!e || !(kontext && kontext.drole) || !istAenderungsauftrag(satz) || (e.antwort && katalogFrage(satz, kontext.drole))) return e;   // S5 25.12 : « Prüfe einen Monat und sag mir, was auffällt. » steht als Frage im Katalog
  if (e.frage === "ln_vorbereiten" && /vorbereit|bereite|erstell|mach|stell|leg|generier/.test(flach(satz))) return e;   // das tut Wily wirklich : die Dossiers der Woche
  const a = e.antwort, weiter = alsAufgabe(satz, kontext.drole);
  if (a) {
    if (e.laedt || a.rueckfrage || a.recht || a.auftragOffen || /(?:führt|kennt) die App (?:noch )?nicht|gehört nicht zu deinem Bereich/.test(text(a.kopf))) return e;
    const alt = text(a.kopf); if (alt && DATEI.test(satz)) return { ...e, alsDatei: true };   // A5 24.12 : die Antwort bleibt, wie sie ist, und trägt den Knopf « Als PDF speichern » (modules/assistent/antwortDatei1224.js)
    const { jetzt: _weg, nachfrage: _auch, ...rest } = a;
    return { ...e, antwort: { ...rest, ...(alt ? {} : { art: "wissen", domain: "auftrag_offen", titel: "Auftrag" }), gemessen: true, kopf: NICHTS_GETAN, zeilen: alt && a.gemessen !== false && passtDazu(satz, alt) ? [{ text: `Dazu steht in der App: ${alt}`, ...(a.ziel ? { ziel: a.ziel } : {}) }] : [], grenze: "", auftragOffen: true, ...(weiter ? { nachfrage: weiter } : {}) } };
  }
  if (e.refus && e.refus.code === "nicht_erkannt") return { ...e, auftragOffen: true, refus: { ...e.refus, text: NICHTS_GETAN, ...(weiter ? { nachfrage: weiter } : {}) } };
  if (e.frage === "wissen:frage_nah") return weiter ? { ...e, erkannt: false, auftragOffen: true, praezisierung: null, vorschlaege: undefined, refus: { code: "nicht_erkannt", text: NICHTS_GETAN, nachfrage: weiter } } : { ...e, auftragOffen: true, praezisierung: `${NICHTS_GETAN} Oder meintest du:` };
  return e;
}
