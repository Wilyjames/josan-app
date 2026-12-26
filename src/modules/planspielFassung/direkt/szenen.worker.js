// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT : LES 16 SCÈNES HORS DU FIL DE L'ÉCRAN (C2-PLAN-BILD, 23.12.2026 ; essai et mesure de K2). Même forme que v2/anschluss/laufWorker.js.
//  Reçoit l'état déjà lu par la page, sa carte des clés et les noms des outils des métiers qu'elle a posés ; rend le résultat du même code que la page.
//  Aucun réseau, aucune écriture, aucune clé de session.
// ============================================================
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../fuhrpark/logic.js'
import { sitzplaetze } from '../../fahrgemeinschaft/sitze.js'
import { artikelStand, materialVerlauf } from '../../material/logic.js'
import { suchLinks, suchFiche } from '../../unterkunft/entscheidung.js'
import { v2WerkzeugeSetzen } from '../../v2/anschluss/werkzeugTor.js'
import { schalterLeserSetzen } from '../../../lib/schalterKarte.js'
import { werDaSetzen } from '../../../lib/verfuegbarkeit/wirksam1226.js'
import * as SZ from '../../planspiel1215/host/plan1222/simkern/szenarien.js'
import { rechnen, merkNeu } from '../../planspiel1215/host/plan1222/simkern/index.js'
import { nachweiseImWorker } from '../../einsatzsteuerung/besterPlan/nachweiseWorker1226.js'
import { szenenRechnen } from './kommt/szenenRechnen.js'

const WERKZEUGE = { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche }
self.onmessage = async (e) => {
  const { nr, EIN, karte, werDa, werkzeuge } = e.data || {}
  try {
    schalterLeserSetzen(() => karte || {}); werDaSetzen(werDa || null)
    // un outil que la page n'a pas (encore) reste absent ici aussi : « nicht gelesen », comme chez elle
    v2WerkzeugeSetzen(Object.fromEntries(Object.entries(WERKZEUGE).filter(([n]) => (werkzeuge || []).includes(n))))
    nachweiseImWorker(EIN && EIN.stand)   // das Ja / Nein, das der Motor gefragt hat
    self.postMessage({ nr, wert: await szenenRechnen(EIN, { SZ, rechnen, merk: merkNeu() }) })
  } catch (f) { self.postMessage({ nr, fehler: String((f && f.message) || f).slice(0, 200) }) }
}
