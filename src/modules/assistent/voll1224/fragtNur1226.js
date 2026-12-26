// A4, 26.12.2026 (FEHLT-1225.md) — SÄTZE, DIE NUR FRAGEN ODER ETWAS ZURÜCKNEHMEN, und bisher eine Karte bekamen, die das Gegenteil tut :
//   « der Piet, ist der wieder gesund oder was » beendete die Krankmeldung ; « Cleo, wann zieht aus » trug den Auszug ein ; « die Rückgabe war falsch, buch vier statt vierzehn » gab zehn Baken aus. PUR.
import { txt } from "../handelnBueroHilfe.js"; import { zahlwort } from "./klartextWorte.js";
const W = (s) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, "iu"), zahl = (t) => (/^\d+$/u.test(t) ? Number(t) : zahlwort(String(t).toLowerCase()));
/** Der Satz für die Antwort, eine Antwort mit Wegen, oder `null`. `w` : die Werte aus werteImSatz1225.js. */
export function fragtNur(q, w, { drole = null } = {}) {
  const s = txt(q), wer = (w.personen || [])[0] || w.wer || "";
  if (wer && W("wieder\\s+(?:gesund|jesund|xund|gsund|fit|einsatzbereit)").test(s) && (/\?\s*$/u.test(s) || /\soder\s+(?:wa[ts]|nicht|nich|net|ned|nit|immer\s+noch|noch)(?:\s+krank)?[\s.!?]*$/iu.test(s) || /^(?:ist|is|isch|wann|ob|weiß|weißt)\s/iu.test(s)) && !W("beende?|trag|meld\\p{L}*|streich|schreib|frag").test(s)) return `⇢plan-f8 Bis wann ist ${wer} abwesend`;
  if (drole === "unterkunft" && wer && /(?:^|\s)wann\s+(?:\p{L}+\s+)?(?:zieht|geht)\s+(?:\p{L}+\s+)?(?:\p{L}+\s+)?(?:wieder\s+)?aus(?!\p{L})/iu.test(s) && !W("trag|buch|verschieb|setz").test(s)) return `⇢unt-f8 Wann zieht ${wer} aus?`;
  const m = /(\d+|\p{L}+)\s+(\p{L}{4,})\s+statt\s+(\d+|\p{L}+)(?!\p{L})/iu.exec(s), neu = m && zahl(m[1]), alt = m && zahl(m[3]);
  if (drole === "material" && neu && alt && W("rückgabe|rückjabe|rücknahme|zurückgegeben").test(s) && W("falsch\\p{L}*|verbucht|rückgängig|stornier\\p{L}*|korrigier\\p{L}*|stimmt\\s+nicht").test(s)) return { kopf: `Eine gebuchte Rückgabe änderst du unter „Material“ selbst.${wer ? ` Bei ${wer}` : ""}${wer ? " steht dann " : " Richtig ist "}${neu} statt ${alt}.`, mehr: ["Wily hat nichts gebucht. So wird nichts doppelt gezählt."], frage: "Was möchtest du?", chips: [...(wer ? [{ text: "Material zeigen", frage: `Welches Material hat ${wer}?` }] : []), { text: "Als Aufgabe merken", frage: `Leg mir eine Aufgabe an: Rückgabe${wer ? ` von ${wer}` : ""} berichtigen: ${neu} ${m[2]} statt ${alt}` }] };
  return null;
}
