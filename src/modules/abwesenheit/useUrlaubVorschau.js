// 30.10.2026 · K3-FIX W1-e (Audit 18-H2) — liest Konto, Standard und Feiertage
// für die Vorschau auf der Antragskarte. Die Regel steht in ./urlaubGenehmigung.js.
import { useCallback, useEffect, useState } from "react";
import { sGet } from "../../lib/storage.js";
import { belegteTageAusFakten } from "../verwaltung/logic.js";
import { useVerwaltung } from "../verwaltung/hooks.js";
import { urlaubAnspruchStandardFest } from "../verwaltung/urlaubSaisieFest.js";   // « nicht erfasst » (12.11) : EIN = aucun 24/12 du contrat, rien saisi = « Rest unbekannt » ; AUS = prod
import { allEinsaetze } from "../../lib/woche.js";   // rev 1111 : le Mitarbeiter se trouve comme à la réservation (maVonAntrag)
import { feiertageZeitraum, feiertageFuerKonto, maVonAntrag } from "./wirkung.js";
import { urlaubGenehmigungVorschau } from "./urlaubGenehmigung.js"; import { useIstFuerUrlaub } from "./useIstFuerUrlaub.js";   // B1c (17.11)

/** (antrag) → Vorschau, oder `null` (kein Urlaub, Daten laden noch).
 *  `antraege` + `state:buero` : der Rest „vorher“ ist der effektive Rest wie im
 *  Urlaub-Schirm (n°235) — ein Krank mit AU im Urlaub gibt seine Tage zurück. */
export function useUrlaubVorschau(data, antraege = []) {
  const vw = useVerwaltung();
  const sd = data && data.stammdaten;
  const [buero, setBuero] = useState([]); const ist = useIstFuerUrlaub();
  useEffect(() => {
    let ok = true;
    sGet("state:buero", []).then((l) => { if (ok) setBuero(Array.isArray(l) ? l : []); }).catch(() => {});
    return () => { ok = false; };
  }, [vw.urlaubKonto]);
  return useCallback((a) => {
    if (!a || a.typ !== "urlaub" || vw.laedt) return null;
    const m = maVonAntrag(a, sd);   // rev 1111 TRANCHÉ : `maId` d'abord, le nom sinon — le même que `urlaubGenehmigtWirkung` débitera
    const konto = m ? (vw.urlaubKonto || {})[m.id] || null : null;
    const belegtDurch = m && konto ? belegteTageAusFakten({ ma: m, antraege, buero,
      schulungen: vw.schulungen || [], feiertage: feiertageFuerKonto(sd, konto), einsaetze: data && Array.isArray(data.weeks) ? allEinsaetze(data) : null, ist }) : null;   // audit 10.11 Urlaub B1 : la Schicht payée garde son jour
    return urlaubGenehmigungVorschau({ antrag: a, konto, standard: m ? urlaubAnspruchStandardFest(m, konto && konto.jahr) : null,   /* P1 P54 (d1) delta M5 (2xnd · 1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date */
      feiertage: feiertageZeitraum(sd, a.von, a.bis || a.von), belegtDurch });
  }, [vw.laedt, vw.urlaubKonto, vw.schulungen, sd, antraege, buero, data, ist]);
}
