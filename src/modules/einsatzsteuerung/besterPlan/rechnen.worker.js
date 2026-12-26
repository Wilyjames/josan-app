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
import { medizinRichterSetzen } from '../../v2/anschluss/juges/dokumente.js'
import { maPlanbarVerdeckt, medizinAntwortenSetzen } from '../../verwaltung/medizinUrteil.js'
import { schalterLeserSetzen } from '../../../lib/schalterKarte.js'
import { werDaSetzen } from '../../../lib/verfuegbarkeit/wirksam1226.js'
import { vorschlagen, vorschlagenFuer } from '../../planspiel1215/host/plan1222/optimum/zwillingModell.js'

const WERKZEUGE = { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche }
self.onmessage = (e) => {
  const { nr, EIN, karte, werDa, werkzeuge, montag, urteile } = e.data || {}
  try {
    schalterLeserSetzen(() => karte || {}); werDaSetzen(werDa || null)
    v2WerkzeugeSetzen(Object.fromEntries(Object.entries(WERKZEUGE).filter(([n]) => (werkzeuge || []).includes(n))))
    if (Array.isArray(urteile)) { medizinAntwortenSetzen(urteile); medizinRichterSetzen((...a) => maPlanbarVerdeckt(...a)) }   // das Ja / Nein des Servers, von der Seite gefragt ; hier geht keine Frage hinaus
    self.postMessage({ nr, wert: montag ? vorschlagenFuer(EIN, montag) : vorschlagen(EIN) })
  } catch (f) { self.postMessage({ nr, fehler: String((f && f.message) || f).slice(0, 200) }) }
}
