// 30.10.2026 · K3-FIX W1-e (Audit 18-H2) — liest Konto, Standard und Feiertage
// für die Vorschau auf der Antragskarte. Die Regel steht in ./urlaubGenehmigung.js.
import { useCallback, useEffect, useState } from "react";
import { sGetStand } from "../../lib/storage.js";
import { belegteTageAusFakten } from "../verwaltung/logic.js";
import { useVerwaltung } from "../verwaltung/hooks.js";
import { urlaubAnspruchStandardFest } from "../verwaltung/urlaubSaisieFest.js";   // « nicht erfasst » (12.11) : EIN = aucun 24/12 du contrat, rien saisi = « Rest unbekannt » ; AUS = prod
import { allEinsaetze } from "../../lib/woche.js";   // rev 1111 : le Mitarbeiter se trouve comme à la réservation (maVonAntrag)
import { feiertageZeitraum, feiertageFuerKonto, maVonAntrag } from "./wirkung.js";
import { urlaubGenehmigungVorschau } from "./urlaubGenehmigung.js"; import { useIstFuerUrlaub } from "./useIstFuerUrlaub.js";   // B1c (17.11)

export const BUERO_UNGELESEN = "ungelesen";
/** Bürotage nicht gelesen : pour un congé décompté, plus de Rest chiffré — « Rest nicht gelesen ». */
function nichtGelesen(v, a) {
  if (!v || !(a && a.typ === "urlaub") || v.art === "unbezahlt" || v.art === "bezahltNichtVomKonto") return v;
  return { art: "nichtGelesen", tage: null, vorher: null, nachher: null, insMinus: false };
}

/** (antrag) → Vorschau, oder `null` (kein Urlaub, Daten laden noch).
 *  `antraege` + `state:buero` : der Rest „vorher“ ist der effektive Rest wie im
 *  Urlaub-Schirm (n°235) — ein Krank mit AU im Urlaub gibt seine Tage zurück. */
export function useUrlaubVorschau(data, antraege = []) {
  const vw = useVerwaltung();
  const sd = data && data.stammdaten;
  // N4 (13.12, app-A MOYEN) : `buero` vaut `null` tant que `state:buero` n'est pas revenu, et
  // BUERO_UNGELESEN si la lecture est tombée (sGetStand.gefallen) — avant, le repli `[]` et un
  // catch muet donnaient un Rest « vorher » trop haut, montré comme sûr à qui décide.
  const [buero, setBuero] = useState(null); const ist = useIstFuerUrlaub();
  useEffect(() => {
    let ok = true;
    sGetStand("state:buero", []).then(({ wert, gefallen }) => {
      if (ok) setBuero(gefallen ? BUERO_UNGELESEN : (Array.isArray(wert) ? wert : []));
    }, () => { if (ok) setBuero(BUERO_UNGELESEN); });
    return () => { ok = false; };
  }, [vw.urlaubKonto]);
  return useCallback((a) => {
    if (!a || a.typ !== "urlaub" || vw.laedt || buero === null) return null;
    if (buero === BUERO_UNGELESEN) return nichtGelesen(urlaubGenehmigungVorschau({ antrag: a, konto: null }), a);
    const m = maVonAntrag(a, sd);   // rev 1111 TRANCHÉ : `maId` d'abord, le nom sinon — le même que `urlaubGenehmigtWirkung` débitera
    const konto = m ? (vw.urlaubKonto || {})[m.id] || null : null;
    const belegtDurch = m && konto ? belegteTageAusFakten({ ma: m, konto, antraege, buero,
      schulungen: vw.schulungen || [], feiertage: feiertageFuerKonto(sd, konto), einsaetze: data && Array.isArray(data.weeks) ? allEinsaetze(data) : null, ist }) : null;   // audit 10.11 Urlaub B1 : la Schicht payée garde son jour
    return urlaubGenehmigungVorschau({ antrag: a, konto, standard: m ? urlaubAnspruchStandardFest(m, konto && konto.jahr) : null,   /* P1 P54 (d1) delta M5 (2xnd · 1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date */
      feiertage: feiertageZeitraum(sd, a.von, a.bis || a.von), belegtDurch, ma: m });
  }, [vw.laedt, vw.urlaubKonto, vw.schulungen, sd, antraege, buero, data, ist]);
}
