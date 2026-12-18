// ============================================================
//  V2 · C2-AUDIT-RESTE (compte 2, lot I8, 19.12.2026) · berichtZeile.jsx — la ligne « Neu berechnet » du Vergleich
//  (concept 2.4 : « chaque résultat indique les objets recalculés, les objets inchangés et les sources non lues » ;
//  AUDIT-02-03 2.4c). Calcul : auditreste/reste.js variantenBericht → zeit/lage.js vergleichBericht (inchangé).
//  Clé concept:v2_audit_reste_1219 AUS → mitBerichtZeile rend LE MÊME tableau de lignes : Vergleich identique à l'octet.
// ============================================================
import { tt } from "../../../i18n.js";
import { v2AuditResteAn } from "../auditreste/schalter.js";
import { variantenBericht } from "../auditreste/reste.js";
import { kriseWelt, PLAENE } from "./kriseWelt.js";

const BERICHT = ["Neu berechnet", (v) => {
  const b = variantenBericht({ engagementIds: (PLAENE[v.id] && PLAENE[v.id].engagements) || [] }, kriseWelt());
  return <span data-v2-bericht={v.id}>{tt(b.text)}</span>;
}];

/** Clé AUS → les mêmes lignes (même référence) ; clé an → + la ligne « Neu berechnet ». */
export function mitBerichtZeile(zeilen, an = v2AuditResteAn) {
  return an() ? [...zeilen, BERICHT] : zeilen;
}
