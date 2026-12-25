// ============================================================
//  WILY KENNT DIE NEUN MOTOREN BEIM NAMEN (ZWILLING-SMART-4, 25.12.2026 ; ordre du Chef 00:34 : les noms professionnels). PUR, hors la clé.
//  « Öffne die Fristenvorschau. » « Was heißt Ausfallsicherheit? » : une phrase qui explique, et le bouton qui ouvre la vue dans la ville.
//  Clé josan:motor_namen_1225, livrée AUS : la phrase est lue comme hier.
//  La phrase ENTIÈRE doit être la question. « Mehrkosten von Projekt Übung » nomme autre chose : c'est une question d'argent, elle reste à son lecteur.
//  Un ancien nom qui est aussi un mot de tous les jours (Ziel, Kosten, Folgen …) ne compte que si la personne dit « Motor », « Ansicht », « im Zwilling » ou « in der Stadt ».
// ============================================================
import { schalterAn } from '../../../lib/schalterKarte.js'
import { flach } from './frage.js'

export const MOTOR_NAMEN_SCHALTER = 'josan:motor_namen_1225'
export function motorNamenAn(an = schalterAn) { try { return an(MOTOR_NAMEN_SCHALTER) === true } catch { return false } }

/** L'ordre est celui de la ville (`motor:0` à `motor:8`). neu : le nom ; alt : les noms d'hier, sans équivoque ; frei : mots de tous les jours, seulement avec « Motor », « Ansicht » … */
export const MOTOREN = Object.freeze([
  { name: 'Wochenziel', der: 'Das', alt: ['vom Ziel her', 'vom Ziel her rechnen'], frei: ['Ziel', 'Ziele'], satz: 'Es zeigt, welche Schritte die offenen Stunden dieser Woche retten und bis wann du entscheiden musst.' },
  { name: 'Machbarkeit', der: 'Die', alt: ['geht es auf', 'geht das überhaupt'], frei: ['Machbar'], satz: 'Sie prüft für jede Schicht der Woche, ob Person, Nachweis, Ruhezeit, Fahrt, Bett und Material zusammenpassen.' },
  { name: 'Auswirkungen', der: 'Die', viele: true, alt: ['was folgt', 'was folgt daraus'], frei: ['Folgen'], eng: true, satz: 'Sie zeigen, was eine Sache nach sich zieht: welche Schicht und welche Stunden daran hängen.' },
  { name: 'Planempfehlung', der: 'Die', alt: ['der beste Plan'], frei: ['bester Plan', 'besten Plan', 'beste Plan'], satz: 'Sie nennt den Plan, der in dieser Woche die meisten Stunden rettet, ohne eine Regel zu brechen.' },
  { name: 'Ausfallsicherheit', der: 'Die', alt: ['was hält es aus', 'was hält der Plan aus'], frei: ['Belastung', 'Belastungstest'], satz: 'Sie prüft, was passiert, wenn jemand oder ein Fahrzeug ausfällt: welcher Ausfall Schichten aufreißt und welcher nicht.' },
  { name: 'Fristenvorschau', der: 'Die', alt: ['Fristen Vorschau', 'Vorschau der Fristen'], frei: ['was kommt', 'Vorschau'], satz: 'Sie zeigt, welche Fristen und Schichten als Nächstes kommen, von der nächsten Stunde bis 90 Tage im Voraus.' },
  { name: 'Mehrkosten', der: 'Die', viele: true, alt: [], frei: ['Kosten', 'was kostet es'], eng: true, satz: 'Sie zeigen, was ein Vorschlag des Zwillings zusätzlich kostet, zum Beispiel für Fahrt und Bett. Die Kosten eines Projekts stehen bei den Projekten.' },
  { name: 'Erfahrungswerte', der: 'Die', viele: true, alt: ['Erfahrungs Werte'], frei: ['Gelernt', 'gelernte', 'Gelerntes'], satz: 'Sie zeigen, was der Zwilling aus früheren Zusagen, Absagen und Entscheidungen gelernt hat und wie sich ein Vorschlag dadurch ändert.' },
  { name: 'Autopilot-Freigaben', der: 'Die', viele: true, alt: ['Autopilot', 'Autopiloten', 'Freigaben des Autopiloten', 'Freigaben vom Autopiloten', 'Autopilot Freigabe'], frei: [], satz: 'Sie zeigen, was der Autopilot vorbereitet hat, was auf dein Ja wartet und was du anhalten kannst.' },
].map((m, nr) => Object.freeze({ ...m, nr })))

