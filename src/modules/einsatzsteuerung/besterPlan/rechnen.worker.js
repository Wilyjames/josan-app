// ============================================================
//  24.12.2026 · LE MEILLEUR PLAN AVANT « PLAN SENDEN » — LA RECHERCHE HORS DU FIL DE L'ÉCRAN.
//  Même forme que planspielFassung/direkt/szenen.worker.js : reçoit l'entrée déjà préparée par la page, sa carte des clés
//  et les noms des outils des métiers qu'elle a posés ; rend le résultat du même code que la page (optimum/zwillingModell.js).
//  Aucun réseau, aucune écriture, aucune clé de session.
// ============================================================
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../fuhrpark/logic.js'
import { sitzplaetze } from '../../fahrgemeinschaft/sitze.js'
import { artikelStand, materialVerlauf } from '../../material/logic.js'
import { suchLinks, suchFiche } from '../../unterkunft/entscheidung.js'
import { v2WerkzeugeSetzen } from '../../v2/anschluss/werkzeugTor.js'
import { nachweiseImWorker } from './nachweiseWorker1226.js'
import { schalterLeserSetzen } from '../../../lib/schalterKarte.js'
import { werDaSetzen } from '../../../lib/verfuegbarkeit/wirksam1226.js'
import { vorschlagen, vorschlagenFuer } from '../../planspiel1215/host/plan1222/optimum/zwillingModell.js'

const WERKZEUGE = { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche }
self.onmessage = (e) => {
<<<<<<< HEAD
  const { nr, EIN, karte, werDa, werkzeuge, montag, urteile } = e.data || {}
=======
  const { nr, EIN, karte, werkzeuge, montag } = e.data || {}
>>>>>>> af7aa2909ed
  try {
    schalterLeserSetzen(() => karte || {}); werDaSetzen(werDa || null)
    v2WerkzeugeSetzen(Object.fromEntries(Object.entries(WERKZEUGE).filter(([n]) => (werkzeuge || []).includes(n))))
    nachweiseImWorker(EIN && EIN.stand)
    self.postMessage({ nr, wert: montag ? vorschlagenFuer(EIN, montag) : vorschlagen(EIN) })
  } catch (f) { self.postMessage({ nr, fehler: String((f && f.message) || f).slice(0, 200) }) }
}
