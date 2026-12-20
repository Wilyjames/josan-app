// ============================================================
//  V2 · KANAL · einmal.js (C2-RELECTURE F29, 19.12.2026) — LA PORTE « UN ÉVÉNEMENT UNE FOIS », SANS LA PAIE.
//  Pourquoi : chatEreignis.js importait `ereignisEinmal` de zwillingZustand/assistenten.js ; ce fichier (par laden.js,
//  zustand.js, puis supabase.js) atteint transitivement la paie → banc v2/__tests__/keine-paie.test.js ROUGE.
//  Ici : la MÊME logique, recopiée ligne pour ligne de assistenten.js `ereignisEinmal` + laden.js `ereignisMelden`
//  (clé zwilling:ein_zustand_1213, une fois par poste et par objet art|objektArt|objektRef, oubli après refus, même appel
//  « zwilling_ereignis_melden », même forme de refus { fehler, code }). Banc d'égalité : __tests__/einmal-1219.test.js.
//  La porte réseau n'est PAS importée (supabase.js tire la paie) : l'hôte (src/hooks/useC2Quellen.js, hors v2) la
//  pose par `einmalTorSetzen({ rpc, nachher })` ; sans hôte, rien ne part (null). PUR : importe lib/schalterKarte.js.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ZUSTAND_SCHALTER = "zwilling:ein_zustand_1213";   // = zwillingZustand/zustand.js ZUSTAND_SCHALTER
const zustandAn = () => { try { return schalterAn(ZUSTAND_SCHALTER) === true; } catch { return false; } };

let TOR = { rpc: null, nachher: null };
/** L'hôte pose la porte réseau et la relecture de l'état (zwillingZustand/laden.js zustandNeuLesen). */
export function einmalTorSetzen({ rpc = null, nachher = null } = {}) { TOR = { rpc: typeof rpc === "function" ? rpc : null, nachher: typeof nachher === "function" ? nachher : null }; }
/** C2-ZWEI-TABS-C2 (clé concept:v2_zwei_tabs_c2_1219) : la porte posée par l'hôte, pour l'envelopper (v2/kanal/zweiTabs.js). */
export const einmalTorRpc = () => TOR.rpc;

const gemeldet = new Set();
export function _einmalZuruecksetzen() { gemeldet.clear(); }
const fehler = (e) => ({ fehler: true, code: String((e && e.code) || "") });

/** = laden.js `ereignisMelden`. */
async function melden({ art, objektArt, objektRef, titel, frist = null }, { rpc, an, nachher }) {
  if (!an()) return null;
  try {
    const r = await rpc("zwilling_ereignis_melden", { p_art: art, p_objekt_art: objektArt, p_objekt_ref: objektRef, p_titel: titel, p_frist: frist });
    if (nachher) nachher();
    return r;
  } catch (e) { return fehler(e); }
}

/** = assistenten.js `ereignisEinmal`. Sans porte réseau (ni `opt.rpc` ni hôte) : null, rien n'est retenu. */
export async function ereignisEinmal(e, opt = {}) {
  const an = opt.an || zustandAn;
  const rpc = opt.rpc || TOR.rpc;
  if (!an() || !e || !e.art || !e.objektRef || !rpc) return null;
  const k = `${e.art}|${e.objektArt}|${e.objektRef}`;
  if (gemeldet.has(k)) return null;
  gemeldet.add(k);
  const r = await melden(e, { rpc, an, nachher: TOR.nachher });
  if (!r || r.fehler) gemeldet.delete(k);
  return r;
}
