// ============================================================
//  ZWILLING · LE CÂBLAGE, CÔTÉ APP — le noyau (verdrahtungKern.js) branché sur le registre unique des signaux.
//  Toute la logique est dans le noyau ; ce fichier ne fait que passer `register: signalRegister()`.
// ============================================================
import { signalRegister, SERVER_SIGNALE_1204 } from "./signalRegister.js";
import { verdrahten as kernVerdrahten } from "./verdrahtungKern.js";
import { schalterAn } from "../schalterKarte.js";   // M10 (04.12) : les clés des signaux serveur (carte read_from ; aucun import de plus)

export {
  STUFE, STUFE_FREIGEGEBEN, STUFE_STANDARD, SCHUTZ, QUELLE, KALENDER, WIRKUNG, DRAHT_BEFUND, ANKER, ANKER_SCHWELLE,
  ANKER_SCHWELLE_FREMD, titelNaehe, schrittAnker, verdrahtungDiff, stufeVon, reaktion, draehteMitEntscheidung,
} from "./verdrahtungKern.js";

/** Le câblage avec le registre unique des signaux de l'app (signalRegister). Voir verdrahtungKern.verdrahten. */
export function verdrahten(opts = {}) {
  return kernVerdrahten({ register: signalRegister({ server: serverSignalSchalter() }), ...(opts || {}) });
}
/** M10 (04.12) : { <clé>: true|false } des signaux serveur (SERVER_SIGNALE_1204) ; toute erreur = AUS = le registre d'hier. */
export function serverSignalSchalter() {
  return Object.fromEntries(SERVER_SIGNALE_1204.map((z) => { try { return [z.schalter, schalterAn(z.schalter) === true]; } catch { return [z.schalter, false]; } }));
}
