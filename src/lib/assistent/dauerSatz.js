// ============================================================
//  JOSAN HANDELN 1 (S2-HANDELN, 23.12.2026) — « JEDEN FREITAG UM 15 UHR: BEREITE DIE LN DER WOCHE VOR » (V5 §7.2 règle 6).
//  Mesuré : cette phrase, celle du concept, lançait l'ordre UNE fois, tout de suite. Ici on lit le rythme et le reste de la phrase.
//  PUR. Rien n'est deviné : sans heure, on demande l'heure ; deux jours font deux ordres, on le dit. Six langues pour les jours.
//  Ce n'est un ordre permanent que si la phrase COMMENCE par le rythme, ou si elle porte jour ET heure et que le reste est un ordre
//  (« Bereite jeden Freitag um 15 Uhr die LN vor »). « Wer arbeitet jeden Freitag? » et « Plane Adel jeden Freitag … » n'en sont pas.
// ============================================================
import { uhrInZiffern } from "./uhrGesagt1225.js"; import { lesen } from "./grammatik.js";
import { uhrzeitLesen } from "./dauerauftraege.js"; import { mitGrenze } from "../wortGrenze.js";

const TAGE = [
  "montags?|lundis?|poniedzia[lł]ek|poniedzia[lł]ki|luni|lunea|pazartesi|mondays?",
  "dienstags?|mardis?|wtorek|wtorki|mar[tț]i|mar[tț]ea|sal[ıi]|tuesdays?",
  "mittwochs?|mercredis?|[sś]rod[aęy]|miercuri|miercurea|[cç]ar[sş]amba|wednesdays?",
  "donnerstags?|jeudis?|czwartek|czwartki|joi|joia|per[sş]embe|thursdays?",
  "freitags?|vendredis?|pi[aą]tek|pi[aą]tki|vineri|vinerea|cuma|fridays?",
  "samstags?|sonnabends?|samedis?|sobot[aęy]|s[aâ]mb[aă]t[aă]|cumartesi|saturdays?",
  "sonntags?|dimanches?|niedziel[aęe]|duminic[aă]|pazar|sundays?",
];
const JEDER = "jede[nrs]?|immer(?:\\s+am)?|chaque|tous\\s+les|ka[zż]d(?:y|[aą]|ego|ej)|co|[iî]n\\s+fiecare|fiecare|her|every";
const TAG_WORT = "tag|abend|morgen|mittag|jour|jours|dzie[nń]|zi|g[uü]n|day";
const Z = "(?![\\p{L}\\d])";   // \b ne connaît pas « ś » ni « ç »
const re = (s, f = "iu") => new RegExp(s, f);
const UHR = mitGrenze(`(?:(?:um|gegen|ab|à|a|o|la\\s+ora|ora|saat|at)\\s+)?(\\d{1,2})(?:\\s*(?:[:.]|h|uhr)\\s*([0-5]\\d))?\\s*(uhr|h|heures?)?${Z}`);

/** L'heure et sa place dans la phrase. Un nombre nu n'est une heure qu'après « um / à / o / la ora / saat / at », avec « Uhr / h », ou en HH:MM. */
function uhrFinden(t) {
  for (const m of UHR.alle(t)) {
    const vorwort = /^(um|gegen|ab|à|a|o|la\s+ora|ora|saat|at)\s/iu.test(m[0]);
    if (!vorwort && !m[2] && !m[3]) continue;
    if (/\d\.\d/.test(m[0]) && !vorwort) continue;   // 24.12 est une date
    const u = uhrzeitLesen(m[2] ? `${m[1]}:${m[2]}` : m[1]);
    if (u) return { uhrzeit: u, von: m.index, bis: m.index + m[0].length };
  }
  return null;
}

