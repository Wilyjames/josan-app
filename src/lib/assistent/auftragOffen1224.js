// JOSAN · EIN AUFTRAG, DEN WILY NOCH NICHT KANN (Z0, 24.12.2026 ; Prüfung mit 960 neuen Sätzen, WILY-EXAMEN-1224.md).
// Gemessen : 115 Aufträge bekamen eine Auskunft (« Setz Projekt X auf abgeschlossen » → « Projekt X läuft bis … »), ohne dass jemand sagte, dass nichts geschehen ist.
// Hier : der Satz ist ein Auftrag, keine Karte hat ihn genommen → Wily sagt zuerst, dass nichts geändert ist, und zeigt darunter, was er gefunden hat. PUR, liest nur Wörter.
import { DATEI } from "./listeDatei1224.js";
const flach = (t) => String(t == null ? "" : t).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/\s+/g, " ").trim();
const VOR = /^(?:(?:hey|hallo|hi|ok|okay|also|so|ach|ja|und|dann|komm|bitte|mal|ma|wily|willy|josan)[,!]?\s+)+/;
const FRAGT = /\?\s*$|^(?:wer|wen|wem|wessen|was|welche[rsnm]?|wie|wieviele?|wo|wohin|woher|wann|warum|wieso|weshalb|gibt|gab|ist|is|sind|sin|war|waren|hat|haben|ham|habe|hab ich|hatte|hatten|kann|koennen|koennte|darf|duerfen|muss|muessen|soll|sollen|sollte|braucht|brauchen|fehlt|fehlen|laeuft|laufen|passt|reicht|kommt|kommen|bei|mit wem|mit was|von wem|in welche[mrns]?|auf welche[mrns]?|zu welche[mrns]?|bis wann|seit wann|ab wann|ob)(?![\p{L}])/u;
/** Zeigen, rechnen, vergleichen : das beantwortet Wily, das ist kein Auftrag zum Ändern. */
const LIEST = /^(?:zeige?|sage? mir|sag ma|nenne?|gib mir|gibs? mir|vergleiche?|rechne?|berechne|pruefe?|erklaere?|sortiere?|liste|zaehle?|schaue?|guck|oeffne|geh|finde?|suche?|such mir|lies|fass zusammen|filter\p{L}*|mach mir (?:eine? |ne |mal )*(?:uebersicht|liste|aufstellung|auswertung|vergleich)|mach (?:eine? |ne |mal |ma )*(?:uebersicht|liste|aufstellung|auswertung|vergleich))(?![\p{L}])/u;
const TUT = /^(?:storno|stornier\w*|loesche?|streiche?|setze?|stelle?|trage?|lege?|schreibe?|schicke?|sende?|genehmige?|lehne?|verschiebe?|schiebe?|tausche?|ordne|buche?|verlaenger\w*|verkuerz\w*|kuendige?|sperre?|entsperre?|weise?|reiche?|haenge?|hole?|nimm|packe?|mach|mache|macht|melde?|reklamier\w*|aendere?|notiere?|erinnere?|verteile?|teile?|plane|plan (?:den|die|das|dem|mir|ma|mal|fuer|eine?|ne)|bestelle?|gib|gebt|warne?|frage?|sag|sage|erfasse?|korrigier\w*|archivier\w*|aktivier\w*|deaktivier\w*|mahne?|erhoehe?|zahle?|ziehe?|ersetze?|kopier\w*|starte?|beende?|schliesse?|vergib|uebertrage?|uebergib|besorge?|reservier\w*|informier\w*|benachrichtige?|tu|tue|bringe?|exportier\w*|drucke?|hake?|markier\w*|bereite?|erstelle?|uebernimm|fordere?|klebe?|fuelle?|uebersetze?|bestaetige?|leite?|gutschrift|kleb|rechnung fuer|aufgabe fuer|massnahme an|termin)(?![\p{L}])/u;
/** Der Auftrag steht hinten : « …, trag das ein », « … und setz den gleich rein », « … mach richtig ». */
const HINTEN = /(?:,|\bund\b|\s-)\s*(?:bitte |dann |ma |mal )*(?:(?:trage?|aendere?|melde?|buche?|schreibe?|setze?|lege?|ziehe?|nimm|packe?|haenge?|streiche?|sperre?|loesche?|mache?|schicke?|stelle?|erinnere?|hole?|gib|korrigiere?|bestelle?|sage?|haken?|notiere?) (?:das|dat|den|die|dem|es|ihn|sie|ihm|mir|mich|uns|dem|allen|bescheid|richtig|allen?)|trags|machs|aenders|meldes|buchs)(?![\p{L}])/u;
const INF = "korrigieren|berichtigen|(?:ein|aus|nach|um|zu)?tragen|anlegen|ablegen|ablehnen|genehmigen|freigeben|stornieren|loeschen|aendern|anpassen|verschieben|verlaengern|kuendigen|sperren|umbuchen|zurueckziehen|zurueckweisen|melden|bestellen|aufnehmen|abhaken|streichen|rausnehmen|reinnehmen|austauschen|nachbestellen|weiterleiten|wegschmeissen|zuordnen";
/** « pension probe kündigen zum 31.1. », « urlaub piet ablehnen » : die Grundform als Auftrag, ohne « müssen, sollen, wer ». */
const GRUND = new RegExp(`(?:^|[\\s,])(?:${INF})(?![\\p{L}])`, "u"), MODAL = /(?:^|\s)(?:kommt|kommen|geht|gehen|ging|faellt|muss|musst|muessen|muesst|soll|sollen|kann|kannst|koennen|koennt|will|wollen|darf|duerfen|wer|was|wie|wann|wo|ob|warum|wieviel)(?![\p{L}])/u;
const NEU = /^(?:gutschrift|neue[rsnm]? (?:kunde|kundin|mitarbeiter|mitarbeiterin|mann|wagen|auto|fahrzeug|artikel|mailadresse|adresse|nummer|telefonnummer|projekt|unterkunft))(?![\p{L}]).*[:,\d]/u;

