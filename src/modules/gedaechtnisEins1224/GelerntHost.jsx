// ============================================================
//  EIN GEDÄCHTNIS · LA PRISE POUR LES HÔTES (ZWILLING-SMART-4, T6, 24.12.2026).
//  Ce que Wily, la Lage de Smart et la maison de la mémoire posent : `<GelerntHost profil drole wo />`. Fichier léger : seulement la clé.
//  Clé zwilling:ein_gedaechtnis_1224 éteinte : null, et ni la porte ni la page ni la lecture ne sont chargées.
// ============================================================
import { faul } from "../../components/FaulerBildschirm.jsx";
import { schalterAn } from "../../lib/schalterKarte.js";

const Tuer = faul(() => import("./GelerntTuer.jsx"), { still: true });
const gelerntHostAn = () => schalterAn("zwilling:ein_gedaechtnis_1224") === true;

export function GelerntHost({ profil, drole, wo = "" }) {
  if (!gelerntHostAn() || !profil) return null;
  return <Tuer profil={profil} drole={drole || profil} wo={wo} />;
}
export default GelerntHost;
