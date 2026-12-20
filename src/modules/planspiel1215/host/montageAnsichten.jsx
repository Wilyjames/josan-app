// ============================================================
//  PLANSPIEL V2 1218 · MONTAGES — les vues de PLANSPIEL-2 pour la Zentrale (E6) et les Quartiere (E5), MONTÉES dans la couche
//  des intérieurs telles quelles : ces deux fonctions ne dessinent rien, elles passent à la vue ce que la couche tient
//  (le niveau lu, le fil, Zurück, l'auswahl gardée par niveau, la nuit de la porte). Chargé à la première ouverture.
// ============================================================
import ZentraleAnsicht from "../lesen/innen/ansicht/ZentraleAnsicht.jsx";
import QuartiereAnsicht from "../lesen/innen/ansicht/QuartiereAnsicht.jsx";

/** E6 : `innen` = la sortie de lesenZentrale ; `auswahl` / `onAuswahl` : tenus par la couche (host/innenSchicht.jsx). */
export function ZentraleStufe({ innen, auswahl = null, onAuswahl, onZiel, onZurueck, pfad, thema, nacht, aktionen, anker, filter, standZusatzFuer = null }) {
  return <ZentraleAnsicht zentrale={innen} auswahl={auswahl} onAuswahl={onAuswahl} onZiel={onZiel} onZurueck={onZurueck} pfad={pfad} thema={thema} nacht={nacht} aktionen={aktionen} anker={anker} filter={filter} standZusatzFuer={standZusatzFuer} />;
}

/** E5 : `innen` = la sortie de lesenQuartiere. */
export function QuartiereStufe({ innen, auswahl = null, onAuswahl, onZiel, onZurueck, pfad, thema, nacht, aktionen, standZusatzFuer = null }) {
  return <QuartiereAnsicht quartiere={innen} auswahl={auswahl} onAuswahl={onAuswahl} onZiel={onZiel} onZurueck={onZurueck} pfad={pfad} thema={thema} nacht={nacht} aktionen={aktionen} standZusatzFuer={standZusatzFuer} />;
}
