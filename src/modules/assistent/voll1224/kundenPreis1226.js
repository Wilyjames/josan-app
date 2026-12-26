// WILY · DER PREIS JE KUNDE UND FUNKTION (A1, 26.12.2026, FEHLT-1225 : « stundensatz für nen posten bei kunde eins ab januar achtunddreißig fuffzig ») — die App hat ihn : Projekte › « Preiskatalog je Kunde ». Bisher sagte Wily, es gäbe ihn nicht.
// Dieselbe Tür wie das Feld auf dem Schirm (projekteRepository.katalogSetzen), nach dem « Ja » ; ein anderer Stand hält an, und der alte Preis kommt mit einem Knopf zurück.
import { txt, klein, nein, darf, sdVon, NICHT_GELESEN } from "../handelnBueroHilfe.js"; import { profil } from "./haus-hilfe.js"; import { ohneRecht } from "./rsLesen.js"; import { lies } from "./projektHilfe.js"; import { antwortBauen } from "./rechnen.js"; import { alsFunktion } from "./funktionsWorte.js"; import { zahlwort } from "./klartextWorte.js"; import { abTag } from "./geldLohn.js";
import { euro } from "../../../lib/format.js"; import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js"; import { anzeigeTag, berlinTag } from "../../../lib/dates.js"; import { DROLE_LABEL } from "../../../lib/roles.js";

