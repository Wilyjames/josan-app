// Z2, 24.12.2026 (COORD, WILY-TRAINING) — « Was kostet uns die Woche? », « Warum ist der Gewinn kleiner als im November? » : welche Zeiträume der Satz meint und was er wissen will.
// Eine Stelle für die Frage, die Quelle und den Leser (wi-f34). PUR.
import { flach } from "./erkennen.js"; import { berlinTagPlus } from "../../../dates.js";

const WENIGER = /\b(kleiner|weniger|geringer|niedriger|schlechter|gesunken|gefallen|eingebrochen|zuruckgegangen|plus petit\w*|moins|baisse|smaller|lower|less|worse|dropped|dustu|azald\w*|daha az|mniejsz\w*|nizsz\w*|spadl\w*|scazut|mai mic\w*)\b/;
const MEHR = /\b(grosser|mehr|hoher|besser|gestiegen|gewachsen|teurer|plus grand\w*|augmente|higher|more|better|artti|daha cok|wieksz\w*|wzros\w*|crescut|mai mare)\b/;
const GEGEN = /\b(als|gegenuber|gegen|statt|vergleich\w*|qu en|que|than|versus|vs|gore|niz|decat|fata de)\b/;
const WARUM = /\b(warum|wieso|weshalb|woher|woran|pourquoi|why|neden|niye|dlaczego|de ce)\b/;
const WOCHE = /\b(die|eine|je|pro|der|in der) woche\b|\bla semaine\b|\b(the|a|per) week\b|\bhaft\w*\b|\btydzien\b|\bsaptaman\w*\b/;
const MACHEN = /\bmachen wir\b.*\b(plus|minus|gewinn|verlust|miese)\b/;
const text = (f) => flach(f.suite ? `${f.vorText || ""} ${f.text || ""}` : f.roh || f.text || "").replace(/['’]/g, " ");
const dieser = (f) => f.zeit.heute.slice(0, 7), davor = (mk) => { const [j, m] = mk.split("-").map(Number); return m === 1 ? `${j - 1}-12` : `${j}-${String(m - 1).padStart(2, "0")}`; };
const monat = (mk) => ({ art: "monat", anker: `${mk}-15`, key: `monat:${mk}` }), woche = (montag) => ({ art: "woche", anker: montag, key: `woche:${montag}` });

const ARBEIT = /\b(lohnkosten|arbeitskosten|personalkosten)\b/, KURVE = /\b(kurve\w*|diagramm\w*|entwickl\w*|entwickel\w*|(?:je|pro|jeden) monat|monatlich\w*|monat fur monat)\b/;
/** « Lohnkosten je Monat » : der Januar bis heute, oder das genannte Jahr ; höchstens zwölf Monate. */
function monate(z) { const j = Number(((/^(\d{4})/.exec(z.genannt === "jahr" && (z.jahr || z.von) ? String(z.jahr || z.von) : "") || [])[1]) || z.heute.slice(0, 4)), letzter = String(j) === z.heute.slice(0, 4) ? Number(z.heute.slice(5, 7)) : 12; return Array.from({ length: letzter }, (_, i) => monat(`${j}-${String(i + 1).padStart(2, "0")}`)); }
// Z2 25.12 (Z0, erste Prüfung) : « Umsatz Dezember gegen Dezember letztes Jahr » verglich mit dem November, « rechne hoch bis Ende März » nannte die Zahl des Jahres.
const NAMEN = ["januar", "februar", "marz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], VORJAHR = "(?:letzte[sn]? jahr(?:es)?|vorjahr(?:es)?|im jahr davor)";
export const PROGNOSE = /\bhochrechn\w*|\bprognos\w*|\brechne\w*\b.*\bhoch\b|\bso weiter\s?(?:geht|jeht|lauft)|\bvoraussichtlich\w*/;
/** Zwei Monate mit ihrem Jahr, der jüngere zuerst ; `null` : der Satz nennt keine zwei. */
export function zweiMonate(t, heute) {
  const j = Number(heute.slice(0, 4)), m = Number(heute.slice(5, 7)), l = [...t.matchAll(new RegExp(`\\b(${NAMEN.join("|")})(?:\\s+(20\\d{2}|(?:vom |im |des )?${VORJAHR}))?`, "g"))].map((x) => { const n = NAMEN.indexOf(x[1]) + 1, jahr = !x[2] ? (n <= m ? j : j - 1) : /^20/.test(x[2]) ? Number(x[2]) : j - 1; return `${jahr}-${String(n).padStart(2, "0")}`; });
  if (l.length === 1 && (GEGEN.test(t) || /\bverglichen\b/.test(t)) && new RegExp(VORJAHR).test(t)) { const a = l[0].startsWith(`${j - 1}-`) && !/\b20\d{2}\b/.test(t) && Number(l[0].slice(5)) <= m ? `${j}${l[0].slice(4)}` : l[0]; l.splice(0, 1, a, `${Number(a.slice(0, 4)) - 1}${a.slice(4)}`); }
  const u = [...new Set(l)].sort(); return u.length === 2 && (GEGEN.test(t) || /\bvergleich|\bmit\b/.test(t)) ? [u[1], u[0]] : null;
}
/** Bis zu welchem Monat hochgerechnet wird : der genannte, sonst der Dezember. */
function bisMonat(t, heute) { const x = NAMEN.map((n) => ({ n, i: t.lastIndexOf(n) })).filter((e) => e.i >= 0).sort((a, b) => b.i - a.i)[0], j = Number(heute.slice(0, 4)), m = Number(heute.slice(5, 7)); if (!x) return /\b(?:nachstes jahr|jahresende \d|20\d{2})\b/.test(t) && !t.includes(String(j)) ? `${j + 1}-12` : `${j}-12`; const n = NAMEN.indexOf(x.n) + 1, jahr = (/\b(20\d{2})\b/.exec(t.slice(x.i)) || [])[1]; return `${jahr || (n >= m ? j : j + 1)}-${String(n).padStart(2, "0")}`; }
/** Alle Zeiträume, die der Satz braucht : einer, zwei oder die Monate der Kurve. */
export const zeitenVon = (g) => (g.kurve ? g.kurve : [g.neu, g.alt].filter(Boolean));
/** → { was: « gewinn », « kosten » oder « umsatz », je: nach Baustellen gefragt, neu, alt } ; `alt` nur, wenn verglichen wird. */
export function geldZeit(f) {
  const t = text(f), z = f.zeit, warum = WARUM.test(t), vergleich = (WENIGER.test(t) || MEHR.test(t)) && GEGEN.test(t) || /\bvergleich/.test(t);
  const was = /\b(gewinn\w*|marge|ergebnis|verlust\w*|verlier\w*|miese\w*|minus|plus|benefice|profit|bleibt|kar|zysk\w*|castig\w*)\b/.test(t) || (/\bverdien/.test(t) && warum) ? "gewinn" : /\b(umsatz\w*|erlos\w*|verdien\w*|eingenommen|einnahmen|umgesetzt|reingeholt|eingebracht|chiffre|revenue|turnover|ciro|obrot\w*|cifra)\b|\bgeld\b.*\brein|\bk(?:am|amen|ommt)\b.*\brein\b/.test(t) ? "umsatz" : /kost|ausgab|ausgegeben|teurer|cout|cost|maliyet|mal ol|koszt/.test(t) ? "kosten" : "gewinn";
  if (KURVE.test(t) && !z.monate.length && !["woche", "monat", "tag"].includes(z.genannt)) { const l = monate(z); return { was: ARBEIT.test(t) ? "arbeit" : was, je: false, warum: false, verlust: false, kurve: l, neu: l[l.length - 1] }; }
  if (ARBEIT.test(t) && !vergleich && !warum && z.monate.length < 2) { const mk = z.genannt === "monat" ? z.monat : dieser(f); return { was: "arbeit", je: false, warum: false, verlust: false, neu: z.genannt === "woche" ? woche(z.woche.montag) : monat(mk) }; }
  if (PROGNOSE.test(t)) { const l = []; for (let mk = dieser(f), i = 0; i < 3; i += 1) { mk = davor(mk); l.unshift(monat(mk)); } return { was: was === "arbeit" ? "kosten" : was, je: false, warum: false, verlust: false, kurve: l, neu: l[2], bis: bisMonat(t, z.heute), ab: dieser(f) }; }
  const mj = zweiMonate(t, z.heute); if (mj) return { was, je: false, warum, verlust: false, neu: monat(mj[0]), alt: monat(mj[1]) };
  const verlust = /\b(verlust\w*|miese\w*)\b/.test(t) && !/\bgewinn/.test(t);
  const je = /\b(welche[rsnm]? baustellen?|wo|quels? chantiers?|which sites?|hangi santiye|ktora budowa|care santier)\b/.test(t) && !warum;
  const wochen = z.genannt === "woche" || (!z.genannt && WOCHE.test(t) && !z.monate.length), eins = wochen ? woche : monat, zurueck = wochen ? (x) => berlinTagPlus(x, -7) : davor;
  const jetzt = wochen ? (z.genannt === "woche" ? null : z.woche.montag) : dieser(f), genannt = wochen ? (z.genannt === "woche" ? z.woche.montag : null) : z.genannt === "monat" ? z.monat : null;
  const zwei = !wochen && z.monate.length > 1 ? [...new Set(z.monate)].sort() : null;
  if (zwei && zwei.length > 1) return { was, je, warum, verlust, neu: eins(zwei[zwei.length - 1]), alt: eins(zwei[0]) };
  const heuteWoche = wochen ? berlinTagPlus(z.heute, -((new Date(`${z.heute}T12:00:00Z`).getUTCDay() + 6) % 7)) : null, aktuell = wochen ? heuteWoche : jetzt;
  // « kleiner als im November » : der genannte Zeitraum ist der alte ; « im Dezember weniger als vorher » : der genannte ist der neue
  if (vergleich && genannt && genannt < aktuell && new RegExp(`\\b(als|gegenuber|gegen|qu en|que|than|gore|niz|decat|fata de)\\b(?!.*\\bals\\b.*\\bals\\b)`).test(t)) return { was, je, warum, verlust, neu: eins(aktuell), alt: eins(genannt) };
  const neu = genannt || aktuell; return { was, je, warum, verlust, neu: eins(neu), ...(vergleich || warum ? { alt: eins(zurueck(neu)) } : {}) };
}
export const geldSchluessel = (f) => { const g = geldZeit(f); return zeitenVon(g).map((p) => p.key).join(","); };

const JAHR = new Set(["wi-f1", "wi-f2", "wi-f8"]);
/** Marge, Umsatz und Kosten rechnen über Jahre oder ohne Löhne ; sagt der Satz eine Woche, einen Monat oder einen Vergleich, gilt der Zeitraum. */
export function geldUmleiten(f) {
  if (!f || f.kunde || f.auftrag || f.person || f.fahrzeug || f.artikel || f.haus || f.offen || f.unbekannt) return false;
  const t = text(f), z = f.zeit, zeit = z.genannt === "woche" || z.genannt === "monat" || (!z.genannt && WOCHE.test(t)), vergleich = WENIGER.test(t) || MEHR.test(t);
  if (/\b(am|die|der|den) (hochst\w*|niedrigst\w*|meist\w*|wenigst\w*)\b/.test(t)) return false;
  if (f.id === "wi-f31") return zeit && !f.baustelle && /\b(umsatz\w*|erlos\w*|gewinn\w*|verdien\w*|umgesetzt|kam|kommt|rein)\b/.test(t) && !/\b(jahr\w*|vorjahr\w*|quartal\w*)\b/.test(t);   // S1 24.12 : der Umsatz eines Monats steht in der Statistik
  if (JAHR.has(f.id) && !f.baustelle && (PROGNOSE.test(t) || zweiMonate(t, z.heute))) return true;
  if (JAHR.has(f.id)) return zeit || (!f.baustelle && ((vergleich && (GEGEN.test(t) || WARUM.test(t))) || MACHEN.test(t)));
  return f.id === "wi-f9" && zeit && !f.baustelle && (z.genannt === "woche" || !z.genannt || /\b(uns|firma|alles|insgesamt|zusammen|gesamtkosten)\b|\bwie hoch (?:waren|sind|war|ist) die (?:gesamten )?kosten (?:im|vom|fur)\b/.test(t)) && !/\b(ohne lohn\w*|fahrt|reise|grosst\w*|am meisten)\b/.test(t);
}
