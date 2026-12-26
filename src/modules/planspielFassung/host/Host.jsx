// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE (C2-VITESSE, 23.12.2026) — la page /planspiel-fassung/ dans l'app, en plein cadre, nourrie en direct.
//  « In der App übernehmen » est écouté par l'app elle-même (App.jsx, vue mein_zwilling → ../geste/), pas ici.
//  Le déroulement : buehne.js ; le langage avec la page : protokoll.js. L'hôte lit avec la session de la personne, il n'écrit rien.
// ============================================================
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { tt } from '../../../i18n.js'
import { ichVon } from '../direkt/ich.js'
import { josanAnschliessen } from '../josan/anschluss.js'
import { dossierHeim } from '../josan/dossierPost.js'
import { weiterAnschliessen } from '../josan/weiterAnschluss.js'
import { josanStadtAnschliessen } from '../josanStadt/anschluss.js'
import { stadtStimmeAnschliessen } from '../stadtStimme/anschluss.js'
import StadtOhrErlaubnis from '../stadtStimme/Erlaubnis.jsx'
import { gestenAnschliessen } from '../direkt/gesten/anschluss.js'
import { buehneNeu } from './buehne.js'
import { rechteAnschliessen, planspielRechte } from '../rechte/planspielRechte.js'
import { gelerntAnschliessen, gelerntFuerStadt } from '../../gedaechtnisEins1224/stadtAnschluss.js'
import { bandFolgen } from './band.js'
import { updateBegleiten } from '../../pwa/rueckkehr.js'
import { durch } from '../../../lib/appRuht.js'
import { ruheHalten } from './ruhe.js'
import { PORTEN } from './porten.js'
import { zielMerken } from './zielMerken.js'
import { zwillingModulAn } from '../../../lib/zwillingModul1224.js'

const GRUND = {
  daten: 'Die Daten für die Stadt sind gerade nicht vollständig lesbar. Es wird gleich noch einmal gelesen.',
  seite: 'Der Digitale Zwilling lädt gerade nicht. Sobald die Verbindung wieder da ist, kommt die Stadt von selbst.',
  start: 'Die Stadt konnte nicht aufgebaut werden.',
}
// « Kein Netz » de l'app couvrirait le bouton de retour de la page au téléphone ; la page dit elle-même la coupure et l'heure
const CSS = `.pfh{position:fixed;inset:0;z-index:9000;background:#07121d;color:#dbe7f0;font-family:var(--jf)}
.pfh iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#07121d}
.pfh-mitte{position:absolute;inset:0;background:#07121d;display:grid;place-content:center;justify-items:center;gap:1rem;padding:2rem;text-align:center;font-size:var(--fs-lg,1rem);line-height:1.5}
.pfh-mitte p{margin:0;max-width:30rem}
.pfh progress{width:14rem;height:.375rem;border:0;border-radius:1rem;overflow:hidden;background:#13283a;accent-color:#61ebc5}
.pfh progress::-webkit-progress-bar{background:#13283a}
.pfh progress::-webkit-progress-value{background:#61ebc5;transition:width .3s ease-out}
.pfh progress::-moz-progress-bar{background:#61ebc5}
@media (prefers-reduced-motion:reduce){.pfh progress::-webkit-progress-value{transition:none}}
body:has(.pfh[data-phase="seite"]) .netz-band{display:none!important}
.pfh.pfh.pfh[data-band] iframe{top:var(--pfh-oben);height:calc(100% - var(--pfh-oben) - env(safe-area-inset-bottom,0rem))}
.pfh-reihe{display:flex;flex-wrap:wrap;gap:.75rem;justify-content:center}
.pfh button{min-height:2.75rem;padding:0 1.125rem;border-radius:.75rem;border:1px solid #3a6280;background:#13283a;color:#f2f7fa;font:inherit;font-weight:700;cursor:pointer}
.pfh button.haupt{background:#e9fbff;border-color:#e9fbff;color:#06141d}
.pfh button:focus-visible{outline:.125rem solid #83baff;outline-offset:.125rem}
.pfh-fall{position:absolute;z-index:1;left:50%;top:calc(var(--pfh-oben,0rem) + 7.25rem);transform:translateX(-50%);display:flex;align-items:center;gap:.75rem;width:max-content;max-width:calc(100% - 1.5rem);box-sizing:border-box;padding:.5rem .5rem .5rem 1rem;border-radius:.75rem;background:#13283a;box-shadow:0 .75rem 1.5rem -.75rem #000a}
.pfh-fall p{margin:0;min-width:0;text-align:left;font-size:var(--fs-md);line-height:1.25rem}.pfh-fall b,.pfh-fall small{display:block}.pfh-fall b{color:#f2f7fa}.pfh-fall small{font-size:var(--fs-sm);color:#a9bccb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (min-width:60rem){.pfh-fall{left:4.75rem;transform:none;max-width:32rem}}
@media (max-width:30rem){.pfh-fall{gap:.25rem;width:calc(100% - 1.5rem)}.pfh-fall p{flex:1}}
.pfh-fall button{flex:none;padding:0 .875rem;font-size:var(--fs-md);font-weight:600}.pfh-fall button.weg{width:2.75rem;padding:0;border:0;background:none;font-size:var(--fs-2xl);font-weight:400}`

