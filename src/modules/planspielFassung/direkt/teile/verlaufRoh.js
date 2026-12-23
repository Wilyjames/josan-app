// Die Einträge des Verlaufs, wie die App sie liest ; gelesen neben allem anderen, behalten und nur am Ende ergänzt (../verlaufSpeicher.js). Die Form der Stadt: verlauf.js.
import { verlaufSpeicherNeu, MAX } from '../verlaufSpeicher.js'
import { rechteRoh } from '../../../../lib/rechteSpeicher.js'

export const SPEICHER = verlaufSpeicherNeu()
let roh = null, marke = 0   // andere Rechte: eine andere Lesung
const rechte = () => { const r = rechteRoh(), z = r && r.zeilen, t = z ? JSON.stringify(z.map((x) => `${x.rolle}|${x.permission}`).sort()) : ''; if (t !== roh) { roh = t; marke++ } return marke }
const konto = () => { try { return window.storage.kontoId() || null } catch { return null } }
export const teil = {
  name: 'verlauf_roh', daneben: true, braucht: [], liefert: ['VERLAUFROH'], tabellen: ['event_log', 'uhr'],
  async rechne(K) { const { liste, abgeschnitten } = await lesen(K); return { VERLAUFROH: letzte && letzte.liste === liste && letzte.abgeschnitten === abgeschnitten ? letzte : (letzte = { liste, abgeschnitten }) } },
}
let letzte = null
async function lesen(K) {
  const [{ tabelleLesen }, { verlaufGanzAus }] = await Promise.all([import('../../../../lib/verlaufTabelle.js'), import('../../../../lib/verlaufGanzAus.js')])
  if (verlaufGanzAus()) throw new Error('Der Verlauf ist in der App ausgeschaltet')
  const k = konto(); return SPEICHER.lesen({ lesen: tabelleLesen, wer: k ? `${k}|${K.profil}|${rechte()}` : null, jetzt: K.jetzt, max: MAX })
}
