// Z0 24.12 (V5 §8.4, « Schick das an <Abteilung> ») : « das » est ce que Wily vient de répondre. La phrase devient l'ordre que Wily sait déjà
// préparer (« Frag die … : … »), avec sa carte, son droit et son « Ja ». Rien n'est écrit ici ; sans réponse avant, Wily demande quoi envoyer.
import { txt, abteilungIm } from "../handelnBueroHilfe.js";

const RE = /^(?:bitte\s+)?(?:schick\S*|send\S*|leite\S*|gib)\s+(?:das|dies|dieses|es)\s+(?:bitte\s+)?(?:an\s+(?:(?:die|den|das)\s+)?|(?:der|dem)\s+)(\S+(?:\s+\S+)?)(?:\s+weiter)?[.!]*$/iu;   // « an … » ou le datif : « Gib das Material … » n'est pas un envoi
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
