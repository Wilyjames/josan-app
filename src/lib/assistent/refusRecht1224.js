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
const TITEL = /^„(.+?)“ gehört nicht zu deinem Bereich/u;
/** @param nah () => die nächsten erlaubten Fragen ([{ text, ersetzen }]) oder null */
export function refusEhrlich(satz, e, kontext, nah = () => null) {
  if (!e || !e.refus || e.refus.code !== "kein_recht" || !(kontext && kontext.drole)) return e; const m = TITEL.exec(String(e.refus.text || "")); if (!m) return e;
  if (istAenderungsauftrag(satz)) return { ...e, frage: "wissen:auftrag_offen", refus: { code: "nicht_erkannt", text: NICHTS_GETAN }, auftragOffen: true };
  if (themaGenannt(satz, m[1])) return e;
  const l = nah(); return { ...e, frage: "wissen:frage_nah", refus: l ? null : { code: "nicht_erkannt", text: "Das habe ich nicht sicher verstanden. Sag es mir bitte mit anderen Worten." }, ...(l ? { praezisierung: "Das habe ich nicht sicher verstanden. Meintest du:", vorschlaege: l } : {}) };
}
