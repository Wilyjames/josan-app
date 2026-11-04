// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — LE NOMBRE DU MENU, COMPTÉ AU SERVEUR.
//
//  Mesuré (boot-bank, RTT 250 ms) : le badge « Postfach » de la coque lisait
//  à CHAQUE démarrage `state:dokumente` en entier (8 245 Ko, 2,7 s → 8,0 s)
//  pour un seul nombre ; le repos de chaque profil Disposition, c'était lui.
//  Ici, le nombre vient de `dokumente_offene_pflicht_zaehlen()`
//  (20261029160600 : la règle `offenePflicht`, sous la RLS de l'appelant).
//  `null` = « je ne sais pas » (porte absente, ligne illisible, refus,
//  réseau) : l'appelant compte comme avant, sur le catalogue.
//  EXT-17 (28.10.2026) : d'abord la porte unique (kopfStand.js) — le nombre
//  vient avec les têtes du menu, une lecture, gardée par `version` ; la porte
//  R3.4 ne sert plus que contre un serveur qui n'a pas la porte unique.
//  K3-PERF-LOHN-2 (30.10.2026, #20 6521808308) : `nurZahl` — un profil dont
//  le menu ne lit pas les têtes (lohn, verwaltung, einsatzleiter …) payait
//  quand même la porte unique, têtes comprises, pour UN nombre (boot-bank,
//  66 MA : 7 991 Ko bruts, 1 598 Ko gz, 1,5 s de ligne juste après
//  « bedienbar »). Il demande la porte R3.4 : le même nombre, sans les têtes
//  (depuis EXT-17 elle lit le même stand, `- 'liste'`).
// ============================================================
import { kopfStandLesen } from "./kopfStand.js";
import { imFlugLesen } from "../imFlug.js";

const RPC = Object.freeze({ offenePflicht: "dokumente_offene_pflicht_zaehlen" });
let tuerFehlt = false;

const standardRpc = async (name) => {
  const m = await import("../../supabase.js");
  return m.supabase.rpc(name);
};

/** Le nombre compté au serveur pour `name`, ou `null`. `version` : celle de la ligne lue par l'appelant.
 *  `nurZahl` : personne ne lit les têtes dans cette session — le nombre seul. */
export async function serverZaehlen(name, { rpc = standardRpc, version, nurZahl = false } = {}) {
  const fn = RPC[name];
  if (!fn || tuerFehlt) return null;
  if (name === "offenePflicht" && !nurZahl) {
    const s = await kopfStandLesen({ rpc, version });
    if (s !== undefined) return s ? s.n : null;
  }
  // 04.11.2026 · AUD-D10-307 (lot perf-transverse) : deux sondages du menu au
  // même instant faisaient deux `dokumente_offene_pflicht_zaehlen` — ils
  // partagent désormais la lecture en vol (lib/imFlug.js, oubliée à toute écriture).
  return imFlugLesen("serverZaehlen:" + fn + ":" + rpcKennung(rpc), () => zaehlenRpc(fn, rpc));
}

const RPC_IDS = new WeakMap(); let rpcN = 0;
const rpcKennung = (rpc) => { if (!RPC_IDS.has(rpc)) RPC_IDS.set(rpc, ++rpcN); return RPC_IDS.get(rpc); };   // un client = une file (les bancs en passent plusieurs)

async function zaehlenRpc(fn, rpc) {
  try {
    const { data, error, status } = await rpc(fn);
    if (error) {
      if (status === 404 || /PGRST202|42883/.test(String(error.code || ""))) tuerFehlt = true;
      return null;
    }
    return data && typeof data === "object" && Number.isInteger(data.n) && data.n >= 0 ? data.n : null;
  } catch { return null; }
}

/** Pour les bancs. */
export function _serverZaehlerVergessen() { tuerFehlt = false; }
