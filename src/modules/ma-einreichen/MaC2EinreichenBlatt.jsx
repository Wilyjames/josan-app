// L'hôte de la feuille « Anträge & Belege » convertie (C2Menu) : il traduit
// les clés de la maquette en entrées de prod (modules/chat/einreichen.js) et
// rend le geste à onWahl, comme EinreichenBlatt. Rien n'est écrit ici.
import { EINREICHEN } from "../chat/einreichen.js";
import { C2Menu } from "./MaC2Einreichen.jsx";
import { c2Eintrag } from "./ma-c2-verdrahtung.js";
import "./ma-c2-host.css";


export default function MaC2EinreichenBlatt({ nurLesen = false, onWahl, onClose }) {
  const onAktion = ({ a, v }) => {
    if (a === "w-sheetx" || a === "hintergrund") { if (onClose) onClose(); return; }
    if (a === "w-form" && !nurLesen) {
      // TK-03 (carte INTERACTIONS) : le Tankbeleg ne passe plus par le fil Kraftstoff, il ouvre
      // l'onglet Tank, où vit le formulaire Beleg (belegEinreichen, RPC tankbeleg_einreichen).
      const e = c2Eintrag(v, EINREICHEN);
      if (e && onWahl) onWahl(e);
    }
  };
  const blatt = <div className="ma-c2-hote" style={{ position: "fixed", inset: 0, zIndex: 1000 }} data-anker="ma-einreichen.blatt"><C2Menu onAktion={onAktion} nurLesen={nurLesen} /></div>;
  return blatt;
}
