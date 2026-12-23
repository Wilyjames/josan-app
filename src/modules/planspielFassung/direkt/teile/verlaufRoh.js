// Die Einträge des Verlaufs, wie die App sie liest ; gelesen neben allem anderen, behalten und nur am Ende ergänzt (../verlaufSpeicher.js). Die Form der Stadt: verlauf.js.
import { verlaufSpeicherNeu, MAX } from '../verlaufSpeicher.js'
import { GEFRAGT, VERLAUF_TAGE } from '../nachfrage.js'
import { rechteRoh } from '../../../../lib/rechteSpeicher.js'

export const SPEICHER = verlaufSpeicherNeu()
let roh = null, marke = 0   // andere Rechte: eine andere Lesung
const rechte = () => { const r = rechteRoh(), z = r && r.zeilen, t = z ? JSON.stringify(z.map((x) => `${x.rolle}|${x.permission}`).sort()) : ''; if (t !== roh) { roh = t; marke++ } return marke }
const konto = () => { try { return window.storage.kontoId() || null } catch { return null } }
export const teil = {
  name: 'verlauf_roh', daneben: true, braucht: [], liefert: ['VERLAUFROH'], tabellen: ['event_log', 'uhr'],
  async rechne(K) { const { liste, abgeschnitten, seit } = await lesen(K); return { VERLAUFROH: letzte && letzte.liste === liste && letzte.abgeschnitten === abgeschnitten && letzte.seit === seit ? letzte : (letzte = { liste, abgeschnitten, seit }) } },
}
let letzte = null
/** Zwei Wochen, ab Mitternacht in Berlin: der erste Tag ist ganz, und mit ihm die Vorwoche. Weiter zurück nur, wenn die Seite danach gefragt hat. */
async function abMs(heute) {
  if (GEFRAGT.ab === '') return null   // alles
  const { berlinMinuten } = await import('../../../v2/kern/zeit.js'), vor = new Date(Date.parse(heute + 'T12:00:00Z') - VERLAUF_TAGE * 864e5).toISOString().slice(0, 10)
  return berlinMinuten(GEFRAGT.ab !== null && GEFRAGT.ab < vor ? GEFRAGT.ab : vor, '00:00') * 60000
}
async function lesen(K) {
  const [{ tabelleLesen }, { verlaufGanzAus }] = await Promise.all([import('../../../../lib/verlaufTabelle.js'), import('../../../../lib/verlaufGanzAus.js')])
  if (verlaufGanzAus()) throw new Error('Der Verlauf ist in der App ausgeschaltet')
  const k = konto(); return SPEICHER.lesen({ lesen: tabelleLesen, wer: k ? `${k}|${K.profil}|${rechte()}` : null, jetzt: K.jetzt, max: MAX, ab: await abMs(K.heute) })
}
