// ============================================================
//  PLANSPIEL V2 1218 · MONTAGES — les vues de PLANSPIEL-2 pour la Zentrale (E6) et les Quartiere (E5), MONTÉES dans la couche
//  des intérieurs telles quelles : ces deux fonctions ne dessinent rien, elles passent à la vue ce que la couche tient
//  (le niveau lu, le fil, Zurück, l'auswahl gardée par niveau, la nuit de la porte). Chargé à la première ouverture.
// ============================================================
import ZentraleAnsicht from "../lesen/innen/ansicht/ZentraleAnsicht.jsx";
import QuartiereAnsicht from "../lesen/innen/ansicht/QuartiereAnsicht.jsx";
import { TeamDazu, SprungKnopf } from "./quartiereTeamTor1221.jsx";   // L7 P-V2-QUARTIERE-TEAM 1221 (AUS : innen.team1221 absent, rien de plus)

/** E6 : `innen` = la sortie de lesenZentrale ; `auswahl` / `onAuswahl` : tenus par la couche (host/innenSchicht.jsx). */
export function ZentraleStufe({ innen, auswahl = null, onAuswahl, onZiel, onZurueck, pfad, thema, nacht, aktionen, anker, filter, standZusatzFuer = null }) {
  return <ZentraleAnsicht zentrale={innen} auswahl={auswahl} onAuswahl={onAuswahl} onZiel={onZiel} onZurueck={onZurueck} pfad={pfad} thema={thema} nacht={nacht} aktionen={aktionen} anker={anker} filter={filter} standZusatzFuer={standZusatzFuer} />;
}

/** E5 : `innen` = la sortie de lesenQuartiere. */
export function QuartiereStufe({ innen, auswahl = null, onAuswahl, onZiel, onZurueck, pfad, thema, nacht, aktionen, standZusatzFuer = null }) {
  const team = !auswahl && innen && typeof innen === "object" && innen.team1221 ? innen.team1221 : null;   // L7 1221 : sous la vue d'ensemble seulement
  const basis = <QuartiereAnsicht quartiere={innen} auswahl={auswahl} onAuswahl={onAuswahl} onZiel={onZiel} onZurueck={onZurueck} pfad={pfad} thema={thema} nacht={nacht} aktionen={team ? <>{aktionen}<SprungKnopf /></> : aktionen} standZusatzFuer={standZusatzFuer} />;
  return team ? <>{basis}<TeamDazu team={team} /></> : basis;
}
