// PLANSPIEL-FASSUNG · HÔTE — clé planspiel:fassung_direkt_1223 (AUS par défaut) : l'onglet « Planspiel » ouvre la nouvelle page, nourrie en direct.
import { schalterAn } from '../../../lib/schalterKarte.js'
import { rechtOderListe1219 } from '../../../lib/rollenRecht1219.js'
import { PLANSPIEL_LEITUNG } from '../../planspiel1215/host/schalter.js'
export const FASSUNG_DIREKT_SCHALTER = 'planspiel:fassung_direkt_1223'
export function fassungDirektAn(an = schalterAn) { try { return an(FASSUNG_DIREKT_SCHALTER) === true } catch { return false } }
/** D'abord la direction (contrat, ligne 27) : le droit « sonder.vollzugriff », sinon la liste du code. */
export function darfFassung(profil) { try { return rechtOderListe1219('sonder.vollzugriff', profil, PLANSPIEL_LEITUNG) === true } catch { return false } }
