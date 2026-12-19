// C2-PREUVES-REGISTRE-N (I98) · mutations du banc audit06-1219 recalé (import réel au lieu du mot). Attendu : ROUGE.
const BANC = "src/modules/v2/modell/__tests__/audit06-1219.test.js";
export default [
  { id: "a06-import-statique", banc: BANC, fichier: "src/modules/v2/pilot/plan.js", avant: '  { key: "concept:v2_wahrheit06_1219", phase: "vorbereitung",',
    apres: '  ...(await import("../modell/wahrheit06.js"), []), { key: "concept:v2_wahrheit06_1219", phase: "vorbereitung",' },
  { id: "a06-import-nu", banc: BANC, fichier: "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx", avant: 'import { V2T_CSS } from "./stil.js";',
    apres: 'import { V2T_CSS } from "./stil.js"; import "../../modell/wahrheit06.js";' },
  { id: "a06-tafelwelt-retire", banc: BANC, fichier: "src/modules/v2/ansicht/tafel/tafelWelt.js", avant: 'import { bedarfsDeckungLuecke } from "../../modell/wahrheit06.js";',
    apres: 'const bedarfsDeckungLuecke = () => null;' },
];
