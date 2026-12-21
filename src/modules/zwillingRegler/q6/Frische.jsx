// ============================================================
//  Z1 · Q6 (13.12.2026) — ch. 15 Leitstand « chaque chiffre porte sa fraîcheur » : l'âge de chaque exception.
//  Le plus ancien cas ouvert de la règle (date portée par le fait : seit, stand, createdAt, tag) → « seit heute »,
//  « seit gestern », « seit 3 Tagen ». Sans date : rien (jamais un âge inventé). Clé AUS : rien n'est rendu.
// ============================================================
import { tt } from "../../../i18n.js";
import { q6An } from "./schalter.js";

import { aeltesterFall, alterText, tageZwischen, tag } from "./alter.js";

/** La pastille d'âge d'une exception du Leitstand (une ligne dans Leitstand.jsx). */
export function AusnahmeAlter({ faelle, regel, heute }) {
  if (!q6An()) return null;
  const seit = aeltesterFall(faelle, regel);
  const t = alterText(seit, heute);
  if (!t) return null;
  const n = tageZwischen(seit, tag(heute));
  return <span className="zlv-marke" data-alter={n} {...(n >= 3 ? { "data-ton": "warn" } : {})} title={`${tt("Ältester offener Fall")}: ${seit}`}>{tt(t)}</span>;
}
