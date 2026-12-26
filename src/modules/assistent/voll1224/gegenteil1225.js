// ============================================================
//  S5, 25.12.2026 (Auftrag des Chefs : 20 Arten je Auftrag) — NIE DAS GEGENTEIL. Ein Leser, der nur die Sache kennt (« Rückgabe Linus Schutzbrille »), verwechselt die zwei Karten zu einer Sache :
//  ausgeben und zurücknehmen, genehmigen und löschen, abschließen und öffnen, an und aus. Hier entscheidet das Wort des Satzes. PUR ; ohne ein solches Wort bleibt die Karte, wie sie ist.
//  Gemessen an den 10 060 Redeweisen (redeweisen1225/) : gegenteil-1225.test.js hält beide Seiten jedes Paares fest.
// ============================================================
import { tagesEnde } from "./gefahr1225.js"; import { txt } from "../handelnBueroHilfe.js";

const W = (s) => new RegExp(`(?:^|[^\\p{L}])(?:${s})(?!\\p{L})`, "iu"), NICHT = "nicht|nich|net|ned|nit|nid|kein\\p{L}*|koa\\p{L}*|koi\\p{L}*|nimmer|nie|nix|nichts|nischt";
const ZURUECK = "zurück\\p{L}*|zruck\\p{L}*|zrück\\p{L}*|zurueck\\p{L}*|zurick\\p{L}*|(?:rück|rueck)(?:gabe|nahme|gängig|gaengig)", FALSCH = "falsch|fehler|irrtum|versehen\\p{L}*|versehentlich|rückgängig|rueckgaengig|verkehrt|vertan";
const AUF = W("auf|uff|uf|wieder\\s+auf|\\p{L}*(?:auf|uff)(?:mach|sperr|schließ|gmacht|jemacht)\\p{L}*|öffne\\p{L}*|geöffnet|oeffne\\p{L}*|offen|entsperr\\p{L}*"), ZU = W("zu|(?:zu|dicht)mach\\p{L}*|zuamach\\p{L}*|\\p{L}*schließ\\p{L}*|\\p{L}*schliess\\p{L}*|\\p{L}*schloss\\p{L}*|abschluss|dicht|fertig|beend\\p{L}*");
/** [die Karte des Lesers, was der Satz sagen muss, was er nicht sagen darf, die richtige Karte]. Die erste passende Zeile gilt. */
const PAARE = [
  ["psa_ausgabe", W(`${ZURUECK}|abgegeben|abgeliefert|retour`), W("ausgabe|ausgeben|rausgeben"), "psa_rueckgabe"], ["ausgabe_geben", W(`${ZURUECK}|abgegeben|retour`), W("ausgabe|ausgeben|rausgeben"), "mt_zurueck"],
  ["vorschuss-ja", W("lösch\\p{L}*|loesch\\p{L}*|gelöscht|storn\\p{L}*|entfern\\p{L}*|raus|weg"), W("genehmig\\p{L}*|ja|ok\\p{L}*|passt"), "vorschuss-weg"], ["vorschuss-ja", W("ablehn\\p{L}*|abgelehnt|lehn\\p{L}*|nein|verweiger\\p{L}*"), null, "vorschuss-nein"],
  ["lohn-freigeben", W(`${ZURUECK}|${FALSCH}|zu\\s+früh`), null, "lohn-freigabe-weg"],
  ["mm_storno", W("verlust|weg|verloren|futsch|fehl\\p{L}*|geklaut|gestohlen|kaputt"), W(`storn\\p{L}*|r[uü]ckg[aä]ngig|doch|gefunden|aufgetaucht|wieder\\p{L}*|${ZURUECK}|${FALSCH}|lösch\\p{L}*|raus|nimm|${NICHT}`), "mm_verlust"],
  ["ma_ruhe", W("nicht[\\s-]*stören\\s.*(?:raus\\p{L}*|aus\\p{L}*|weg|beend\\p{L}*|aufheb\\p{L}*)|wieder\\s+(?:an|klingel\\p{L}*|bescheid|nachricht\\p{L}*|meld\\p{L}*|laut|einschalt\\p{L}*)"), null, "ma_ruhe_aus"], ["ma_ruhe", W(`(?:${NICHT})\\s.*(?:abend|abends|jeden\\s+tag|täglich)\\s.*(?:mehr|mer|mehra)`), null, "ma_abend_aus"],
  ["ma_abend_aus", W("abend|abends|täglich\\p{L}*|jeden\\s+(?:tag|abend)|regelmäßig|immer"), W(`${NICHT}|nein|still|ruhe|ab|aus|stopp?|aufhör\\p{L}*|hör\\p{L}*|beend\\p{L}*|weg|schluss|genug|lösch\\p{L}*|abbestell\\p{L}*|abschalt\\p{L}*|ausschalt\\p{L}*|abstell\\p{L}*|einstellen|raus|lass|spar\\p{L}*|nerv\\p{L}*|reicht`), "ma_abend"],
  ["ln_woche_zu", AUF, W("zu|zumach\\p{L}*|abschließ\\p{L}*|dicht"), "ln_woche_auf"], ["ln_woche_auf", ZU, W("auf|uff|wieder\\p{L}*|öffne\\p{L}*|nochmal|nomoi|doch|offen|aufmach\\p{L}*|zurück\\p{L}*|früh"), "ln_woche_zu"], ["bs_monat_zu", AUF, W("zu|zumach\\p{L}*|abschließ\\p{L}*|dicht"), "bs_monat_auf"], ["bs_monat_auf", ZU, W("auf|uff|aufmach\\p{L}*|freischalt\\p{L}*|wieder\\p{L}*|öffne\\p{L}*|nochmal|doch|offen"), "bs_monat_zu"],
  ["pl_raus", W("wieder\\s+(?:rein|ein|in\\s+den\\s+(?:\\p{L}*)plan)"), W("wieder\\s+(?:raus|weg)"), "po_zurueck"], ["person_entfernen", { test: tagesEnde }, null, "po_person_zeit"],   // LOTS-RESTES 26.12
  ["pl_raus", W("krank\\p{L}*"), W("ersatz|plan|schicht"), "krank_ende"], ["fz_weg", W("such\\p{L}*|brauch\\p{L}*|find\\p{L}*"), W("nimm|nemm\\p{L}*|weg|ab|abnehm\\p{L}*|zurück|abgeben|entzieh\\p{L}*"), "fz_frei"], ["uk_auszug", W("weiter|länger|verlänger\\p{L}*|bleibt|bleiben"), W("raus|auszug|auszieh\\p{L}*|ausgezogen|zieht\\s+aus|aus|beend\\p{L}*"), "uk_verlaengern"],
];
/** Die Karte, die zu den Worten des Satzes passt : dieselbe, oder ihr Gegenstück. */
export function richtigRum(id, satz) {
  const m = /^(g:)?(.+)$/u.exec(txt(id)); if (!m) return id; const s = txt(satz).split(/:\s/u)[0]; const p = PAARE.find(([a, ja, nein]) => a === m[2] && ja.test(s) && !(nein && nein.test(s))); return p ? `${m[1] || ""}${p[3]}` : id;
}
export const GEGENSTUECKE = PAARE.map(([a, , , b]) => [a, b]);
/** Wie die Karte des Gegenstücks heißt, für den Knopf. */
export const GEGEN_TITEL = Object.freeze({ po_zurueck: "Entfernte Schicht zurückholen", po_person_zeit: "Uhrzeit der Schicht ändern", psa_rueckgabe: "Schutzausrüstung zurück", mt_zurueck: "Rückgabe buchen", "vorschuss-weg": "Vorschuss löschen", "vorschuss-nein": "Vorschuss ablehnen", "lohn-freigabe-weg": "Freigabe zurücknehmen", mm_verlust: "Verlust buchen", ma_ruhe_aus: "Benachrichtigungen einschalten", ma_abend_aus: "Tägliche Nachricht beenden", ma_abend: "Jeden Abend Bescheid geben", ln_woche_auf: "Woche der Leistungsnachweise öffnen", ln_woche_zu: "Woche der Leistungsnachweise abschließen", bs_monat_auf: "Büro-Monat öffnen", bs_monat_zu: "Büro-Monat schließen", krank_ende: "Wieder gesund", fz_frei: "Freies Fahrzeug zuteilen", uk_verlaengern: "Aufenthalt verlängern" });
