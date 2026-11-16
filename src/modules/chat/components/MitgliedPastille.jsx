// MA v22 · t-2 — la pastille du membre devant son message (mav(id) de la maquette).
// Initiales + couleur stable tirée du nom ; aucune donnée neuve, aucune écriture.
// Les règles pures vivent dans ./mitgliedPastille.js (react-refresh/only-export-components).
import { pastilleFarbe, pastilleInitialen } from "./mitgliedPastille.js";

export default function MitgliedPastille({ name, size = 20 }) {
  return (
    <span aria-hidden className="csk-ini"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42), background: pastilleFarbe(name), borderColor: "transparent", color: "#fff" }}>
      {pastilleInitialen(name)}
    </span>
  );
}
