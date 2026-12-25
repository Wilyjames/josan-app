// Z0, 25.12.2026 (Prüfung 282 neue Sätze : im Profil Leistungsnachweise 3 von 30 richtig) — « NACHWEIS », « ZETTEL », « LNS » IM MUND DER LN-ABTEILUNG SIND LEISTUNGSNACHWEISE.
// « fordere die nachweise für testdorf kw 51 an » ging an die Verwaltung (Ausweise), « bereite die nachweise für nächste woche vor » an den Lohn. Dieselbe Form wie klartextVier1225.js : [trifft?, Satz, vor dem Geste]. PUR.
const FREMD = /\b(?:sipo|g\s?\d{2}|führerschein|ausweis|schulung|sakra|unterweisung|erste[-\s]hilfe|einkommen|verdienst|kontroll|bogen|tank|beleg|rechnung|scan|datei|foto|paket|korrektur|unterschr\p{L}*)/iu;
const DAS = "(?:leistungs)?nachweis(?:e[ns]?|s)?|lnw?s?|(?:stunden)?zettel[ns]?", LN = new RegExp(`(?:^|[^\\p{L}-])(?:${DAS})(?![\\p{L}-])`, "iu"), EIGEN = /(?:^|[^\p{L}-])(?:leistungsnachweis\p{L}*|lnw?s?)(?![\p{L}-])/iu;
/** Ein Leistungsnachweis : das ganze Wort überall, das kurze nur bei der Abteilung, die nur diese kennt. */
const meint = (x) => (EIGEN.test(x.s) || (x.drole === "lnb" && LN.test(x.s))) && !FREMD.test(x.s);
const kw = (x) => { const m = /\bkw\s*(\d{1,2})\b/iu.exec(x.s); return m ? ` der KW ${m[1]}` : /\bletzte\p{L}*\s+woche|\bvorwoche/iu.test(x.s) ? " für letzte Woche" : /\bnächste\p{L}*\s+woche/iu.test(x.s) ? " für nächste Woche" : /\bdiese\p{L}*\s+woche/iu.test(x.s) ? " für diese Woche" : ""; };
const ort = (x) => (x.O.length === 1 ? ` für ${x.O[0]}` : "");
export const LN_KLAR = [
  // « brauchts keinen », « fällt aus » : die Ausnahme, mit Ort, Tag und Grund
  [/(?:^|[^\p{L}])(?:kein\p{L}*|ohne)\s+(?:ln|leistungsnachweis|nachweis)(?!\p{L})/iu, (x) => { if (x.O.length !== 1 || !x.tag || !meint(x) || /\b(?:warum|fehlt|schuld\p{L}*|kommt)\b/iu.test(x.s)) return null; const g = /\b(?:fiel\s+aus|ausgefallen|fällt\s+aus|abgesagt)\b/iu.test(x.s) ? "Schicht ausgefallen" : (/\b(?:weil|wegen|denn)\s+(.{4,})$/iu.exec(x.s) || [])[1]; return `Für ${x.O[0]} am ${x.tag} kommt kein Leistungsnachweis${g ? `: ${g}` : ""}`; }, true],
  // « aus versehen genehmigt, mach das okay weg »
  [/\b(?:versehen|versehentlich|falsch|zu\s+früh)\b.*\b(?:genehmigt|freigegeben|angenommen|abgehakt|ok)\b|\b(?:okay|ok|freigabe|haken)\b.*\b(?:weg|zurück|raus)\b/iu, (x) => (x.drole === "lnb" && x.O.length === 1 && !x.P.length && !FREMD.test(x.s) && !/\b(?:nicht|kein\p{L}*)\b/iu.test(x.s) ? `Nimm die Freigabe des Leistungsnachweises von ${x.O[0]}${x.vergangen ? ` vom ${x.vergangen}` : ""} zurück` : null), true],
  // anfordern, anmahnen, erinnern
  [/^(?:bitte\s+)?(?:fordere?|forder|mahn|erinner|hol)\p{L}*\s|\b(?:anfordern|anmahnen|erinnern|mahnen)\b/iu, (x) => (meint(x) && !/\bmich\b|\bnicht\s+(?:an|er)/iu.test(x.s) && !/:\s/u.test(x.s) && (x.drole === "lnb" || /\b(?:schuld\p{L}*|fehl\p{L}*|offen\p{L}*|alle)\b/iu.test(x.s)) && !(x.P.length > 1) ? `Mahne die fehlenden Leistungsnachweise${ort(x)}${kw(x)}${x.P.length ? ` von ${x.P[0]}` : ""} an` : null), true],
  // vorbereiten, anlegen
  [/^(?:bitte\s+)?(?:bereite?|mach|leg|erstell)\p{L}*\s.*(?:\bvor|\bfertig|\ban|\bbereit)\b/iu, (x) => (x.drole === "lnb" && meint(x) && !x.P.length && !x.d.some((t) => t.split(".").reverse().join("-") < x.heute) && !/\bleistungsnachweise\b/iu.test(x.s) ? `Bereite ${x.O.length || /\b(?:für|von)\s+(?:de[nr]\s+)?kunden?\b/iu.test(x.s) ? "die" : "alle"} Leistungsnachweise${kw(x) || woche(x)}${ort(x)} vor` : null), true],
  // « dario sagt, er hat's am sonntag abgeschickt, sehe ich aber nicht »
  [/\b(?:abgeschickt|hochgeladen|eingereicht|abgegeben)\b.*\b(?:seh\p{L}*|find\p{L}*|schau|guck|prüf\p{L}*)\b/iu, (x) => (x.drole === "lnb" && x.P.length === 1 && x.vergangen && !FREMD.test(x.s) ? `Welche Leistungsnachweise sind von ${x.P[0]} vom ${x.vergangen}?` : null), true],
  // « auf wen seine unterschrift warten wir bei A-9001 »
  [/\bunterschrift\p{L}*\b.*\bwart\p{L}*|\bwart\p{L}*\b.*\bunterschrift\p{L}*/iu, (x) => (x.drole === "lnb" && !x.P.length ? `Welche Leistungsnachweise warten auf die Unterschrift des Kunden${x.O.length === 1 ? ` in ${x.O[0]}` : ""}?` : null), true],
  // « bruno ist seit heute krank, trag ein bis sonntag »
  [/\bkrank\p{L}*\b[^,]*,?\s+(?:und\s+)?(?:trag|mach|schreib|meld)\p{L}*\s+(?:(?:es|ihn|sie|das)\s+)?(?:ein\s+)?bis\b/iu, (x) => (x.P.length === 1 && x.letzterTag && !/\b(?:ab|vom|von)\s|\bseit\s+(?!heute)|\b(?:nicht|gesund|kind)\b/iu.test(x.s) ? `Melde ${x.P[0]} krank bis ${x.letzterTag}` : null), true],
  // Treffpunkt einer Person ; « arvid behauptet, er hätte letzte woche 48 stunden, was haben wir da stehen »
  [/\btreffpunkt\b/iu, (x) => { const e = x.P.length === 1 && !x.O.length && /\bist\s+(?:ab\s+)?(?:jetzt|ab\s+sofort|heute|morgen|neu)\s+(?:(?:der|die|das|am|beim|an\s+der|in\s+der)\s+)?([\p{L}-]{4,}(?:\s+\p{Lu}[\p{L}-]+)?)/iu.exec(x.s.replace(/,?\s*(?:und\s+)?(?:nicht\s+(?:mehr\s+)?|statt\s+).*$/iu, "")); if (e) return `Ändere den Treffpunkt von ${x.P[0]} ${/\bmorgen\b/iu.test(x.s) ? "morgen" : "heute"} auf ${e[1][0].toUpperCase() + e[1].slice(1)}`; return null; }, true],
  [/\b(?:behauptet|sagt|meint)\b.*\bstunden\b.*\bwas\s+(?:haben|hat|steht|stehen|hatte)\b/iu, (x) => (x.P.length === 1 && /\bletzten?\s+woche\b|\bgestern\b/iu.test(x.s) ? `Wie viele Stunden hatte ${x.P[0]} ${/\bgestern\b/iu.test(x.s) ? "gestern" : "letzte Woche"}?` : null), true],
  // der eigene Urlaub mit beiden Tagen, in jedem Profil : « ich brauch mal urlaub vom vierten bis achten januar »
  [/^(?!.*\b(?:genehmig|ablehn|zurück|stornier|trag|eintrag)\p{L}*)(?=.*\burlaub\b)(?=.*\b(?:ich|mir)\b)/iu, (x) => (x.d.length === 2 && !x.P.length && !/\b(?:wer|wann|hab\p{L}*\s+ich|falsch|nicht)\b/iu.test(x.s) ? `Ich möchte Urlaub vom ${x.d[0]} bis ${x.d[1]}` : null), true],
  // « bemerkung rein bei modellingen gestern, zwei stunden warten wegen verspätung »
  [/\bbemerkung\b/iu, (x) => { const m = /^(?:bitte\s+)?(?:(?:schreib|trag|setz|mach)\p{L}*\s+)?(?:(?:als|die|eine|ne)\s+)?bemerkung\b[^,:]*[,:]\s*(.{4,})$/iu.exec(x.s); return x.drole === "lnb" && m && x.O.length === 1 && x.vergangen && !/\b(?:raus|weg|lösch\p{L}*|entfern\p{L}*)(?!\p{L})/iu.test(x.s) ? `Setz im Leistungsnachweis ${x.O[0]} vom ${x.vergangen} die Bemerkung auf ${m[1][0].toUpperCase()}${m[1].slice(1).trim()}` : null; }, true],
  // Lohn : « schreib dem arvid für gestern achteinhalb stunden ein » ist eine Zeit, keine Nachricht
  [/^(?:bitte\s+)?(?:schreib|trag|setz|buch|notier)\p{L}*\b.*\bstunden\b.*\b(?:ein|rein|hinein|auf|nach)\s*$/iu, (x) => { const m = /(?:^|\s)(\d{1,2}(?:[.,]\d{1,2})?|(?:andert|ein|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)einhalb|anderthalb)\s*stunden\b/iu.exec(x.s); if (!m || x.P.length !== 1 || !x.vergangen || !/^(?:lohn|lnb|einsatzleiter|chefin|master|verwaltung)$/u.test(x.drole || "") || /\b(?:urlaub|bagger|miete|pause|minus|weniger|abzug)\p{L}*/iu.test(x.s)) return null; const h = HALB[m[1].toLowerCase()] || m[1].replace(".", ","); return `Korrigiere die Arbeitszeit von ${x.P[0]} am ${x.vergangen}: ${h} Stunden`; }, true],
  // Zeitraum
  [/\bzeitraum\b.*(?:\b|\B(?=[äöüÄÖÜ]))(?:festlegen|setzen|übernehmen|eintragen)\b/iu, (x) => { if (x.drole !== "lnb" || x.O.length !== 1 || /\b(?:gehört|häng)\b/iu.test(x.s)) return null; const T = tage(x); return T ? `Übernimm den Leistungszeitraum für ${x.O[0]} vom ${T[0]} bis ${T[1]}` : null; }, true],
  [/\bzeitraum\b.*\bgehört\s+(?:zu|nach|auf)\b/iu, (x) => (x.drole === "lnb" && x.reihe.length === 2 ? `Häng den Leistungszeitraum von ${x.reihe[0]} auf ${x.reihe[1]} um` : null), true],
];
const HALB = { anderthalb: "1,5", eineinhalb: "1,5", zweieinhalb: "2,5", dreieinhalb: "3,5", viereinhalb: "4,5", fünfeinhalb: "5,5", sechseinhalb: "6,5", siebeneinhalb: "7,5", achteinhalb: "8,5", neuneinhalb: "9,5", zehneinhalb: "10,5", elfeinhalb: "11,5" };
const TAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"];
/** « montag bis freitag » eines Nachweises : die Tage, die schon waren oder laufen, also die Woche von heute. */
function tage(x) {
  if (x.d.length === 2) return x.d; const m = new RegExp(`(?:^|\\s)(${TAGE.join("|")})\\s+bis\\s+(${TAGE.join("|")})(?!\\p{L})`, "iu").exec(x.s); if (!m) return null; const h = new Date(`${x.heute}T12:00:00Z`), wt = (h.getUTCDay() + 6) % 7, am = (n) => x.de(new Date(h.getTime() + (n - wt - (/\bletzte/iu.test(x.s) ? 7 : 0)) * 864e5).toISOString().slice(0, 10)), a = TAGE.indexOf(m[1].toLowerCase()), b = TAGE.indexOf(m[2].toLowerCase()); return a <= b ? [am(a), am(b)] : null;
}
/** Zum Vorbereiten zählt die Woche des nächsten genannten Tages. */
const woche = (x) => { const iso = x.tag && x.tag.split(".").reverse().join("-"); if (!iso) return ""; const t = new Date(`${iso}T12:00:00Z`), d = new Date(t.getTime() + (3 - ((t.getUTCDay() + 6) % 7)) * 864e5), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 4)); return ` der KW ${1 + Math.round(((d - j) / 864e5 - 3 + ((j.getUTCDay() + 6) % 7)) / 7)}`; };

