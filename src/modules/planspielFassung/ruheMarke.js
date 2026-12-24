// PLANSPIEL-FASSUNG · LA VILLE CALME (ordre du Chef, 24.12.2026, 14:32) — la clé : zwilling:ruhe_1224, livrée AUS (exactement « an »).
// La page est un document à part et montre d'abord une lecture gardée : elle doit connaître la clé avant sa première image. L'app pose donc une marque, comme pour le QM.
// La marque ne porte que « 1 » ; elle part avec l'hôte. Lue par seite/ruhe-grund.js.
import { schalterAn } from '../../lib/schalterKarte.js'

export const RUHE_SCHALTER = 'zwilling:ruhe_1224'
export const RUHE_MARKE = 'josan-planspiel-ruhe-an'
export function ruheAn(an = schalterAn) { try { return an(RUHE_SCHALTER) === true } catch { return false } }
/** Pose ou ôte la marque ; rend la fonction du départ. Sans mémoire de session, la page reste celle d'hier. */
export function ruheMarke(fenster = window, an = ruheAn) {
  const weg = () => { try { fenster.sessionStorage.removeItem(RUHE_MARKE) } catch { /* rien à ôter */ } }
  if (!an()) { weg(); return weg }
  try { fenster.sessionStorage.setItem(RUHE_MARKE, '1') } catch { /* la page reste celle d'hier */ }
  return weg
}
