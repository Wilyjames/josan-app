// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LE MOTEUR HORS DU FIL DE L'ÉCRAN (C2-PLAN-BILD, 23.12.2026) — ④ l'entrée du Worker.
//  L'hôte (host/arbeiter.js) prête la session, la carte des clés et le profil ; le même antrieb.js qu'à l'écran tourne ici, et chaque appel qu'il fait à la
//  bühne part comme message. Fermer le Planspiel = terminate() : rien à ranger.
//  Aucun module de l'app avant le message « start » : ils lisent la session et la carte à leur chargement.
// ============================================================
import './huelle.js'
import { sitzungSetzen, fragenSetzen } from './zugang.js'

let nr = 0, M = null; const offen = new Map()
const fragen = (was) => new Promise((ok) => { const id = ++nr; offen.set(id, ok); self.postMessage({ art: 'frage', id, was }) })
const los = async (d) => {
  if (d.huelle) self.Capacitor = { isNativePlatform: () => true, getPlatform: () => d.huelle }
  sitzungSetzen(d.sitzung); fragenSetzen(() => fragen('sitzung'))
  // `nur: 'liste'` : seulement « Was jetzt bei dir liegt » (zwillingNeu) ; le même Worker, le même client en lecture seule
  // `nur: 'josan'` : Wilys eigene Lesung der Stadt, ein Durchgang, dann ist der Worker fertig (Z2 26.12)
  // vorab.js : les lectures partent pendant que le code du moteur arrive ; lui demande s'il les trouve en route
  const vorab = d.nur ? null : import('./vorab.js').then((m) => m.vorabStarten(d)).catch((e) => { console.warn('[planspiel-fassung] Worker: Vorab-Lesen', e); return false })
  const { motorStarten } = await (d.nur === 'liste' ? import('../../../zwillingNeu/kern/rechner.js') : d.nur === 'josan' ? import('../../josan/lesungArbeiter.js') : import('./motor.js')); return motorStarten({ profil: d.profil, karte: d.karte, akteur: d.akteur, geliehen: d.geliehen, rechte: d.rechte, gelesen: d.gelesen || null, vorrat: d.vorrat || null, vorabDa: vorab ? await vorab : false, fragen, senden: (x) => self.postMessage(x) })
}
self.onmessage = (e) => {
  const d = e.data || {}
  if (d.art === 'antwort') { const ok = offen.get(d.id); offen.delete(d.id); if (ok) ok(d.wert); return }
  if (d.art === 'sitzung') return sitzungSetzen(d.sitzung)
  if (d.art === 'start') { M = los(d); M.then(() => self.postMessage({ art: 'bereit' }), (f) => self.postMessage({ art: 'geht_nicht', grund: String((f && f.message) || f).slice(0, 300) })); return }
  if (M) M.then((m) => m.nachricht(d)).catch((f) => console.error(f))
}
