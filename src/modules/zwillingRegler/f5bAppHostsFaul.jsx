// ============================================================
//  VITESSE 1218 — les hôtes Zwilling d'App.jsx (f5bAppHosts.js), chargés à la demande (voie C22 : App.jsx ne change
//  que le chemin de son `import * as ZwVh`, ligne 79). Importés statiquement, ils tiraient ≈ 80 Ko dans `geteilt`,
//  chargé à chaque démarrage, alors qu'ils ne se montrent que sur leurs écrans (Anträge, Finanzen, Bilanz, Cockpit,
//  Periode, Personal, Wochenplan, WhatsApp). Même nom, mêmes props, même rendu une fois posé ; préchargés après le
//  démarrage (`nachDemStart`). Banc : src/__tests__/vitesse-1218/faul-hosts.test.jsx
// ============================================================
import { faul } from "../../components/FaulerBildschirm.jsx";
import { nachDemStart } from "../../lib/imLeerlauf.js";

const Alle = faul(() => import("./f5bAppHostsAlle.jsx"), { still: true });
nachDemStart(() => { Alle.vorladen().catch(() => { /* l'échec repasse par la Grenze au montage */ }); });
const host = (was) => { const H = (props) => <Alle was={was} {...props} />; H.displayName = was; return H; };
export const ZwillingWaErinnerung = host("ZwillingWaErinnerung");
export const PeriodeZwilling = host("PeriodeZwilling");
export const AntrZwilling = host("AntrZwilling");
export const FinanzenZwilling = host("FinanzenZwilling");
export const BilanzZwilling = host("BilanzZwilling");
export const CockpitKette = host("CockpitKette");
export const PlanZwilling = host("PlanZwilling");
export const PersonalZwilling = host("PersonalZwilling");
/** La liste des hôtes relayés : celle de f5bAppHosts.js (le banc vérifie qu'elle n'en oublie aucun). */
export const HOSTS = ["ZwillingWaErinnerung", "PeriodeZwilling", "AntrZwilling", "FinanzenZwilling", "BilanzZwilling", "CockpitKette", "PlanZwilling", "PersonalZwilling"];