/** « 23.12., 14:05 Uhr », in Berlin : die Lesung kann von gestern sein. */
const uhrzeit = (ms) => `${new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(ms)} ${tt('Uhr')}`

export default function FassungHost({ profil, onZu, porten = PORTEN }) {
  const ref = useRef(null), dach = useRef(null), B = useRef(null), zu = useRef(onZu), gelerntRef = useRef(null)
  const [b, setB] = useState({ phase: 'laden', src: null, grund: null }), [alterFall, setAlterFall] = useState(null), [ohrFrage, setOhrFrage] = useState(null)   // alterFall : le dossier qu'une page d'avant n'a pas su ouvrir
  useEffect(() => { zu.current = onZu }, [onZu])
  const konto = porten.wer()   // un autre compte, même profil : une scène neuve, rien de l'ancienne
  useLayoutEffect(() => bandFolgen(dach.current), [])   // vor dem ersten Bild: die Zeile der drei Reiter bleibt oben stehen, ohne Sprung
  useEffect(() => updateBegleiten(), [])   // eine neue Fassung der App: nie mitten in einer Simulation, und danach wieder hier
  useEffect(() => {
    zielMerken()   // « Im Leitwerk zeigen » : la page ouvre la maison de cet écran
    const ruhig = { schluessel: konto ? `${konto}|${profil}` : null, antrieb: (o) => porten.antrieb(o, profil), horcher: porten.horcher }, M = porten.halten ? porten.halten(ruhig) : ruhig
    const X = B.current = buehneNeu({ antrieb: M.antrieb, horcher: M.horcher, letzte: porten.letzte(konto, profil), lebt: porten.lebt, wer: konto, werJetzt: porten.wer, ich: ichVon(profil), rechte: () => planspielRechte(profil), gelernt: () => gelerntRef.current, mensch: porten.mensch(profil), ursprung: window.location.origin, zeige: (x) => { durch(); setB(x) }, schliessen: () => { durch(); if (zu.current) zu.current() } })
    if (ref.current) X.rahmenSetzen(ref.current)
    const josanAb = josanAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow, aelter: setAlterFall })
    const josanHierAb = josanStadtAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow, stand: () => X.stand(), profil, k: ichVon(profil).k })   // la question reçoit sa réponse dans la ville ; ce qu'elle ne sait pas va à l'assistant
    const stimmeAb = stadtStimmeAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow, profil, fragen: (ok) => { const f = (ja) => { setOhrFrage(null); ok(ja) }; setOhrFrage(() => f); return () => f(null) } })   // FONCTIONS-2 25.12 : Wily hört und spricht in der Stadt (clé zwilling:stadt_stimme_1225)
    const gestenAb = gestenAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow })   // ein Handgriff der Stadt öffnet seinen Bildschirm
    const weiterAb = weiterAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow })   // SMART-3 26.12 : dieselbe Sache weiter in Smart, Team oder Wily (clé zwilling:vier_apps_1226 ; éteinte : aucun chemin)
    const rechteAb = rechteAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow, profil })   // RECHTE.planspiel, aussi quand l'Administrator le change
    const gelerntAb = gelerntAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow })   // ZWILLING-SMART-4 24.12 : « n Sachen gelernt. · Ansehen » de la page ouvre Wily (clé zwilling:ein_gedaechtnis_1224 ; éteinte : ok false)
    gelerntFuerStadt({ profil }).then((g) => { if (B.current !== X) return; gelerntRef.current = g; X.gelerntNeu() }, () => {})   // K7 24.12 : arrivé après la ville, il la rejoint ; la réponse d'un profil quitté ne compte pas
    window.addEventListener('message', X.nachricht); window.addEventListener('online', X.netzWieder); X.los()
    const h = document.documentElement, alt = h.style.overflow; h.style.overflow = 'hidden'
    return () => { window.removeEventListener('message', X.nachricht); window.removeEventListener('online', X.netzWieder); josanAb(); josanHierAb(); stimmeAb(); gestenAb(); weiterAb(); rechteAb(); gelerntAb(); gelerntRef.current = null; X.stop(); h.style.overflow = alt }
  }, [profil, konto, porten])
  useEffect(() => (b.phase === 'seite' && porten.ruhe && porten.ruhe() ? ruheHalten() : undefined), [b.phase, porten])   // die Stadt deckt alles: die App dahinter zeichnet sich nicht neu
  const rahmen = (el) => { ref.current = el; if (el && B.current) B.current.rahmenSetzen(el) }   // la page parle avant la fin de son chargement
  const zurueck = <button type="button" data-geste="planspiel-fassung-zu" onClick={() => onZu && onZu()}>{tt('Zurück zur App')}</button>
  return (
    <div ref={dach} className="pfh" role="dialog" aria-modal={zwillingModulAn() ? undefined : 'true'} aria-label={tt('Digitaler Zwilling')} data-anker="planspiel-fassung.host" data-phase={b.phase}>
      <style>{CSS}</style>
      {b.src ? <iframe key={b.src} ref={rahmen} src={b.src} title={tt('JOSAN Digitaler Zwilling')} allow="fullscreen; clipboard-write" inert={b.phase !== 'seite'} onLoad={(e) => B.current && B.current.geladen(e.currentTarget)} /> : null}
      {ohrFrage && b.phase === 'seite' ? <StadtOhrErlaubnis antwort={ohrFrage} /> : null}
      {alterFall && b.phase === 'seite' ? <div className="pfh-fall" role="status"><p><b>{tt('Gesamtansicht geöffnet')}</b><small>{alterFall.titel}</small></p><button type="button" onClick={() => { const d = alterFall; setAlterFall(null); if (!dossierHeim(d) && onZu) onZu() }}>{tt('Fall wiederfinden')}</button><button type="button" className="weg" aria-label={tt('Fall schließen')} onClick={() => setAlterFall(null)}>×</button></div> : null}
      {b.phase === 'laden' ? <div className="pfh-mitte"><p role="status">{tt('Die Stadt wird aufgebaut …')}</p>{b.anteil > 0 ? <progress max="1" value={b.anteil} aria-label={tt('Daten der App gelesen')} /> : null}{zurueck}</div> : null}
      {b.phase === 'fehler' ? <div className="pfh-mitte"><p role="alert">{tt(GRUND[b.grund] || GRUND.start)}</p>{b.grund === 'seite' && b.stand ? <p>{tt('Letzter Stand')}: {uhrzeit(b.stand)}</p> : null}<div className="pfh-reihe"><button type="button" className="haupt" data-geste="planspiel-fassung-nochmal" onClick={() => B.current && B.current.nochmal()}>{tt('Noch einmal versuchen')}</button>{zurueck}</div></div> : null}
    </div>
  )
}
