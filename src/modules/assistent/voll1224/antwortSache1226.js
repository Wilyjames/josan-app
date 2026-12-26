// WILY · DIE ANTWORT AUF SEINE EIGENE FRAGE (Z1, 26.12.2026, in der gebauten App gesehen) : « Was ist an Kombi 3 kaputt? », « Kratzer an der Tür » : er zeigte die offenen Pannen ;
// « Wie viele Absperrgitter? », « 20 für Musterstadt » : die Karte kam ohne Menge. Hier wird nur eine Antwort angenommen, die zur Frage passt ; alles andere geht seinen Weg. PUR.
import { bedarfForm } from "./sachenFrage1226.js"; import { zahlWert } from "./maFrage1225.js"; import { SCHADEN } from "./schadenFoto1226.js";
const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), NEU = /\?|^(?:ja|nein|nee|nö|egal|stopp?|abbrechen|vergiss|danke|hallo|lass)(?!\p{L})|^(?:bitte\s+)?(?:wer|wie|was|wann|wo|warum|welche\p{L}*|zeig|öffne|schreib|schick|sag|frag|erinner|trag|mach|leg|setz|gib|nimm|lösch|stornier|bestell|buch|meld|sperr)\p{L}*(?:\s|$)/iu;
const ziffern = (q) => q.replace(/^(?:es\s+sind\s+|so\s+|ungefähr\s+|etwa\s+)?(\p{L}{3,})(?=\s|$)/iu, (g, w) => { const n = /^(?:für|bis|der|die|das)$/iu.test(w) ? 0 : zahlWert(w); return n ? String(n) : g; });
/** → der ganze Satz, oder "" : die Antwort gehört nicht zu dieser Frage. */
export function antwortSache(faden, roh) {
  const x = (faden || []).at(-1), w = txt(x && !x.befehl && x.f && x.f.weiter), q = txt(roh).replace(/[\s.!]+$/u, (e) => (/^\D*\d{1,2}\.\d{1,2}\.$/u.test(txt(roh)) ? e : "")); if (!w || !q || NEU.test(q) || q.split(" ").length > 12) return "";
  if (/^(?:Trag Bedarf ein|Lege den Bedarf)/u.test(w)) { const s = `${w}${/:$/u.test(w) ? "" : ":"} ${/, bis:$/u.test(w) ? q : ziffern(q)}`; return bedarfForm(s) && (/, bis:$/u.test(w) ? !/, bis:/u.test(bedarfForm(s).bis || "") : /\d/u.test(ziffern(q))) ? s : ""; }
  if (/^Schaden mit Foto eintragen an /u.test(w)) return SCHADEN.test(q) || q.split(" ").length <= 6 ? `${w.replace("Schaden mit Foto eintragen", "Schaden eintragen")} ${q.replace(/^./u, (c) => c.toUpperCase())}, mit Foto` : "";   // gleich in der Form seiner Karte
  if (/^Tankbeleg .*mit Foto ablegen/u.test(w)) return /^\D{0,20}\d{1,4}(?:[.,]\d{1,2})?\D{0,20}$/u.test(q) ? `${w} ${/€|euro/iu.test(q) ? q : `${q} Euro`}` : "";
  if (/^Leg (?:die Rechnung|den Lieferschein) ab zur Bestellung$/u.test(w)) return q.split(" ").length <= 5 ? `${w.replace(" ab zur", " zur")} ${q.replace(/^(?:für\s+)?(?:die|der|den|das)\s+/iu, "").replace(/^./u, (c) => c.toUpperCase())} ab` : "";
  return "";
}
