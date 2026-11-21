// ============================================================
//  M8 · nuit 21.11.2026 — planung:ersetzt_hinweis_1121 (AUS par défaut, décision M6 56dn).
//  Plan de la Disposition, ligne du Kasten : Y a remplacé X, qui avait CONFIRMÉ cette Schicht.
//  La case de Y est « offen » ; la marque dit « Zuvor bestätigt von <Name> » tant que Y n'a
//  pas confirmé et que X n'est pas revenu. Source : conf2 seul (lib/planung/
//  bestaetigteSchichtSchutz.js `zuvorBestaetigtVon`). Clé AUS : rien, pas un octet.
// ============================================================
import { tt } from "../../../i18n.js";
import { ersetztHinweisAn, zuvorBestaetigtVon, ERSETZT_TEXT } from "../../../lib/planung/bestaetigteSchichtSchutz.js";

export default function ZuvorBestaetigtMarke({ conf2, week, bi, d, pi, mitarbeiter }) {
  if (!ersetztHinweisAn()) return null;
  const x = zuvorBestaetigtVon({ conf2, week, bi, d, pi, mitarbeiter });
  if (!x) return null;
  return <span className="wchip blue" data-zuvor-bestaetigt="1" style={{ textTransform: "none" }}>{tt(ERSETZT_TEXT)} {x.name}</span>;
}
