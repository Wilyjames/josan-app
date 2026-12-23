// « Im Leitwerk zeigen » d'un écran → la ville s'ouvre sur sa maison (recette 9.2). Le lieu en attente (planZiel.js, 30 secondes, pris une fois) passe à la page par la mémoire de l'onglet :
// la page le lit une fois et l'efface (seite/von-der-app.js). Un nom d'écran, rien d'autre.
import { planZielNehmen } from '../../planspiel1215/host/plan1222/profile/planZiel.js'

export const ZIEL_ORT = 'josan-planspiel-ziel'
export function zielMerken({ nehmen = planZielNehmen, ablage = null, jetzt = Date.now } = {}) {
  const id = nehmen(); if (!id) return null
  try { (ablage || globalThis.sessionStorage).setItem(ZIEL_ORT, JSON.stringify({ id, am: jetzt() })); return id } catch { return null }   // sans mémoire : la ville s'ouvre comme d'habitude
}
