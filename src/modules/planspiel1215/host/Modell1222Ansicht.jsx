// C2-PS-INTERIEURS-3 · 22.12.2026 — la vue du bâtiment dessiné (clé planspiel:innen_modell_1222) et, sur demande, la vue d'hier du même lieu
// avec tous ses contenus : rien n'est retiré.
import { useState } from "react";
import Ansicht1222 from "../lesen/innen/modell1222/bild/Ansicht.jsx";
import { ansichtFuer } from "./innenAnsichten.js";

export default function Modell1222Ansicht(p) {
  const [Gestern, setGestern] = useState(null);
  const laden = () => { ansichtFuer(p.innen.gestern1222).then((A) => { if (A) setGestern(() => A); }); };
  if (Gestern) return <Gestern {...p} onZurueck={() => setGestern(null)} />;
  return <Ansicht1222 {...p} gestern={p.innen && p.innen.gestern1222 ? laden : null} />;
}
