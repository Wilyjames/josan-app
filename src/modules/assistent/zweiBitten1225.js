// Z0, 25.12.2026 (examen, 200 phrases neuves : 3 justes sur 33 quand la phrase porte DEUX demandes) — ZWEI BITTEN IN EINEM SATZ, UND KEINE GEHT VERLOREN. PUR.
// « Wo schlafe ich, und hat es dort Parkplätze? », « ich bin morgen krank, sag auch dem Piet Bescheid » : chaque demande suit son propre chemin, avec sa réponse ou sa carte, l'une sous l'autre.
// Les suites d'ordres (« … und dann … ») restent à korrektur1224.js#teileOrdre, qui passe avant. Au moindre doute la phrase reste entière.
import { txt, maVon, orteImSatz } from "./handelnBueroHilfe.js"; import { personenImSatz } from "./handelnEmpfaenger.js";

const FRAGE = "wer|wem|wen|wessen|was|wat|wo|wohin|wann|warum|wieso|wie|wieviele?|welche[rnms]?|is|ist|isch|sind|san|hat|hot|haben|ham|hom|gibt|gibts|gibt's|kann|muss|darf";
const TU = "schick|send|schreib|sag|melde?|trag|erinner|erstell|mach|leg|plane?|verschieb|such|zeig|druck|genehmige?|lehn|setz|nimm|nemm|stell|storniere?|frag|bestell|sperr|vergleich|streich|lösch|gib|buch|reservier|ruf|teil|informier|bestätige?|korrigiere?|änder";
const NEU_FRAGE = new RegExp(`^(?:(?:in\\s+)?(?:${FRAGE})|(?:wo|wo)?(?:für|mit)\\s+(?:wen|wem|was))(?![\\p{L}])`, "iu"), NEU_TU = new RegExp(`^(?:bitte\\s+)?(?:${TU})(?:e|t|en|n|'s|s)?(?![\\p{L}])`, "iu");
const TRENNT = /\s*[,;.]?\s+(?:und|ond|unn|un|sowie)\s+(?:(?:dann|auch|außerdem|noch|danach|bitte)\s+)*|\s*;\s+|\s*[?!.]\s+(?=\p{L}{2})|\s*,\s+(?=(?:sag|schreib|schick|frag)\p{L}*\s+(?:auch|dem|den|der|dr|em|allen|alle|meine[nmr]?|unsere[nmr]?|\p{L}{4,})\s)/giu;
/** Une nouvelle, un texte, une question transmise : ce qui suit « und » en fait partie. */
const TEXT = /:\s|^(?:bitte\s+)?(?:sag|schreib|frag|schick|teil|richte|erinner|notier|merk|melde?|informier)\S*(?![\p{L}])/iu, BEDINGT = /\b(?:wenn|falls|sobald|ob|dass|weil|damit|bevor|nachdem|der\s+den|während|entweder|weder|zwischen)\b/iu;
/** « davon », « und wie lange », « was kostet das » : la deuxième moitié ne tient pas sans la première. */
const HAENGT = /\b(?:davon|dafür|damit|darin|daraus|dabei|dazu|darüber|jeweils|diese[rnms]?|beide[ns]?|zusammen|insgesamt)\b/iu;
const worte = (s) => txt(s).split(/\s+/u).filter(Boolean).length;

/** @returns `null` : une seule demande · sinon les deux phrases, chacune complète (la personne et le lieu dits d'abord reviennent dans la seconde). */
export function zweiBitten(roh, welt = null) {
  const q = txt(roh); if (q.length < 20 || q.length > 300 || BEDINGT.test(q)) return null; TRENNT.lastIndex = 0;
  for (const m of q.matchAll(TRENNT)) {
    const l = txt(q.slice(0, m.index)).replace(/[\s,;]+$/u, ""); let r = txt(q.slice(m.index + m[0].length)); if (worte(l) < 2 || worte(r) < 3 || /\d$/u.test(l) && /^\s*\./u.test(m[0])) continue;
    const fragt = NEU_FRAGE.test(r), tut = NEU_TU.test(r); if (!fragt && !tut) continue; if (tut && /^\S+\s+(?:mir\s+)?(?:das|dat|des|dit|es|ich|mal|ma|bis|gleich)(?=\s|$)/iu.test(r)) continue; if (HAENGT.test(r) || (TEXT.test(l) && (fragt || !tut))) return null;
    const links = NEU_FRAGE.test(l) || NEU_TU.test(l); if (!links && worte(l) < 3 && !/\bkrank\b/iu.test(l)) return null;
    const leute = welt && welt.ma && Array.isArray(welt.ma.stamm) ? welt.ma.stamm : maVon(welt), P = personenImSatz(l, leute).personen, R = personenImSatz(r, leute).personen, wer = P.length === 1 && !R.length ? P[0].name : null;
    if (/(?:^|\s)(?:ihm|ihr|ihn|ihnen|er|sie|der|em)(?=\s|$)/iu.test(r) && !R.length) { if (!wer) { if (/(?:^|\s)(?:ihm|ihr|ihn|ihnen|er)(?=\s|$)/iu.test(r)) return null; } else r = r.replace(/^(\S+\s+)(?:(?:ihm|ihn|er)(?=\s|$)|(?:der|sie|ihr|em)(?=\s+(?:ooch|auch|schon|scho|noch|no|denn|jetzt|mal|heute|morgen|am|wieder)\s))/iu, (_, v) => `${v}${wer}`); }
    if (/(?:^|\s)(?:dort|da)(?=\s|$|[,.?!])/iu.test(r)) { const W = welt && welt.ma && Array.isArray(welt.ma.weeks) ? { data: { weeks: welt.ma.weeks } } : welt, o = orteImSatz(l, W)[0]; if (o) r = r.replace(/(^|\s)(?:dort|da)(?=\s|$|[,.?!])/iu, (_, v) => `${v}in ${o}`); }
    return [l, r];
  }
  return null;
}
