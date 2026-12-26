// 26.12.2026 — FONCTIONS-2 (COORD : « quand la confiance de l'écoute est basse, jamais une carte Nachricht avec un texte faux »), App der Mitarbeiter.
//  Hat Wily einen freien Satz nur wahrscheinlich gehört (lib/stimme/fernSatz1225.js : `unsicher`), schreibt er ihn nicht gleich dem Büro : er sagt, was er gehört hat, und fragt « Stimmt das? ».
//  Hat ein Leser den Satz wirklich verstanden (Urlaub, Tanken, krank …), oder geht es um eine Gefahr, kommt keine Frage dazwischen. Nur im Speicher, nur bis zur Antwort.
import { alsKarte } from "./privat1226.js";
let offen = null;
const worte = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim().split(" ").filter(Boolean);
/** Der Satz, der gerade gehört wurde ; `null` : sicher, oder getippt. */
export const hoertUnsicher = (text) => { offen = text ? worte(text) : null; };
/** Derselbe Satz ? Die Wörter des Hauses dürfen schon gerichtet sein. */
const derselbe = (q) => { if (!offen || !offen.length) return false; const w = worte(q), n = offen.filter((x) => w.includes(x)).length; return n * 2 >= Math.max(w.length, offen.length); };
/** → { kopf, frage, chips } statt der Karte, oder null. */
export function stimmtDas(q, r) {
  if (!derselbe(q) || !alsKarte(q, r)) return null; const s = String(q).trim().replace(/[\s.]+$/u, "");
  return { kopf: `Ich habe gehört: „${s}“`, frage: "Stimmt das?", chips: [{ text: "Ja, stimmt", frage: String(q).trim() }, { text: "Nein, noch einmal", frage: "", mikro: true }] };
}
