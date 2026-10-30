// 30.10.2026 · K3-FIX W1-e (Audit 18-H2) — liest Konto, Standard und Feiertage
// für die Vorschau auf der Antragskarte. Die Regel steht in ./urlaubGenehmigung.js.
import { useCallback } from "react";
import { useVerwaltung } from "../verwaltung/hooks.js";
import { urlaubsAnspruchStandard } from "../../lib/vertrag.js";
import { maByName } from "../../lib/lohn.js";
import { feiertageZeitraum } from "./wirkung.js";
import { urlaubGenehmigungVorschau } from "./urlaubGenehmigung.js";

/** (antrag) → Vorschau, oder `null` (kein Urlaub, Daten laden noch). */
export function useUrlaubVorschau(data) {
  const vw = useVerwaltung();
  const sd = data && data.stammdaten;
  return useCallback((a) => {
    if (!a || a.typ !== "urlaub" || vw.laedt) return null;
    const m = maByName(sd, a.name);
    const konto = m ? (vw.urlaubKonto || {})[m.id] || null : null;
    return urlaubGenehmigungVorschau({ antrag: a, konto, standard: m ? urlaubsAnspruchStandard(m) : null,
      feiertage: feiertageZeitraum(sd, a.von, a.bis || a.von) });
  }, [vw.laedt, vw.urlaubKonto, sd]);
}
