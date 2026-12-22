// C2-PS-INTERIEURS-3 · 22.12.2026 — la vue d'un lieu qui a un bâtiment dessiné (clé planspiel:innen_modell_1222, AUS : jamais chargée) : le
// bâtiment d'abord ; sur demande, la vue d'hier du même lieu avec tous ses contenus. Un lieu sans bâtiment : sa vue d'hier, telle quelle.
import { useState } from "react";
import Ansicht1222 from "../lesen/innen/modell1222/bild/Ansicht.jsx";

/** C2-PS-INNEN-W1 : la fiche d'hier du même lieu dans la ville (ses onglets), depuis « Alle bisherigen Angaben » : rien ne se perd. */
const FICHE = [["was", "Was ist das?"], ["passiert", "Was passiert hier?"], ["wenn", "Was wäre, wenn?"]];
const fichenKnoepfe = (onFiche) => FICHE.map(([r, name]) => <button key={r} type="button" className="pli-kn" data-fiche={r} onClick={() => onFiche(r)}>{name}</button>);

/** `Gestern` = la vue d'hier du lieu (host/innenAnsichten.js). */
export function gebaeudeHuelle(Gestern) {
  return function Modell1222Ansicht(p) {
    const [alles, setAlles] = useState(false);
    if (!p.innen || !p.innen.modell1222) return <Gestern {...p} />;
    if (alles) return <Gestern {...p} onZurueck={() => setAlles(false)} aktionen={typeof p.onFiche === "function" ? <>{fichenKnoepfe(p.onFiche)}{p.aktionen}</> : p.aktionen} />;
    return <Ansicht1222 {...p} gestern={() => setAlles(true)} />;
  };
}
