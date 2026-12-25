// WILY · EIN NEIN KOMMT NUR VOM RECHT (S2, 24.12.2026 ; COORD 23:10, Prüfung von Z0 : 88-mal « gehört nicht zu deinem Bereich » auf die eigene Arbeit).
// Der Satz wurde über EIN Wort einem fremden Thema zugeteilt (« kunde » → Kunden, « stunden » → Ist-Zeiten) und dann abgelehnt. Hier : das Nein bleibt, wenn der Satz das Thema wirklich nennt.
// Sonst : ein Auftrag heißt « nicht gemacht », eine Frage bekommt die nächsten Fragen, die dieses Profil stellen darf. Kein Recht ändert sich, nichts Verdecktes wird gezeigt. PUR.
import { istAenderungsauftrag, NICHTS_GETAN } from "./auftragOffen1224.js";

const flach = (t) => String(t == null ? "" : t).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
/** Wörter, die in fast jedem Satz stehen : sie nennen eine Sache, kein Thema. */
const SACHE = /^(?:kunden?|funktion|baustell|fahrzeug|projekt|mitarbeit|person|nachweis|dokument|material|stunden|zeiten|schein|auftrag|schicht|gegen|laufend|offene|wartet|geschaeft|daten|aender|bestand|kette|stand|stundenzettel|fehlend|ereignis)/;
const stamm = (w) => w.replace(/(?:en|er|es|e|n|s)$/u, "");
/** A5 25.12 : dasselbe Thema mit anderen Worten (« handy nummer » → Telefonnummer, « g25 läuft ab » → Nachweise, « wer hat den Kleinwagen » → Wer fährt was). */
const GESAGT = [[/schutzausruest/, /\b(?:\w*(?:jacken?|helme?|schuhe?|handschuhe?|westen?|hosen?|stiefel|brillen?)|psa)\b/], [/^telefonnummer/, /\b(?:handy\w*|telefon\w*|nummer|erreich\w*)\b/], [/^aenderungen/, /\bgeaendert\b|\baenderung\w*\b/], [/^nachweise/, /\b(?:g ?\d\d|sakra|schein\w*|\w+schein|ausweis|tauglich\w*|unterweisung\w*|laeuft\b.*\bab|abgelaufen)\b/],
  [/lohn|loehne|verdien|gehalt|stundensaetz|^abrechnung/, /\b(?:verdien\w*|lohn\w*|loehne\w*|gehalt\w*|gehaelter\w*|brutto|netto|stundens\w+)\b/], [/unfa(?:e)?ll/, /\bunfa\w*\b|\bverletz\w*\b/], [/^wer faehrt was/, /\bwer (?:hat|faehrt)\b.*\b(?:kleinwagen|kombi|bus|sprinter|transporter|wagen|auto|den|das)\b|\b(?:kleinwagen|kombi|bus|sprinter|transporter|wagen|auto)\b.*\bwer (?:hat|faehrt)\b/]];
