// JOSAN UND ZWILLING, EIN KOPF · DIE STADT ÖFFNEN (S7-EINS, 23.12.2026) : le cas déposé, puis l'écran « Mein Zwilling » avec le cadre de la ville ouvert.
// Qui voit la ville : la règle de son bouton (planspiel1215/host/fassungKnopf1223.jsx#fassungZeigen), jamais plus large.
import { adresseBauen } from '../../../lib/navigation/adresse.js'
import { rechtOderListe1219 } from '../../../lib/rollenRecht1219.js'
import { fassungAn, PLANSPIEL_LEITUNG } from '../../planspiel1215/host/schalter.js'
import { zwillingModulAn, STADT, teilSetzen } from '../../../lib/zwillingModul1224.js'
import { MARKE } from '../einstieg/telefon.js'
import { zielLegen, zielErledigt, zielSehen } from './post.js'

export function stadtZeigen(profil, an = fassungAn) { try { return an() === true && rechtOderListe1219('sonder.vollzugriff', profil == null ? '' : String(profil), PLANSPIEL_LEITUNG) === true } catch { return false } }
/** false : rien n'est ouvert et rien ne reste déposé. */
export function stadtOeffnen(ziel, fenster = window) {
  if (!zielLegen(ziel)) return false
  const d = (zielSehen() || {}).dossier; if (d && !d.machbar) import('./dossierMitgeben.js').then((m) => m.dossierNachrechnen(d)).catch((e) => console.warn('[dossier]', e && e.message))   // die Stadt braucht ein paar Sekunden, die Prüfung auch : niemand wartet
  try {
    fenster.history.pushState({ ...(fenster.history.state || {}), [MARKE]: true }, '', adresseBauen({ view: 'mein_zwilling' }))
    fenster.dispatchEvent(new fenster.PopStateEvent('popstate', { state: fenster.history.state }))
    if (zwillingModulAn()) teilSetzen(STADT)   // schon auf « Mein Überblick » : der Schirm steht, nur die Seite wechselt (JUMEAU-2, 25.12.)
    return true
  } catch { zielErledigt(); return false }
}
