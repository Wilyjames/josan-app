// JOSAN UND ZWILLING, EIN KOPF · DIE STADT ÖFFNEN (S7-EINS, 23.12.2026) : le cas déposé, puis l'écran « Mein Zwilling » avec le cadre de la ville ouvert.
// Qui voit la ville : la règle de son bouton (planspiel1215/host/fassungRecht1223.js#fassungFuer), jamais plus large.
import { adresseBauen } from '../../../lib/navigation/adresse.js'
import { fassungFuer } from '../../planspiel1215/host/fassungRecht1223.js'
import { fassungAn } from '../../planspiel1215/host/schalter.js'
import { zwillingModulAn, STADT, teilSetzen } from '../../../lib/zwillingModul1224.js'
import { MARKE } from '../einstieg/telefon.js'
import { zielLegen, zielErledigt, zielSehen } from './post.js'

export function stadtZeigen(profil, an = fassungAn) { try { return fassungFuer(profil, an) === true } catch { return false } }
/** false : rien n'est ouvert et rien ne reste déposé. ziel null : la ville s'ouvre telle quelle, sans but. */
export function stadtOeffnen(ziel, fenster = window) {
  if (ziel === null) zielErledigt(); else if (!zielLegen(ziel)) return false
  const d = (zielSehen() || {}).dossier; if (d && !d.machbar) import('./dossierMitgeben.js').then((m) => m.dossierNachrechnen(d)).catch((e) => console.warn('[dossier]', e && e.message))   // die Stadt braucht ein paar Sekunden, die Prüfung auch : niemand wartet
  try {
    fenster.history.pushState({ ...(fenster.history.state || {}), [MARKE]: true }, '', adresseBauen({ view: 'mein_zwilling' }))
    fenster.dispatchEvent(new fenster.PopStateEvent('popstate', { state: fenster.history.state }))
    if (zwillingModulAn()) teilSetzen(STADT)   // schon auf « Mein Überblick » : der Schirm steht, nur die Seite wechselt (JUMEAU-2, 25.12.)
    return true
  } catch { zielErledigt(); return false }
}
