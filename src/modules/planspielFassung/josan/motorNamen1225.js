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

/** L'ordre est celui de la ville (`motor:0` à `motor:8`). neu : le nom ; alt : les noms d'hier, sans équivoque ; satz : la phrase de la ville, mot pour mot (seite/ruhe-grund.js `MOTN`, JUMEAU-1) ; Les noms du 25.12. (ordre du Chef, relayé par COORD, 07:46) : Wily les dit ; ceux d'avant restent compris. kurz : les mots courts de la barre (ULTRA-PREMIUM-1225.md, ⑤), compris après « öffne » ou « zeig », ou avec « Ansicht », « im Zwilling » ; « zeig mir die Woche » reste le plan, « was ist das Ziel » les Ziele (alltag : des mots de tous les jours, seulement après « öffne ») ; frei : mots de tous les jours, seulement avec « Motor », « Ansicht » … */
export const MOTOREN = Object.freeze([
  { name: 'Ziel', kurz: ['Ziel', 'Woche'], alltag: true, der: 'Das', alt: ['Vom Ziel zum Plan', 'Wochenziel', 'vom Ziel her', 'vom Ziel her rechnen'], frei: ['Ziele'], satz: 'Du sagst, was besetzt sein soll. Der Zwilling sagt, wer dafür einspringen könnte und bis wann du entscheidest.' },
  { name: 'Machbarkeit', kurz: ['Prüfung'], der: 'Die', alt: ['geht es auf', 'geht das überhaupt'], frei: ['Machbar'], satz: 'Prüft Person, Qualifikation, Ruhezeit, Fahrzeug, Unterkunft und Material für jede Schicht.' },
  { name: 'Wirkung', kurz: ['Wirkung'], der: 'Die', alt: ['Auswirkungen', 'was folgt', 'was folgt daraus'], frei: ['Folgen'], eng: true, satz: 'Welche Vorgänge im Betrieb an einem Ereignis hängen und wer als Nächstes dran ist.' },
  { name: 'Empfehlung', kurz: ['Empfehlung'], der: 'Die', alt: ['Planempfehlung', 'der beste Plan', 'Bestplan', 'Best Plan'], frei: ['bester Plan', 'besten Plan', 'beste Plan'], satz: 'Der beste Plan für alle offenen Schichten zusammen, mit Personen und Fahrzeugen.' },
  { name: 'Absicherung', kurz: ['Absicherung', 'Reserve'], der: 'Die', alt: ['Ausfallsicherheit', 'was hält es aus', 'was hält der Plan aus'], frei: ['Belastung', 'Belastungstest'], satz: 'Was passiert, wenn eine Person, ein Fahrzeug oder eine Unterkunft ausfällt, und wo der Ersatz fehlt.' },
  { name: 'Fristen', kurz: ['Fristen'], der: 'Die', viele: true, alt: ['Fristenvorschau', 'Fristen Vorschau', 'Vorschau der Fristen'], frei: ['was kommt', 'Vorschau'], satz: 'Was in der nächsten Stunde, heute und in den nächsten 7, 30 und 90 Tagen fällig wird.' },
  { name: 'Mehrkosten', zeig: true, der: 'Die', viele: true, alt: [], frei: ['Kosten', 'was kostet es'], eng: true, satz: 'Was die Empfehlung zusätzlich kostet: Fahrten, Unterkunft und Fahrzeugwechsel. Die Kosten eines Projekts stehen bei den Projekten.' },
  { name: 'Erfahrung', kurz: ['Erfahrung'], der: 'Die', alt: ['Erfahrungswerte', 'Erfahrungs Werte'], frei: ['Gelernt', 'gelernte', 'Gelerntes'], satz: 'Was aus früheren Zusagen, Absagen und Entscheidungen in die Vorschläge einfließt.' },
  { name: 'Autopilot', der: 'Der', alt: ['Autopilot-Freigaben', 'Autopiloten', 'Freigaben des Autopiloten', 'Freigaben vom Autopiloten', 'Autopilot Freigabe'], frei: [], satz: 'Was der Zwilling selbst vorbereitet hat und auf dein Ja wartet.' },
].map((m, nr) => Object.freeze({ ...m, nr })))

