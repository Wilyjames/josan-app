// S5, 25.12.2026 (CARTES-DANGEREUSES, dritte Prüfung) — SÄTZE, AUF DIE BISHER EINE ANDERE KARTE KAM ALS GEMEINT. Sie werden vor allen anderen gelesen und werden zu dem Satz, den die richtige Karte liest.
// Jede Regel verlangt alles, was die Karte braucht ; passt sie nicht genau, bleibt der Satz, wie er ist. PUR.
import { txt, klein, maVon, orteImSatz, tagLesen } from "../handelnBueroHilfe.js"; import { berlinTag } from "../../../lib/dates.js"; import { schriftdeutsch } from "./klartextWorte.js"; import { genannte } from "./kartenWache.js";

const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), WT = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|heute|morgen|übermorgen", MON = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
const ohneEnde = (s) => txt(s).replace(/[\s.!,]+$/u, "");
/** « die sollen die Karren sauber machen » → « Bitte die Karren sauber machen » ; « dass die Belege … da sein müssen » → « Die Belege müssen … da sein ». */
function anAlle(roh) {
  const s = ohneEnde(roh).replace(/^[\s,:]+/u, ""); let m = /^(?:dass\s+)?(?:die|sie|se)\s+(?:sollen|solln|müssen|möchten)\s+(?:bitte\s+)?(.+)$/iu.exec(s); if (m) return `Bitte ${m[1]}`;
  m = /^dass\s+((?:die|der|das|alle|ihre?)\s+\p{L}+)\s+(.+?)\s+(müssen|muss|sollen|soll|können|kann)$/iu.exec(s); if (m) return `${gross(m[1].replace(/\s(\p{Ll})/u, (z) => z.toUpperCase()))} ${m[3]} ${m[2]}`;
  return /^dass\s/iu.test(s) ? null : gross(s);
}
/** « er soll das Gerät morgen früh vorbeibringen, nein, am Montag » → « Bitte das Gerät am Montag früh vorbeibringen ». */
function anIhn(roh) {
  let s = ohneEnde(roh); const w = new RegExp(`^(.*?)\\s*,\\s*(?:nein|nee|noi|nö|ne)\\s*,?\\s*(?:am\\s+)?(${WT}|mondag|sondag)$`, "iu").exec(s);
  if (w) { const t = klein(w[2]).replace("mondag", "montag").replace("sondag", "sonntag"), neu = /^(?:heute|morgen|übermorgen)$/u.test(t) ? t : `am ${gross(t)}`, alt = new RegExp(`(?:am\\s+)?(?:^|(?<v>\\s))(?:${WT})(?=\\s|$)`, "iu"); if (!alt.test(w[1])) return null; s = w[1].replace(alt, (...a) => `${(a.at(-1) || {}).v || ""}${neu}`); }
  const m = /^(?:dass\s+)?(?:er|sie|de|die)\s+(?:soll|möchte|muss)\s+(?:bitte\s+)?(.+)$/iu.exec(s); return m ? `Bitte ${m[1].replace(/(^|\s)(?:s|'s)\s(\p{L})/u, (g, v, c) => `${v}das ${c.toUpperCase()}`)}` : null;
}
const ALLE_STATT = /^(?:bitte\s+)?(?:schreib|sag|schick)\p{L}*\s+(?:doch\s+|mal\s+|bitte\s+)*(?:an\s+)?(?:de[mnr]\s+)?\p{L}+(?:\s+\p{L}[\p{L}-]*)?\s*,?\s*(?:oder|nein|nee|ach)\s*,?\s*(?:besser|lieber|doch)?\s*(?:gleich\s+)?(?:an\s+)?allen?\b\s*,?\s*(.+)$/iu;
const FAHRER = /^(?:bitte\s+)?(?:schreib|sag|schick)\p{L}*\s+(?:mal\s+|bitte\s+)*(?:an\s+)?allen?\s+fahrern?\s*,?\s+(.+)$/iu;
const REGELN = [
  // « schreib doch dem Piet, oder besser gleich allen, dass … »
  (s) => { const m = ALLE_STATT.exec(s), t = m && !/^(?:fahrer|von|in|aus|auf|bei)/iu.test(m[1]) && anAlle(m[1]); return t ? `Schick allen eine Nachricht: ${t}` : null; },
  // « Schreib allen Fahrern, die sollen … » : eine Nachricht, nicht die Abfahrt von morgen
  (s) => { const m = FAHRER.exec(s); if (!m || /\b(?:bescheid|abfahrt|wann|abgeholt|treffpunkt|fahrt)\b/iu.test(m[1]) || !/^(?:die|dass|sie|bitte|se)\s/iu.test(m[1])) return null; const t = anAlle(m[1]); return t ? `Schreib an alle Fahrer: ${t}` : null; },
  (s) => { const m = FAHRER.exec(s), t = m && /^(?:wann|wo|von\s+wo|um\s+wie\s?viel)\b/iu.test(m[1]) && new RegExp(`(?:^|\\s)(${WT})(?!\\p{L})`, "iu").exec(m[1]); return t ? `Sag allen Fahrern für ${/^(?:heute|morgen|übermorgen)$/iu.test(t[1]) ? t[1].toLowerCase() : gross(t[1].toLowerCase())} Bescheid` : null; },
  // « Schick dem Linus eine Nachricht, er soll … »
  (s, x) => { const m = /^(?:bitte\s+)?(?:schick|schreib)\p{L}*\s+(?:mal\s+)?(?:\p{L}{1,3}\s+)?\p{L}+(?:\s+\p{L}+)?\s+(?:a|ne|e|eine)\s+n[oa]chrich?t\s*,\s*(.+)$/iu.exec(s), t = m && x.P.length === 1 && anIhn(m[1]); return t ? `Schick ${x.P[0]} eine Nachricht: ${t}` : null; },
  // « neues Material in den Katalog, Megafon, Stück, Mindestbestand fünf »
  (s, x) => { const m = /\b(?:material|artikel)\s+(?:in\s+(?:den\s+|die\s+|das\s+)?)?katalog\b[\s,:]+([^,]+)(.*)$/iu.exec(s); if (!m || x.P.length || !/^(?:bitte\s+)?(?:mach|leg|nimm|trag|tu|pack|erstell)/iu.test(s) || /\b(?:raus|lösch\p{L}*|weg)\b/iu.test(s)) return null; const n = /\bmindestbestand\s+(?:von\s+|ist\s+|auf\s+)?(\d{1,4})\b/iu.exec(m[2]), b = /\b(\d{1,4})\s+(?:stück|stk)\b/iu.exec(m[2]); return `Leg einen neuen Artikel an: ${gross(txt(m[1]))}${b ? `, ${b[1]} Stück` : ""}${n ? `, Mindestbestand ${n[1]}` : ""}`; },
  // « leg mir eine Aufgabe an, 4. Januar, Krankenkasse anrufen »
  (s, x) => { const m = new RegExp(`^(?:bitte\\s+)?(?:leg|mach|erstell)\\p{L}*\\s+mir\\s+(?:mal\\s+)?(?:eine|ne)\\s+aufgabe\\s+(?:an\\s*)?[,:]?\\s*(?:für\\s+(?:den\\s+)?|am\\s+|zum\\s+)?(\\d{2}\\.\\d{2}\\.\\d{4}|\\d{1,2}\\.\\s*(?:${MON})|${WT})\\s*[,:]\\s*(.{4,})$`, "iu").exec(s); if (!m) return null; const t = x.tag(m[1]); return t ? `Erinner mich am ${t} an: ${gross(ohneEnde(m[2]))}` : null; },
  // Urlaub für sich selbst, im Büro : das Formular dafür gibt es nur in der App der Mitarbeiter ; der Wunsch geht mit seinen Tagen an die, die ihn einträgt
  (s, x) => { const m = !x.P.length && /\burlaub\b/iu.test(s) && /\bich\s+(?:möchte|will|hätte|brauche|nehme|würde)\b|\b(?:möchte|will|hätte|brauche)\s+ich\b|\bfür\s+mich\b/iu.test(s) && /(\d{2}\.\d{2}\.\d{4})\s*(?:bis|-|–)\s*(?:zum\s+)?(\d{2}\.\d{2}\.\d{4})/u.exec(x.voll); return m ? `Frag die ${x.drole === "verwaltung" ? "Einsatzleitung" : "Verwaltung"}: Ich möchte vom ${m[1]} bis ${m[2]} Urlaub. Könnt ihr ihn bitte eintragen?` : null; },
  // zwei Fragen, die nach einem Auftrag klingen
  (s, x) => (x.haus && /\bhat\s+(?:das\s+)?(?:schon|bereits)\s+(?:jemand|wer|einer)\s+gemeldet\b/iu.test(s) ? `Welche Probleme sind in ${x.haus} gemeldet?` : null),
  (s, x) => (x.P.length === 1 && /\b(?:noch\s+da|noch\s+drin)\s*,?\s*oder\s+(?:schon\s+)?(?:weg|ausgezogen|raus)\b/iu.test(s) && /\b(?:zimmer|haus|pension|wohnung|unterkunft)\b/iu.test(s) ? `Wo wohnt ${x.P[0]}?` : null),
  // « Kleinwagen 7 Verbrauch hoch, normal ist wie viel »
  (s, x) => (x.w && /\bverbrauch\b/iu.test(s) && /\b(?:normal\p{L}*|üblich\p{L}*)\b.*\bwie\s?viel\b|\bwie\s?viel\b.*\b(?:normal\p{L}*|üblich\p{L}*)\b|\bzu\s+hoch\b.*\?/iu.test(s) ? `Wie hoch ist der Verbrauch von ${x.w}?` : null),
  // « welches Auto haben wir nächste Woche »
  (s, x) => { const m = /\bwelche[sn]?\s+(?:auto|fahrzeug|wagen)\s+(?:haben|hat|kriegen|bekommen|fahren)?\s*(?:wir|mein\s+team|mir)?\s*(nächste\s+woche|morgen|heute|diese\s+woche)\s*(?:haben|kriegen|bekommen|fahren)?\s*\??$/iu.exec(s); return m && x.drole === "teamleiter" && !x.P.length ? `Welches Auto hat mein Team ${m[1].toLowerCase()}?` : null; },
];
/** Rollen kopiert Wily nicht : er sagt es und öffnet den richtigen Schirm, statt einen Tag im Plan zu kopieren. */
const ROLLE = /^(?:bitte\s+)?(?:kopier|duplizier)\p{L}*\s+(?:mal\s+)?(?:die|das|der|den|eine)?\s*rolle\b/iu;
export function vorrangSatz(roh, { welt = null, jetzt = new Date(), kontext = null } = {}) {
  const q = txt(roh); if (!q || q.length > 260 || !(kontext && kontext.drole) || /["„“]/u.test(q)) return null;
  if (ROLLE.test(q)) return ["master", "chefin"].includes(kontext.drole) ? { kopf: "Eine Rolle kopieren kann ich nicht.", mehr: ["Rollen und ihre Rechte stellst du unter „Konto“ ein."], gesten: [{ id: "konto", art: "navigation", ziel: { view: "konto" }, text: "Konto öffnen" }] } : { kopf: "Rollen ändert nur der Administrator.", frage: "Soll ich es weitergeben?", chips: [{ text: "Ja, an den Administrator", frage: `Frag den Administrator: ${gross(ohneEnde(q))}` }] };
  const s = ohneEnde(schriftdeutsch(q, jetzt)), G = genannte(s, maVon(welt)); if (G.some((l) => l.length > 1)) return null; const P = G.map((l) => l[0]), O = orteImSatz(s, welt), heute = berlinTag(jetzt);
  const tag = (t) => { if (/^\d{2}\.\d{2}\.\d{4}$/u.test(t)) return t; const m = new RegExp(`^(\\d{1,2})\\.\\s*(${MON})$`, "iu").exec(t); let iso = null; if (m) { const i = MON.split("|").indexOf(m[2].toLowerCase()) + 1, e = `-${String(i).padStart(2, "0")}-${m[1].padStart(2, "0")}`; iso = `${heute.slice(0, 4)}${e}`; if (iso < heute) iso = `${+heute.slice(0, 4) + 1}${e}`; } else iso = tagLesen(klein(t), jetzt); return iso ? iso.split("-").reverse().join(".") : null; };
  const haus = (/\b((?:haus|pension|hotel|wohnung|ferienhaus)\s+\p{L}{3,})/iu.exec(s) || [])[1], w = (/(?:^|\s)((?:bus|kombi|kleinwagen|kastenwagen|transporter)\s+\d{1,3})(?!\d)/iu.exec(s) || [])[1];
  const voll = s.replace(new RegExp(`(^|[^\\d.])(\\d{1,2})\\.?\\s*(bis|-|–)\\s*(?:zum\\s+)?(\\d{2})\\.(\\d{2}\\.\\d{4})`, "iu"), (g, v, a, b, c, d) => `${v}${a.padStart(2, "0")}.${d} ${b} ${c}.${d}`);
  const x = { P, O, tag, voll, drole: kontext.drole, haus: haus && haus.split(/\s+/u).map(gross).join(" "), w: w && gross(w) }; for (const r of REGELN) { const e = r(s, x); if (e) return klein(e) === klein(q) ? null : { satz: e }; } return null;
}
