// PLANSPIEL · WIRTSCHAFT P2 (compte 4, 22.12.2026) — les lectures du bâtiment de l'argent : les cartes de la Wirtschaft (déjà gardées par
// wirtschaftLesen1222.js) et les contrats qui engagent (Unterkunft, Mietmaterial). LECTURE SEULE, chargé par import() clé AN et droit aux
// montants seulement. Une source tombée = « nicht gelesen », jamais 0. PAIE : aucune clé de paie n'est demandée ici.
import { schluesselLesen, oder } from "../../../../statistik/baustellenKosten1222.js";
import { UNTERKUNFT_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY, UNTERKUNFT_ZUORDNUNG_KEY } from "../../../../unterkunft/repository.js";
import { materialRepository } from "../../../../material/repository.js";
import { wirtschaftGemerkt } from "../../wirtschaftLesen1222.js";
import { gebundenLesen } from "./gebunden.js";

export const TUEREN = Object.freeze({ kv: schluesselLesen, wirtschaft: wirtschaftGemerkt, material: () => materialRepository.uebersicht() });

/** → { bild, regeln, gebunden } ; la Wirtschaft tombée rejette (l'écran propose de relire), un contrat non lu est nommé. */
export async function geldwegLesen({ heute, neu = false } = {}, { tueren = TUEREN } = {}) {
  const T = tueren, kv = (k) => oder(() => T.kv(k, {}));
  const [w, unterkunft, zuordnungen, vertraege, zahlungen, material] = await Promise.all([T.wirtschaft({ heute, neu }), kv(UNTERKUNFT_KEY), kv(UNTERKUNFT_ZUORDNUNG_KEY), kv(UNTERKUNFT_VERTRAG_KEY), kv(UNTERKUNFT_ZAHLUNG_KEY), oder(T.material)]);
  let gebunden = null; try { gebunden = gebundenLesen({ heute, unterkunft, zuordnungen, vertraege, zahlungen, material }); } catch (e) { console.error(e); }
  return { bild: w.bild, regeln: w.regeln, gebunden };
}