const ORT = '(?: (?:im|in den) (?:digitalen )?zwilling| (?:in|auf) der stadt)', MARKE = '(?:motor|ansicht|bereich|blick)'
const OEFFNE = '(?:(?:bitte )?(?:offne|offnen|offnet|geh(?:e)?(?: mal)? (?:zu|zur|zum|auf|in)|spring(?:e)?(?: mal)? (?:zu|zur|zum|auf|in)|wechsel(?:e|n)?(?: mal)? (?:zu|zur|zum|auf|in)|bring(?:e)? mich (?:zu|zur|zum))(?: mir| mal| bitte)*)'
const ZEIGE = '(?:(?:bitte )?(?:zeig(?:e|t)?(?: (?:mir|uns|mal|bitte))*|ich (?:will|mochte|moechte)(?: (?:mal|gern|gerne))?))'
const WAS = '(?:(?:was|wofur|wozu) (?:heisst|bedeutet|bedeuten|heissen|ist|sind|zeigt|zeigen|macht|machen)(?: denn| eigentlich| bitte)*|erklar(?:e|t)?(?: (?:mir|uns|mal|bitte))*|was meinst du mit|was versteht man unter)'
const HEISST = '(?:was (?:heisst|bedeutet|bedeuten|heissen)(?: denn| eigentlich| bitte)*|was meinst du mit|was versteht man unter)'
const ART = '(?: (?:der|die|das|den|dem|unser|unsere|mein|meine))?', ENDE = '(?: (?:bitte|ansehen|sehen|offnen|anzeigen|auf|an))*'
const eines = (l) => `(?:${[...l].map(flach).sort((a, b) => b.length - a.length).join('|')})`
const RX = MOTOREN.map((m) => {
  const klar = eines([m.name, ...m.alt]), alle = eines([m.name, ...m.alt, ...m.frei]), wort = `${ART}(?: ${MARKE})?${ART} `
  //  Mehrkosten, Auswirkungen (eng) : aussi des mots du métier. « Was sind die Mehrkosten? » demande un montant ; « Was heißt Mehrkosten? » le mot.
  const satz = m.eng ? HEISST : WAS
  return {
    auf: new RegExp(`^(?:${OEFFNE}${wort}${klar}|${ZEIGE}${wort}${m.eng ? `${klar}${ORT}` : klar}|(?:${OEFFNE}|${ZEIGE})${ART} ${MARKE}${ART} ${alle}|(?:${OEFFNE}|${ZEIGE})${ART} ${alle}${ORT})${ORT}?${ENDE}$`),
    was: new RegExp(`^(?:${satz}${wort}${klar}|${WAS}${ART} ${MARKE}${ART} ${alle}|${WAS}${ART} ${alle}${ORT})${ORT}?(?: gemeint| gut)?$`),
    name: m.eng ? null : new RegExp(`^(?:${ART.replace('(?: ', '(?:').replace(/\)\?$/, ') )?')}${flach(m.name)}${ORT}?$`),
  }
})
/** → null (une autre phrase, lue comme hier) ou { nr, art: 'auf' | 'was' }. */
export function motorFrage(text) {
  let n = flach(text); if (!n || n.length > 120) return null
  n = n.replace(/^(?:kannst|konntest|wurdest) du(?: (?:mir|uns|mal|bitte))* (.+) (?:offnen|zeigen)$/, 'offne $1').replace(/^was ist (?:mit|unter) (.+) (?:gemeint|zu verstehen)$/, 'was bedeutet $1')
  for (const [nr, r] of RX.entries()) { if (r.auf.test(n)) return { nr, art: 'auf' }; if (r.was.test(n) || (r.name && r.name.test(n))) return { nr, art: 'was' } }
  return null
}
export const motorSatz = (m) => `${m.name}: ${m.satz}`
/** La réponse dans la forme de l'assistant. `stadt` : ce profil ouvre la ville. */
export function motorAntwort(q, { stadt = true } = {}) {
  const m = q && MOTOREN[q.nr]; if (!m) return null
  return { sprache: 'de', art: 'antwort', saetze: [{ text: motorSatz(m), kopf: true }, ...(stadt ? [] : [{ text: 'Die Ansicht steht im Digitalen Zwilling. Dein Profil öffnet ihn nicht.', grenze: true }])],
    gesten: stadt ? [{ id: 'zwilling', art: 'zwilling', ziel: { motor: m.nr }, text: `${m.name} öffnen` }] : [] }
}
