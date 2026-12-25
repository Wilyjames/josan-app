// WILY · FUHRPARK, KRAFTSTOFF, MATERIAL : die eine Tür für die Leser der Sachen (Z1, 25.12.2026). Je Bereich ein Leser ; hier nur, wann er sprechen darf. PUR.
import { fuhrWort, rufnamen, sachen } from "./fuhrWort1225.js"; import { kraftWort } from "./kraftWort1225.js"; import { materialWort } from "./materialWort1225.js"; import { mehrWort } from "./mehrWort1225.js";
const LESER = [mehrWort, fuhrWort, kraftWort, materialWort], VERB = /^(?:bitte\s+)?(?:trag|sperr|bring|gib|nimm|tausch|fordere?|lehn|genehmig|verschieb|sag|leg|buch|änder|setz|lösch|bereite?|erfass|bestell|mach|stell|notier|meld|streich|storn|weis|hol|zieh)\p{L}*\s/iu;
/** Wily wartet auf einen freien Text (Nachricht, Aufgabe, Notiz) : was jetzt kommt, ist dieser Text, auch wenn er wie ein Auftrag klingt. */
const FREITEXT = /schick|schreib|nachricht|aufgabe|notiz|sag\p{L}*\s|bescheid|erinner|frag\p{L}*\s|antwort|begründ|grund/iu;
/** Der neue Satz nennt selbst Fahrzeug oder Person und ist ein ganzer Auftrag : er ist keine Antwort. */
const nennt = (s, o) => { const d = sachen(s, o); return d.autos.length > 0 || d.personen.length > 0; };
/** `weiter` : Wily hat gerade etwas gefragt. Die Antwort gehört ihm, außer es kommt klar ein neuer Auftrag. */
export function ressourcenWort(q, o = {}) {
  const w = o.weiter || ""; for (const l of LESER) { const r = l(q, o); if (!r) continue; if (w && ((/:\s*$/u.test(w) && !VERB.test(q) && !(r.satz && !FREITEXT.test(w) && nennt(q, o))) || q.trim().split(/\s+/u).length < 3)) return null; return r; } return null;
}
/** « den Achter », « XX-UE 107 » nicht : nur die Rufnummern werden zum Namen, damit die Wache der Karten kein Datum darin liest. « Verbuch » hielt sie für Herrn Versuch, « ins Archiv verschieben » für einen neuen Tag. */
export const mitWagen = (s, welt) => rufnamen(s, ((((welt || {}).wissen || {}).r_fuhrpark || {}).fahrzeuge || [])).replace(/^(bitte\s+)?verbuch\p{L}*(?=\s)/iu, "$1Buch").replace(/(^|\s)verschieb\p{L}*(?=\s.*\sins\s+archiv)/iu, "$1Leg").replace(/(beleg\s.*)stimmt\s+(das\s+(?:auto|fahrzeug))\s+nicht/iu, "$1ist $2 falsch");
