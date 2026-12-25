// ============================================================
//  WAS WAR, WIRD NICHT NEU EINGETRAGEN (S1, 25.12.2026, Prüfung von Z0). PUR. Zwei Karten, deren « Ja » etwas anderes tat als gemeint :
//  1 · « das war falsch mit Enno, der war nicht krank, der hatte frei am Montag » trug eine neue Abwesenheit für den NÄCHSTEN Montag ein. Gemeint ist die alte Krankmeldung, der Tag ist vorbei.
//  2 · « schieb die Besprechung mit Alba von Montag auf Mittwoch » nahm Alba aus dem Wochenplan ; « sag die Besprechung ab » schrieb Linus « Am Montag ab. ». Eine Besprechung steht in keinem Wochenplan.
// ============================================================
import { txt, maVon, tagLesen, TAGWORT } from "../handelnBueroHilfe.js"; import { anzeigeTag, berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const WOTAG = /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)$/iu;
const NICHT_KRANK = /(?:^|\P{L})(?:war|ist|waren)(?=\s)[^,.;]{0,40}?\s(?:gar\s+|doch\s+|überhaupt\s+)*nicht\s+(?:krank|abwesend|weg)(?!\p{L})|(?:krankmeldung|abwesenheit)\s[^,.;]{0,40}?(?:war|ist)\s+(?:falsch|ein\s+(?:fehler|versehen))/iu;
const WER_FRAGT = /\?\s*$|^\s*(?:wer|warum|wieso|wann|welche[rsn]?|wie|ob|war|ist|stimmt)(?!\p{L})/iu;
const TREFF = "(?:team|bau|dienst|projekt|mitarbeiter|personal)?(?:bes(?:ch)?prechung|gespräch|sitzung)|meeting|jour\\s*fixe", T_DA = new RegExp(`(?:^|\\P{L})(${TREFF})(?!\\p{L})`, "iu");
const RUECKT = /(?:^|\s)(?:verschieb|verleg|schieb|rück)\p{L}*/iu, SAGT_AB = /^(?:bitte\s+)?(?:sag|sage)\s[^:]*\sab[.!]?$|(?:^|\s)(?:absagen|abblasen|canceln|streich\p{L}*)(?!\p{L})/iu;
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : ""), chip = (text, frage = text) => ({ text, frage });
const personIm = (q, welt) => { const flach = ` ${q.toLowerCase().replace(/[^\p{L}\d-]+/gu, " ")} `, l = maVon(welt).map((m) => txt(m && m.name)).filter(Boolean), da = l.filter((n) => flach.includes(` ${n.toLowerCase()} `)), rest = da.length ? da : l.filter((n) => n.toLowerCase().split(/\s+/u).some((w) => w.length > 2 && flach.includes(` ${w} `))); return [...new Set(rest)]; };
const tageIm = (q) => [...q.matchAll(new RegExp(`(?:^|\\s)(gestern|vorgestern|${TAGWORT}|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?)`, "giu"))].map((m) => m[1].trim());

/** « am Montag » in einem Satz über gestern : der letzte Montag, nie der nächste. */
export function letzterTag(wort, jetzt) {
  const w = txt(wort).toLowerCase(), heute = berlinTag(jetzt); if (w === "gestern") return berlinTagPlus(heute, -1); if (w === "vorgestern") return berlinTagPlus(heute, -2);
  let iso = tagLesen(w, jetzt); if (!iso) return null; if (WOTAG.test(w)) while (iso > heute) iso = berlinTagPlus(iso, -7); return iso <= heute ? iso : null;
}
/** → null · { kopf, frage, chips } */
export function geradeRuecken(roh, { welt = null, jetzt = new Date() } = {}) {
  const q = txt(roh); if (!q || q.length > 220 || /:\s/u.test(q) || WER_FRAGT.test(q)) return null;
  if (NICHT_KRANK.test(q)) {
    const P = personIm(q, welt), tage = tageIm(q), iso = tage.length ? letzterTag(tage.at(-1), jetzt) : null, frei = /(?:^|\s)(?:hatte|hat)\s[^,.;]*\s?frei(?!\p{L})|(?:^|\s)frei\s+gehabt/iu.test(q);
    if (P.length !== 1) return P.length ? { kopf: "Mehrere Personen passen.", frage: "Wen meinst du?", chips: P.slice(0, 5).map((n) => chip(n, `${n} war nicht krank${iso ? `, am ${anzeigeTag(iso)}` : ""}`)) } : null;
    if (!iso) return { kopf: `${P[0]} war nicht krank.`, frage: "Welcher Tag war falsch eingetragen?", chips: [0, -1, -2, -3].map((n) => berlinTagPlus(berlinTag(jetzt), n)).map((t) => chip(anzeigeTag(t), `${P[0]} war am ${anzeigeTag(t)} nicht krank`)) };
    return { kopf: `${P[0]} war am ${anzeigeTag(iso)} nicht krank${frei ? ", sondern hatte frei" : ""}.`, mehr: ["Ich trage dafür keine neue Abwesenheit ein. Es ist nichts geändert."], frage: "Soll ich die alte Meldung stornieren?", chips: [chip("Ja, stornieren", `Storniere die Abwesenheit von ${P[0]} am ${anzeigeTag(iso)}`), chip("Abwesenheiten ansehen", `Wann war ${P[0]} krank?`)] };
  }
  const t = T_DA.exec(q); if (!t || /kunden?|auftraggeber|werkstatt/iu.test(q)) return null; const rueckt = RUECKT.test(q), ab = !rueckt && SAGT_AB.test(q); if (!rueckt && !ab) return null;
  const P = personIm(q, welt), T = tageIm(q).map((w) => tagLesen(w, jetzt)), was = gross(t[1].toLowerCase().replace("beschpr", "bespr")), neu = rueckt ? T.at(-1) : null, alt = rueckt ? (T.length > 1 ? T[0] : null) : T[0] || null, mit = P.length ? ` mit ${P.join(" und ")}` : "";
  const an = P.length === 1 ? P[0] : "", text = ab ? `Die ${was}${alt ? ` am ${anzeigeTag(alt)}` : ""} fällt aus.` : `Die ${was}${alt ? ` vom ${anzeigeTag(alt)}` : ""} ist verschoben${neu ? ` auf ${anzeigeTag(neu)}` : ""}.`, satz = /gespräch|meeting|jour/iu.test(was) ? text.replace(/^Die/u, "Das").replace(/^Das (?=Jour)/u, "Der ") : text;
  const chips = [...(an ? [chip(`${an.split(" ")[0]} Bescheid geben`, `Schick ${an} eine Nachricht: ${satz}`)] : []), ...(neu ? [chip("Aufgabe verschieben", `Verschieb die Aufgabe „${was}${mit}“ auf ${anzeigeTag(neu)}`), chip("Neue Aufgabe", `Weise der Geschäftsführung eine Aufgabe zu: ${was}${mit}, bis ${anzeigeTag(neu)}`)] : []), chip("Aufgaben ansehen", "Welche Aufgaben habe ich?")];
  return { kopf: `${was}${mit}: Einen Termin dafür führt die App nicht.`, mehr: ["Am Wochenplan ändere ich nichts."], frage: "Was soll ich tun?", chips };
}
