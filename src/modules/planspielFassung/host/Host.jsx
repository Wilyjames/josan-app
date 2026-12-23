// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE (C2-VITESSE, 23.12.2026) — la page /planspiel-fassung/ dans l'app, en plein cadre, nourrie en direct.
//  « In der App übernehmen » est écouté par l'app elle-même (App.jsx, vue mein_zwilling → ../geste/), pas ici.
//  Le déroulement : buehne.js ; le langage avec la page : protokoll.js. L'hôte lit avec la session de la personne, il n'écrit rien.
// ============================================================
import { useEffect, useRef, useState } from 'react'
import { tt } from '../../../i18n.js'
import { supabase } from '../../../supabase.js'
import { DROLE_LABEL } from '../../../lib/roles.js'
import { rechtOderListe1219 } from '../../../lib/rollenRecht1219.js'
import { alleTeile } from '../direkt/lauf.js'
import { kontextNeu } from '../direkt/kontext.js'
import { ichVon } from '../direkt/ich.js'
import { josanAnschliessen } from '../josan/anschluss.js'
import { josanStadtAnschliessen } from '../josanStadt/anschluss.js'
import { gestenAnschliessen } from '../direkt/gesten/anschluss.js'
import { rechteAnschliessen, planspielRechte } from '../rechte/planspielRechte.js'
import { leseFehlerListe, aufLeseFehler } from '../../../lib/leseFehler.js'
import { zwillingEchtzeit } from '../../zwillingZustand/echtzeit.js'
import { readFromKarte } from '../../../data/backendFlag.js'
import { queryClient } from '../../../data/queryClient.js'
import { verlaufAkteur } from '../../../lib/verlauf.js'
import { antriebNeu } from './antrieb.js'
import { antriebImArbeiter } from './arbeiter.js'
import { leiheNeu } from './leihe.js'
import { lebtNeu } from './lebt.js'
import { horchen } from './horchen.js'
import { buehneNeu, sitzungVergessen } from './buehne.js'
import { halterNeu } from './halten.js'
import { letzteMitVorab } from './vorab.js'
import { bandFolgen } from './band.js'
import { updateBegleiten } from '../../pwa/rueckkehr.js'

