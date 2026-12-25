// S5 · 25.12.2026 — DER SATZ DES KATALOGS, WORT FÜR WORT. « Was kann ich dich fragen? » zeigt ihn als Knopf ; wer ihn antippt, bekommt SEINE Antwort. Vorher las Wily ihn wie einen freien
// Satz : « Wer ist an einem bestimmten Tag frei? » zeigte dem Fuhrpark freie Autos, « Welcher Kunde und welche A-Nummer … » wurden zwei Bitten. Nur für das Profil, dem der Katalog ihn zeigt. PUR.
import { SMART_KATALOG, profileFuerSatz } from "../smart/katalog.js"; import { FRAGEN_NEU } from "../smart/katalogNeu1223.js";
const kahl = (t) => String(t == null ? "" : t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
let da = null; const index = () => (da ||= new Map([...SMART_KATALOG, ...FRAGEN_NEU].map((e) => [kahl(e.satz), e])));
/** Der Eintrag des Katalogs, der genau so heißt, oder `null`. `drole` null : die App des Mitarbeiters. */
export function katalogWort(text, drole = null) { const e = index().get(kahl(text)); return e && (drole ? e.domaene !== "mitarbeiter" && profileFuerSatz(e).includes(drole) : e.domaene === "mitarbeiter") ? e : null; }
/** « ⇢plan-f2 Wer ist an einem bestimmten Tag frei? » : so liest Wily eine Frage, deren Nummer feststeht. */
export function katalogFrage(text, drole = null) { const e = katalogWort(text, drole); return e && (e.art || "frage") === "frage" ? `⇢${e.id} ${String(text).trim()}` : null; }
/** Steht der Satz so im Katalog ? Dann wird er nie in zwei Fragen oder zwei Bitten geteilt. */
export const istKatalogSatz = (text) => index().has(kahl(text));
/** Im Lohn sind « Reklamationen » die Stunden (Absicht, kunden-1223.test.js). */
const ABSICHT = new Set(["lohn|qm-f8"]), GENAU = new Set(["qm-f16", "fuel-f3"]);   // GENAU : hier las die freie Regel desselben Bereichs eine andere Frage
/** `gelesen` : was die freien Regeln daraus machten. Blieben sie im selben Bereich (oft mit mehr Angaben), gilt ihre Lesart ; sonst die Nummer des Katalogs. */
export function katalogFest(text, gelesen, drole) { const e = katalogWort(text, drole), f = e && katalogFrage(text, drole); if (!f || ABSICHT.has(`${drole}|${e.id}`)) return gelesen; const id = (/^⇢([a-z]+)-f\d+/u.exec(gelesen) || [])[1]; return id && !GENAU.has(e.id) && e.id.startsWith(`${id}-`) ? gelesen : f; }
