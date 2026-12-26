// A4, 26.12.2026 (POIDS-27d948a492a, mit Z2) — « mach mir ne grafik, stunden pro monat, nur nacht » : die Zahlen dafür rechnet die Statistik schon (wi-f35, Monat für Monat). Hier wird nur der gesagte Auftrag zu dieser Frage. PUR.
// Geld (Kosten, Umsatz, Gewinn) lesen kurzAuftrag1225.js und geldZeit1224.js, die Stunden einer Person das Stundenkonto : beides bleibt dort.
import { txt } from "../handelnBueroHilfe.js"; import { berlinTag } from "../../../lib/dates.js";
const W = (s) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, "iu");
const BILD = W("(?:balken|kreis|linien|säulen|torten)?(?:grafik|graphik|diagramm|schaubild|chart)s?|graf|kurve|verlauf"), STUNDEN = W("(?:nacht|arbeits|wochenend)?(?:stunden|stundn|std)"), SCHICHT = W("(?:nacht)?schichten"), GELD = W("\\p{L}*kosten|umsatz\\p{L}*|gewinn\\p{L}*|erlös\\p{L}*|lohn\\p{L}*|euro|marge|sprit|diesel|km|kilometer|überstunden|zeitkonto|krank\\p{L}*|urlaub\\p{L}*");
const TUT = W("mach|zeig|erstell\\p{L}*|zeichn\\p{L}*|mal|bau|bastel|gib|brauch\\p{L}*|will|möchte|hätte|bitte|kannst|mal\\s+ma");
const PROFIL = ["statistiker", "chefin", "master", "lohn"], MONAT = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember", gross = (s) => s.replace(/^\p{L}/u, (c) => c.toUpperCase());
/** Der Satz für wi-f35 ; `null` : hier ist kein Bild von Stunden oder Schichten verlangt. `w` : die Werte aus werteImSatz1225.js. */
export function diagrammFrage(q, w, { drole = null, jetzt = new Date() } = {}) {
  const s = txt(q); if (!PROFIL.includes(drole) || !BILD.test(s) || GELD.test(s) || (w.personen || []).length || !(STUNDEN.test(s) || SCHICHT.test(s)) || W("löschen?|lösch|drucken?|schick\\p{L}*|warum|wieso").test(s)) return null;
  if (!TUT.test(s) && !/^(?:(?:eine?|ne|n)\s+)?\p{L}*(?:grafik|diagramm|schaubild|kurve|verlauf)/iu.test(s)) return null;
  const jahr = Number(berlinTag(jetzt).slice(0, 4)), nacht = W("nacht\\p{L}*|nachts").test(s), was = STUNDEN.test(s) ? (nacht ? "Nachtstunden" : "Stunden") : nacht ? "Nachtschichten" : "Schichten";
  const je = W("(?:pro|je|nach)\\s+baustellen?").test(s) ? "Baustelle" : W("(?:pro|je|nach)\\s+(?:kunden?|auftraggeber)").test(s) ? "Kunde" : W("(?:pro|je|nach)\\s+funktion(?:en)?").test(s) ? "Funktion" : "Monat";
  const q4 = /(?:^|\s)([1-4])\.?\s*quartal/iu.exec(s) || /quartal\s+([1-4])/iu.exec(s), wort = (/(?:^|\s)(erste|zweite|dritte|vierte)[snr]?\s+quartal/iu.exec(s) || [])[1], qu = q4 ? q4[1] : wort ? ["erste", "zweite", "dritte", "vierte"].indexOf(wort.toLowerCase()) + 1 : 0, vonBis = new RegExp(`(?:von\\s+|ab\\s+)?(${MONAT})\\s+bis\\s+(${MONAT})`, "iu").exec(s), mon = new RegExp(`(?:^|\\s)(${MONAT})(?!\\p{L})`, "iu").exec(s), j = (/(?:^|\s)(20\d\d)(?!\d)/u.exec(s) || [])[1] || (W("letzte[ns]?\\s+jahr|vorjahr").test(s) ? jahr - 1 : jahr);
  const zeit = qu ? ` im ${qu}. Quartal ${j}` : vonBis ? ` von ${gross(vonBis[1].toLowerCase())} bis ${gross(vonBis[2].toLowerCase())}` : mon && je !== "Monat" ? ` im ${gross(mon[1].toLowerCase())}` : ` im Jahr ${j}`;
  return `⇢wi-f35 ${was} je ${je}${w.ort ? ` in ${w.ort}` : ""}${zeit}`;
}