/** « kannst abhaken », « kannste den sverre krank eintragen » ; « … auf 14 tage runter », « … um 9 rein », « a-9006 auf abgeschlossen ». */
const KANNST = new RegExp(`(?:^|[\\s,])kannst?e?(?: du)?(?: [^,?]*)? (?:${INF})(?![\\p{L}])`, "u");
const ENDE = /(?:\s(?:rein|raus|runter|rueber|vorbereiten|auf (?:abgeschlossen|erledigt|bezahlt|offen|geschlossen|\d[\d.,]*(?: \p{L}+){0,3}))|\s(?:rueber|zurueck) (?:nach|an|in) .+)[.!]*$/u;

/** Ist das ein Auftrag, etwas zu ändern oder zu verschicken ? */
export function istAenderungsauftrag(satz) {
  const t = flach(satz).replace(VOR, ""); if (!t || t.length > 400) return false;
  if (KANNST.test(t)) return true;
  if (FRAGT.test(t)) return !/\?\s*$/.test(t) && HINTEN.test(t);   // « Alba kommt nicht, such mir wen und setz den gleich rein »
  if (LIEST.test(t)) return HINTEN.test(t);
  return TUT.test(t) || HINTEN.test(t) || NEU.test(t) || (ENDE.test(t) && !MODAL.test(t)) || (GRUND.test(t) && !MODAL.test(t));
}

export const NICHTS_GETAN = "Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen. Es ist nichts geändert.";
const text = (z) => String((z && z.text) || z || "").trim();

/** Das Ergebnis der Auskunft, ehrlich gemacht. Was lädt, nachfragt oder am Recht scheitert, bleibt wie es ist. */
/** « Welche Abweichungen gab es im 4. Quartal, als PDF? » : eine Frage, die ein Blatt will. « Wie speichere ich als PDF? » nicht. */
const willBlatt = (satz) => /\b(?:als|für|in)\s+(?:eine?r?\s+)?(?:pdf|excel|csv|xlsx)(?!\p{L})/iu.test(satz) && !/^(?:wie(?!\s*viel)|wo|kann|können|warum)\b/iu.test(text(satz));
export function auftragEhrlich(satz, e, kontext) {
  if (e && e.antwort && kontext && kontext.drole && !istAenderungsauftrag(satz) && willBlatt(satz)) { const a = e.antwort; return e.laedt || a.rueckfrage || a.recht || !text(a.kopf) || a.gemessen === false ? e : { ...e, alsDatei: true }; }   // Z3 25.12 : auch die Frage bekommt den Knopf « Als PDF speichern »
  if (!e || !(kontext && kontext.drole) || !istAenderungsauftrag(satz)) return e;
  if (e.frage === "ln_vorbereiten" && /vorbereit|bereite|erstell|mach|stell|leg|generier/.test(flach(satz))) return e;   // das tut Wily wirklich : die Dossiers der Woche
  const a = e.antwort;
  if (a) {
    if (e.laedt || a.rueckfrage || a.recht || a.auftragOffen || /(?:führt|kennt) die App (?:noch )?nicht|gehört nicht zu deinem Bereich/.test(text(a.kopf))) return e;
    const alt = text(a.kopf); if (alt && DATEI.test(satz)) return { ...e, alsDatei: true };   // A5 24.12 : die Antwort bleibt, wie sie ist, und trägt den Knopf « Als PDF speichern » (modules/assistent/antwortDatei1224.js)
    const { jetzt: _weg, nachfrage: _auch, ...rest } = a;
    return { ...e, antwort: { ...rest, ...(alt ? {} : { art: "wissen", domain: "auftrag_offen", titel: "Auftrag" }), gemessen: true, kopf: NICHTS_GETAN, zeilen: alt && a.gemessen !== false ? [{ text: `Dazu steht in der App: ${alt}`, ...(a.ziel ? { ziel: a.ziel } : {}) }] : [], grenze: "", auftragOffen: true } };
  }
  if (e.refus && e.refus.code === "nicht_erkannt") return { ...e, auftragOffen: true, refus: { ...e.refus, text: NICHTS_GETAN } };
  if (e.frage === "wissen:frage_nah") return { ...e, auftragOffen: true, praezisierung: `${NICHTS_GETAN} Oder meintest du:` };
  return e;
}
