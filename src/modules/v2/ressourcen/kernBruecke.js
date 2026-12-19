// ============================================================
//  V2 · R-C — LE PONT VERS LE KERN DE R-A (src/modules/v2/kern, fusionné depuis reprise/v2-r-a-1216 @3b64b3d020).
//  Aucune règle ici : les noms courts que les moteurs R-C utilisent, posés sur le kern. Le Verdikt vient de
//  `kern.verdikt` (id FNV-64 stable, règle 1, contrôle `pruefeVerdikt`) ; R-C y ajoute seulement, à côté du format du
//  contrat, `engagementId`, `domaene` et le détail propre au domaine. Nuit : `kern.nacht(D)` = [D 18:00, D+1 06:00).
//  PUR.
// ============================================================
import {
  nacht, aufenthaltNaechte, enthaelt, ueberlappt, istSegment,
  tagSegment, tagVon, berlinMinuten, plusTage, istIsoTag, stundenText,
} from "../kern/zeit.js"; import { verdikt as kernVerdikt, schlechtester } from "../kern/verdikt.js";   // C 19.12 : chemins directs (statische Hülle d'App.jsx)

export { schlechtester, aufenthaltNaechte, ueberlappt, istSegment, tagSegment, tagVon, berlinMinuten, plusTage, istIsoTag, stundenText };

export const ZUSTAND = Object.freeze({ BEREIT: "bereit", ZU_BESTAETIGEN: "zu_bestaetigen", NICHT_MOEGLICH: "nicht_moeglich" });
export const GELESEN = "gelesen";
export const NICHT_GELESEN = "nicht gelesen";

/** Le segment de la nuit D selon le kern. */
export const nachtSegment = (iso) => nacht(iso).segment;

/** Les segments `liste` couvrent-ils `ziel` EN ENTIER ? (segments invalides ignorés) */
export const deckt = (liste, ziel) => istSegment(ziel) && enthaelt((liste || []).filter(istSegment), ziel);

export const datumDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : "—"; };

/** Verdikt du kern + `engagementId`, `domaene` et le détail du domaine (hors format du contrat, à côté). */
export function verdikt({ engagementId, segment, domaene, zustand, gruende = [], fehlend = [], quellen = {}, extra = {} }) {
  const v = kernVerdikt({ engagementId, segment, domaene, zustand, gruende, fehlend, quellen });
  return { ...v, engagementId, domaene, ...extra };
}
