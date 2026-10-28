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
// ============================================================

const RPC = Object.freeze({ offenePflicht: "dokumente_offene_pflicht_zaehlen" });
let tuerFehlt = false;

const standardRpc = async (name) => {
  const m = await import("../../supabase.js");
  return m.supabase.rpc(name);
};

/** Le nombre compté au serveur pour `name`, ou `null`. */
export async function serverZaehlen(name, { rpc = standardRpc } = {}) {
  const fn = RPC[name];
  if (!fn || tuerFehlt) return null;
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
