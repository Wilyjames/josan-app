// WILY · FUHRPARK, KRAFTSTOFF, MATERIAL : die eine Tür für die Leser der Sachen (Z1, 25.12.2026). Je Bereich ein Leser ; hier nur, wann er sprechen darf. PUR.
import { fuhrWort, rufnamen, sachen } from "./fuhrWort1225.js"; import { kraftWort } from "./kraftWort1225.js"; import { materialWort } from "./materialWort1225.js"; import { mehrWort } from "./mehrWort1225.js";
import { freiWort, glattWort } from "./freiWort1225.js";
const LESER = [mehrWort, fuhrWort, kraftWort, materialWort], VERB = /^(?:bitte\s+)?(?:trag|sperr|bring|gib|nimm|tausch|fordere?|lehn|genehmig|verschieb|sag|leg|buch|änder|setz|lösch|bereite?|erfass|bestell|mach|stell|notier|meld|streich|storn|weis|hol|zieh)\p{L}*\s/iu;
/** Wily wartet auf einen freien Text (Nachricht, Aufgabe, Notiz) : was jetzt kommt, ist dieser Text, auch wenn er wie ein Auftrag klingt. */
const FREITEXT = /schick|schreib|nachricht|aufgabe|notiz|sag\p{L}*\s|bescheid|erinner|frag\p{L}*\s|antwort|begründ|grund/iu;
/** Der neue Satz nennt selbst Fahrzeug oder Person und ist ein ganzer Auftrag : er ist keine Antwort. */
const nennt = (s, o) => { const d = sachen(s, o); return d.autos.length > 0 || d.personen.length > 0; };
/** Der Satz nennt eine Person oder ein Fahrzeug, das es hier nicht gibt : dann weder raten noch danach fragen ; die Karte sagt selbst, wen sie nicht kennt. */
function unbekannt(q, r, o) {
  if (/ein (?:anderes|freies) Fahrzeug/u.test(r.satz || "") && /(?:^|\s)(?:kombi|bus|kasten\p{L}*|klein\p{L}*|transporter|sprinter)\s+(?:\d|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)/iu.test(q) && !sachen(q, o).autos.length) return true;   // das genannte Fahrzeug nie still verlieren
  const m = /(?:^|\s)(?:von|bei|für|[Gg]ib|dem|den|an|und)\s+(\p{Lu}\p{Ll}+)\s+(\p{Lu}[\p{L}-]+)(?!\p{L})/u.exec(q), t = `${r.satz || ""} ${r.frage || ""} ${r.weiter || ""}`.toLowerCase();
  if (m && !/^(?:kombi|bus|kastenwagen|kleinwagen|transporter|sprinter|fahrzeug|auto)$/iu.test(m[2]) && !t.includes(m[1].toLowerCase()) && !t.includes(m[2].toLowerCase()) && !sachen(q, o).personen.length) return true; { const f = /\s(?:für|in|bei)\s+(\p{Lu}[\p{L}-]+)/u.exec(q); if (!r.satz && r.weiter && ((f && !t.includes(f[1].toLowerCase())) || (!f && /:\s*\d/u.test(q))) && !sachen(q, o).personen.length) return true; } return !r.satz && r.kopf !== "Neues Fahrzeug" && /(?:^|\s)(?:kombi|bus|kastenwagen|kleinwagen|transporter|sprinter)\s+\d{1,3}(?!\d)/iu.test(q) && !sachen(q, o).autos.length;
}
/** Erinnern und Aufgaben gehören der Aufgabe : « Erinnere mich am 31.12.: Kleinwagen 8 aus dem Fuhrpark nehmen » löscht nie das Fahrzeug. */
const MERKEN = /^(?:bitte\s+)?(?:erinner\p{L}*\s+mich(?!\p{L})|(?:erstell|leg|mach|notier|schreib)\p{L}*\s+(?:mir\s+)?(?:bitte\s+)?eine?\s+(?:neue\s+)?aufgabe|(?:neue\s+)?aufgabe\s+(?:für|an)\s)/iu, txt = (x) => String(x || "").trim();
/** `weiter` : Wily hat gerade etwas gefragt. Die Antwort gehört ihm, außer es kommt klar ein neuer Auftrag. */
export function ressourcenWort(q, o = {}) {
  if (MERKEN.test(txt(q))) return null; const w = o.weiter || ""; const g = glattWort(q, o); for (const [l, s] of [[freiWort, g], ...LESER.map((x) => [x, q]), ...(g === q ? [] : LESER.map((x) => [x, g]))]) { const r = l(s, o); if (!r) continue; if (unbekannt(q, r, o)) return null; if (w && ((/:\s*$/u.test(w) && !VERB.test(q) && !(r.satz && !FREITEXT.test(w) && nennt(q, o))) || q.trim().split(/\s+/u).length < 3)) return null; return r.satz ? { ...r, satz: r.satz.replace(/^Trag die Versicherung für (.{3,40}?) ein: /u, "Trag für $1 die Versicherung ein, ") } : r; } return null;
}
/** « den Achter », « XX-UE 107 » nicht : nur die Rufnummern werden zum Namen, damit die Wache der Karten kein Datum darin liest. « Verbuch » hielt sie für Herrn Versuch, « ins Archiv verschieben » für einen neuen Tag. */
export const mitWagen = (s, welt) => rufnamen(s, ((((welt || {}).wissen || {}).r_fuhrpark || {}).fahrzeuge || [])).replace(/^(bitte\s+)?verbuch\p{L}*(?=\s)/iu, "$1Buch").replace(/(^|\s)verschieb\p{L}*(?=\s.*\sins\s+archiv)/iu, "$1Leg").replace(/(beleg\s.*)stimmt\s+(das\s+(?:auto|fahrzeug))\s+nicht/iu, "$1ist $2 falsch");
