// ============================================================
//  25.12.2026 · COORD (Chef, 17:02 : « quand je lui demande ce qui vient à nous le 27 décembre, il ouvre le plan au lieu de me répondre »).
//  « Was kommt am 27. Dezember auf uns zu? », in jeder Art gesagt, ist eine FRAGE nach einem Tag : Wily antwortet (Schichten je Baustelle, Posten
//  ohne Person, wer fehlt), er öffnet keinen Schirm. Der Leser dafür steht schon da (wissen/fragen/leser/ueberblick.js, « tageslage »).
//  Zweitens : « Sag mir mal, was / wer / wann … » ist dieselbe Frage ohne die Bitte davor. PUR.
// ============================================================
const MONATE = [["januar", "jänner", "jan", "janvier", "january"], ["februar", "feber", "feb", "février", "fevrier", "february"], ["märz", "maerz", "mrz", "mars", "march"], ["april", "apr", "avril"], ["mai", "may"], ["juni", "jun", "juin", "june"], ["juli", "jul", "juillet", "july"], ["august", "aug", "août", "aout"], ["september", "sept", "sep", "septembre"], ["oktober", "okt", "octobre", "october"], ["november", "nov", "novembre"], ["dezember", "dez", "décembre", "decembre", "december"]];
const MONAT = new Map(MONATE.flatMap((l, i) => l.map((m) => [m, i + 1]))), M = [...MONAT.keys()].sort((a, b) => b.length - a.length).join("|");
const EINER = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"];
const TAGWORT = new Map([["erste", 1], ["zweite", 2], ["dritte", 3], ["vierte", 4], ["fünfte", 5], ["sechste", 6], ["siebte", 7], ["siebente", 7], ["achte", 8], ["neunte", 9], ["zehnte", 10], ["elfte", 11], ["zwölfte", 12], ["dreizehnte", 13], ["vierzehnte", 14], ["fünfzehnte", 15], ["sechzehnte", 16], ["siebzehnte", 17], ["achtzehnte", 18], ["neunzehnte", 19], ["zwanzigste", 20], ["dreißigste", 30], ["dreissigste", 30], ["einunddreißigste", 31], ["einunddreissigste", 31], ...EINER.slice(1).map((e, i) => [`${e}undzwanzigste`, 21 + i])]);
const TW = [...TAGWORT.keys()].sort((a, b) => b.length - a.length).join("|");
const VOR = "(?:(?:am|den|der|dem|für den|für|vom|zum|an|le|on the|on|the|du)\\s+)*(?:(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)[ ,]+(?:(?:den|dem|der)\\s+)?)?", E = "(?![\\p{L}\\d])", A = "(?:^|[^\\p{L}\\d])";   // ohne Rückblick (« lookbehind ») : ältere iPhones kennen ihn nicht
const DATUM = [
  [new RegExp(`${A}${VOR}(erste[nr]?|zweite[nr]?|1\\.|2\\.)\\s*(?:weihnachts)?(?:feiertag|weihnachtstag)${E}`, "iu"), (m) => [/^(?:e|1)/iu.test(m[1]) ? 25 : 26, 12]],
  [new RegExp(`${A}${VOR}(\\d{1,2})\\s*\\.\\s*(\\d{1,2})\\s*\\.?\\s*(\\d{4}|\\d{2})?${E}`, "iu"), (m) => [+m[1], +m[2], m[3]]],
  [new RegExp(`${A}${VOR}(\\d{1,2})\\s*(?:\\.|te[nr]?|ste[nr]?|th|er)?\\s*(${M})\\.?(?:\\s+(\\d{4}))?${E}`, "iu"), (m) => [+m[1], MONAT.get(m[2].toLowerCase()), m[3]]],
  [new RegExp(`${A}${VOR}(${TW})[nr]?\\s+(${M})\\.?(?:\\s+(\\d{4}))?${E}`, "iu"), (m) => [TAGWORT.get(m[1].toLowerCase()), MONAT.get(m[2].toLowerCase()), m[3]]],
  [new RegExp(`${A}(?:an\\s+)?(?:heiligabend|weihnachten|silvester|neujahr)${E}`, "iu"), (m) => (/heilig/iu.test(m[0]) ? [24, 12] : /weihn/iu.test(m[0]) ? [25, 12] : /silv/iu.test(m[0]) ? [31, 12] : [1, 1])],
  [new RegExp(`${A}(?:am|den)\\s+(\\d{1,2})\\s*(?:\\.|ten|sten)${E}`, "iu"), (m) => [+m[1], 0]],
  [new RegExp(`${A}(?:am|den)\\s+(${TW})n${E}`, "iu"), (m) => [TAGWORT.get(m[1].toLowerCase()), 0]],
];
const ZEIT = new RegExp(`${A}(?:(?:am|an diesem|diesen|für|ab|in der|die|la|le|this|next|on)\\s+)*(?:übermorgen|uebermorgen|heute(?:\\s+(?:abend|nacht))?|morgen(?:\\s+früh)?|(?:(?:nächste[nmrs]?|naechste[nmrs]?|kommende[nmrs]?|diese[nmrs]?)\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|wochenende|woche)|demain|aujourd'hui|tomorrow|today)${E}`, "iu");
const FREMD = [[/^demain$/iu, "morgen"], [/^tomorrow$/iu, "morgen"], [/^(?:aujourd'hui|today)$/iu, "heute"], [/^uebermorgen$/iu, "übermorgen"], [/^morgen\s+früh$/iu, "morgen"], [/^heute\s+(?:abend|nacht)$/iu, "heute"]];
const zwei = (n) => String(n).padStart(2, "0");
const echt = (j, m, t) => { const d = new Date(Date.UTC(j, m - 1, t)); return d.getUTCMonth() === m - 1 && d.getUTCDate() === t; };

/** Der Tag im Satz und der Satz ohne ihn : { zeit : « am 27.12.2026 » | « morgen » …, rest }. Ohne Jahr : der nächste, außer er war vor weniger als zwei Monaten. */
export function tagImSatz(satz, jetzt = new Date()) {
  const s = String(satz || "").replace(/[’`]/gu, "'");
  const nt = /(?:^|\s)(?:(?:für|in)\s+)?(?:die|den)\s+(?:nächsten|kommenden)\s+(\d{1,2}|zwei|drei|vier|fünf|sechs|sieben|zehn)\s+tagen?(?![\p{L}])/iu.exec(s); if (nt) { const n = +nt[1] || { zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, zehn: 10 }[nt[1].toLowerCase()], d = (k) => { const x = new Date(Date.UTC(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + k)); return `${zwei(x.getUTCDate())}.${zwei(x.getUTCMonth() + 1)}.${x.getUTCFullYear()}`; }; if (n) return { zeit: `vom ${d(0)} bis ${d(n - 1)}`, rest: `${s.slice(0, nt.index)} ${s.slice(nt.index + nt[0].length)}` }; }   // « was steht für die nächsten drei Tage an »
  for (const [R, lesen] of DATUM) {
    const m = R.exec(s); if (!m) continue; let [t, mo, j] = lesen(m); if (!(t >= 1 && t <= 31) || mo > 12) continue;
    const J = jetzt.getFullYear(), jm = jetzt.getMonth() + 1; let jahr = j ? (+j < 100 ? 2000 + +j : +j) : J;
    if (!mo) { mo = t < jetzt.getDate() ? jm + 1 : jm; if (mo > 12) { mo = 1; jahr += 1; } } else if (!j) { const ab = (Date.UTC(J, mo - 1, t) - Date.UTC(J, jm - 1, jetzt.getDate())) / 864e5; if (ab < -60) jahr = J + 1; else if (ab > 300) jahr = J - 1; }
    if (!echt(jahr, mo, t)) continue;
    return { zeit: `am ${zwei(t)}.${zwei(mo)}.${jahr}`, rest: `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}` };
  }
  const m = ZEIT.exec(s); if (!m) return null; let z = m[0].replace(/^[^\p{L}\d]+/u, "").trim(); const kern = z.replace(/^(?:für|on|le|la)\s+/iu, ""); for (const [r, w] of FREMD) if (r.test(kern)) z = w;
  return { zeit: z.toLowerCase(), rest: `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}` };
}

const BITTE = /^(?:(?:hey|hallo|hi|ok|okay|so|du|na|also|und|bitte|wily|willy|willi|josan)[\s,!.:]+)*(?:(?:sag|sage|erzähl|erzähle|erklär|erkläre|verrat|verrate)\s+(?:mir|uns)(?:\s+(?:mal|bitte|kurz|doch|einfach|schnell|jetzt))*[\s,:]+|(?:kannst|könntest|kannste|würdest)\s+du\s+(?:mir|uns)(?:\s+(?:mal|bitte|kurz|schnell))*\s+sagen[\s,:]+|(?:weißt|weisst)\s+du(?:\s+(?:schon|vielleicht|zufällig))*[\s,:]+|ich\s+(?:will|möchte|würde\s+gern[e]?|wollte)(?:\s+(?:mal|gern[e]?|kurz))*\s+wissen[\s,:]+)?/iu;
const FRAGEWORT = /^(?:was|wer|wen|wem|wann|wo|wohin|wie|wieviel|wieviele|welche[rsnm]?|warum|wieso|ob)(?![\p{L}])/iu;
const FUELL = "(?:denn|so|alles|da|dann|eigentlich|noch|schon|bei uns|bei josan|in der firma|im betrieb|im plan|für uns|genau|jetzt|mal|bitte|hier)";
const KERN = [
  new RegExp(`^was\\s+(?:kommt|kommen|steht|stehen|liegt|ist|passiert|läuft|geht|haben wir|gibt es|gibt's|gibts|wartet|erwartet|erwarten)(?:\\s+(?:${FUELL}|uns|euch|mich|mir|auf mich zu|auf mich|zu mir|auf uns|auf euch|auf uns zu|auf euch zu|auf uns alle zu|zu uns|zu|an|los|ab|vor|bevor|geplant|dran|zu tun|vorhaben))*$`, "iu"),
  new RegExp(`^was(?:\\s+(?:${FUELL}|uns|auf uns|zu uns|wir|es|bei uns))*\\s+(?:zukommt|kommt|ansteht|losgeht|los ist|passiert|erwartet|wartet|geplant ist|vorhaben|vor haben|haben|gibt|zu tun ist|anliegt)$`, "iu"),
  new RegExp(`^wie\\s+(?:sieht|schaut)(?:['’]?s)?(?:\\s+(?:${FUELL}|es|bei uns|der tag|der|unser tag|die lage|der plan|unser plan|die woche|die planung))*\\s+aus(?:\\s+${FUELL})*$`, "iu"),
  /^wie\s+(?:der|es|der tag|die lage)?\s*(?:aussieht|ausschaut)$/iu,
  /^(?:wie\s+(?:ist|steht)\s+)?(?:die\s+)?(?:tageslage|lage)$/iu,
  /^(?:wie\s+(?:ist|steht|läuft)\s+(?:es\s+|denn\s+)*(?:um\s+)?(?:der|den|unser(?:en)?)\s+plan(?:\s+für)?|ist\s+(?:für\s+)?alles\s+(?:geklärt|klar|fertig|vorbereitet|bereit|gut)|ist\s+(?:für\s+)?(?:schon\s+)?alles\s+\p{L}+|sind\s+wir\s+(?:für\s+)?(?:schon\s+)?(?:gut\s+)?(?:aufgestellt|vorbereitet|bereit|fertig)|was\s+(?:kann|könnte)\s+(?:da\s+)?(?:schiefgehen|schief\s+gehen|passieren)|(?:gib|gebe?)\s+(?:mir|uns)\s+(?:bitte\s+|mal\s+)*(?:einen?\s+)?(?:überblick|übersicht|zusammenfassung)(?:\s+(?:über|für|von|zu))?)$/iu,   // S2 25.12
  /^qu'?\s?(?:est|es)[\s-]ce\s+qu(?:i|e|'?on|'?il)\s+(?:nous\s+attend|vient(?:\s+(?:à|vers|chez)\s+nous)?|arrive|nous\s+arrive|se\s+passe|est\s+prévu|y\s+a|a|on\s+a)(?:\s+(?:chez|pour|à)\s+nous)?$/iu,
  /^what(?:'s|\s+is|\s+do\s+we\s+have)?\s*(?:coming\s+up|coming|planned|going\s+on|up|happening|on)?(?:\s+for\s+us)?$/iu,
];
// ---- S2 25.12 (Z0 : 7 von 16 Fragen nach einem Tag trafen) : dieselbe Frage mit Gerede drumherum. Nicht der Satzbau zählt, sondern dass JEDES Wort zu « wer arbeitet an dem Tag » gehört.
const GEREDE = /^(?:(?:hey|hallo|hi|ok|okay|so|du|na|also|und|bitte|w[iy]l+(?:[iy]e?|ey)|josan|ja|ähm?|öhm?|hm+|alors|sag\s+mal|sagt\s+mal|hör\s+mal|pass\s+auf|eine?\s+frage|kurze\s+frage|(?:ich\s+)?(?:wollte|will|möchte|würde\s+gern[e]?|muss)(?:\s+(?:mal|nur|gern[e]?|kurz|noch|eben))*\s+(?:wissen|fragen)|mich\s+(?:würde\s+)?(?:(?:mal|auch|schon)\s+)*interessier(?:t|en)(?:\s+mal)?|ich\s+frage?\s+mich(?:\s+(?:grad|gerade))?|(?:kannst|könntest|kannste)\s+du\s+(?:(?:mal|kurz|bitte|eben|schnell|mir)\s+)*(?:schauen|gucken|nachsehen|nachschauen|gucken))(?![\p{L}])[\s,!.:]*)+/iu, LAUT = /(^|[\s,])(?:ähm?|öhm?|hm+|halt|ne|gell|nä|weißte)(?=$|[\s,?.!])/giu;
/** « also ich wollte wissen äh am ersten januar … » → « am ersten januar … » : ohne die Laute und die Anrede. */
export const ohneGerede = (satz) => { const s = String(satz == null ? "" : satz).trim(), r = s.replace(LAUT, "$1").trim().replace(GEREDE, "").replace(/\s+/gu, " ").trim(); return r.split(" ").length < 2 ? s : r; };
const RUND = new Set(`wer wen wem wo wie viele wieviele wieviel macht machen schafft schaffen läuft laufen steht stehen worden etwas zettel von was welcher welche welchen ist sind war waren haben hat hatten wir wird werden muss müssen muß soll sollen darf raus ran los dran draußen draussen arbeitet arbeiten arbeite gearbeitet jemand jemanden einer irgendwer irgendjemand leute alle alles man da dort denn eigentlich trotzdem überhaupt noch schon auf der den die dem das unser unsere unseren bei uns irgendwo irgendwas baustelle baustellen bau stelle stellen arbeit schicht schichten dienst einsatz einsätze eingeteilt eingeplant geplant im plan drin unterwegs zu oder und ja feiertag nacht nachts nachtschicht frühschicht frühschichten spätschicht spätschichten in an am für es gibt gab hier so firma betrieb personen kollegen jungs männer mann gerade jetzt mal bitte genau auch dann vor ort`.split(/\s+/u));
const UM_ARBEIT = /^(?:raus|ran|dran|los|draußen|draussen|arbeite[tn]?|gearbeitet|arbeit|schicht|schichten|dienst|einsatz|einsätze|eingeteilt|eingeplant|geplant|baustellen?|unterwegs|nacht|nachtschicht|frühschicht(?:en)?|spätschicht(?:en)?|plan|schaff(?:t|en)|läuft|laufen|zettel)$/iu, VORHER = new RegExp(`${A}(?:am\\s+)?(?:(?:letzte[nrms]?|vergangene[nrms]?|vorige[nrms]?)\\s+(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|vorgestern|gestern)${E}`, "iu"), LANG = /woche(?!nende)/iu, SCHICHTART = /^(?:früh|spät)schicht/u;
/** Wer an dem Tag dran ist, wo und wann : { zeit, nacht, einfach } oder null. `einfach` : ohne Gerede ist es « wer arbeitet … », das ein Leser schon gut kennt. */
export function tagWer(satz, jetzt = new Date()) {
  const roh = String(satz || "").trim(); if (!roh || roh.length > 200 || roh.startsWith("⇢")) return null; const s = ohneGerede(roh).replace(BITTE, ""), v = VORHER.exec(s);
  const t = v ? { zeit: v[0].replace(/^[^\p{L}]+/u, "").trim().toLowerCase(), rest: `${s.slice(0, v.index)} ${s.slice(v.index + v[0].length)}` } : tagImSatz(s, jetzt); if (!t || LANG.test(t.zeit)) return null;
  const t2 = v ? null : tagImSatz(t.rest, jetzt); if (t2 && /^am \d/u.test(t.zeit) && /^am \d/u.test(t2.zeit)) {   // « am 28. und am 29. Dezember » : beide Tage
    const iso = (z) => z.slice(3).split(".").reverse().join("-"), T = [t.zeit, t2.zeit].sort((a, b) => iso(a).localeCompare(iso(b))); if (Date.parse(iso(T[1])) - Date.parse(iso(T[0])) !== 864e5) return null; t.zeit = `vom ${T[0].slice(3)} bis ${T[1].slice(3)}`; t.rest = t2.rest; t.mehr = true; }
  const w = t.rest.toLowerCase().replace(/[^\p{L}\s]+/gu, " ").split(/\s+/u).filter(Boolean); if (!w.length || !w.every((x) => RUND.has(x)) || !(w.some((x) => UM_ARBEIT.test(x)) || (w.length === 1 && w[0] === "wer") || /^was machen wir(?: (?:da|denn|so|eigentlich))*$/u.test(w.join(" ")))) return null;
  if (/^gestern$/u.test(t.zeit) && !w.some((x) => /^(?:bau|baustellen?|stellen?)$/u.test(x) || /arbeit|schicht/u.test(x))) return null;   // « was war gestern los » : was passiert ist, nicht wer dran war
  return { zeit: t.zeit, ...(w.length === 1 ? { knapp: true } : {}), ...(t.mehr || w.some((x) => SCHICHTART.test(x)) ? { anders: true } : {}), ...(w.some((x) => /^früh/u.test(x)) ? { art: "frueh" } : w.some((x) => /^spät/u.test(x)) ? { art: "spaet" } : {}), ...(w.some((x) => /^(?:dran|unterwegs)$/u.test(x)) ? { anders: true } : {}), nacht: w.some((x) => /^nacht/u.test(x)), einfach: /^wer (?:arbeitet|arbeitete|war|ist)(?: (?:draußen|eingeteilt|eingeplant|dran|unterwegs|im einsatz|im plan))?$/u.test(w.filter((x) => !/^(?:denn|eigentlich|überhaupt|genau|mal|bitte|noch|alles|da|so)$/u.test(x)).join(" ")) };
}
/** Wer den Tag der ganzen Firma liest (dieselbe Liste wie gesprochenMehr.js) ; die anderen behalten ihre eigene Antwort. */
export const TAG_ROLLEN = Object.freeze(["teamleiter", "einsatzleiter", "chefin", "master", "qm", "projektmanager", "statistiker", "lnb", "verwaltung", "lohn"]);
/** Die Frage nach einem Tag, wie auch immer gesagt → { zeit } oder null. Ein Name, ein Ort, ein Ding im Satz : nicht diese Frage. */
export function tagesFrage(satz, jetzt = new Date()) {
  const roh = String(satz || "").trim(); if (!roh || roh.length > 200 || roh.startsWith("⇢")) return null;
  const s = roh.replace(BITTE, ""), t = tagImSatz(s, jetzt); if (!t) return null;
  const kern = t.rest.replace(/[?!.,;:]+/gu, " ").replace(/\s+/gu, " ").trim(); if (!KERN.some((k) => k.test(kern))) return null;
  if (/woche$/u.test(t.zeit) && /diese/u.test(t.zeit) && /^was\s+kommt$/iu.test(kern)) return null;   // « Was kommt diese Woche? » : die Vorschau des Zwillings, wie bisher
  return { zeit: t.zeit };
}
const VERB = /^(?:\p{Ll}+(?:t|en|e|st)|ist|sind|war|waren|hat|haben|kann|muss|soll|will|darf)$/u, KEIN_VERB = /^(?:heute|morgen|übermorgen|gerade|heuten|bitte|nicht|alle|leute|woche|zeit|ohne)$/iu;
/** « wer morgen arbeitet » → « wer arbeitet morgen », « wo ich morgen arbeite » → « wo arbeite ich morgen » : der Nebensatz wird die Frage, die jeder Leser kennt. */
function hauptsatz(r) {
  const w = r.replace(/[.!?\s]+$/u, "").split(/\s+/u), v = w.at(-1); if (w.length < 3 || !VERB.test(v) || KEIN_VERB.test(v) || /^ob$/iu.test(w[0])) return w.join(" ");
  let k = 1; if (/^wie$/iu.test(w[0]) && /^(?:viele?|lange|oft|weit|hoch|teuer|spät)$/iu.test(w[1])) k = 2; if (/^(?:welche[rsnm]?|wieviele?)$/iu.test(w[0]) || (k === 2 && /^viele?$/iu.test(w[1]))) while (k < w.length - 1 && k < 4) { k++; if (/^\p{Lu}/u.test(w[k - 1])) break; }
  if (k >= w.length - 1) return w.join(" "); if (VERB.test(w[k]) && !KEIN_VERB.test(w[k]) && !/^(?:die|eine?[nrms]?|unsere?[nrms]?|meine?[nrms]?|seine?[nrms]?)$/iu.test(w[k])) return w.join(" ");   // schon ein Hauptsatz
  return [...w.slice(0, k), v, ...w.slice(k, -1)].join(" ");
}
/** S5 25.12 : wer nur « Wily » sagt, bittet noch nicht, und wer sich verbessert (« oder nein, warte »), gehört zuerst der Selbstkorrektur (voll1224/selbstKorrektur.js). */
const KORRIGIERT = /(?:^|[\s,])(?:nein|nee|warte|quatsch|korrektur|vielmehr|ich\s+mein(?:e|te)?|mein\s+ich|besser\s+gesagt)(?![\p{L}])/iu;
/** « Sag mir mal, wer morgen fährt » → « Wer fährt morgen? » ; sonst null. */
export function ohneBitte(satz) {
  const s = String(satz || "").trim(), r = s.replace(BITTE, ""); if (!r || r === s || !/sag|erzähl|erklär|verrat|wei(?:ß|ss)t|wissen/iu.test(s.slice(0, s.length - r.length)) || KORRIGIERT.test(s) || !FRAGEWORT.test(r) || r.split(/\s+/u).length < 3) return null;
  let h = hauptsatz(r); if (/^ob\s/iu.test(r)) { const w = h.split(" ").slice(1), v = w.at(-1); if (w.length < 2 || !VERB.test(v) || KEIN_VERB.test(v)) return null; h = [v, ...w.slice(0, -1)].join(" "); } return `${h[0].toLocaleUpperCase("de")}${h.slice(1)}?`;
}

/** « ist am neunundzwanzigsten einer doppelt drin » → « ist am 29.12.2026 einer … » : der ausgesprochene Tag wird das Datum, das jeder Leser kennt. Ohne so ein Wort : der Satz selbst. */
export function tagAusgesprochen(satz, jetzt = new Date()) {
  const s = String(satz || ""), m = new RegExp(`(^|[^\\p{L}\\d])((?:am|den|zum|vom|bis zum|ab dem|seit dem)\\s+)(${TW})[nr](?:\\s+(${M}))?${E}`, "iu").exec(s); if (!m || /^(?:erste|zweite|dritte|vierte|fünfte)$/iu.test(m[3]) && !m[4]) return s;   // « am ersten » kann « zuerst » meinen
  const t = tagImSatz(`am ${m[3]}n${m[4] ? ` ${m[4]}` : ""}`, jetzt); return t ? `${s.slice(0, m.index)}${m[1]}${m[2]}${t.zeit.slice(3)}${s.slice(m.index + m[0].length)}` : s;
}
