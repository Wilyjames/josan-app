// JUMEAU-2 25.12 : wo die verlorenen Stunden liegen, je Abteilung und darin je Ablauf und Schritt. Die Rechnung ist organisation.js (vorher ohne Bildschirm) ;
//  hier nur die kurze Form für „Der Weg der Stunde“. PUR. Jede Minute steht genau einmal ; die Summe der Zeilen ist „Verloren“ der Woche.
import { organisationBaum, vorgangAus } from '../../../planspiel1215/host/plan1222/stunde/organisation.js'
const r1 = (x) => Math.round(x * 100) / 100   // auf die Minute : sonst ergibt die Summe der Zeilen nicht „Verloren“
/** → [{ name, profil, stunden, wo: [{ text, stunden, laeuft }] }], die größte Abteilung zuerst ; null = Stunden nicht gelesen ; [] = nichts verloren. */
export function stundenWo(stand, { abl = null, funktionen = {}, namen = {} } = {}) {
  const b = organisationBaum(stand, { vorgaenge: abl && Array.isArray(abl.punkte) ? abl.punkte.map(vorgangAus) : null, funktionen: Object.entries(funktionen).map(([id, abteilung]) => ({ id, label: id, abteilung })), namen })
  if (!b) return null
  return b.kinder.map((a) => {
    const wo = []; for (const f of a.kinder) { if (f.art !== 'funktion') { wo.push({ text: f.label, stunden: r1(f.stunden), laeuft: false }); continue } for (const x of f.kinder) for (const s of x.kinder) wo.push({ text: `${x.label}: ${s.label}`, stunden: r1(s.stunden), laeuft: true }) }
    return { name: a.art === 'rest' ? 'Noch keiner Abteilung zugeordnet' : a.label, profil: a.art === 'rest' ? null : a.key, stunden: r1(a.stunden), wo: a.art === 'rest' ? [{ text: a.label, stunden: r1(a.stunden), laeuft: false }] : wo.sort((x, y) => y.stunden - x.stunden) }
  })
}
