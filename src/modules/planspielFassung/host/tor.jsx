// PLANSPIEL-FASSUNG · HÔTE — LA PORTE : clé AN et direction, l'onglet « Planspiel » de « Mein Zwilling » ouvre la nouvelle page en plein cadre.
//  AUS (défaut) ou autre profil : le composant d'hier, le même élément, rien de chargé. PlanspielTor.jsx (épinglé) n'est pas touché :
//  le clic sur son onglet est pris au passage. Fermer rend « Mein Zwilling », où l'on était.
import { useEffect, useState } from 'react'
import { faul } from '../../../components/FaulerBildschirm.jsx'
import { verlaufAkteur } from '../../../lib/verlauf.js'
import { fassungDirektAn, darfFassung } from './schalter.js'
export const FassungHost = faul(() => import('./Host.jsx'), { still: true })
// « Frage an Josan » quitte l'écran pour l'assistant ; au Retour, la ville se rouvre. Vrai tant qu'elle n'a pas été fermée, dans cet onglet.
let WIEDER = false
const KNOPF = '[data-geste="planspiel-reiter-planspiel"]'
export function mitFassung(Inner, { an = fassungDirektAn, darf = darfFassung, akteur = verlaufAkteur, Host = FassungHost } = {}) {
  function Offen({ profil, ...props }) {
    const [offen, setOffen] = useState(() => WIEDER)
    useEffect(() => { WIEDER = offen; }, [offen])
    const klick = (e) => { if (!e.target.closest || !e.target.closest(KNOPF)) return; e.preventDefault(); e.stopPropagation(); setOffen(true) }
    return <><div style={{ display: 'contents' }} onClickCapture={klick}><Inner {...props} /></div>{offen ? <Host profil={profil} onZu={() => setOffen(false)} /> : null}</>
  }
  return function MeinZwillingMitFassung(props) {
    if (!an() || (props && props.eingebettet)) return <Inner {...props} />
    let profil; try { profil = akteur().drole } catch { profil = null }
    return darf(profil) ? <Offen {...props} profil={profil} /> : <Inner {...props} />
  }
}
