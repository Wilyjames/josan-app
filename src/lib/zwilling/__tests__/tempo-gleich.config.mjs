// ============================================================
//  ZWILLING · STEUERUNG SCHNELL (M10, 04.12 ; lot P) — rejoue les bancs EXISTANTS du jumeau avec le témoin d'égalité
//  (_tempo-gleich-shim.js à la place de reglerSimulation.js, sauf pour le témoin lui-même et pour reglerSimulationSchnell.js).
//  Usage : TEMPO_GLEICH_LOG=/chemin npx vitest run --config src/lib/zwilling/__tests__/tempo-gleich.config.mjs <banc>
// ============================================================
import { mergeConfig } from "vite";
import { fileURLToPath } from "node:url";
import basis from "../../../../vite.config.js";

const SHIM = fileURLToPath(new URL("./_tempo-gleich-shim.js", import.meta.url));
const ORIGINAL = fileURLToPath(new URL("../reglerSimulation.js", import.meta.url));
const tempoGleich = {
  name: "tempo-gleich",
  enforce: "pre",
  async resolveId(source, importer) {
    if (!/reglerSimulation\.js$/.test(source) || !importer) return null;
    if (importer === SHIM || /reglerSimulationSchnell\.js$/.test(importer)) return null;
    const r = await this.resolve(source, importer, { skipSelf: true });
    return r && r.id === ORIGINAL ? SHIM : null;
  },
};
export default mergeConfig(basis, { plugins: [tempoGleich] });
