// 24.12.2026 — ordre du Chef : « tu me les remets dans tous les modules » ; et « Soit tu mets ça ganz unten. »
// Clé stammdaten:wie_vorher_1224 (AUS par défaut), fiche docs/schalter/stammdaten-wie-vorher-1224.md.
// Stammdaten redevient l'écran du 22.12. : les deux cartes neuves (« Was fehlt », « Liste einlesen ») s'étaient posées au MILIEU des réglages
// et repoussaient Parameter, Pausenregel, Funktionen, Kunden, Adressen … de trois écrans. Clé allumée : tout en bas, fermées sur une ligne, entières.
import { useEffect, useState } from "react";
import { falteAnmelden } from "../../lib/hotfixEntlasten1215.js";
import GanzUnten from "../gemeinsam/GanzUnten.jsx";
import { stammWieVorherAn } from "./stammWieVorher1224.js";

/** AUS : la section à sa place, telle quelle (`Sec` est celle de l'écran). AN : la même carte, en bas de la page. */
export default function StammUnten({ Sec, titel, innen, ...sec }) {
  const an = stammWieVorherAn(), { anker, sub, children } = sec;
  const [auf, setAuf] = useState(false);
  useEffect(() => (an ? falteAnmelden({ enthaelt: (a) => a === anker || a === innen, oeffnen: () => setAuf(true) }) : undefined), [an, anker, innen]);   // un lien qui mène à la carte l'ouvre
  return an ? <GanzUnten anker={anker} titel={titel} satz={sub} auf={auf}>{children}</GanzUnten> : <Sec {...sec} />;
}