/** Nennt der Satz das Thema selbst (« Resturlaub », « Arbeitsunfälle », « Führerscheine ») ? */
export function themaGenannt(satz, titel) {
  { const T = flach(titel), S = flach(satz); if (GESAGT.some(([t, re]) => t.test(T) && re.test(S))) return true; }
  const w = flach(satz).split(" ").filter(Boolean).map(stamm), t = flach(titel).split(" ").filter((x) => x.length >= 5 && !SACHE.test(x)).map(stamm);
  return t.some((x) => w.some((y) => y === x || (y.length >= 5 && (x.includes(y) || y.includes(x)))));
}
/** Der Titel ist ein Wort des Hauses (« Abrechnung in Zahlen »), niemand sagt ihn. Diese Wörter nennen das Thema wirklich (Z0, 25.12. : « was verdient Linus » hieß « nicht verstanden », statt zu sagen, wer es weiß). */
const FELD = [
  [/^lohn-/, /\b(\w*verdien\w*|lohn\w*|loehne\w*|gehalt\w*|vorschuss\w*|vorschuess\w*|abrechnung\w*|stundensatz\w*|stundenlohn\w*|zuschlag\w*|azk|(?:euro|mehr) (?:pro|je|die) stunde|die stunde|(?:en|in) d[re]r? ston?d|auszahl\w*|brutto|netto|bekommt|kriegt|kricht)\b/],
  [/^(?:fz-|fg-|frei-f6$)/, /\b(fahrt\w*|tuev|tuv|hu|bus|busse|kombi|wagen|auto|autos|kastenwagen|kleinwagen|fahrzeug\w*|werkstatt|reifen|kennzeichen|fuehrerschein\w*|adac|versicher\w*|fahrer|faehrt|mitfahr\w*|xx ue)\b|\bnimmt\b.*\bmit\b/],
  [/^fuel-/, /\b(tank\w*|getankt|vertankt|sprit\w*|diesel|benzin|liter|kraftstoff\w*|quittung\w*)\b/],
  [/^(?:pers-f(?:5|6|7|19|32)|plan-f8|koo-f4)$/, /\b(url[au]+b\w*|resturlaub|krank\w*|frei|abwesen\w*|fehlt|fehlen|gefehlt|ferien|antra?e?g\w*)\b/],
  [/^lohn-f4$/, /\balle\b.*\b(?:stunden|zeiten|stundenzettel)\b|\b(?:ist ?zeiten|stunden|zeiten|stundenzettel)\b.*\b(?:fehl\w*|nicht)\b|\bfehl\w*\b.*\b(?:ist ?zeiten|stunden|stundenzettel)\b/],
  [/^pers-f14$/, /\b(?:sakra|sipos?|buep|bup|sicherungsaufsicht\w*|sicherungsposten|bahnerder)\b/],
  [/^plan-f8$/, /\bwer (?:kommt|ist|erscheint|arbeitet)\b.*\bnicht\b/],
  [/^pers-f(?:1|3|4|1[0-3]|31|37)$|^dok-f(?:1|2|20)$/, /\b(g ?25|g ?41|schein|scheine|ausweis\w*|nachweis\w*|unterweis\w*|untersuchung\w*|qualifik\w*|zertifik\w*|telefon\w*|handy\w*|nummer|adresse|schuhgroesse|stiefel|psa|helm|jacke|vertrag\w*|akte|papiere?|unterlagen)\b/],
  [/^pers-f9$/, /\bwie ?viele (?:mitarbeiter\w*|leute|personen|beschaeftigte|angestellte)\b/],
  [/^pers-f(?:1[05-8]|2\d|30|35)$/, /\b(wohnt|adresse|anschrift|telefon\w*|handynummer|neu angefangen|vertrag\w*|wochenstunden|geburtstag\w*|steuerklasse|eintritt\w*|ausgetreten|angefangen|bei uns|neue? (?:mitarbeiter|leute)|probezeit|befristet\w*|personalnummer)\b/],
  [/^pers-f(?:17|38)$/, /\b(\w*jacken?|helme?|\w*schuhe|stiefel|psa|schutzkleidung|arbeitskleidung|handschuh\w*|\w*weste\w*|groessen?)\b/],
  [/^pers-f(?:1|2|4|12|31)$/, /\b(erste hilfe|ersthelfer|sipo|buep|bup|hbuep|sakra|sas|hib|bahnerder|planbar|einsetzbar|(?:kann|darf|hat) .*\b(?:machen|arbeiten|uebernehmen))\b/],
  [/^plan-f22$/, /\b(gekommen|erschienen|aufgetaucht|angetreten|gemeldet|vor ort|eingecheckt|eingestempelt)\b/],
  [/^unt-/, /\b(schlaf\w*|schlaeft|penn\w*|bett|betten|zimmer|wohn\w*|pension|haus|haeuser|hotel|unterkunft|unterkuenfte|quartier|miete|vermieter|schluessel)\b/],
  [/^mat-/, /\b(lager\w*|bestand|material\w*|handlampe\w*|warnleuchte\w*|absperr\w*|gitter|baken|geraet\w*|mindestbestand|inventur|ausgegeben|\w*bestell\w*|artikel|warnleucht\w*|\w*bagger|lichtmast)\b/],
  [/^(?:ln-|frei-f3$)/, /\b(lns?|leistungsnachweis\w*|unterschr\w*|unterzeichn\w*)\b/],
  [/^wi-/, /\b(umsatz\w*|gewinn\w*|marge\w*|rechnung\w*|bezahlt|gezahlt|geschuldet|schuldet|\w*mahnung\w*|(?:an)?mahnen|minus|plus|erloes\w*|deckungsbeitrag|haengen geblieben)\b/],
  [/^(?:pro-|frei-f5$)/, /\b(projekt\w*|budget\w*|nachtrag\w*|nachtraege|soll|lv|a ?\d{3,5}|p ?\d{3,5})\b/],
  [/^(?:plan-f(?:4|13|27))$/, /\b(schicht\w*|einsatz|einsaetze|abgesagt|bestaetigt)\b/],
  [/^koo-f6$/, /\b(ziele?n?|wochenziele?)\b/], [/^lohn-f6$/, /\b(weniger|unter plan|zu wenig|als geplant)\b/],
  [/^sys-/, /\b(doppelt\w*|rechte?|rolle|konto|konten|angemeldet|eingeloggt|system\w*)\b/],
  [/^(?:dok-f3|plan-f10|koo-f7)$/, /\b(geaendert|geloescht|aenderung\w*|verlauf|wer hat)\b/],
  [/^(?:qm-|frei-f4$)/, /\b(abweichung\w*|massnahme\w*|unfa\w*|audit\w*|maengel|mangel|pruefung\w*|kontrolle\w*|reklamation\w*)\b/],
];
export const feldGenannt = (satz, id) => { const w = flach(satz), f = FELD.filter(([re]) => re.test(id || "")); return f.some(([, wort]) => wort.test(w)); };
/** Eine Frage ohne Nummer (« wissen:material_… ») : ihr Gebiet, für die Wörter oben. */
const THEMA = [[/material|lager/, "mat-f1"], [/fahrzeug|fuhrpark/, "fz-f1"], [/kraftstoff|tank/, "fuel-f1"], [/unterkunft|haus/, "unt-f1"], [/lohn/, "lohn-f1"], [/ln\b|_ln/, "ln-f1"], [/rechnung|finanz|umsatz/, "wi-f1"], [/projekt/, "pro-f1"], [/abweichung|qualit/, "qm-f1"], [/antra|abwesen|urlaub/, "pers-f5"]];
const TITEL = /^„(.+?)“ gehört nicht zu deinem Bereich/u;
/** @param nah () => die nächsten erlaubten Fragen ([{ text, ersetzen }]) oder null */
export function refusEhrlich(satz, e, kontext, nah = () => null) {
  if (!e || !e.refus || e.refus.code !== "kein_recht" || !(kontext && kontext.drole)) return e; const m = TITEL.exec(String(e.refus.text || "")); if (!m) return e;
  const id = (e.parameter && e.parameter.katalog) || (THEMA.find(([re]) => re.test(e.frage || "")) || [])[1] || "", sicher = themaGenannt(satz, m[1]) || feldGenannt(satz, id);
  if (istAenderungsauftrag(satz) && sicher) return { ...e, refus: { ...e.refus, text: `Das habe ich nicht gemacht, es ist nichts geändert. ${e.refus.text}` }, auftragOffen: true };   // wer es darf, steht dabei, und der Knopf « fragen »
  if (istAenderungsauftrag(satz)) return { ...e, frage: "wissen:auftrag_offen", refus: { code: "nicht_erkannt", text: NICHTS_GETAN }, auftragOffen: true };
  if (sicher) return e;
  const l = nah(); return { ...e, frage: "wissen:frage_nah", refus: l ? null : { code: "nicht_erkannt", text: "Das habe ich nicht sicher verstanden. Sag es mir bitte mit anderen Worten." }, ...(l ? { praezisierung: "Das habe ich nicht sicher verstanden. Meintest du:", vorschlaege: l } : {}) };
}
