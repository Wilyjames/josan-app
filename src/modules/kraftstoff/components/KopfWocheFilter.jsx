// 25.12.2026 (ordre du Chef : « changer les dates pour voir les changements dans chaque module ») — eine Liste, die der gewählten Zeit folgt : die Zeile « KW 50: 3 von 12 · Alle Wochen zeigen », dann die Liste. Règle : ../kopfWoche1225.js.
import { useWochenFilter } from "../kopfWoche1225.js"; import KopfWocheZeile from "./KopfWocheZeile.jsx";
export default function KopfWocheFilter({ kopf, liste, datum, children }) {
  const filter = useWochenFilter(kopf), sicht = filter.nur(liste, datum);
  return <><KopfWocheZeile filter={filter} n={sicht.length} von={(liste || []).length} />{children ? children(sicht) : null}</>;
}
