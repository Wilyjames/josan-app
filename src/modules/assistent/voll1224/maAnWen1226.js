// Z0, 26.12.2026 (jugement des nouveaux poids du lecteur, décision de COORD) — TROIS PHRASES DE LA MITARBEITER-APP QUI PARTAIENT AU MAUVAIS ENDROIT. PUR.
//  « Zug fällt aus, bin erst um 23 Uhr da, sag das dem Linus » : la nouvelle est pour Linus, pas pour le bureau.
//  « Kann ich nächste Woche Freitag blau machen, richtig mit Urlaubsschein » : un congé, demandé comme il se dit.
//  « Ich brauch nächste Woche Freitag frei », dit le jeudi 24.12. : la carte prenait vendredi 25.12., le lendemain. C'est le vendredi de la semaine suivante, 01.01.
//  → la phrase que la carte lit, ou null. Le nom doit être celui d'une seule personne connue ; sinon rien ne change.
import { txt } from "../handelnBueroHilfe.js"; import { tagDerWoche } from "./tagDerWoche1226.js"; export { tagDerWoche };
const eine = (w, namen) => { const k = txt(w).toLowerCase(), l = (namen || []).filter((n) => { const f = String(n || "").toLowerCase(); return f === k || f.split(/\s+/u).includes(k); }); return l.length === 1 ? l[0] : null; };
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const SAGS = /^(.{8,}?)[\s,;.:–-]+(?:und\s+)?(?:bitte\s+|kannst\s+du\s+)?(?:sag|sagt|sagst|schreib|schreibt|schreibst|gib|gibst|richt|richte)\s+(?:(?:das|des|dat|es|ihm|ihr|mal|ma|bitte|bescheid)\s+)*(?:dem\s+|der\s+|den\s+|an\s+(?:den\s+|die\s+)?)?(\p{L}+(?:\s+\p{L}+)?)(?:\s+(?:bescheid|bitte|aus|weiter|mal))*$/iu;
const FRAGT = /\?\s*$|^(?:wer|wen|wem|wie|was|wann|wo|wohin|warum|welche\p{L}*|ist|sind|hat|haben|habe|hab|bin|muss|gibt)(?!\p{L})/iu;
const BLAU = /(?:^|[\s,])(?:kann|darf|könnte|dürfte|will|möchte|würde)\s+(?:ich|i|ick|isch)\s+(?:gern\s+)?(.{3,40}?)\s+blau\s*machen(?!\p{L})(.*)$/iu;
export function maAnWen(roh, namen = [], jetzt = new Date()) {
  const s = txt(roh).replace(/[\s.!?]+$/u, ""); if (!s || s.length > 240 || s.startsWith("⇢")) return null;
  const m = SAGS.exec(s), n = m && eine(m[2], namen); if (n && !/(?:^|\s)(?:wer|wann|wo|warum)(?!\p{L})/iu.test(m[1])) return `Schreib ${n}: ${gross(m[1])}`;
  const b = BLAU.exec(s); return b && /urlaub/iu.test(b[2]) && !/krank/iu.test(s) ? `Ich möchte ${tagDerWoche(b[1], jetzt) || b[1]} Urlaub` : FRAGT.test(s) ? null : tagDerWoche(s, jetzt);
}
