// Wer sitzt vor der Stadt? Das angemeldete Profil in der Sprache der Seite, welche Profile es ansehen darf und welche Beträge die App ihm heute zeigt.
// fuerProfil() (ohneBetraege.js) legt das Ergebnis als Z_profil.ich in das Paket ; seite/wer.js sperrt damit den Wechsel.
// Das ist die ANSICHT. Was ein Profil nicht lesen darf, darf gar nicht erst in seine Daten: dafür gelten die Rechte der Datenbank.
//   Beträge  : wie im Planspiel von heute, Recht sonder.gewinn_sehen (planspiel1215/host/wirtschaftGeld1222.js ; ohne Tabelle: chefin, master, v2/ziel/rahmen.js)
//   Tankgeld : „Vorschlag … €“ und „Freigegeben: … €“ einer Anfrage zeigt der Bildschirm Kraftstoff jedem, der ihn im Menü hat (kraftstoff/components/LeitstandAnfragen.jsx)
import { ansichtenVon } from '../../../lib/roles.js'
import { liestAlles } from './lesesicht.js'
import { betraegeSicht } from '../../planspiel1215/host/wirtschaftGeld1222.js'

export const SEITE_VON = {
  chefin: 'gf', master: 'ad', teamleiter: 'tl', einsatzleiter: 'el', unterkunft: 'uk', fahrgemeinschaft: 'fg', statistiker: 'st',
  projektmanager: 'pm', lohn: 'lo', kraftstoff: 'kr', fuhrpark: 'fp', verwaltung: 'vw', material: 'ma', lnb: 'ln', qm: 'qm',
}
/** Les profils de l'app qu'une page de la ville montre (la page ne connaît que son code). */
export const profileVonSeite = (k) => Object.keys(SEITE_VON).filter((p) => SEITE_VON[p] === k)
export const ALLE_SEITEN = Object.freeze([...Object.values(SEITE_VON), 'mi', 'sa'])
const LEITUNG = new Set(['chefin', 'master'])

/** @returns {{k: string, darf: string[], geld: boolean, tank: boolean}} ein unbekanntes Profil wirft: lieber keine Stadt als die Stadt der Geschäftsführung */
export function ichVon(profil) {
  const k = Object.hasOwn(SEITE_VON, profil) ? SEITE_VON[profil] : null
  if (!k) throw new Error('Für dieses Profil gibt es keine Stadt.')
  const geld = betraegeSicht(profil).darf === true || (!LEITUNG.has(profil) && liestAlles(profil))   // « alles lesen » : Kosten und Ergebnisse gehören dazu (Vertrag, § 1)
  return { k, darf: LEITUNG.has(profil) ? [...ALLE_SEITEN] : [k], geld, tank: geld || ansichtenVon(profil).includes('fuel') }
}
/** Dasselbe für das Kürzel der Seite ('el'). */
export const ichVonSeite = (k) => ichVon(Object.keys(SEITE_VON).find((p) => SEITE_VON[p] === k))
