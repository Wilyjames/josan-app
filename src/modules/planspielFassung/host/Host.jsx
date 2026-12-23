// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE (C2-VITESSE, 23.12.2026) — la page /planspiel-fassung/ dans l'app, en plein cadre, nourrie en direct.
//  Le déroulement : buehne.js ; le langage avec la page : protokoll.js. L'hôte lit avec la session de la personne, il n'écrit rien.
// ============================================================
import { useEffect, useRef, useState } from 'react'
import { tt } from '../../../i18n.js'
import { supabase } from '../../../supabase.js'
import { alleTeile } from '../direkt/lauf.js'
import { kontextNeu } from '../direkt/kontext.js'
import { antriebNeu } from './antrieb.js'
import { horchen } from './horchen.js'
import { buehneNeu } from './buehne.js'
import { codeHolen, letzteHolen } from './letzte.js'
import { useTelefon } from '../einstieg/telefon.js'

const GRUND = {
  daten: 'Die Daten für die Stadt sind gerade nicht vollständig lesbar. Es wird gleich noch einmal gelesen.',
  seite: 'Das Planspiel lädt gerade nicht. Prüfe die Verbindung.',
  speicher: 'Dieser Browser hat keinen Platz für die Daten der Stadt. Schließe andere Fenster der App und versuche es noch einmal.',
  start: 'Die Stadt konnte nicht aufgebaut werden.',
}
const CSS = `.pfh{position:fixed;inset:0;z-index:9000;background:#07121d;color:#dbe7f0;font-family:var(--jf)}
.pfh iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#07121d}
.pfh-mitte{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:1rem;padding:2rem;text-align:center;font-size:1rem;line-height:1.5}
.pfh-mitte p{margin:0;max-width:30rem}
.pfh-reihe{display:flex;flex-wrap:wrap;gap:.75rem;justify-content:center}
.pfh button{min-height:2.75rem;padding:0 1.125rem;border-radius:.75rem;border:1px solid #3a6280;background:#13283a;color:#f2f7fa;font:inherit;font-weight:700;cursor:pointer}
.pfh button.haupt{background:#e9fbff;border-color:#e9fbff;color:#06141d}
.pfh button:focus-visible{outline:.125rem solid #83baff;outline-offset:.125rem}
.pfh-neu{position:absolute;left:50%;bottom:calc(1rem + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:.75rem;max-width:calc(100% - 2rem);padding:.5rem .5rem .5rem 1rem;border:1px solid #3a6280;border-radius:1rem;background:#0b1722;box-shadow:0 1rem 2.5rem rgba(2,6,10,.55)}`

/** Les pièces réelles ; les bancs donnent les leurs. */
export const PORTEN = {
  antrieb: (o, profil) => antriebNeu({ ...o, teile: alleTeile, kontext: (alt) => kontextNeu({ sb: supabase, profil, alt }) }),
  horcher: (o) => horchen({ ...o, sb: supabase, speicher: typeof window === 'undefined' ? null : window.storage }),
  wer: () => { try { return window.storage.kontoId() || null } catch { return null } },
  codeHolen, letzteHolen,
}

export default function FassungHost({ profil, onZu: raus, onUebernehmen = null, porten = PORTEN, verlauf = true }) {
  const ref = useRef(null), rahmen = useRef(null), onZu = useTelefon(rahmen, raus, verlauf)   // téléphone et tablette : marges sûres, clavier, retour
  const B = useRef(null), zu = useRef(onZu), ueb = useRef(onUebernehmen)
  const [b, setB] = useState({ phase: 'laden', src: null, grund: null, neu: false })
  useEffect(() => { zu.current = onZu; ueb.current = onUebernehmen }, [onZu, onUebernehmen])
  useEffect(() => {
    const X = B.current = buehneNeu({ antrieb: (o) => porten.antrieb(o, profil), horcher: porten.horcher, codeHolen: porten.codeHolen, letzteHolen: porten.letzteHolen, wer: porten.wer(), ablage: window.sessionStorage, ursprung: window.location.origin, zeige: setB, schliessen: () => zu.current && zu.current(), uebernehmen: (w) => ueb.current && ueb.current(w) })
    window.addEventListener('message', X.nachricht); X.los()
    const h = document.documentElement, alt = h.style.overflow; h.style.overflow = 'hidden'
    return () => { window.removeEventListener('message', X.nachricht); X.stop(); h.style.overflow = alt }
  }, [profil, porten])
  return (
    <div ref={rahmen} className="pfh" role="dialog" aria-modal="true" aria-label={tt('Planspiel')} data-anker="planspiel-fassung.host" data-phase={b.phase}>
      <style>{CSS}</style>
      {b.phase === 'seite' && b.src ? <iframe ref={ref} src={b.src} title={tt('JOSAN Planspiel')} allow="fullscreen" onLoad={(e) => B.current && B.current.geladen(e.currentTarget)} /> : null}
      {b.phase === 'laden' ? <div className="pfh-mitte"><p role="status">{tt('Die Stadt wird aufgebaut …')}</p><button type="button" data-geste="planspiel-fassung-zu" onClick={() => onZu && onZu()}>{tt('Zurück zur App')}</button></div> : null}
      {b.phase === 'fehler' ? <div className="pfh-mitte"><p role="alert">{tt(GRUND[b.grund] || GRUND.start)}</p><div className="pfh-reihe"><button type="button" className="haupt" data-geste="planspiel-fassung-nochmal" onClick={() => B.current && B.current.nochmal()}>{tt('Noch einmal versuchen')}</button><button type="button" data-geste="planspiel-fassung-zu" onClick={() => onZu && onZu()}>{tt('Zurück zur App')}</button></div></div> : null}
      {b.phase === 'seite' && b.neu ? <div className="pfh-neu" role="status"><span>{tt('Neue Daten sind da.')}</span><button type="button" data-geste="planspiel-fassung-neu" onClick={() => B.current && B.current.neuLaden()}>{tt('Neu laden')}</button></div> : null}
    </div>
  )
}
