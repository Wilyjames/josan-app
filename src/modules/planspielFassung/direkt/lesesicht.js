// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · ALLES LESEN (C2-PROFILE13, 23.12.2026 ; Chef, 14:53 : « juste la lecture », tout le Planspiel). Clé planspiel:alles_lesen_1223, AUS par défaut.
//  AN et « planspiel.lesen » : le moteur LIT comme la Geschäftsführung (K.profil), et l'appel part. Le SERVEUR reste seul juge : ce qu'il refuse n'arrive pas
//  (20261223149100 ; paie, Verbandbuch, dossiers médicaux : zu). Le moteur ne peut rien écrire.
//  La personne reste elle-même (K.wer) partout où il s'agit d'elle : ses boutons, ses passations, les refus à nommer, les pièces médicales, la page qui s'ouvre chez elle.
// ============================================================
import { schalterAn } from '../../../lib/schalterKarte.js'
import { liveRollen } from '../../../lib/rechteSpeicher.js'
import { BUERO, LEITUNG } from './rechte.js'
import { PERSONALKOSTEN_SUMME } from '../../statistik/personalkostenSumme1223.js'
export const ALLES_LESEN = 'planspiel:alles_lesen_1223', RECHTE_VIER = 'planspiel:rechte_1223', LESE_RECHT = 'planspiel.lesen'

/** Ce profil lit-il tout ? La même règle que planspiel_alles_lesen() au serveur ; droits pas encore lus : non. */
export function liestAlles(profil, { an = schalterAn, rollen = liveRollen } = {}) {
  if (LEITUNG.includes(profil)) return true
  if (!BUERO.includes(profil) || an(ALLES_LESEN) !== true) return false
  if (an(RECHTE_VIER) !== true) return true   // les quatre droits ne sont pas encore allumés : tout le bureau lit
  const r = rollen(LESE_RECHT); return Array.isArray(r) && r.includes(profil)
}
/** Die Personalkosten je Baustelle nur über die Tür « ab drei Personen » (A5, 23.12.2026 ; Schalter planspiel:personalkosten_summe_1223, AUS) : außerhalb der Leitung, und nur wer alles liest. */
export const liestGruppe = (profil, o = {}) => !LEITUNG.includes(profil) && (o.an || schalterAn)(PERSONALKOSTEN_SUMME) === true && liestAlles(profil, o)
/** Le profil avec lequel le moteur lit. */
export const lesesicht = (profil, o) => (!LEITUNG.includes(profil) && liestAlles(profil, o) ? 'chefin' : profil)
/** Les écrans lus en plus : la Geschäftsführung n'a pas le menu « Unterkunft » (droits de la production), et lire comme elle fermait les Betten à ceux qui l'ont.
 *  Avec « alles lesen », la maison se demande donc ; le serveur juge (C2-ANSCHLUSS-MITTEL). Clé éteinte : rien. */
export const leseMehr = (wer, o = {}) => ((o.an || schalterAn)(ALLES_LESEN) === true && liestAlles(wer, o) ? ['unterkunft'] : [])
/** La personne de la session, pour les règles « ce refus est certain, on ne demande pas » (lib/refusVorab1218.js) : elles laissent partir l'appel. Dans le Worker seulement. */
export const leseAkteur = (akteur, profil, o) => (akteur && lesesicht(profil, o) !== profil ? { ...akteur, drole: 'chefin', droles: [...new Set(['chefin', akteur.drole, ...(Array.isArray(akteur.droles) ? akteur.droles : [])].filter(Boolean))] } : akteur)
