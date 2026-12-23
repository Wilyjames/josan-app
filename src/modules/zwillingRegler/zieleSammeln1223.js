// C2-VITESSE · 23.12.2026 (perf:app_tempo_1223) — les destinataires de la Glocke demandés au même instant partent en UNE demande.
// Mesuré à l'ouverture : quatre `zwilling_glocke_ziele` d'une ligne chacune en 12 ms. La réponse est par ligne ; chaque appelant y
// prend les siennes. AUS : l'appel d'avant. Une demande tombée tombe pour tous, comme avant (chemin d'hier).
import { appTempoAn } from "../../lib/appTempo1223.js";

const FENSTER_MS = 25, HOECHSTENS = 200;   // 200 : la limite de la porte (20261213110000)
let sammlung = null;
/** `rpc` des appels groupés : celui du premier (un seul en vrai). */
export function zieleRufen(rpc, ids) {
  if (!appTempoAn()) return rpc("zwilling_glocke_ziele", { p_ids: ids });
  if (!sammlung || sammlung.rpc !== rpc || new Set([...sammlung.ids, ...ids]).size > HOECHSTENS) {
    const s = { rpc, ids: new Set(), p: null };
    s.p = new Promise((ja) => setTimeout(ja, FENSTER_MS)).then(() => { if (sammlung === s) sammlung = null; return rpc("zwilling_glocke_ziele", { p_ids: [...s.ids] }); });
    sammlung = s;
  }
  for (const id of ids) sammlung.ids.add(id);
  return sammlung.p;
}
