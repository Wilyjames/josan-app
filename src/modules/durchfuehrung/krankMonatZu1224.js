// Z4 (24.12.2026, remarque d'ABNAHME-2) — KRANK UND SCHICHT, MAIS DER MONAT IST ZU. Fermé avec « Trotzdem schließen », le mois gardait la question sans dire comment y répondre.
// Le droit est celui de la porte (`abschlussRepository.oeffnen` : Bereich « abschluss »), le nom des autres vient de la même liste. Rien n'est rouvert ni recalculé ici.
import { DROLE_LABEL, schreibRollen } from "../../lib/roles.js";
import { rechteDienst } from "../../lib/dienste.js";
import { monthLabel } from "../../lib/dates.js";

export function krankMonatZu(monat, { drole = "", schreibRechte = null, onMonat = null } = {}) {
  const darf = rechteDienst.darf("abschluss", drole || "", schreibRechte) === true;
  return { wort: monthLabel(monat), wer: schreibRollen("abschluss", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", "), oeffnen: darf && onMonat ? () => onMonat(monat) : null };
}
