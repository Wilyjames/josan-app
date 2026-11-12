// B1-r4 · « Anträge & Belege » : le geste de Team, dans l'EMPLACEMENT D'ACTION de l'en-tête de la coque (MaKopfSlot, A).
// Plus aucun bouton dans le corps (C.rel-css fm7e : sous l'en-tête collant au téléphone). Repli ma.kopf=alt (pas
// d'en-tête palette) : MaKopfSlot rend `ersatz`, le bouton d'avant, pour ne pas perdre le geste.
import MaKopfSlot from "../ma-design/MaKopfSlot.jsx";
import I from "./Ikon.jsx";
import { P } from "./teamIkonen.js";

export default function AntraegeKnopf({ onAntraege = () => {}, nurLesen = false, inline = false }) {
  // B1-r8 (règle viewAs de A) : en Nur-Ansicht une action impossible est ABSENTE, jamais grisée
  if (nurLesen) return null;
  const knopf = (
    <button type="button" className="mx-einr" data-a="w-sheet" data-v="menu" data-anker="ma-team-b1.antraege" onClick={onAntraege}>
      {/* 09.11 (le propriétaire) : au téléphone le nom long se cache à l'œil, mais le mot court reste ÉCRIT ; 09.11 (le propriétaire, capture iPhone) : une ACTION, plus un nom de liste (« Antrag einreichen » coupait « Team » à 390 px : « Antrag stellen ») */}
      <I d={P.plus} /><span className="mx-einr-wort">{"Anträge & Belege"}</span><span className="mx-einr-kurz" aria-hidden="true">{"Antrag"}<span className="mx-einr-zus">{" stellen"}</span></span>
    </button>
  );
  // MA-13 : en plein écran l'en-tête de page MA est masqué — le geste reste visible, rendu ICI (jamais d'impasse)
  if (inline) return <div className="mx-tl-head mx-team-ersatz" data-anker="ma-team-b1.antraege-voll">{knopf}</div>;
  return <MaKopfSlot ersatz={<div className="mx-tl-head mx-team-ersatz">{knopf}</div>}>{knopf}</MaKopfSlot>;
}
