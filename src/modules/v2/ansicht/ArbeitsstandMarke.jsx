// ============================================================
//  V2 · C2-AUDIT-04-05 (compte 2, 19.12.2026) · ArbeitsstandMarke.jsx — la marque « Arbeitsstand: … » (concept 5.5).
//  Posée à côté du bandeau Kopie/Quellen des écrans V2 (Teile.jsx reste intouché : un banc du compte 1 le fige).
//  Clé concept:v2_audit_04_05_1219 AUS → null : rien n'est rendu, écran identique à l'octet.
// ============================================================
import { tt } from "../../../i18n.js";
import { arbeitsstandVon } from "./arbeitsstand.js";
import { v2EchteDatenAn } from "../anschluss/schalter.js";

export function ArbeitsstandMarke({ stand = "kopie", wort = "" } = {}) {
  const as = arbeitsstandVon(stand, { echt: v2EchteDatenAn() });
  return as ? <p className="v2e-chip" role="status" data-v2-arbeitsstand={as.stand}>{tt(wort || as.text)}</p> : null;
}
