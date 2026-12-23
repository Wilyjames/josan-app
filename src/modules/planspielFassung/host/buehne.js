// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — LE DÉROULEMENT (sans React, testable) :
//   ① la page de la même origine démarre avec la dernière lecture, tout de suite et datée ; ② le direct part en même temps ;
//   ③ chaque passage arrive par postMessage ; ④ pas de dernière lecture (ou d'une autre version de la page) : la page démarre avec le
//   premier passage dès que ce qu'elle exige est là ; ⑤ une page qui n'écoute pas encore (pas de « bereit ») : l'hôte propose « Neu laden »,
//   jamais un rechargement sous les doigts.
//  Bild (ce que Host.jsx montre) : { phase: 'laden' | 'seite' | 'fehler', src, grund, neu, netz, gelesen, nichtGelesen }
// ============================================================
import { nachricht, vonSeite, startFehlt, PFAD } from './protokoll.js'
import { paketAus, paketGut, paketLegen, paketWeg } from './paket.js'

export const HOERT_NICHT_MS = 8000

/** La dernière lecture de CETTE session (même compte) : rouvrir montre la ville tout de suite. Vidée au changement de compte. */
let SITZUNG = null
export const sitzungLesen = (wer) => (SITZUNG && wer && SITZUNG.wer === wer ? SITZUNG : null)
export const sitzungVergessen = () => { SITZUNG = null }

export function buehneNeu({ antrieb, horcher, codeHolen, letzteHolen = async () => null, ablage, ursprung, wer = null, zeige, schliessen = () => {}, uebernehmen = () => {}, planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) }) {
  let lebt = true, rahmen = null, bereit = false, code = null, start = null, H = null, A = null, liest = false, warteT = null, runde = 0
  let bild = { phase: 'laden', src: null, grund: null, neu: false, netz: 'live', gelesen: null, nichtGelesen: [] }
  const setz = (x) => { if (!lebt) return; bild = { ...bild, ...x }; zeige(bild) }
  const post = (art, rest) => { const f = rahmen && rahmen.contentWindow; if (!f || !bereit) return false; f.postMessage(nachricht(art, rest), ursprung); return true }
  const standSenden = () => { const z = H && H.zustand(); post('stand', { netz: z ? z.netz : 'unterbrochen', seit: z ? z.seit : null, gelesen: bild.gelesen, liest }) }
  const seiteStarten = (paket, gelesen) => {
    if (!paketLegen(paket, ablage)) { setz({ phase: 'fehler', grund: 'speicher' }); return }
    bereit = false; runde += 1; start = paket; setz({ phase: 'seite', src: `${PFAD}?von=laden&n=${runde}`, gelesen, neu: false, grund: null })
  }
  let startet = null
  const mitDirektStarten = async () => {
    if (!lebt || start || startet || !code) return
    const w = A.werte(); if (startFehlt(w).length) return
    startet = (async () => { const am = A.ganz().gelesen, p = await paketAus(w, code); if (lebt && !start) seiteStarten(p, am) })()
    try { await startet } catch (e) { console.error(e); setz({ phase: 'fehler', grund: 'start' }) } finally { startet = null }
  }
  A = antrieb({
    gib: (p) => {
      if (!lebt) return; SITZUNG = wer ? { wer, werte: A.werte(), gelesen: p.gelesen } : null
      const neuesDa = Object.keys(p.bloecke).length > 0
      if (start) { const da = post('daten', { nr: p.nr, herkunft: 'direkt', gelesen: p.gelesen, bloecke: p.bloecke, nichtGelesen: p.nichtGelesen }); setz({ nichtGelesen: p.nichtGelesen, ...(da ? { gelesen: p.gelesen } : neuesDa && bild.taub ? { neu: true } : {}) }) }
      else { setz({ nichtGelesen: p.nichtGelesen }); mitDirektStarten() }
    },
    arbeitet: (an) => {
      liest = an; standSenden()
      if (!an && lebt && !start && !startet && code && startFehlt(A.werte()).length) setz({ phase: 'fehler', grund: 'daten' })   // le premier passage est fini et il manque de quoi dessiner : dit, et relu tout seul
    },
  })
  const los = async () => {
    setz({ phase: 'laden', grund: null })
    A.tabellen().then((t) => { if (lebt && !H) H = horcher({ tabellen: t, wecken: (s) => A.wecken(s), zustand: (z) => { setz({ netz: z.netz }); standSenden() } }) }, (e) => console.error(e))
    A.wecken()
    try { code = await codeHolen() } catch { code = null }
    if (!lebt) return; if (!code) { setz({ phase: 'fehler', grund: 'seite' }); return }
    const s = sitzungLesen(wer)
    if (s && !startFehlt(s.werte).length) { try { const p = await paketAus(s.werte, code); if (lebt && !start) seiteStarten(p, s.gelesen) } catch (e) { console.error(e) } }
    if (!start) { let l = null; try { l = await letzteHolen(code) } catch (e) { console.warn('[planspiel-fassung] letzte Lesung nicht da', e) } if (lebt && !start && !startet && paketGut(l, code)) seiteStarten(l, l.gelesen || null) }
    mitDirektStarten()
  }
  const nachricht_ = (e) => {
    const d = lebt ? vonSeite(e, { ursprung, fenster: rahmen && rahmen.contentWindow }) : null; if (!d) return
    if (d.art === 'bereit') { bereit = true; if (warteT !== null) { abbrechen(warteT); warteT = null } setz({ taub: false, neu: false }); standSenden(); const g = A.ganz(); if (g) { post('daten', { nr: g.nr, herkunft: 'direkt', gelesen: g.gelesen, bloecke: g.bloecke, nichtGelesen: g.nichtGelesen }); setz({ gelesen: g.gelesen }) } }
    else if (d.art === 'neuLesen') A.wecken()
    else if (d.art === 'schliessen') schliessen()
    else if (d.art === 'uebernehmen') uebernehmen(d.wahl)
  }
  return {
    los, nachricht: nachricht_, bild: () => bild,
    /** L'iframe est chargée : la marque « zurück » ferme l'hôte (sans quoi l'app s'ouvrirait dans son propre cadre). */
    geladen(el) {
      rahmen = el; if (warteT !== null) abbrechen(warteT)
      let ort = null; try { ort = el.contentWindow.location.pathname; const z = el.contentDocument.getElementById('zurApp'); if (z) z.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); schliessen() }, true) } catch { ort = null }
      if (ort !== null && !ort.startsWith(PFAD)) { paketWeg(ablage); setz({ phase: 'fehler', grund: 'seite', src: null }); return }
      warteT = planen(() => { warteT = null; if (!lebt || bereit) return; setz({ taub: true, ...(A.ganz() && Object.keys(A.ganz().bloecke).length ? { neu: true } : {}) }) }, HOERT_NICHT_MS)
    },
    rahmenSetzen(el) { rahmen = el },
    /** « Neu laden » : la page repart avec le dernier passage. */
    async neuLaden() { const w = A.werte(); if (startFehlt(w).length) return; start = null; await mitDirektStarten() },
    async nochmal() { start = null; await los() },
    stop() { lebt = false; if (warteT !== null) abbrechen(warteT); if (H) H.stop(); A.stop(); paketWeg(ablage) },
  }
}