const GRUND = {
  daten: 'Die Daten für die Stadt sind gerade nicht vollständig lesbar. Es wird gleich noch einmal gelesen.',
  seite: 'Das Planspiel lädt gerade nicht. Prüfe die Verbindung.',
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
.pfh button:focus-visible{outline:.125rem solid #83baff;outline-offset:.125rem}`

/** Le moteur attend quelques minutes quand on passe à un autre onglet (halten.js) ; une déconnexion ou un autre compte l'arrête et oublie sa lecture. */
const HALTER = halterNeu()
let wache = false
const wachen = () => { if (wache) return; wache = true; let wer; supabase.auth.onAuthStateChange((_e, s) => { const n = (s && s.user && s.user.id) || null; if (wer !== undefined && n !== wer) { HALTER.weg(); sitzungVergessen() } wer = n }) }

/** Les pièces réelles ; les bancs donnent les leurs. */
const PORTEN = {
  // le moteur tourne dans un Worker ; `hier` : le même, sur le fil de l'écran, si le navigateur n'en veut pas
  antrieb: (o, profil) => antriebImArbeiter(o, {
    profil, karte: readFromKarte, akteur: verlaufAkteur, leihe: leiheNeu({ client: queryClient, speicher: () => window.localStorage }), huelle: window.Capacitor && window.Capacitor.getPlatform ? window.Capacitor.getPlatform() : null,
    sitzung: async () => { const { data } = await supabase.auth.getSession(); return data ? data.session : null },
    aufSitzung: (f) => { const { data } = supabase.auth.onAuthStateChange((_e, s) => f(s)); return () => data.subscription.unsubscribe() },
    hier: () => antriebNeu({ ...o, teile: alleTeile, kontext: (alt) => kontextNeu({ sb: supabase, profil, alt }), leseFehler: { liste: leseFehlerListe, auf: aufLeseFehler }, lebt: lebtNeu(supabase) }),
  }),
  horcher: (o) => horchen({ ...o, speicher: window.storage, zwilling: (f) => zwillingEchtzeit(f, { an: () => true }) }),
  wer: () => { try { return window.storage.kontoId() || null } catch { return null } },
  // le droit de la session, pas le profil regardé dans la page ; le serveur juge de toute façon chaque geste
  mensch: (profil) => ({ name: DROLE_LABEL[profil] || '', darf: rechtOderListe1219('sonder.zwilling_selbst_einstellen', profil, ['chefin']) === true }),
  letzte: (wer, profil) => letzteMitVorab({ sb: supabase, wer, profil }),
  halten: (o) => { wachen(); return HALTER.nehmen(o) },
  lebt: lebtNeu(supabase),
}

export default function FassungHost({ profil, onZu, porten = PORTEN }) {
  const ref = useRef(null), dach = useRef(null), B = useRef(null), zu = useRef(onZu)
  const [b, setB] = useState({ phase: 'laden', src: null, grund: null })
  useEffect(() => { zu.current = onZu }, [onZu])
  const konto = porten.wer()   // un autre compte, même profil : une scène neuve, rien de l'ancienne
  useEffect(() => bandFolgen(dach.current), [])
  useEffect(() => updateBegleiten(), [])   // eine neue Fassung der App: nie mitten in einer Simulation, und danach wieder hier
  useEffect(() => {
    const ruhig = { schluessel: konto ? `${konto}|${profil}` : null, antrieb: (o) => porten.antrieb(o, profil), horcher: porten.horcher }, M = porten.halten ? porten.halten(ruhig) : ruhig
    const X = B.current = buehneNeu({ antrieb: M.antrieb, horcher: M.horcher, letzte: porten.letzte(konto, profil), lebt: porten.lebt, wer: konto, werJetzt: porten.wer, ich: ichVon(profil), rechte: () => planspielRechte(profil), mensch: porten.mensch(profil), ursprung: window.location.origin, zeige: setB, schliessen: () => zu.current && zu.current() })
    if (ref.current) X.rahmenSetzen(ref.current)
    const josanAb = josanAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow })
    const josanHierAb = josanStadtAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow, stand: () => X.stand(), profil, k: ichVon(profil).k })   // la question reçoit sa réponse dans la ville ; ce qu'elle ne sait pas va à l'assistant
    const gestenAb = gestenAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow })   // ein Handgriff der Stadt öffnet seinen Bildschirm
    const rechteAb = rechteAnschliessen({ rahmen: () => ref.current && ref.current.contentWindow, profil })   // RECHTE.planspiel, aussi quand l'Administrator le change
    window.addEventListener('message', X.nachricht); X.los()
    const h = document.documentElement, alt = h.style.overflow; h.style.overflow = 'hidden'
    return () => { window.removeEventListener('message', X.nachricht); josanAb(); josanHierAb(); gestenAb(); rechteAb(); X.stop(); h.style.overflow = alt }
  }, [profil, konto, porten])
  const rahmen = (el) => { ref.current = el; if (el && B.current) B.current.rahmenSetzen(el) }   // la page parle avant la fin de son chargement
  const zurueck = <button type="button" data-geste="planspiel-fassung-zu" onClick={() => onZu && onZu()}>{tt('Zurück zur App')}</button>
  return (
    <div ref={dach} className="pfh" role="dialog" aria-modal="true" aria-label={tt('Planspiel')} data-anker="planspiel-fassung.host" data-phase={b.phase}>
      <style>{CSS}</style>
      {b.src ? <iframe key={b.src} ref={rahmen} src={b.src} title={tt('JOSAN Planspiel')} allow="fullscreen; clipboard-write" inert={b.phase !== 'seite'} onLoad={(e) => B.current && B.current.geladen(e.currentTarget)} /> : null}
      {b.phase === 'laden' ? <div className="pfh-mitte"><p role="status">{tt('Die Stadt wird aufgebaut …')}</p>{b.anteil > 0 ? <progress max="1" value={b.anteil} aria-label={tt('Daten der App gelesen')} /> : null}{zurueck}</div> : null}
      {b.phase === 'fehler' ? <div className="pfh-mitte"><p role="alert">{tt(GRUND[b.grund] || GRUND.start)}</p><div className="pfh-reihe"><button type="button" className="haupt" data-geste="planspiel-fassung-nochmal" onClick={() => B.current && B.current.nochmal()}>{tt('Noch einmal versuchen')}</button>{zurueck}</div></div> : null}
    </div>
  )
}
