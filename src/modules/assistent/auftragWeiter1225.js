// WILY · EIN AUFTRAG, FÜR DEN ES KEINE KARTE GIBT, GEHT NICHT VERLOREN (A5, 25.12.2026, Auftrag des Chefs : « nie mehr nur geht nicht »).
// Vorher : « Diesen Auftrag kann ich noch nicht ausführen. » und Schluss. Jetzt nennt Wily, wer es macht, und gibt es mit einem Tipp als Aufgabe weiter, oder legt es der Person selbst hin. Die Aufgabe hat ihre eigene Karte und ihr « Ja » ; vorher ist nichts geschehen, und das steht da. PUR.
import { istAenderungsauftrag } from "../../lib/assistent/auftragOffen1224.js";
import { berlinTag, berlinTagPlus, anzeigeTag } from "../../lib/dates.js"; import { antwortBauen } from "./voll1224/rechnen.js"; import { NUR_FRAGEN } from "./voll1224/werMacht.js"; import { EIGEN } from "./kurzAuftrag1225.js";

const W = (l) => new RegExp(`(?:^|[^\\p{L}])(?:${l})`, "iu");
/** Wer macht was ; die erste passende Zeile gilt. Die engen Wörter stehen vor den weiten. */
const WER = Object.freeze([
  ["qm", W("audit|abweichung|maßnahme|massnahme|mangel|beinahe|reklamation|qualität|prüfplan")],
  ["lnb", W("leistungsnachweis|lns?(?![\\p{L}])|unterschrift")],
  ["kraftstoff", W("tank|sprit|diesel|benzin|kraftstoff|adblue")],
  ["fahrgemeinschaft", W("fahrgemeinschaft|mitfahr|besatzung|abfahrt|treffpunkt")],
  ["fuhrpark", W("fahrzeug|auto(?![\\p{L}])|autos|wagen|kombi|kastenwagen|kleinwagen|transporter|bus(?![\\p{L}])|sprinter|caddy|vito|crafter|bulli|reifen|tüv|werkstatt|führerschein|kennzeichen|ölwechsel")],
  ["material", W("mietgerät|mietmaterial|\\p{L}*bestellung\\s+(?!.*(?:essen|zimmer))|\\p{L}*(?:bagger|kran|aggregat|kompressor|radlader|lichtmast|handlampe\\p{L}*|lampen?|leuchten?|gitter|baken?|packliste)(?![\\p{L}])|lieferant\\p{L}*|material|gitter|bagger|gerät|warngerät|funkgerät|schilder|baken|leuchten|lampen|akku|lager|inventar|bestand|lieferung")],
  ["unterkunft", W("unterkunft|pension|hotel|wohnung|zimmer|bett(?![\\p{L}])|betten|mietvertrag|vermieter|haus(?![\\p{L}])")],
  ["lohn", W("lohn|gehalt|stundensatz|vorschuss|abrechnung|überstunden|stundenkonto|zuschlag|arbeitszeit|ist-?zeit|stunden|überweis|steuer|sv-?nummer|iban|konto(?![\\p{L}])")],
  ["projektmanager", W("projekt|angebot|nachtrag(?!en)|kunden?(?![\\p{L}])|auftraggeber|machbarkeit|vertrag\\s+mit")],
  ["statistiker", W("statistik|auswertung|bericht")],
  ["verwaltung", W("\\p{L}*(?:jacken?|schuhe?|hosen?|westen?|helme?|stiefel)(?![\\p{L}])|unfallbericht|akte|vertrag|urlaub|krank|attest|schulung|unterweisung|nachweis|ausweis|schuhe|sicherheitsschuh|jacke|hose|handschuh|helm|weste|schutz|kleidung|adresse|telefon|nummer|mitarbeiter|personal|bescheinigung|termin|dokument|formular|zugang|passwort")],
  ["einsatzleiter", W("schicht|plan(?![\\p{L}])|baustelle|einsatz|posten|sipo|ersatz|nachtschicht|frühschicht|tausch|bedarf")]]);
