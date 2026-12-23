// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : UNE LECTURE QUE LE SERVEUR RÉSERVE À LA LEITUNG (23.12.2026). Un autre profil recevait un 403 à chaque passage ; sa demande ne part plus.
//  La réponse est celle du serveur (42501) : le Teil dit « für dein Profil nicht sichtbar », comme avant. `darf` : un droit nommé, quand le serveur juge un droit et non le profil.
// ============================================================
import { LEITUNG } from './rechte.js'
export const NEIN = Object.freeze({ code: '42501', message: 'Nur Geschäftsführung oder Administrator' })
export const leitungRpc = (K, name, args = {}, darf = LEITUNG.includes(K.profil)) => (darf ? K.sb.rpc(name, args) : Promise.resolve({ data: null, error: NEIN }))
