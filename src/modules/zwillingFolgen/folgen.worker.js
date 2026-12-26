// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · LE CALCUL HORS DU FIL DE L'ÉCRAN.
//  Même forme que einsatzsteuerung/besterPlan/rechnen.worker.js : reçoit l'entrée déjà préparée par la page, sa carte des clés et les noms
//  des outils des métiers qu'elle a posés ; rend le résultat du même code que la page (simkern/index.js, rechnen).
//  Aucun réseau, aucune écriture, aucune clé de session.
// ============================================================
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../fuhrpark/logic.js'
import { sitzplaetze } from '../fahrgemeinschaft/sitze.js'
import { artikelStand, materialVerlauf } from '../material/logic.js'
import { suchLinks, suchFiche } from '../unterkunft/entscheidung.js'
import { v2WerkzeugeSetzen } from '../v2/anschluss/werkzeugTor.js'
import { schalterLeserSetzen } from '../../lib/schalterKarte.js'
<<<<<<< HEAD
import { werDaSetzen } from '../../lib/verfuegbarkeit/wirksam1226.js'
=======
import { nachweiseImWorker } from '../einsatzsteuerung/besterPlan/nachweiseWorker1226.js'
>>>>>>> af7aa2909ed
import { rechnen } from '../planspiel1215/host/plan1222/simkern/index.js'

const WERKZEUGE = { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche }
self.onmessage = (e) => {
  const { nr, EIN, ereignisse, opt, karte, werDa, werkzeuge } = e.data || {}
  try {
    schalterLeserSetzen(() => karte || {}); werDaSetzen(werDa || null)
    v2WerkzeugeSetzen(Object.fromEntries(Object.entries(WERKZEUGE).filter(([n]) => (werkzeuge || []).includes(n))))
    nachweiseImWorker(EIN && EIN.stand)
    self.postMessage({ nr, wert: rechnen(EIN, ereignisse, opt || {}) })
  } catch (f) { self.postMessage({ nr, fehler: String((f && f.message) || f).slice(0, 200) }) }
}
