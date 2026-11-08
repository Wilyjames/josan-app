// L'hôte de la feuille « Anträge & Belege » convertie (C2Menu) : il traduit
// les clés de la maquette en entrées de prod (modules/chat/einreichen.js) et
// rend le geste à onWahl, comme EinreichenBlatt. Rien n'est écrit ici.
import { createPortal } from "react-dom";
import { EINREICHEN } from "../chat/einreichen.js";
import { C2Menu } from "./MaC2Einreichen.jsx";
import { C2_ZU_PROD } from "./ma-c2-verdrahtung.js";
import "./ma-c2-host.css";


export default function MaC2EinreichenBlatt({ nurLesen = false, onWahl, onClose }) {
  const onAktion = ({ a, v }) => {
    if (a === "w-sheetx" || a === "hintergrund") { if (onClose) onClose(); return; }
    if (a === "w-form" && !nurLesen) {
      const e = EINREICHEN.find((x) => x.id === C2_ZU_PROD[v]);
      if (e && onWahl) onWahl(e);
    }
  };
  const blatt = <div className="maapp ma-c2-portal" data-anker="ma-einreichen.blatt"><C2Menu onAktion={onAktion} nurLesen={nurLesen} /></div>;
  // Hors de .maapp .macontent (ses règles de texte écraseraient celles de la maquette) : sur body.
  return typeof document === "undefined" ? blatt : createPortal(blatt, document.body);
}
