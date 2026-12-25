// MA-1, 25.12.2026 (Prüfung von Z0, Auftrag von COORD) — KEIN GESAGTER WERT GEHT VERLOREN. Die Karte gibt es schon, sie las nur eine Wendung : hier wird der Satz so gesagt, wie sie ihn liest,
// mit jedem Wert, der gesagt ist : Haus und Nächte, Thema der Schulung, Empfänger. Was nicht gesagt ist, wird nie ergänzt ; dann bleibt der Satz, wie er war (null). PUR.
import { txt } from "../handelnBueroHilfe.js"; import { werteImSatz, gross } from "./werteImSatz1225.js"; import { schriftdeutsch } from "./klartextWorte.js";

const FRAGE = /\?\s*$|^(?:wer|wen|wem|wie|was|wann|wo|wohin|warum|welche\p{L}*|ist|sind|hat|haben|gibt|kann|darf|zeig\p{L}*)(?!\p{L})/iu, ZAHL = { ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7 };
/** « in der Pension » : das Haus, das so heißt ; gibt es zwei oder keins, sagt niemand eins. */
const hausVon = (w, haeuser) => { const l = (haeuser || []).filter(Boolean), k = w.haus.toLowerCase(); if (!k) return ""; const genau = l.filter((h) => w.k.includes(h.toLowerCase())); if (genau.length === 1) return genau[0]; const art = l.filter((h) => h.toLowerCase().split(/\s+/u)[0] === k.split(" ")[0]); return !genau.length && !k.includes(" ") && art.length === 1 ? art[0] : ""; };
const NAECHTE = /(?:^|\s)(\d{1,2}|eine|zwei|drei|vier|fünf|sechs|sieben)\s+n[aä]cht(?:e|en)?(?!\p{L})/iu;

/** → der Satz, wie die Karte ihn liest, oder null. `haeuser` : die Namen der Unterkünfte. */
export function wertTreu(roh, { welt = null, jetzt = new Date(), haeuser = [] } = {}) {
  const q = txt(roh).replace(/[\s.!]+$/u, ""); if (!q || q.length > 300 || q.startsWith("⇢") || FRAGE.test(q)) return null;
  // « Rundmail an alle, App ist Sonntag aus » : alle im Haus, der Text danach
  const alle = /^(?:bitte\s+)?(?:schick|send|mach|schreib|gib)\p{L}*\s+(?:mal\s+|ma\s+|bitte\s+|noch\s+)*(?:eine?n?\s+|ne\s+|die\s+)?(?:rundmail|rundschreiben|rundnachricht)\s+(?:an\s+)?(?:alle|raus)(?!\p{L})[\s,:]+(?:dass\s+)?(\S.{3,})$/iu.exec(q); if (alle) return `Schick allen eine Nachricht: ${gross(schriftdeutsch(alle[1], jetzt))}`;
  if (!/n[aä]cht(?:e|en)?(?!\p{L})|schulung|lehrgang|betten?(?!\p{L})|halbe[nr]?\s+(?:urlaubs)?tag/iu.test(q)) return null; const w = werteImSatz(q, { welt, jetzt });
  // « halber Tag Urlaub für Elif Silvester » : der Tag kommt mit, die Antwort dazu gibt die Verwaltung
  if (/halbe[nr]?\s+(?:urlaubs)?tag/iu.test(q)) return w.leute && w.tag && /urlaub|(?:^|\s)frei(?!\p{L})/iu.test(q) ? `Trag ${w.leute} am ${w.tag} einen halben Tag Urlaub ein` : null;
  // « für Dario Pension ab Mittwoch, drei Nächte »
  const n = NAECHTE.exec(w.s), haus = hausVon(w, haeuser); if (n && haus && w.leute && w.tag && !w.bis && !/stornier|absag|streich|verlänger|länger|kostet|preis|nachtschicht|(?:^|\s)nicht(?!\p{L})/iu.test(w.s)) return `Buche ${w.leute} ab ${w.tag} für ${ZAHL[n[1].toLowerCase()] || n[1]} Nächte in ${haus}`;
  // « absagen drei Betten in Pension, Freitag » : das Haus und der Tag, keine Person
  if (haus && !w.wer && /absag|stornier|(?:^|\s)sag\p{L}*\s.*\sab(?!\p{L})/iu.test(w.s) && /betten?(?!\p{L})/iu.test(w.s)) return `Storniere Betten in ${haus}${w.tag ? ` am ${w.tag}` : ""}`;
  // « die Erste-Hilfe-Schulung » : das Thema steckt im Wort
  const t = /(?:^|\s)((?:\p{L}+[-\s]){0,2}?\p{L}{3,}?)-?\s?(?:schulung|lehrgang)(?!\p{L})/iu.exec(w.s.replace(/^.*?(?:^|\s)(?:die|der|eine?n?|zur|zum)\s+(?=[^,]*(?:schulung|lehrgang))/iu, "")); if (t && w.leute && w.tag && /(?:^|\s)(?:trag|leg|plan|mach|buch|meld)\p{L}*/iu.test(w.s) && !/schulung\s*:|schulung\s+(?:für|in|zum|zur)\s/iu.test(w.s)) { const thema = txt(t[1]).split(/[-\s]+/u).filter((x) => !/^(?:die|der|den|eine?n?|für|am|neue|nächste|\d.*)$/iu.test(x)).map(gross).join(" "); if (thema && !w.leute.toLowerCase().includes(thema.toLowerCase())) return `Trag für ${w.leute} ${w.wann || `am ${w.tag}`} die Schulung ${thema} ein`; }
  return null;
}
