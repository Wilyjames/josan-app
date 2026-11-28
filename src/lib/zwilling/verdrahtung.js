// ============================================================
//  ZWILLING · LE CÂBLAGE, CÔTÉ APP — le noyau (verdrahtungKern.js) branché sur le registre unique des signaux.
//  Toute la logique est dans le noyau ; ce fichier ne fait que passer `register: signalRegister()`.
// ============================================================
import { signalRegister } from "./signalRegister.js";
import { verdrahten as kernVerdrahten } from "./verdrahtungKern.js";

export {
  STUFE, STUFE_FREIGEGEBEN, STUFE_STANDARD, SCHUTZ, QUELLE, KALENDER, WIRKUNG, DRAHT_BEFUND, ANKER, ANKER_SCHWELLE,
  ANKER_SCHWELLE_FREMD, titelNaehe, schrittAnker, verdrahtungDiff, stufeVon, reaktion, draehteMitEntscheidung,
} from "./verdrahtungKern.js";

/** Le câblage avec le registre unique des signaux de l'app (signalRegister). Voir verdrahtungKern.verdrahten. */
export function verdrahten(opts = {}) {
  return kernVerdrahten({ register: signalRegister(), ...(opts || {}) });
}