const KATALOG = "state:kundenkataloge", BSP = "Zum Beispiel: Trag beim Kunden Muster Bau für 100 SI den Preis 38,50 € je Stunde ein";
const WORT = "(?:stundens[aä]tz|verrechnungss[aä]tz|stundenpreis|verkaufspreis|(?:^|[^\\p{L}])(?:preis|satz))", STUNDE = "(?:je|pro|die|in der)\\s+(?:stunde|std)", TUN = "(?:trag|setz|erfass|änder|erhöh|senk|stell|mach|leg|nimm)";
/** Die Form der Karte ; frei Gesagtes bringt `preisSatz` in diese Form. */
export const PREIS_FORM = new RegExp(`^(?:bitte\\s+)?${TUN}\\p{L}*\\s+(?:beim?|für(?:\\s+den)?)\\s+kunden?\\s.*(?:preis|(?:stunden|verrechnungs|[^\\p{L}])satz)(?!\\p{L}).*\\d`, "iu");
const namen = (w, kat, pj) => [...new Map([...((sdVon(w) || {}).kunden || []), ...((sdVon(w) || {}).kundenStammdaten || []).map((k) => k && k.name), ...Object.keys(kat || {}), ...(pj || []).map((p) => p && p.kunde)].map(txt).filter(Boolean).map((n) => [klein(n), n])).values()].sort((a, b) => b.length - a.length);
const kundeIm = (s, l) => { const t = ` ${klein(s).replace(/kunden(?=\s)/gu, "kunde").replace(/[^\p{L}\d]+/gu, " ")} `; return l.find((n) => t.includes(` ${klein(n).replace(/[^\p{L}\d]+/gu, " ").trim()} `)) || ""; };
/** « 100 », « 100 SI », « SI », « Posten », « Sicherungsaufsicht » → die Funktion des Katalogs. */
export function funktionDer(s) { const c = FUNKTIONS_KATALOG.find((f) => new RegExp(`(?:^|[^\\d,.])${f.code}(?![\\d,.]|\\s*(?:€|euro|cent))`, "iu").test(s)); if (c) return c; const a = (alsFunktion(`als ${txt(s).replace(/(?:^|\s)als(?=\s)/giu, " ")}`) || {}).funktion; return a ? FUNKTIONS_KATALOG.find((f) => f.kuerzel === a) || null : null; }
const CENT = { fuffzig: 50, fuffzich: 50, fufzig: 50, fufzich: 50, fuffzsch: 50 };
/** « 38,50 », « 38 Euro 50 », « achtunddreißig fuffzig », « achtunddreißig Euro » → 38.5 ; zwei Beträge : NaN ; keiner : null. */
export function preisIm(satz, code = "") {
  let s = ` ${txt(satz).replace(/\d{1,2}\.\s?\d{1,2}\.(?:\s?\d{2,4})?/gu, " ").replace(/(?:^|\s)20\d{2}(?!\d)/gu, " ")} `; if (code) s = s.replace(new RegExp(`(^|[^\\d,.])${code}(?![\\d,.]|\\s*(?:€|euro|cent))`, "u"), "$1 ");
  const w = s.trim().split(/[\s;!?]+/u).map((x) => x.replace(/^[„"(]+|[)"“.,:]+$/gu, "")), z = (x) => (x == null ? null : /^\d{1,4}(?:[.,]\d{1,2})?$/u.test(x) ? Number(x.replace(",", ".")) : CENT[klein(x)] ?? (/^\p{L}{4,}$/u.test(x) && !/^(?:eine[rnms]?|eins)$/iu.test(x) ? zahlwort(x) : null)), aus = [];
  for (let i = 0; i < w.length; i += 1) { const m = /^(\d{1,4}(?:[.,]\d{1,2})?)(?:€|euro|eur)$/iu.exec(w[i]), n = m ? Number(m[1].replace(",", ".")) : z(w[i]); if (n == null) continue; let j = i + 1; if (/^(?:€|euro?s?|eur|komma)$/iu.test(w[j] || "")) j += 1; const c = z(w[j]), roh = w[j] || ""; if (Number.isInteger(n) && c != null && Number.isInteger(c) && c > 0 && c < 100 && (c >= 10 || /^0\d$/u.test(roh)) && n < 1000) { aus.push(n + c / 100); i = j; } else aus.push(n); }
  return aus.length === 1 ? aus[0] : aus.length ? NaN : null;
}
/** « Kunde Eins will einen Preis für vier Leute im Februar » : er fragt nach einem Angebot, das ist eine Aufgabe und kein Preis zum Eintragen. */
const FRAGT_AN = /(?:^|\s)(?:will|wollen|möchte|möchten|hätte|braucht|brauchen|wünscht|verlangt|bittet|fragt)\s(?:[^,.]*\s)?(?:einen|nach|um)\s(?:\p{L}+\s)?(?:stunden|verkaufs)?preis(?!\p{L})/iu;
const FREI = new RegExp(`${WORT}(?!\\p{L})|${STUNDE}`, "iu");
/** Ein frei gesagter Satz mit Kunde und Preis → der Satz der Karte ; sonst null. `kunde` : der erkannte Name. Lohn, Fragen, Rechnungen und Material sind es nicht. */
export function preisSatz(q, kunde) {
  const s = txt(q); if (!kunde || !FREI.test(s) || /^(?:wie|was|wat|welche|zeig|wer|wo|gibt|hat|ist|sind)(?!\p{L})|\?\s*$/iu.test(s) || /mitarbeiter|lohn|gehalt|szenario|wäre|rechnung|nachtrag|material|artikel|miete|budget|umsatz|einsatz|top\s/iu.test(s) || FRAGT_AN.test(s)) return null;
  const ohne = s.replace(new RegExp(kunde.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/^Kunde\s+/iu, "Kunden?\\s+"), "iu"), " "), f = funktionDer(ohne), p = preisIm(ohne, f && f.code), ab = (/(?:^|\s)(ab\s+(?:dem\s+)?(?:\d{1,2}\.\s?\d{1,2}\.(?:\s?\d{2,4})?|\p{L}+(?:\s+(?:monat|jahr|woche|20\d{2}))?))/iu.exec(ohne) || [])[1] || "";
  return `Trag beim Kunden ${kunde.replace(/^Kunde\s+/iu, "")}${f ? ` für ${f.code} ${f.kuerzel}` : ""} den Preis ${p == null || Number.isNaN(p) ? "?" : String(Math.round(p * 100) / 100).replace(".", ",")} € je Stunde ein${ab ? ` ${ab}` : ""}`;
}
async function preisLesen(o) {
  if (!darf(["projekte"], o.kontext)) return { halt: "Preise beim Kunden ändert, wer Projekte bearbeitet. Dein Profil darf das nicht." };
  const [kat, pj] = await Promise.all([o.lesen.kundenPreise ? o.lesen.kundenPreise() : lies(KATALOG, {}), o.lesen.pjProjekte ? o.lesen.pjProjekte() : null]); if (!kat) return { halt: NICHT_GELESEN };
  const s = txt(o.satz), l = namen(o.welt, kat, pj), kunde = kundeIm(s, l); if (!kunde) return { halt: `Welcher Kunde? ${BSP}`, zeilen: l.length ? [["Kunden", l.slice(0, 8).join(" · ")]] : [] };
  const ohne = ` ${s} `.replace(new RegExp(kunde.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/^Kunde\s+/iu, "Kunden?\\s+"), "iu"), " "), f = funktionDer(ohne), p = preisIm(ohne, f && f.code), zeilen = [["Kunde", kunde], ["Funktion", f ? `${f.code} ${f.kuerzel}` : "fehlt"], ["Preis je Stunde", p && !Number.isNaN(p) ? euro(p) : "fehlt"]], satz = (x) => `Trag beim Kunden ${kunde.replace(/^Kunde\s+/iu, "")} für ${x} den Preis ${p ? String(p).replace(".", ",") : "?"} € je Stunde ein`;
  if (!f) { const kopf = "Für welche Funktion gilt der Preis?"; return { halt: kopf, zeilen, ...(p ? { weiter: antwortBauen(kopf, { chips: FUNKTIONS_KATALOG.slice(0, 4).map((x) => ({ text: `${x.code} ${x.kuerzel}`, frage: satz(`${x.code} ${x.kuerzel}`) })) }) } : {}) }; }
  if (Number.isNaN(p)) return { halt: `Bitte nur einen Preis nennen. ${BSP}`, zeilen }; if (!p) return { halt: `Welcher Preis? ${BSP}`, zeilen }; if (p > 500) return { halt: "Das ist ein ungewöhnlich hoher Preis für eine Stunde. Trag ihn bitte selbst unter Projekte ein.", zeilen };
  const alt = (kat[kunde] || {})[f.code], bisher = alt == null || alt === "" ? null : Number(alt); zeilen.splice(2, 0, ["Bisher", bisher == null ? "kein Preis" : euro(bisher)]); if (bisher === p) return { halt: "Dieser Preis steht schon so da.", zeilen, fertig: true };
  const ab = abTag(s, o.jetzt), heute = berlinTag(o.jetzt);
  if (ab && ab > heute) { const kopf = `Ein Preis ab einem späteren Tag geht hier nicht: Der Preiskatalog gilt sofort, auch für die laufenden Projekte ohne eigenen Preis.`, S2 = satz(`${f.code} ${f.kuerzel}`); return { halt: kopf, zeilen: [...zeilen, ["Gewünscht ab", anzeigeTag(ab)]], weiter: antwortBauen(kopf, { chips: [{ text: `Am ${anzeigeTag(ab)} erinnern`, frage: `Erinnere mich am ${anzeigeTag(ab)} um 08:00 Uhr: Preis für ${kunde}, ${f.code} ${f.kuerzel}, auf ${euro(p)} setzen` }, { text: "Jetzt schon eintragen", frage: S2 }] }) }; }
  return { zeilen, offen: ["Der Preis gilt sofort für jedes Projekt dieses Kunden, das keinen eigenen Preis hat.", "Am Lohn ändert sich nichts. An Lexoffice geht nichts."], schritt: { porte: "kundenPreis1226", args: { kunde, code: f.code, alt: bisher, neu: p, von: DROLE_LABEL[o.kontext.drole] || "Disposition", ...profil(o) }, text: `${kunde}: ${f.code} ${f.kuerzel} auf ${euro(p)} je Stunde setzen` } };
}
const setzen = async ({ kunde, code, von: war, zu, wer, ...p }) => {
  const kein = ohneRecht("projekte", p); if (kein) return kein; const kat = await lies(KATALOG, {}); if (!kat) return nein("nicht_gelesen", NICHT_GELESEN); const ist = (kat[kunde] || {})[code], da = ist == null || ist === "" ? null : Number(ist);
  if (da === zu) return { ok: true, hinweis: "Der Preis stand schon so da." }; if (da !== war) return nein("geaendert", "Der Preis wurde inzwischen geändert. Es wird nichts überschrieben.");
  try { const { projekteRepository } = await import("../../projekte/repository.js"); await projekteRepository.katalogSetzen(kunde, code, zu == null ? "" : zu, wer); } catch (e) { return nein("nicht_moeglich", txt(e && e.message) || "Das ging gerade nicht. Es ist nichts geändert."); }
  return { ok: true };
};
export const kundenPreisTueren = () => ({
  kundenPreis1226: async ({ kunde, code, alt = null, neu, von, ...p } = {}) => setzen({ ...p, kunde, code, von: alt, zu: neu, wer: von }),
  kundenPreis1226Zurueck: async ({ kunde, code, alt = null, neu, von, ...p } = {}) => setzen({ ...p, kunde, code, von: neu, zu: alt, wer: von }),
});
export const KUNDENPREIS_GESTEN = Object.freeze([{ id: "kunde_preis", titel: "Preis beim Kunden eintragen", auftrag: "aufgabe-zuweisen", ansichten: ["projekte"], recht: ["projekte"], re: PREIS_FORM, passt: (s) => !/lohn|mitarbeiter|nachtrag|rechnung|material/iu.test(s), lesen: preisLesen }]);