const sauber = (s) => s.replace(/\s+/g, " ").replace(/\s+([,;:.!?])/g, "$1").replace(/^[\s,;:.–-]+|[\s,;:–-]+$/g, "").replace(/^(bitte|dann|s'il te pla[iî]t)[\s,]+/iu, "").trim();
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

const AN_MICH = /^\s*(?:bitte\s+)?(?:sag|sage|zeig|zeige|schick|schicke|nenn|nenne|melde|gib)\s+mir\b/iu;
/** @returns `null` (pas un ordre permanent), ou `{ satz, rhythmus, fehlt }` — `fehlt` : « uhrzeit », « ein_tag », « auftrag ». */
export function dauerAusSatz(text) {
  const t = uhrInZiffern(String(text || "").trim());
  if (!t) return null;
  const funde = [];
  TAGE.forEach((w, i) => {
    for (const m of mitGrenze(`(?:(?:${JEDER})\\s+)?(${w})${Z}`).alle(t)) {
      const mitJeder = m[0].length > m[1].length;
      if (mitJeder || /^(mon|diens|mitt?woch|donners|frei|sams|sonn)\p{L}*s$/iu.test(m[1])) funde.push({ tag: i, von: m.index, bis: m.index + m[0].length });
    }
  });
  const tgl = mitGrenze(`(?:t[äa]glich|quotidiennement|codziennie|zilnic|daily|(?:${JEDER})\\s+(?:${TAG_WORT}|abend|morgen))${Z}`).exec(t);
  if (tgl) funde.push({ taeglich: true, von: tgl.index, bis: tgl.index + tgl[0].length });
  if (!funde.length) return null;
  funde.sort((a, b) => a.von - b.von);
  const u = uhrFinden(t);
  const vorn = /^\s*(am|le|we?|în|in|on)?\s*$/iu.test(t.slice(0, funde[0].von));
  if (vorn) funde[0].von = 0;   // « W każdy piątek … » : le petit mot part avec le rythme
  const weg = [...funde, ...(u ? [u] : [])].sort((a, b) => b.von - a.von);
  let rest = t;
  for (const w of weg) rest = rest.slice(0, w.von) + " " + rest.slice(w.bis);
  const satz = gross(sauber(rest)).replace(/^(?:sag|sage|nenn|nenne|melde|gib|schick|schicke)(?=\s+mir\b)/iu, "Zeig").replace(/^Zeig\s+mir\s*:\s*(?=\S)/u, "").replace(/^:\s*/u, "");   // der Auftrag läuft später allein : « Zeig mir … » liest Wily als Frage, « Sag mir … » nähme er für eine Nachricht
  if (!vorn) {
    const l = u && satz ? lesen(satz) : null, anMich = !u && !!satz && AN_MICH.test(t);   // S1 24.12 : « Sag mir jeden Montag die offenen Posten » ist ein Dauerauftrag, dem die Uhrzeit fehlt, keine Nachricht an jemanden
    if (!anMich && (!l || !l.verb || ["plane", "dupliziere", "tausche"].includes(l.verb))) return null;
  } else if (/\?\s*$/.test(t) && !(u && /:\s/u.test(t.slice(u.von)))) return null;   // 25.12. : « Jeden Tag um 7 Uhr: Wer fehlt heute? » ist ein Dauerauftrag, der eine Frage stellt
  const tage = new Set(funde.map((f) => (f.taeglich ? "t" : f.tag)));
  if (tage.size > 1 || (vorn && re(`(?:${TAGE.join("|")})${Z}`).test(satz.slice(0, 24)) && /^(und|et|i|și|ve|and)\s/iu.test(satz))) return { satz, rhythmus: null, fehlt: "ein_tag" };
  if (!satz) return { satz: "", rhythmus: null, fehlt: "auftrag" };
  if (!u) return { satz, rhythmus: null, fehlt: "uhrzeit" };
  const f = funde[0];
  return { satz, rhythmus: f.taeglich ? { taeglich: true, uhrzeit: u.uhrzeit } : { wochentag: f.tag, uhrzeit: u.uhrzeit }, fehlt: null };
}
