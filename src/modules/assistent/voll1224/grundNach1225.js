// ============================================================
//  DER GRUND, NACHGEREICHT (S2, 25.12.2026) : « Storniere den Urlaub von Max Muster » → die Karte sagt, was noch fehlt (« Zum Stornieren fehlt der Grund. Zum Beispiel: … »).
//  Die nächste Zeile ist die Antwort darauf : « kommt doch zur Arbeit ». Wily hängt sie an den Satz an und liest dieselbe Karte neu. Nichts wird ausgeführt : das « Ja » kommt danach.
//  Ein neuer Auftrag, eine Frage oder ein langer Satz ist keine Antwort.
// ============================================================
import { NEUE_FRAGE, anderePerson, neuerAuftrag } from "../fehltKnopf1225.js";
const txt = (v) => String(v ?? "").trim(), FRAGT = /\?\s*$|^(?:wer|wen|wem|wie|wo|wann|warum|was|welche\p{L}*|ist|sind|hat|kann|zeig\p{L}*|nein|nee|ja|stopp|abbrechen|lass|egal|danke|ok|okay|hilfe)(?!\p{L})/iu;
const GRUND = /(?:fehlt|braucht|ist\s+pflicht|mit\s+einem\s+grund|häng)[^.]*\bgrund\b|\bgrund\b[^.]*(?:fehlt|ist\s+pflicht)|\bmit\s+einem\s+grund\b|\bwarum\b[^?.]*\?/iu, SACHE = /^(?:was\s+soll\s+(?:bestellt|geschrieben|gebucht)\s+werden|wie\s+heißt\s+der\s+artikel|welcher\s+artikel|wie\s+ist\s+er\s+verloren\s+gegangen)\?/iu;
/** `satz` : der alte Auftrag mit der Antwort ; null : keine Antwort auf diese Karte. `ordre` : liest der Satz selbst schon als Auftrag ? */
export function grundNach(roh, { faden = [], ordre = null, frage = null, welt = null } = {}) {
  const x = (faden || []).at(-1), b = x && x.befehl, alt = txt(b && b.buero && b.buero.satz); if (!alt || x.stand !== "offen" || !b.blockiert) return null;
  const q = txt(roh).replace(/[.!]+$/u, "").replace(/^(?:weil|denn|grund:?|wegen)\s+/iu, (w) => (/^wegen/iu.test(w) ? "wegen " : "")); if (!q || q.length > 140 || FRAGT.test(txt(roh))) return null;
  const halt = (b.pruefungen || []).filter((p) => p && p.art === "halt").map((p) => txt(p.text)).join(" "); if (!GRUND.test(halt) && !SACHE.test(halt)) return null;
  if ((ordre && ordre(txt(roh))) || neuerAuftrag(txt(roh), b, welt)) return null;   // A6 25.12 : « die Klärung ist zu früh raus, hol die nochmal zurück » verwarf sie
  if (NEUE_FRAGE.test(q) || /^azk(?!\p{L})/iu.test(q) || (!/(?:^|\s)(?:ist|war|hat|hatte|kommt|kam|macht|wird|kann|fährt|will)(?!\p{L})/iu.test(q) && anderePerson(b, q, "grund", welt)) || (frage && frage(txt(roh)))) return null;   // S1 25.12 : « azk linus stand jetz » wurde der Grund auf der Karte von Bruno
  const s = alt.replace(/[.!]+$/u, ""), wie = /Zum Beispiel: (.+)$/u.exec(halt), weil = /, weil\s|…,? weil\s/u.test(halt), komma = !weil && wie && !/:\s\S/u.test(wie[1]) && /,\s\S/u.test(wie[1]);
  return weil ? `${s}, weil ${q}` : komma ? `${s}, ${q}` : /:\s\S/u.test(s) ? `${s}, ${q}` : `${s}: ${q}`;
}

const WOERTER = (s) => (txt(s).toLowerCase().match(/[\p{L}\d]{4,}/gu) || []);
/** Der Mensch hat den Grund schon gesagt (« Sperr Kleinwagen 8: Bremse defekt »). Baut ein Leser den Satz um, bleibt genau dieser Grund stehen : nie weg, nie durch einen anderen ersetzt. */
export function grundBleibt(roh, neu) {
  const m = /^(?:bitte\s+)?((?:sperr|entsperr|storniere?|lösch|entfern|nimm|nehm|zieh|hol|lehn|heb|setz|brich|sag|mach|korrigier|öffne|gib)\p{L}*\s[^:]*):\s+(\S.{2,140})$/iu.exec(txt(roh)); if (!m) { const w = /^(?:bitte\s+)?sperr\p{L}*\s.*?,?\s(weil|denn|wegen)\s+(\S.{2,140}?)[.!]*$/iu.exec(txt(roh)); return w && /^sperr\S*\s/iu.test(neu) && !/\b(?:weil|denn|wegen)\b|:\s/iu.test(neu) ? `${neu.replace(/[.!]+$/u, "")}, ${w[1]} ${w[2]}` : neu; } if (/^(?:sag|schreib|gib)\p{L}*\s+(?:de[mnr]|allen|bescheid|im|ins)?\s*(?:\p{L}+\s+)*?(?:bescheid|nachricht|aufgabe)\b/iu.test(m[1])) return neu;
  const grund = m[2].replace(/[.!]+$/u, ""), da = new Set(WOERTER(neu)), W = WOERTER(grund); if (!W.length || W.some((w) => da.has(w)) || /\.\s+(?:dann|danach)\s/iu.test(neu)) return neu;
  const i = neu.search(/:\s\S/u); return `${i > 0 ? neu.slice(0, i) : neu.replace(/[.!]+$/u, "")}: ${grund}`;
}
