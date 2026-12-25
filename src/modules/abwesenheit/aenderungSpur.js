// 12.11.2026 · T06 (M1.ba-02) — la trace (n°158) des portes de l'Änderung
// (repository.js, abwesenheitAenderungTor). À part, pour que la porte des
// absences garde ses deux traces d'origine (banc gs0-abwesenheit ⑦) ; un
// appel LITTÉRAL par code, pour que le balayage du journal (K-1676) les voie.
import { logEreignis } from "../../lib/verlauf.js";

const ohneAktion = ({ aktion: _weg, domaene: _d, ...rest } = {}) => rest;
export const aenderungSpur = {
  beantragt: (x) => logEreignis({ domaene: "antraege", aktion: "urlaub_aenderung_beantragt", ...ohneAktion(x) }),
  angenommen: (x) => logEreignis({ domaene: "antraege", aktion: "urlaub_aenderung_angenommen", ...ohneAktion(x) }),
  abgelehnt: (x) => logEreignis({ domaene: "antraege", aktion: "urlaub_aenderung_abgelehnt", ...ohneAktion(x) }),
  /** A1 25.12 : la réponse aux jours proposés (datumVorschlag.js). */
  datumBeantwortet: (x) => logEreignis({ domaene: "antraege", aktion: "urlaub_datum_beantwortet", ...ohneAktion(x) }),
};
