// ============================================================
//  PLANSPIEL-FASSUNG · L2 (23.12.2026) — LE CÔTÉ DE L'APP : la page touche un « Handgriff », l'app ouvre l'écran, placé sur l'objet.
//  L'hôte (ligne 2) appelle `gestenAnschliessen({ rahmen: () => iframe.contentWindow })` à la pose de l'iframe, et la fonction rendue au départ.
//  Aller  : { art: 'geste-oeffnen', nr, pfad, ln?: [lundi, Kasten, jour], unteransicht?: 'zeitraum' | 'postfach' …, bisher?: un endroit de l'ancienne ville (einstieg/bisher.js) }      Retour : { art: 'geste-antwort', nr, ok, grund? }
//  Rien n'est écrit : un écran s'ouvre, par l'adresse de l'app ; le droit est jugé par l'app (`go`), comme pour un lien. Retour du navigateur → la page.
// ============================================================
import { harmlos } from "../../host/harmlos.js";
import { adresseLesen, adresseNormal, kwSegment } from '../../../../lib/navigation/adresse.js'
import { lnKey } from '../../../ln/logic.js'
import { phaseCOeffnen } from '../../../../lib/phasec.js'
import { QM_AN_MARKE, berichtLegen, berichtWeg, kontrolleZiel, nachfassLegen, vorlageLegen } from '../../../audit/abweichungVorlage.js'
import { bogenAndereLegen } from '../../../../lib/dokument/kontrolleVorbereitenTuer.js'
/** 24.12. : la ville ne montre « Kontrolle jetzt machen » que si ce profil peut poser le Kontrollbogen ('0' = non ; sans mot : comme avant). */
export const QM_BOGEN_MARKE = 'josan-planspiel-qm-bogen'
const bogenWort = () => { try { return bogenAndereLegen() ? '0' : '1' } catch { return '1' } }
import { handFenster } from '../../../planspiel1215/host/plan1222/hand/fenster.js'

import { lohnSegmentMerken } from '../../../lohn/lohnSegmentMerken.js'
import { lohnMonatWuenschen } from '../../../lohn/monatWunsch1223.js'
import { zeigen } from '../../../zwillingNeu/kern/zeigen.js'
import { qmInfoAn } from '../../../audit/qmInfo.js'
import { BISHER_MARKE, bisherAn, bisherOeffnen } from '../../einstieg/bisher.js'

export const GESTE = 'geste-oeffnen'
export const ANTWORT = 'geste-antwort'

/** Ouvre l'écran. '' = ouvert ; sinon la raison. */
export function gesteOeffnen(wunsch, fenster, hand = handFenster) {
  if (wunsch.bisher) return bisherOeffnen(wunsch.bisher, fenster)   // un endroit de l'ancienne ville
  const { qm = null } = wunsch, bogen = qm && qm.tun === 'kontrolle' ? kontrolleZiel(qm) : null
  if (qm && qm.tun === 'kontrolle' && !bogen) return 'ziel_ungueltig'
  if (qm && qm.tun === 'wochenbericht') berichtLegen()
  const grund = schirmOeffnen(wunsch, fenster, hand)
  if (grund) berichtWeg(); else if (bogen) phaseCOeffnen(bogen)   // d'abord le Postfach (son droit), puis le Bogen de la bonne Schicht par-dessus
  return grund
}
function schirmOeffnen({ pfad, ln, unteransicht = null, qm = null, lohn = null }, fenster, hand) {
  if (qm && qm.tun === 'nachfassen' && !nachfassLegen(qm.fall)) return 'ziel_ungueltig'
  if (qm && qm.tun === 'abweichung' && !vorlageLegen(qm)) return 'ziel_ungueltig'   // la feuille arrive remplie ; rien n'est écrit avant « Erfassen »
  const a = typeof pfad === 'string' ? adresseLesen(pfad) : null; if (!a) return 'ziel_ungueltig'
  if (a.view === 'mein_zwilling') return 'schon_da'   // le Planspiel vit dans cet écran : l'ouvrir ne montrerait rien
  // l'endroit de l'écran Lohn : son onglet, puis la place à montrer (les mêmes que dans « Abläufe », zwillingNeu/ablaeufe/LohnMonat.jsx) ; un mot inconnu n'est pas suivi
  if (lohn && a.view === 'lohnauto') { lohnMonatWuenschen(lohn.monat); if (typeof lohn.seg === 'string') lohnSegmentMerken(lohn.seg); if (typeof lohn.anker === 'string' && /^lohn-[a-z-]{3,60}$/.test(lohn.anker)) zeigen([], { stelle: lohn.anker }) }
  // d'abord la porte de l'app (oeffneZiel) : elle vise la ligne d'un Leistungsnachweis, ce que l'adresse ne sait pas, et elle dit un refus de droit
  const f = hand(), w = f && Array.isArray(f.weeks) && a.kw ? f.weeks.find((x) => x && kwSegment(x.monday) === a.kw) : null, o = a.objekt
  if (f && typeof f.ziel === 'function' && (w || !a.kw) && (!o || o.art === 'kasten')) {
    const genau = a.view === 'ln' && w && Array.isArray(ln) && ln.length === 3 && ln.slice(1).every(Number.isInteger) ? { lnKey: lnKey(w.tag, ln[1], ln[2]) } : {}
    const reiter = a.view === 'ln' && typeof unteransicht === 'string' && unteransicht ? { unteransicht } : {}   // l'onglet du LN-Management ; un mot inconnu ouvre « Nach Tag » (lnZielReiter)
    return f.ziel({ view: a.view, ...(w ? { weekTag: w.tag } : {}), ...(o ? { bi: o.bi } : {}), ...genau, ...reiter }) === false ? 'nicht_offen' : ''
  }
  try {
    fenster.history.pushState(fenster.history.state, '', adresseNormal(a)); fenster.dispatchEvent(new fenster.PopStateEvent('popstate', { state: null })); return ''
  } catch { return 'nicht_geoeffnet' }
}
/** Seuls comptent un message de NOTRE origine et venu de NOTRE iframe. */
export function gestenAnschliessen({ rahmen, fenster = window, oeffnen = gesteOeffnen }) {
  const hoeren = (e) => {
    if (e.origin !== fenster.location.origin || !e.data || e.data.art !== GESTE) return
    const seite = rahmen(); if (!seite || e.source !== seite) return
    const grund = oeffnen(e.data, fenster)
    try { seite.postMessage(harmlos({ art: ANTWORT, nr: e.data.nr, ok: !grund, ...(grund ? { grund } : {}) }), fenster.location.origin) } catch { /* la page est déjà partie */ }
  }
  fenster.addEventListener('message', hoeren)
  try { if (qmInfoAn()) fenster.sessionStorage.setItem(QM_AN_MARKE, '1'); else fenster.sessionStorage.removeItem(QM_AN_MARKE) } catch { /* sans mémoire : la ville garde ses boutons cachés */ }
  try { fenster.sessionStorage.setItem(QM_BOGEN_MARKE, bogenWort()) } catch { /* sans mémoire : comme avant */ }
  try { if (bisherAn()) fenster.sessionStorage.setItem(BISHER_MARKE, '1'); else fenster.sessionStorage.removeItem(BISHER_MARKE) } catch { /* idem */ }
  return () => { fenster.removeEventListener('message', hoeren); try { fenster.sessionStorage.removeItem(QM_AN_MARKE); fenster.sessionStorage.removeItem(BISHER_MARKE); fenster.sessionStorage.removeItem(QM_BOGEN_MARKE) } catch { /* rien à ôter */ } }
}
