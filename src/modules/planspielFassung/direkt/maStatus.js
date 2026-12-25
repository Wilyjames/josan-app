// Les statuts du téléphone (unterwegs, vor Ort, Feierabend) de cette semaine : une seule demande par passage, pour les cartes (teile/anschluss.js) et pour le film (bauer/kern.js). Lecture seule ; le serveur ne répond qu'à qui écrit le plan.
import { REGEL, vorabRpc } from '../../../lib/refusVorab1218.js'
/** → { data, error } comme K.sb.rpc ; data null : pas de droit. */
/** La Dispo-Gruppe et « an alle », deux semaines : lues une fois pour les cartes et pour le film. */
export const vierzehnTage = (heute) => new Date(Date.parse(heute + 'T00:00:00Z') - 14 * 864e5).toISOString().slice(0, 10)
export const teamLesen = (K, rpc) => { const ruf = () => K.sb.rpc(rpc, { p_seit: vierzehnTage(K.heute) }); return K.einmal ? K.einmal(rpc, ruf) : ruf() }
export const maStatus = (K) => { const ruf = () => vorabRpc('ma_status_lesen', REGEL.PLAN_SCHREIBEN, () => K.sb.rpc('ma_status_lesen', { p_seit: K.montag })); return K.einmal ? K.einmal('ma_status', ruf) : ruf() }
