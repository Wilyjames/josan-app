// ============================================================
//  M3 (12.12.2026) — kraftstoff:lexoffice_tab_1212 : sur une carte Belege, à la place de la ligne Lexoffice d'hier
//  (pastilles + « An Lexoffice freigeben »), UN renvoi discret « Lexoffice · <état> › » qui ouvre l'onglet Lexoffice sur
//  ce Beleg. Aucun geste Lexoffice ici. Rien pour un Beleg sans ligne de suivi. AUS : jamais monté.
// ============================================================
import { tt } from "../../../i18n.js";
import { lxVerweis } from "../lexofficeTab1212.js";
import { useLexofficeKarte } from "../lexofficeTabKarte.js";
import "../kf-lexoffice-1212.css";

export default function LexofficeVerweis({ belegId, onOeffnen, huelle = false, startKarte = null }) {   // startKarte : bancs (rendu serveur)
  const { karte: geladen } = useLexofficeKarte(!startKarte);
  const karte = startKarte || geladen;
  const v = lxVerweis((karte && karte.get(belegId)) || []);
  if (!v) return null;
  const knopf = (<button type="button" className="kflx-verweis no-print" data-kf-lx="1212" data-ton={v.ton} data-anker="kraftstoff.lexoffice-verweis"
    data-wert={v.fach} title={tt("Im Reiter Lexoffice öffnen")} onClick={() => onOeffnen && onOeffnen(belegId)}>
    <span className="kflx-punkt" data-ton={v.ton} aria-hidden="true" />Lexoffice · {tt(v.text)}<span className="kflx-verweis-pfeil" aria-hidden="true">›</span></button>);
  return huelle ? <div className="kflx-verweis-reihe" data-kf-lx="1212">{knopf}</div> : <>{" "}{knopf}</>;
}
