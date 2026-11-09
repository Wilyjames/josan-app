// B1-r4 · « Anträge & Belege » : le geste de Team, dans l'EMPLACEMENT D'ACTION de l'en-tête de la coque (MaKopfSlot, A).
// Plus aucun bouton dans le corps (C.rel-css fm7e : sous l'en-tête collant au téléphone). Repli ma.kopf=alt (pas
// d'en-tête palette) : MaKopfSlot rend `ersatz`, le bouton d'avant, pour ne pas perdre le geste.
import MaKopfSlot from "../ma-design/MaKopfSlot.jsx";
import I from "./Ikon.jsx";
import { P } from "./teamIkonen.js";

export default function AntraegeKnopf({ onAntraege = () => {}, nurLesen = false }) {
  // B1-r8 (règle viewAs de A) : en Nur-Ansicht une action impossible est ABSENTE, jamais grisée
  if (nurLesen) return null;
  const knopf = (
    <button type="button" className="mx-einr" data-a="w-sheet" data-v="menu" data-anker="ma-team-b1.antraege" onClick={onAntraege}>
      {/* FIX-TEAM 09.11 : au téléphone l'en-tête porte aussi date/cloche/avatar → le mot se cache à l'œil, pas au lecteur */}
      <I d={P.plus} /><span className="mx-einr-wort">{"Anträge & Belege"}</span>
    </button>
  );
  return <MaKopfSlot ersatz={<div className="mx-tl-head mx-team-ersatz">{knopf}</div>}>{knopf}</MaKopfSlot>;
}
