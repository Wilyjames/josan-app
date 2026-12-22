// C2-PS-INTERIEURS-3 · 22.12.2026 — la vue d'un lieu qui a un bâtiment dessiné (clé planspiel:innen_modell_1222, AUS : jamais chargée) : le
// bâtiment d'abord ; sur demande, la vue d'hier du même lieu avec tous ses contenus. Un lieu sans bâtiment : sa vue d'hier, telle quelle.
import { useState } from "react";
import Ansicht1222 from "../lesen/innen/modell1222/bild/Ansicht.jsx";
import HandZusatz1222 from "./HandZusatz1222.jsx";

const handZusatz = (F) => <HandZusatz1222 F={F} />;
/** `Gestern` = la vue d'hier du lieu (host/innenAnsichten.js) ; `werkzeug` = le nom de l'outil que cette vue porte (Probe, Zeit, Assistent…). */
export function gebaeudeHuelle(Gestern, werkzeug = null) {
  return function Modell1222Ansicht(p) {
    const [alles, setAlles] = useState(false);
    if (!p.innen || !p.innen.modell1222) return <Gestern {...p} />;
    if (alles) return <Gestern {...p} onZurueck={() => setAlles(false)} />;
    return <Ansicht1222 {...p} gestern={() => setAlles(true)} werkzeug={werkzeug} ficheZusatz={handZusatz} />;
  };
}