/** Die Abteilung für diesen Satz, oder null. */
export const abteilungFuer = (satz) => (WER.find(([, re]) => re.test(String(satz || ""))) || [])[0] || null;
const den = (d) => EIGEN[d].replace(/^der (?=Geschäftsführung|Verwaltung|Lohn|Teaml|Einsatzl|Kraft|Material|Unterkunft|Fahrgem|Statistik)/u, "die ").replace(/^dem (?=Fuhrpark|Admin)/u, "den ").replace(/^dem /u, "das ");
const punktWeg = (s) => (/\d\.\d{1,2}\.$/u.test(s) ? s : s.replace(/[\s.!]+$/u, "")), text = (z) => String((z && z.text) || "").trim();
/** Aus der ehrlichen, aber leeren Antwort wird ein Weg ; `null` : diese Antwort bleibt, wie sie ist. */
export function auftragWeiter(q, e, f, { kontext = null, jetzt = new Date() } = {}) {
  const drole = kontext && kontext.drole, satz = String(q || "").replace(/\s+/gu, " ").trim(); if (!drole || !EIGEN[drole] || !satz || satz.length > 240 || !e || !istAenderungsauftrag(satz)) return null;
  const offen = !!(e.auftragOffen || (e.antwort && e.antwort.auftragOffen)), leer = !e.erkannt && !e.antwort && (!e.refus || e.refus.code === "nicht_erkannt"); if (!offen && !leer) return null;
  const an = drole === "kraftstoff" && /(?:^|[^\p{L}])(?:liter|\p{L}*belege?|karte|tankkarte|pin|kilometer\p{L}*)(?![\p{L}])/iu.test(satz) ? drole : abteilungFuer(satz), bis = anzeigeTag(berlinTagPlus(berlinTag(jetzt), 2)), auftrag = punktWeg(satz).replace(/:\s/gu, ", ").replace(/^\p{Ll}/u, (c) => c.toUpperCase()), fragt = NUR_FRAGEN.includes(drole);
  const zu = (d) => (fragt && d !== drole ? `Frag ${den(d)}: Könnt ihr das bitte übernehmen? ${auftrag}` : `Weise ${EIGEN[d]} eine Aufgabe zu: ${auftrag}, bis ${bis}`), dazu = ((f && f.saetze) || []).map(text).filter((t) => t.startsWith("Dazu steht in der App:")).slice(0, 1);
  const fremd = an && an !== drole, chips = [...(fremd ? [{ text: `Ja, an ${den(an)}`, frage: zu(an) }] : []), ...(fragt ? [] : [{ text: fremd ? "Als Aufgabe für mich" : "Ja, als Aufgabe aufschreiben", frage: zu(drole) }]), ...(fragt && !fremd ? [{ text: "Ja, erinnere mich daran", frage: `Erinnere mich morgen um 8 Uhr: ${auftrag}` }] : [])]; if (!chips.length) return null;
  return antwortBauen(fremd ? `Das ist ein Auftrag für ${den(an)}` : "Das habe ich als Auftrag verstanden", { mehr: ["Es ist noch nichts geändert.", ...dazu, fremd ? "Soll ich ihn weitergeben?" : fragt ? "Soll ich dich morgen daran erinnern?" : "Soll ich ihn dir als Aufgabe aufschreiben?"], chips });
}
/** « Da bin ich nicht sicher » (kartenWache.js) bleibt nie ohne Weg : der Satz geht mit einem Tipp als Aufgabe an die, die es machen. */
export function mitWeg(q, f, o = {}) {
  if (!f || (f.vorschlaege || []).length || !/^Da bin ich nicht sicher/u.test(text((f.saetze || [])[0]))) return f;
  const w = auftragWeiter(q, { auftragOffen: true }, null, o); return w && (w.vorschlaege || []).length ? { ...f, vorschlaege: w.vorschlaege } : f;
}
