// WILY · DIE GESPROCHENEN AUFTRÄGE VON UNTERKUNFT UND FAHRGEMEINSCHAFT (A5, 24.12.2026) — aufgerufen von siebenOrdre1224.js, nur für diese zwei Profile.
// « nimm den joris raus aus bus 6 » wird der Satz, den der Auftrag liest : die Kurzwörter ausgeschrieben, der Vorname als voller Name. Hier wird NICHTS geschrieben und nichts dazuerfunden : ein Name, ein Tag oder ein Haus, das nicht gesagt ist, bleibt offen.
import { istA5HausOrdre } from "./voll1224/haus-a5b.js"; import { istA5cOrdre } from "./voll1224/haus-a5c.js"; import { A5D_HAUS_GESTEN } from "./voll1224/haus-a5d.js";
import { txt, maVon, orteIm, TAGWORT } from "./handelnBueroHilfe.js";

const WORT = Object.freeze({ is: "ist", nich: "nicht", net: "nicht", ne: "eine", nem: "einem", nen: "einen", fahrn: "fahren", kein: "keinen", ma: "mal", bissl: "etwas", hamse: "haben sie" });
/** Vornamen, die auch ein gewöhnliches Wort sind : klein geschrieben bleiben sie das Wort. */
const AUCH_WORT = new Set(["mai", "ernst", "rose", "klein", "lang", "will", "gerade", "sommer", "winter", "stein", "heide", "mark", "linde"]);
const FRAGT = /^(?:und\s+)?(?:wer|wen|wem|wessen|was|welche\S*|wie|wo|wohin|woher|wann|warum|wieso|ist|sind|hat|haben|kann|können|darf|muss|soll|gibt|gibts|passt|reicht|fährt|kommt|schafft|läuft|bis\s+wann|ab\s+wann|seit\s+wann|zeig\S*)(?=\s)/iu;
/** Der Satz mit ausgeschriebenen Kurzwörtern, vollen Namen und « 5:40 Uhr ». */
export function hausFahrtKlar(roh, welt) {
  const namen = maVon(welt).map((m) => txt(m && m.name)).filter(Boolean), orte = orteIm(welt).join(" ").toLowerCase(), vor = {}; for (const n of namen) { const v = n.split(" ")[0].toLowerCase(); vor[v] = v in vor && vor[v] !== n ? null : n; }
  let s = txt(roh).replace(/\b(\d{1,2})\s*uhr\s+(\d{2})\b/giu, "$1:$2 Uhr"); const teile = s.split(/([^\p{L}'’-]+)/u);
  s = teile.map((w, i) => { const k = w.toLowerCase(); if (Object.hasOwn(WORT, k)) return WORT[k]; const n = Object.hasOwn(vor, k) ? vor[k] : null; if (!n || k.length < 3 || (AUCH_WORT.has(k) && w === k) || orte.includes(k)) return w; const rest = n.split(" ").slice(1), naechst = (teile[i + 2] || "").toLowerCase(); return rest.length && naechst && rest.some((r) => r.toLowerCase() === naechst) ? w[0].toUpperCase() + w.slice(1) : n; }).join("");
  return s.replace(/\s+/gu, " ").trim();
}
const tagWort = (s) => { const m = new RegExp(`\\b(?:am\\s+|ab\\s+|für\\s+)?(${TAGWORT})(?=[\\s,;:.!]|$)`, "iu").exec(s); return m ? m[1] : ""; }; const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s); const fuge = (...l) => l.map(txt).filter(Boolean).join(" ").replace(/\s+([:,.])/gu, "$1");
const NAME = "(\\p{Lu}[\\p{L}'’-]+(?:\\s+\\p{Lu}[\\p{L}'’-]+)?)"; const rx = (s, f = "iu") => new RegExp(s, f);
/** Jede Regel : Satz → Satz, wie der Auftrag ihn liest ; `null` : passt nicht. */
const REGELN = [
  (s, { personen }) => { const m = /\b(?:tauschen|tauscht)\b/iu.test(s) && rx(`${NAME}\\s+fährt\\b`, "u").exec(s.replace(/^.*?tausch\S*/iu, "")); const f = m && personen.find((n) => n === m[1]); return f ? fuge("Mach", f, tagWort(s) ? `am ${tagWort(s)}` : "", "zum Fahrer") : null; },
  (s, { drole, personen }) => { const p = personen[0]; if (drole !== "fahrgemeinschaft" || personen.length !== 1 || !/\braus\b|\bheraus\b/iu.test(s) || !/^(?:bitte\s+)?(?:nimm|nehm|hol|schmeiß|tu)/iu.test(s)) return null; return fuge("Nimm", p, tagWort(s) ? `am ${tagWort(s)}` : "", "aus dem Auto"); },
  (s, { drole, orte }) => (drole === "fahrgemeinschaft" && /\b(?:fahrt|auto)\b/iu.test(s) && !/\b(?:nicht|fahrten|autos)\b/iu.test(s) && /\b(?:fällt\s+aus|lösch\S*|streich\S*|absagen|abgesagt)\b/iu.test(s) && !/^(?:bitte\s+)?(?:lös|streich|stornier|beend)/iu.test(s) ? fuge("Lösch die Fahrt", tagWort(s) ? `am ${tagWort(s)}` : "", orte[0] ? `nach ${orte[0]}` : "") : null),
  (s) => (/^(?:bitte\s+)?(?:teil\S*|verteil\S*)\b.*\b(?:auf\s+die\s+autos|auf\s+autos|auf\s+die\s+wagen)\b/iu.test(s) ? fuge("Stell die Autos", tagWort(s) ? `für ${tagWort(s)}` : "", "zusammen") : null),
  (s, { personen }) => { const m = rx(`^(?:bitte\\s+)?(?:schreib|sag|schick)\\S*\\s+(?:der|dem|den|an)?\\s*${NAME}\\s*,?\\s+(?:er|sie)\\s+(?:soll|muss)\\s+(.+)$`, "iu").exec(s); return m && personen.includes(m[1]) ? `Schreib ${m[1]}: Bitte ${m[2].replace(/[.!\s]+$/u, "")}.` : null; },
  (s) => { const m = /^(?:bitte\s+)?(?:bestell|organisier|besorg|ruf)\S*\s+(.*?\b(?:putzfrau|putzkraft|reinigung\S*|reiniger\S*|hausmeister\S*|handwerker\S*|schlüsseldienst|klempner\S*|elektriker\S*|bettwäsche)\b)(.*)$/iu.exec(s); if (!m) return null; const wort = gross(m[1].replace(/^(?:eine?n?|die|den|der)\s+/iu, "")), tag = tagWort(m[2]), rest = txt(m[2].replace(rx(`\\b(?:am|für|bis)?\\s*${TAGWORT}(?=\\s|$|[.,!])`), " ").replace(/^\s*(?:für|in|im|in\s+der|zu)\s+/iu, "").replace(/[.!]+$/u, "")); return fuge("Erinnere mich", tag ? `am ${tag}` : "morgen", `: ${wort} bestellen${rest ? `, ${rest}` : ""}`); },
  (s, { personen }) => (personen.length === 1 && /^(?:bitte\s+)?(?:schick|schreib|send|gib|sag)\S*\b.*\badresse\b/iu.test(s) && !/\bfahrer\S*\b|\bbaustelle\b|:/iu.test(s) ? `Schick ${personen[0]} die Adresse der Unterkunft` : null),
  (s, { personen, drole }) => { if (drole !== "fahrgemeinschaft" || personen.length < 2) return null; const m = rx(`^(?:bitte\\s+)?(?:setz|pack|steck|tu)\\S*\\s+(?:den\\s+|die\\s+)?${NAME}\\s+(?:zu|bei|mit)\\s+(?:dem\\s+|der\\s+)?${NAME}\\b`, "iu").exec(s); return m && personen.includes(m[1]) && personen.includes(m[2]) ? fuge("Setz", m[1], tagWort(s) ? `am ${tagWort(s)}` : "", "in das Auto von", m[2]) : null; },
];
/** @returns der Satz für den Auftrag · der Satz selbst (der Auftrag liest ihn schon) · null (kein Auftrag dieser zwei Bereiche) */
export function hausFahrtOrdre(roh, { welt = null, kontext = null } = {}) {
  const drole = kontext && kontext.drole; if (!roh || /\?\s*$/u.test(roh) || roh.length > 200) return null; const s = hausFahrtKlar(roh, welt); if (FRAGT.test(s)) return null;
  const klein = s.toLowerCase(), personen = maVon(welt).map((m) => txt(m && m.name)).filter((n) => n && s.includes(n)).sort((a, b) => s.indexOf(a) - s.indexOf(b)), orte = orteIm(welt).filter((x) => klein.includes(x.toLowerCase()));
  if (istA5cOrdre(s, kontext) || A5D_HAUS_GESTEN.some((g) => g.re.test(s) && g.passt(s))) return s; if (s === roh && istA5HausOrdre(roh)) return null; for (const r of REGELN) { const neu = r(s, { drole, personen, orte }); if (neu) return neu; } return s !== roh && istA5HausOrdre(s) ? s : null;
}
