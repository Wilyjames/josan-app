// 24.12.2026 — ce qui manque aux coûts montrés, comme hook (règles : fehltInKosten1224.js, ligne : components/FehltInKosten.jsx).
import { useMemo } from "react";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { queryClient } from "../../data/queryClient.js";
import { arbeitgeberSatz } from "./arbeitgeberAnteil1224.js";
import { fehltInKosten, kostenOhneDatum, geaendertNachAbschluss } from "./fehltInKosten1224.js";
import { mieteNichtGemessen, materialAusCache } from "./mieteNichtGemessen.js";
import { schaetzungFehlt } from "./quellenGelesen1224.js";

/** Les absences et le Büro ne comptent que là où l'app calcule elle-même le Lohn. */
const lohnQuellen = (selbst) => (!selbst ? [] : [["Abwesenheiten", ["state:antraege"]], ["Büro-Stunden", ["state:buero", "state:buerokonfig"]]].filter(([, k]) => leseFehlerFuer(k)).map(([w]) => w));

/** → { liste, satz, ohneDatum, geaendert } pour <FehltInKosten fehlt={…} />. `rentab` : useRentabilitaet ; `st` : useStatistik. */
export function useFehltInKosten({ rentab, st, data, fuelwk, periode, anker, drole }) {
  const { geld, ausAgregat, agregatTs, lohnDatenFehlen, ohneSatz } = rentab || {};
  const ungelesen = lohnQuellen(!lohnDatenFehlen).join("|"), miete = mieteNichtGemessen(drole, materialAusCache(queryClient)), schaetzung = schaetzungFehlt(fuelwk);
  return useMemo(() => ({ satz: arbeitgeberSatz(data && data.stammdaten, anker), ohneDatum: kostenOhneDatum(st), geaendert: geaendertNachAbschluss(st, periode, anker), liste: fehltInKosten({ st, geld, fuelwk, weeks: data && data.weeks, sd: data && data.stammdaten, periode, anker, agregatTs: ausAgregat ? agregatTs : null, lohnFehlt: !!lohnDatenFehlen && !ausAgregat,
    ohneSatz, mieteOhnePreis: miete, quellenUngelesen: ungelesen ? ungelesen.split("|") : [], schaetzungFehlt: schaetzung }) }),
  [st, geld, fuelwk, data, periode, anker, ausAgregat, agregatTs, lohnDatenFehlen, ohneSatz, miete, ungelesen, schaetzung]);
}