/** Fragen, Form wie FRAGEN in klartextMehr1225.js. */
export const LN_FRAGEN = [
  // Z0 25.12 (176 neue Sätze) : eingegangen, zweimal da, wer am meisten schuldet, warum zurück, wer war da und hat nicht abgegeben
  [/\b(?:rein\s?gekomm\p{L}*|rein\s?jekomm\p{L}*|eingegangen|eingang|angekommen|rin\s?jekomm\p{L}*)\b/iu, (x) => (meint(x) && !x.P.length ? `Welche Leistungsnachweise sind ${/\bheute\b/iu.test(x.s) ? "heute" : x.vorbei ? `am ${x.vorbei}` : "diese Woche"} eingegangen?` : null)],
  [/\b(?:doppelt\p{L}*|zweimal|zwei\s+mal?|zwee\s+ma)\b/iu, (x) => (meint(x) && x.O.length === 1 && x.vorbei && !/\b(?:lösch|weg|raus|entfern)\p{L}*/iu.test(x.s) ? `Welche Leistungsnachweise sind für ${x.O[0]} vom ${x.vorbei}?` : null)],
  [LN, (x) => (meint(x) && !x.P.length && !x.O.length && /^(?:und\s+)?wer\b/iu.test(x.s) && /\b(?:meisten|häufigsten|ständig|immer|dauernd|oft)\b/iu.test(x.s) && /\b(?:verg\p{L}*|fehl\p{L}*|schuld\p{L}*|schlamp\p{L}*|spät\p{L}*)\b/iu.test(x.s) ? "Wer schuldet mir noch einen Leistungsnachweis?" : null)],
  [/\b(?:warum|wieso|weshalb)\b.*\b(?:zurück\s?(?:gegangen|jejang\p{L}*|gekommen|gegeben)?|abgelehnt|zurückgewiesen)\b/iu, (x) => (x.drole === "lnb" && x.P.length === 1 && !/\b(?:urlaub|antrag|vorschuss|beleg|geld)\b/iu.test(x.s) ? `Warum wurde der Leistungsnachweis von ${x.P[0]} abgelehnt?` : null)],
  [/^wer\s+war\b/iu, (x) => (x.drole === "lnb" && x.O.length === 1 && x.vorbei && /\b(?:abgegeben|eingereicht|geschickt|abjegeben)\b/iu.test(x.s) ? `Wer war am ${x.vorbei} in ${x.O[0]} und welche Leistungsnachweise fehlen für ${x.O[0]} am ${x.vorbei}?` : null)],
  [/\bwo\b.*\bmeine?\s+(?:lns?|leistungsnachweise?|nachweise?)(?!\p{L})/iu, (x) => (x.drole === "lnb" ? "Welche Leistungsnachweise muss ich prüfen?" : null)],
  [/\b(?:gegenprüfen|gegenchecken|zur\s+(?:kontrolle|prüfung)|zum\s+(?:prüfen|kontrollieren))\b/iu, (x) => (x.drole === "lnb" && !x.P.length && !/\b(?:rechnung|kunde\p{L}*|auto|wagen)\b/iu.test(x.s) ? "Welche Leistungsnachweise muss ich prüfen?" : null)],
  [/\bbaustelle\p{L}*\b.*\bnachweis\p{L}*\b.*\b(?:hinterher|zurück|rückstand|offen\p{L}*|fehlen)\b/iu, (x) => (/\b(?:meisten?|schlimmsten|stärksten)\b/iu.test(x.s) ? "Welche Baustelle hat die meisten offenen LN?" : null)],
  [LN, (x) => (x.drole === "lnb" && x.P.length === 1 && !FREMD.test(x.s.replace(/unterschr\p{L}*/giu, "")) && /\b(?:hochgeladen|eingereicht|geschickt|abgeschickt|abgegeben|da|zeig\p{L}*|schon)\b/iu.test(x.s) && !/(?:\b|\B(?=[äöüÄÖÜ]))(?:geändert|funktion|pause|falsch\p{L}*|änder\p{L}*)\b/iu.test(x.s) ? (x.vorbei ? `Welche Leistungsnachweise sind von ${x.P[0]} vom ${x.vorbei}?` : `Hat ${x.P[0]} seinen Leistungsnachweis abgegeben?`) : null)],
  [/\b(?:warum|wieso|weshalb)\b.*\bln\S*\s.*\b(?:nicht\s+(?:anerkannt|angenommen|akzeptiert)|abgelehnt|zurück)\b/iu, () => "Welche Leistungsnachweise sind abgelehnt und warum?"],
];
