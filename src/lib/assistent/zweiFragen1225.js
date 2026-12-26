// ============================================================
//  WILY · ZWEI FRAGEN IN EINEM SATZ (MA-1, 25.12.2026, Messung von Z0 : von fünf Sätzen mit zwei Bitten ging fünfmal die zweite still verloren).
//  « Wie viel hat FWD dieses Jahr gebracht und was ist davon noch offen » : die erste Frage bekommt ihre Antwort, die zweite steht als Knopf darunter. PUR.
// ============================================================
import { istKatalogSatz } from "./katalogWort1225.js";
const FRAGT = "wer|wen|wem|wann|wo|wie|wieviele?|was|wat|welche\\p{L}*|warum|ist|is|sind|hat|hab|habe|haben|kann|darf|muss|gibt|bis wann|kommt|fehlt", ANFANG = new RegExp(`^(?:und\\s+)?(?:${FRAGT})(?![\\p{L}])`, "iu"), INNEN = new RegExp(`(?:^|\\s)(?:wer|wen|wem|wann|wo|wie|wieviele?|was|wat|welche\\p{L}*)(?![\\p{L}])`, "iu");
const TEILE = new RegExp(`^(.{8,}?)[?,]?\\s+und\\s+((?:(?:${FRAGT})|alles)(?![\\p{L}]).{5,})$`, "iu");
/** @returns [erste, zweite] oder null. Ein Auftrag (« schreib Max, wann er kommt und wo ») wird nie geteilt. */
export function zweiFragen(text) {
  const t = String(text == null ? "" : text).replace(/\s+/gu, " ").trim(); if (t.length > 240 || t.startsWith("⇢") || /(?:^|\s)(?:schreib\S*|sag|frag|schick\S*|trag|mach|plan\S*|gib|meld\S*|erinner\S*)(?=\s)/iu.test(t)) return null;
  const m = TEILE.exec(t); if (!m) return null; const [a, b] = [m[1].trim(), m[2].trim()]; if (!(ANFANG.test(a) || INNEN.test(a)) || b.split(" ").length < 3 || /^(?:welche\S*|wie ?viele?|was für(?: ein\S*)?)\s+\S+$/iu.test(a)) return null;   // « Welche Rolle und welche Rechte hat … » : das Tätigkeitswort kommt erst hinten, es ist eine Frage
  if (/^(?:ist|sind|hat|haben)\s+(?:heute|morgen|übermorgen|(?:am\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))?\s*(?:noch\s+)?(?:frei|verfügbar|da|Zeit)\S*$/iu.test(b)) return null;   // « Wer kann SAS und ist Dienstag frei? » : dieselbe Person, eine Frage
  if (/^(?:wer|welche\S*|wie ?viele?)(?![\p{L}])/iu.test(a) && /^(?:hat|haben|hatte|hatten|ist|sind|war|waren)\s+(?:noch|nicht|kein\S*|schon|bisher|trotzdem|auch|immer)\s/iu.test(b)) return null;   // « Wer ist krank und hat noch keinen Schein gebracht » : dieselben Leute, eine Frage (Z0 25.12)
  if (/(?:^|\s)wer(?=\s)/iu.test(a) && /(?:geändert|gelöscht|freigegeben|genehmigt|abgelehnt|eingetragen|storniert|eingereicht|angelegt)$/iu.test(a) && /^wann\s+(?:war|ist|hat)\s+(?:das|er|sie|es)(?:\s+(?:denn|genau|passiert|gewesen|gemacht|getan))*\s*[?.!]*$/iu.test(b)) return null;   // A1 26.12 : wer etwas geändert hat, steht mit der Uhrzeit da ; es ist eine Frage
  const gross = (s) => `${s[0].toUpperCase()}${s.slice(1).replace(/[?.!\s]+$/u, "")}?`; const tag = /(?:^|\s)((?:am\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|heute|morgen|übermorgen)(?![\p{L}])/iu, wann = tag.exec(a);
  const dazu = wann && !tag.test(b) && /(?:^|\s)(?:da|dann|dort|dabei)(?=\s|$)/iu.test(b) && !/(?:^|\s)(?:woche|monat|jahr|kw)(?![\p{L}])/iu.test(b) ? ` ${wann[1].toLowerCase().replace(/(\p{L}+)$/u, (w) => (/tag$|woch$/u.test(w) ? w[0].toUpperCase() + w.slice(1) : w))}` : "";   // S2 26.12 (j34) : « und wie viele Plätze sind da noch » meint denselben Tag
  return [gross(a), gross(`${b.replace(/[?.!\s]+$/u, "")}${dazu}`)];
}
/** « kto… äh wer ist heute da » : der abgebrochene Anfang gehört nicht zum Satz. */
export const ohneFehlstart = (t) => String(t == null ? "" : t).replace(/^\s*\p{L}{1,6}\s*(?:…|\.\.\.?)\s*(?:äh+m?\s*,?\s*)?(?=\p{L}+\s+\p{L})/iu, "");
const beantwortet = (e) => !!(e && !e.refus && !e.praezisierung && (e.laedt || (e.antwort && !e.antwort.rueckfrage && !e.antwort.recht)));
/** `lesen(frage)` : dasselbe Lesen wie für jeden Satz. Der ganze Satz bleibt, wie er ist, wenn seine zwei Teile dasselbe fragen. */
export function mitZweiter(text, e, lesen) {
  if (istKatalogSatz(text)) return e; const z = zweiFragen(text); if (!z || (e && e.zweite)) return e;
  const a = lesen(z[0]), b = lesen(z[1]); if (beantwortet(e) && b && b.frage === e.frage && a && a.frage === e.frage) return e; const beide = beantwortet(a) && beantwortet(b) && a.frage !== b.frage; if (!beide && beantwortet(e) && a && a.frage !== e.frage && !(b && b.frage === e.frage)) return e;
  const erste = beantwortet(a) || (a && a.refus && a.refus.code === "kein_recht" && !beantwortet(e)) ? a : null; if (!erste) return e;
  return { ...erste, zweite: z[1], ...(erste.antwort ? { antwort: { ...erste.antwort, grenze: [erste.antwort.grenze || "", `Du hast noch gefragt: „${z[1]}“`].filter(Boolean).join(" ") } } : {}) };
}
