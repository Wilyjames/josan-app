// C2-PS-INTERIEURS-3 · 22.12.2026 — la vue d'un lieu qui a un bâtiment dessiné (clé planspiel:innen_modell_1222, AUS : jamais chargée) : le
// bâtiment d'abord ; sur demande, la vue d'hier du même lieu avec tous ses contenus. Un lieu sans bâtiment : sa vue d'hier, telle quelle.
import { useEffect, useState } from "react";
import Ansicht1222 from "../lesen/innen/modell1222/bild/Ansicht.jsx";

// L'hôte remonte la vue à chaque relecture (host/innenSchicht.jsx, clé `ebene|stand`) : la vue d'hier ouverte doit le rester. Le lieu y est
// inscrit tant que cette vue est à l'écran ; fermer le lieu l'efface, et on retrouve le bâtiment à la prochaine ouverture.
const OFFEN = new Map();
const ortVon = (innen) => { const m = innen && innen.modell1222; return (m && m.ort && m.ort.schluessel) || null; };

/** `Gestern` = la vue d'hier du lieu (host/innenAnsichten.js). */
export function gebaeudeHuelle(Gestern) {
  return function Modell1222Ansicht(p) {
    const ort = ortVon(p.innen), [alles, setAlles] = useState(() => !!ort && OFFEN.has(ort));
    useEffect(() => {
      if (!alles || !ort) return undefined;
      const ich = {}; OFFEN.set(ort, ich);
      return () => { if (OFFEN.get(ort) === ich) OFFEN.delete(ort); };
    }, [alles, ort]);
    if (!p.innen || !p.innen.modell1222) return <Gestern {...p} />;
    if (alles) return <Gestern {...p} onZurueck={() => setAlles(false)} />;
    return <Ansicht1222 {...p} gestern={() => setAlles(true)} />;
  };
}
