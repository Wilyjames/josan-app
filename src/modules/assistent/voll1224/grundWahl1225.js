// Z2, 25.12.2026 — DER GRUND FEHLT : drei stehen als Knopf auf der Karte (fehltKnopf1225.js liest « Möglich »), jeder andere wird geschrieben oder gesagt.
// Die übrigen Zeilen tragen Namen, die nie als Antwort angeboten werden. PUR.
const FEST = /^(?:Nummer|Baustelle|Was|Woche|Kunde|Projekt|Zeitraum|Tag)$/u;
export const GRUND = Object.freeze({
  LN: ["Ohne Unterschrift", "Stunden falsch", "Unleserlich"], KEINER: ["Kunde hat abgesagt", "Feiertag", "Baustelle fiel aus"], WOHER: ["Laut Kunde", "Laut Teamleiter", "Laut Einsatzleitung"],
  DOK: ["Falsche Zeiten", "Falsche Baustelle", "Falscher Name"], ARCHIV: ["Doppelt angelegt", "Falsche Baustelle", "Nicht mehr nötig"], PRIO: ["Kunde wartet", "Rechnung wartet", "Hat Zeit"], RECHNUNG: ["Falsche Baustelle", "Falsche Woche", "Falsche Rechnung"], WEG: ["Baustelle fiel aus", "Dort wurde nicht gearbeitet", "Falsche Woche"],
});
export const grundWahl = (frage, zeilen, bsp, l) => ({ halt: `${frage} Welcher Grund? ${bsp}`, zeilen: [...(zeilen || []).map(([k, w]) => (FEST.test(k) ? [k, w] : /^(?:Rechnung|Leistungsnachweis)$/u.test(k) ? ["Nummer", w] : ["Baustelle", `${k}, ${w}`])), ["Möglich", l.join(" · ")]] });
