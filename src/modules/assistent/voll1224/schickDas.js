// Z0 24.12 (V5 §8.4, « Schick das an <Abteilung> ») : « das » est ce que Wily vient de répondre. La phrase devient l'ordre que Wily sait déjà
// préparer (« Frag die … : … »), avec sa carte, son droit et son « Ja ». Rien n'est écrit ici ; sans réponse avant, Wily demande quoi envoyer.
import { txt, abteilungIm } from "../handelnBueroHilfe.js";

const RE = /^(?:bitte\s+)?(?:schick\S*|send\S*|leite\S*|gib|übergib|reich\S*)\s+(?:das|dies|dieses|es|(?:die|diese)\s+(?:sache|aufgabe)|(?:den|diesen)\s+(?:fall|vorgang|punkt|staffelstab))\s+(?:bitte\s+)?(?:an\s+(?:(?:die|den|das)\s+)?|(?:der|dem)\s+)(\S+(?:\s+\S+)?)(?:\s+weiter)?[.!]*$/iu;   // « an … » ou le datif : « Gib das Material … » n'est pas un envoi
/** Le mot que « Frag die … » relit pour chaque service. */
export const WORT = Object.freeze({ lohn: "Lohnbuchhaltung", verwaltung: "Verwaltung", einsatzleiter: "Einsatzleitung", fuhrpark: "Fuhrpark", kraftstoff: "Kraftstoffabteilung", material: "Materialwirtschaft", lnb: "LN-Abteilung",
  projektmanager: "Projektmanagement", unterkunft: "Unterkunftsabteilung", fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement", statistiker: "Statistik", teamleiter: "Teamleitung", chefin: "Geschäftsführung" });

/** `null` : une autre phrase. `{ satz }` : l'ordre à préparer. `{ frage }` : il n'y a rien à envoyer, ou c'est le propre service. */
export function schickDas(q, faden, kontext, gesagt) {
  const m = RE.exec(txt(q)); const an = m ? abteilungIm(m[1]) : null; if (!an || !WORT[an]) return null;
  if (kontext && an === kontext.drole) return { frage: "Das ist dein eigenes Profil. An welche andere Abteilung soll es gehen?" };
  const davor = [...(faden || [])].reverse().find((x) => x && (x.f || x.befehl)), das = davor ? txt(gesagt(davor)).replace(/\s*Soll ich (?:das machen|fragen)\?\s*$/u, "").replace(/\s+/gu, " ").slice(0, 300) : "";
  if (!das) return { frage: `Was soll ich an ${WORT[an]} schicken? Zum Beispiel: Frag die ${WORT[an]}: Sind alle Zeiten der KW 51 da?` };
  return { satz: `Frag die ${WORT[an]}: Zur Kenntnis: ${das}` };
}

// « Sag mir jeden Montag die offenen Posten » : le Dauerauftrag dit sans « : » et sans heure. Il devient la phrase que Wily sait déjà poser
// (« Jeden Montag um 8 Uhr: Zeig mir … ») ; sans heure dite, 8 Uhr, et la carte la montre avant le « Ja ».
const DAUER = /^(?:bitte\s+)?(?:sag|zeig|nenn|schick|gib)\S*\s+mir\s+(?:bitte\s+)?(jeden\s+(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|tag|morgen|abend)|täglich|montags|dienstags|mittwochs|donnerstags|freitags|samstags|sonntags)(?:\s+um\s+(\d{1,2}(?::\d{2})?)\s*(?:uhr)?)?\s+(.+?)[.!]*$/iu;
// Z0 24.12 : deux phrases courtes que personne ne prenait. « Lehn das ab, weil … » : Wily demande quoi ; « Erinnere die 4 an die Bestätigung » :
// « die 4 » sont ceux qui n'ont pas confirmé, la phrase devient celle que Wily sait déjà préparer.
const LEHN = /^(?:bitte\s+)?lehn\S*\s+(?:das|es|dies|die|den)\s+ab\b[\s,:]*(?:weil\s+|grund:?\s*)?(.*?)[.!]*$/iu;
const DIE_N = /^(?:bitte\s+)?erinner\S*\s+(?:die|alle)\s+(?:\d{1,3}|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+(?:(?:leute|personen|mitarbeiter|kollegen)\s+)?an\s+(?:die|ihre)\s+bestätigung(?:en)?[.!]*$/iu;
// S5 24.12 (die 60 häufigen Sätze) : Alltagsworte des Büros, die einen Satz meinen, den Wily schon beantwortet. Links der ganze Satz, rechts die Frage. `?` und Punkt zählen nicht.
const EIN = new RegExp(`^(?:bitte\\s+)?(?:setz|teil)\\S*\\s+(.*(?:heute|morgen|\\p{L}+tag|\\d{1,2}\\.\\d{1,2}\\.).*\\s(?:in|auf|bei|nach)\\s.+|.*\\s(?:in|auf|bei|nach)\\s.+(?:heute|morgen|\\p{L}+tag|\\d{1,2}\\.\\d{1,2}\\.).*)\\s+ein$`, "iu");   // « Setz Max morgen in Kandel ein » = « Plane … ein »
const WOCHE = "(diese|nächste|kommende|letzte|vorige)", ALLTAG = [
  [new RegExp(`^(?:ist|sind|wird)\\s+(?:die\\s+|der\\s+plan\\s+(?:für\\s+)?(?:die\\s+)?)?${WOCHE}\\s+woche\\s+(?:schon\\s+|noch\\s+)?(?:voll|alles|komplett|ganz|vollständig|gut|alle\\s+posten)?\\s*besetzt$`, "iu"), (m) => `Sind ${m[1].toLowerCase()} Woche noch Posten offen?`],
  [new RegExp(`^(?:was|wie\\s?viel)\\s+kostet\\s+(?:uns\\s+)?(?:die|${WOCHE})\\s+woche$`, "iu"), (m) => `Was haben wir ${(m[1] || "diese").toLowerCase()} Woche ausgegeben?`],
  [/^(?:was\s+kosten\s+wir|(?:welche|wie\s+viele?)\s+kosten\s+(?:hatten|haben)\s+wir|was\s+kostet\s+uns)\s+(?:in\s+)?(diesen|diesem|letzten|letztem|vorigen)\s+monat$/iu, (m) => `Was haben wir ${/^dies/iu.test(m[1]) ? "diesen" : "letzten"} Monat ausgegeben?`],
  [new RegExp(`^was\\s+(?:ist|lief|ging|war)\\s+(?:in\\s+)?(?:der\\s+)?${WOCHE}[rn]?\\s+woche\\s+(?:alles\\s+)?(?:schief(?:gelaufen|gegangen)?|schlecht(?:\\s+gelaufen)?|nicht\\s+gut(?:\\s+gelaufen)?)$|^welche\\s+probleme\\s+(?:gab|gibt)\\s+es\\s+${WOCHE}\\s+woche$`, "iu"), (m) => `Welche Baustelle hatte ${(m[1] || m[2]).toLowerCase()} Woche die meisten Probleme?`],
  [/^wer\s+(?:darf|kann)\s+als\s+(\S+(?:\s\S+)?)\s+(?:arbeiten|eingesetzt\s+werden|eingeplant\s+werden)$/iu, (m) => `Wie viele ${m[1]} haben wir?`],
  [/^wer\s+(?:kommt|ist|kam|war)\s+(?:heute\s+)?(?:zu\s+spät|verspätet|unpünktlich)(?:\s+heute|\s+gekommen)?$/iu, () => "Wer hat sich heute vor Ort gemeldet?"],
  [/^ist\s+(?:mein|unser|das)\s+team\s+(heute|morgen)?\s*(?:vollständig|komplett|voll|besetzt)$/iu, (m) => `Sind ${(m[1] || "heute").toLowerCase()} noch Posten offen?`],
  [/^wer\s+(?:ist|arbeitet)\s+(heute|morgen)\s+in\s+meinem\s+team$|^wer\s+(?:ist|arbeitet)\s+in\s+meinem\s+team\s+(heute|morgen)$/iu, (m) => `Wer arbeitet ${(m[1] || m[2]).toLowerCase()}?`],
  [/^welche\s+baustellen\s+(?:laufen|sind)\s+(?:gerade|heute|jetzt|aktuell|diese\s+woche)(?:\s+aktiv|\s+offen)?$/iu, () => "Wie viele Baustellen haben wir?"],
  [/^wie\s+weit\s+(?:ist|sind\s+wir\s+(?:auf|mit|in|bei))\s+(?!es\b|er\b|sie\b|der\s+weg\b)(?:(?:die\s+baustelle|das\s+projekt)\s+)?((?:(?!\bvon\b|\bentfernt\b|\bweg\b|\bnach\b|\bbis\b).)+)$/iu, (m) => `Wann endet ${m[1]}?`],
];
export function kurzSatz(q) {
  const kahl = txt(q).replace(/[\s?.!]+$/u, ""), e = EIN.exec(kahl); if (e) return { satz: `Plane ${e[1]} ein` }; for (const [re, zu] of ALLTAG) { const m = re.exec(kahl); if (m) return { satz: zu(m) }; }
  const s = txt(q), l = LEHN.exec(s); if (l) return { frage: `Was soll ich ablehnen? Sag zum Beispiel: Lehn die Aufgabe „Zeiten prüfen“ ab, weil ${txt(l[1]) || "die Zeit nicht stimmt"}` };
  return DIE_N.test(s) ? { satz: "Erinnere alle, die noch nicht bestätigt haben, an die Bestätigung" } : null;
}
export function dauerKurz(q) {
  const m = DAUER.exec(txt(q)); if (!m) return null; const wann = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase().replace(/(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|tag|morgen|abend)/u, (w) => w[0].toUpperCase() + w.slice(1));
  const uhr = m[2] || (/abend/iu.test(m[1]) ? "18" : "8"); return { satz: `${wann} um ${uhr} Uhr: Zeig mir ${txt(m[3])}` };
}
