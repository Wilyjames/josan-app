// B1-r4 · « Anträge & Belege » : le geste de Team, dans l'EMPLACEMENT D'ACTION de l'en-tête de la coque (MaKopfSlot, A).
// Plus aucun bouton dans le corps (C.rel-css fm7e : sous l'en-tête collant au téléphone). Repli ma.kopf=alt (pas
// d'en-tête palette) : MaKopfSlot rend `ersatz`, le bouton d'avant, pour ne pas perdre le geste.
import MaKopfSlot from "../ma-design/MaKopfSlot.jsx";
import I from "./Ikon.jsx";
import { P } from "./teamIkonen.js";
import { MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";   // B1-r8 (S38) : le motif d'un bouton refusé en Nur-Ansicht

export default function AntraegeKnopf({ onAntraege = () => {}, nurLesen = false }) {
  const knopf = (
    <button type="button" className="mx-einr" data-a="w-sheet" data-v="menu" data-anker="ma-team-b1.antraege" onClick={onAntraege} disabled={nurLesen} title={nurLesen ? MA_ANSICHT_SPERRWORT : ""}>
      <I d={P.plus} />{"Anträge & Belege"}
    </button>
  );
  return <MaKopfSlot ersatz={<div className="mx-tl-head mx-team-ersatz">{knopf}</div>}>{knopf}</MaKopfSlot>;
}