const ORT = '(?: (?:im|in den) (?:digitalen )?zwilling| (?:in|auf) der stadt)', MARKE = '(?:motor|ansicht|bereich|blick)'
const OEFFNE = '(?:(?:bitte )?(?:offne|offnen|offnet|geh(?:e)?(?: mal)? (?:zu|zur|zum|auf|in)|spring(?:e)?(?: mal)? (?:zu|zur|zum|auf|in)|wechsel(?:e|n)?(?: mal)? (?:zu|zur|zum|auf|in)|bring(?:e)? mich (?:zu|zur|zum))(?: mir| mal| bitte)*)'
const ZEIGE = '(?:wo (?:finde|sehe) ich(?: denn| hier| bitte)*|wo (?:ist|sind|steht|stehen)(?: denn| hier| bitte)*|(?:bitte )?(?:zeig(?:e|t)?(?: (?:mir|uns|mal|bitte))*|ich (?:will|mochte|moechte)(?: (?:mal|gern|gerne))?))'
const WAS = '(?:(?:was|wofur|wozu) (?:heisst|bedeutet|bedeuten|heissen|ist|sind|zeigt|zeigen|macht|machen)(?: denn| eigentlich| bitte)*|was (?:sagt|sagen|meint|meinen)(?: denn| mir| uns| eigentlich| dazu)*|erklar(?:e|t)?(?: (?:mir|uns|mal|bitte))*|was meinst du mit|was versteht man unter)'
const HEISST = '(?:was (?:heisst|bedeutet|bedeuten|heissen|sagt|sagen)(?: denn| eigentlich| bitte)*|was meinst du mit|was versteht man unter)'
const ART = '(?: (?:der|die|das|den|dem|unser|unsere|mein|meine))?', ENDE = '(?: (?:bitte|ansehen|sehen|offnen|anzeigen|auf|an))*'
const eines = (l) => `(?:${[...l].map(flach).sort((a, b) => b.length - a.length).join('|')})`
const RX = MOTOREN.map((m) => {
  const knappe = m.kurz || [], klar = eines([m.name, ...m.alt].filter((x) => !knappe.includes(x))), alle = eines([m.name, ...m.alt, ...m.frei, ...knappe]), knapp = knappe.length ? `|${OEFFNE}${ART} ${eines(knappe)}|${ZEIGE}${m.alltag ? '(?!)' : ART} ${eines(knappe)}` : '', wort = `${ART}(?: ${MARKE})?${ART} `
  //  Mehrkosten, Auswirkungen (eng) : aussi des mots du métier. « Was sind die Mehrkosten? » demande un montant ; « Was heißt Mehrkosten? » le mot.
  const satz = m.eng ? HEISST : WAS, sagt = m.alltag ? [] : knappe   // « Was sagt die Absicherung? » : der kurze Name allein ; « Was sagt die Woche? » bleibt der Plan
  return {
    auf: new RegExp(`^(?:${OEFFNE}${wort}${klar}|${ZEIGE}${wort}${m.eng && !m.zeig ? `${klar}${ORT}` : klar}|(?:${OEFFNE}|${ZEIGE})${ART} ${MARKE}${ART} ${alle}|(?:${OEFFNE}|${ZEIGE})${ART} ${alle}${ORT}${knapp})${ORT}?${ENDE}$`),
    was: new RegExp(`^(?:${satz}${wort}${klar}|${sagt.length ? `${HEISST}${ART} ${eines(sagt)}|` : ''}${WAS}${ART} ${MARKE}${ART} ${alle}|${WAS}${ART} ${alle}${ORT})${ORT}?(?: gemeint| gut)?$`),
    name: m.eng ? null : new RegExp(`^(?:${ART.replace('(?: ', '(?:').replace(/\)\?$/, ') )?')}${flach(knappe.includes(m.name) ? m.alt[0] : m.name)}${ORT}?$`),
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
