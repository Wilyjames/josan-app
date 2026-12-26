// WILY · IST DAS EINE FRAGE ? (Z1, 26.12.2026) — drei Fälle, in denen « wer », « was » oder ein allgemeinerer Leser einen Auftrag von Fuhrpark, Kraftstoff oder Material wegnahm. PUR.
/** « Kannst du für den Kleinwagen 8 die Reparatur anmelden, die muss noch wer genehmigen » : « wer » heißt hier « jemand ». */
export const bittetNur = (q) => /^(?:kannst|könntest|würdest)\s+du\s/iu.test(q) && !/\?\s*$|(?:^|\s)(?:sagen|zeigen|sehen|schauen|nachsehen|erklären|prüfen|wissen|verraten|rausfinden)(?!\p{L})/iu.test(q);
/** « Was Linus da eingereicht hat, übernehmen wir nicht » : das ist entschieden, nicht gefragt. */
export const wirNicht = (q) => /^was\s[^,?]+,\s(?:.*\s)?(?:übernehmen|zahlen|bezahlen|nehmen|erstatten|akzeptieren)\s+wir\s+(?:so\s+)?(?:nicht|nich|net|ned)(?!\p{L})/iu.test(q);
const BEDARF = /^(?:Bedarf|Welcher Artikel)/u, AN = /(?:^|[\s,])(?:forder|frag)\p{L}*\s(?:(?!(?:bei|ob|nach|wer|wann|wie)\s)[^,.])*?(?:an|o)(?=[\s,.!]|$)/iu, LAGER = /(?:^|\s)lager\s+soll\s|^(?:sag|gib|meld|schreib)\p{L}*\s+(?:(?:im|dem|ans|ins|an\s+das|bitte|mal)\s+)*lager(?!\p{L})/iu;
/** Wily hat schon die richtige Rückfrage : das Material fehlt (« fordere vier Helme an », « sag im Lager, mein Team braucht … ») oder die Miete läuft weiter (« Mietklo Testdorf verlängern » verlängerte die Baustelle). */
export const anfragt = (q, w) => (w.kopf === "Meldung zum Material erledigen" || /^Beleg von .+: Betrag falsch$/u.test(w.kopf || "") ? true : w.kopf === "Mietmaterial" ? /verläng|länger|bleib/iu.test(q) : BEDARF.test(w.kopf || "") && (AN.test(q) || LAGER.test(q)));
