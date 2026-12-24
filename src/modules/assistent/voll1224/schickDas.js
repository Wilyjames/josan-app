// Z0 24.12 (V5 §8.4, « Schick das an <Abteilung> ») : « das » est ce que Wily vient de répondre. La phrase devient l'ordre que Wily sait déjà
// préparer (« Frag die … : … »), avec sa carte, son droit et son « Ja ». Rien n'est écrit ici ; sans réponse avant, Wily demande quoi envoyer.
import { txt, abteilungIm } from "../handelnBueroHilfe.js";

const RE = /^(?:bitte\s+)?(?:schick\S*|send\S*|leite\S*|gib|übergib|reich\S*)\s+(?:das|dies|dieses|es|(?:die|diese)\s+(?:sache|aufgabe)|(?:den|diesen)\s+(?:fall|vorgang|punkt|staffelstab))\s+(?:bitte\s+)?(?:an\s+(?:(?:die|den|das)\s+)?|(?:der|dem)\s+)(\S+(?:\s+\S+)?)(?:\s+weiter)?[.!]*$/iu;   // « an … » ou le datif : « Gib das Material … » n'est pas un envoi
/** Le mot que « Frag die … » relit pour chaque service. */
const WORT = Object.freeze({ lohn: "Lohnbuchhaltung", verwaltung: "Verwaltung", einsatzleiter: "Einsatzleitung", fuhrpark: "Fuhrpark", kraftstoff: "Kraftstoffabteilung", material: "Materialwirtschaft", lnb: "LN-Abteilung",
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
export function kurzSatz(q) {
  const s = txt(q), l = LEHN.exec(s); if (l) return { frage: `Was soll ich ablehnen? Sag zum Beispiel: Lehn die Aufgabe „Zeiten prüfen“ ab, weil ${txt(l[1]) || "die Zeit nicht stimmt"}` };
  return DIE_N.test(s) ? { satz: "Erinnere alle, die noch nicht bestätigt haben, an die Bestätigung" } : null;
}
export function dauerKurz(q) {
  const m = DAUER.exec(txt(q)); if (!m) return null; const wann = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase().replace(/(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|tag|morgen|abend)/u, (w) => w[0].toUpperCase() + w.slice(1));
  const uhr = m[2] || (/abend/iu.test(m[1]) ? "18" : "8"); return { satz: `${wann} um ${uhr} Uhr: Zeig mir ${txt(m[3])}` };
}
