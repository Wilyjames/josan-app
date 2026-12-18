// ============================================================
//  VITESSE 1218 — la bande Zwilling des écrans, chargée à la demande (voie C22 : App.jsx ne change que le chemin de
//  son import, ligne 80). La bande ne s'affiche sur aucun écran de départ (pas d'entrée « lage » dans modulKarte.js) ;
//  importée statiquement par App.jsx, elle tirait ≈ 200 Ko (WasWaerePanel, wasWaere.js, ablaufNetz.js…) dans
//  `geteilt`, chargé à chaque démarrage. Ici : `faul(…, { still: true })` (même filet que les écrans à la demande, sans
//  gabarit d'attente), préchargée APRÈS le démarrage (`nachDemStart` : fin du chargement, puis vrai repos).
//  Même bande, mêmes props, même résultat une fois posée. Banc : src/__tests__/vitesse-1218/faul-hosts.test.jsx
// ============================================================
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { nachDemStart } from "../../../lib/imLeerlauf.js";

const ZwillingModulBand = faul(() => import("./ZwillingModulBand.jsx"), { still: true });
nachDemStart(() => { ZwillingModulBand.vorladen().catch(() => { /* l'échec repasse par la Grenze au montage */ }); });
export default ZwillingModulBand;
