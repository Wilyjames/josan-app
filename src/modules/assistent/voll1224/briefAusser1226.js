// S1, 26.12.2026 (Auftrag von COORD) — « SCHREIB ALLEN AUSSER HANNO: … ». PUR.
// Die Umschreiber der Nachrichten kennen « allen », keine Ausnahme : aus « Sag allen außer Enno Bescheid, dass morgen frei ist » wurde der Text « Außer Enno Bescheid, … ».
// Hier geht der Satz ohne die Ausnahme durch sie, und die Ausnahme kommt danach in die Anschrift. Den Text rührt niemand an.
import { ausserIm } from "./ausser1226.js"; import { anHaus } from "../../../lib/assistent/kolonneSatz1224.js";
const txt = (x) => String(x == null ? "" : x).trim(), BRIEF = /^(?:bitte\s+)?(?:schick|schreib|send|sag|informier|benachrichtig|teil|gib)\p{L}*\s/iu, AN_ALLE = /^Schick allen eine Nachricht:\s+(\S[\s\S]*)$/u, TEAM = /^Sag\s+allen\s+(in\s+\S.*\sBescheid:\s+\S[\s\S]*)$/iu, KURZ = /^(?:bitte\s+)?(?:schick|send|schreib)\p{L}*\s+(?:(?:eine?|ne|kurze?)\s+)*(?:nachricht|mitteilung|info|rundmail)\s+an\s+alle(\s*:\s+|\s*,?\s+dass\s+)(\S[\s\S]*)$/iu, gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** liest : die Umschreiber (unterwegs.js) → { satz } oder null. */
export function briefAusser(gesagt, leute, liest, { drole = "" } = {}) {
  if (!BRIEF.test(gesagt) || /^Schick allen außer .+ eine Nachricht: /u.test(gesagt)) return null; const a = ausserIm(gesagt, leute), kurz = KURZ.exec(a ? a.rest : gesagt); if (!a && (!kurz || drole === "teamleiter")) return null;   // eine Teamleitung meint mit « alle » ihr Team
  const rest = kurz ? `Sag allen${kurz[1].includes(":") ? ": " : ", dass "}${kurz[2]}` : a.rest, r = anHaus(rest) && /:\s/u.test(rest) ? null : liest(rest), neu = txt(r && r.satz);   // « Schick eine Nachricht an alle: … » hatte keinen Empfänger
  const wer = !a ? [] : a.mehrdeutig.length ? [a.wort || a.namen[0]] : a.namen, ohne = wer.length ? ` außer ${wer.length > 1 ? `${wer.slice(0, -1).join(", ")} und ${wer.at(-1)}` : wer[0]}` : "", gut = (satz) => ({ satz, zeigt: gesagt, klar: true });
  const team = TEAM.exec(neu || (r && r.f ? "" : rest)); if (team) return gut(`Sag allen${ohne} ${team[1]}`);   // « Sag dem Team in Hanau außer Hanno Bescheid: … » (teamBescheid.js)
  const m = AN_ALLE.exec(neu), h = m ? null : anHaus(rest), text = m ? m[1] : h && h.text ? gross(h.text.replace(/^dass\s+/iu, "")) : ""; return text ? gut(`Schick allen${ohne} eine Nachricht: ${text}`) : null;
}
