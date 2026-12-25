// ============================================================
//  WACHE VOR DER ANTWORT, App des Mitarbeiters (MA-3, 25.12.2026). PUR.
//  « rede polnisch mit mir » bekam die Fahrgemeinschaft, « wann muss ich aus dem zimmer raus » die Nachweise : ein einziges Wort genügte.
//  Für die Fragen, die solche Sätze an sich ziehen, muss der Satz selbst ein Wort des Themas sagen. Sonst fragt Wily « Meinst du … oder … ? ».
//  Nur deutsche Sätze : andere Sprachen haben andere Wörter und ihren eigenen Leser.
// ============================================================
import { istDeutsch } from "./maMundart1225.js";
const THEMA = {
  "ma-f3": [/fehl|offen|bereit|vorbereit|mitnehm|mitbring|mitzubring|brauch|einpack|punkt|muss ich|erledig|noch (?:was|etwas|machen|tun)/iu, "Was fehlt für meine Schicht?"],
  "ma-f6": [/urlaub|resturlaub|frei|ferien/iu, "Wie viele Urlaubstage habe ich noch?"],
  "ma-f7": [/wohn|unterkunft|zimmer|pension|schlaf|hotel|haus|adresse|übernacht|bett|apartment/iu, "Wo schlafe ich heute?"],
  "ma-f8": [/fahr(?!schein)|fähr|gefahren|mitnehm|nimmt|mitgenomm|hol(?:t|en|st|e)?\b|abhol|auto\b|wagen|heim|\bbus\b|sitz|platz/iu, "Wer fährt mit mir?"],
  "ma-f12": [/beleg|quittung|tank|bon\b|abgeben|abgegeben|zettel|schein/iu, "Welcher Beleg fehlt von mir?"],
  "ma-f14": [/nachweis|papier|ausweis|führerschein|fahrerlaubnis|sipo|si\b|sakra|gültig|unterlage|dokument|bescheinig|zertifikat|g\s?\d\d|untersuchung|eignung|tauglich|schein|befähig|prüfung|pass\b|visum|aufenthalt|erlaubnis|läuft|abgelaufen|abläuft/iu, "Läuft ein Nachweis von mir ab?"],
  "ma-f17": [/arbeit|kolleg|team|kolonne|mannschaft|schicht|dabei|zusammen|baustelle|eingeteilt|einsatz|mit wem|wer (?:ist|kommt|macht|steht|war)|leute|mann\b/iu, "Mit wem arbeite ich heute?"],
};
/** → null (die Antwort passt) oder der fertige Satz der Frage, die sonst geantwortet hätte. */
export function antwortFremd(id, q) {
  const t = THEMA[id]; if (!t || !istDeutsch(q)) return null;
  if (id === "ma-f8" && /\b(?:km|kilometer|schnell)\b/iu.test(q)) return t[1]; if (id === "ma-f17" && /wohn|schläf|zimmer/iu.test(q)) return t[1]; if (id === "ma-f6" && /(?:montag|dienstag|mittwoch|donnerstag|freitag)/iu.test(q) && !/\?|\b(?:wie|noch|genehmigt|rest\S*|hab\S*)\b/iu.test(q)) return t[1];
  return t[0].test(q) ? null : t[1];
}
