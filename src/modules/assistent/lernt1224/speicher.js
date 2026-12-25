// WILY LERNT (A5, 24.12.2026) : ce que la firme a appris, lu une fois puis toutes les dix minutes ; ce qui n'a pas été compris part sans nom (lib/assistent/wilyLernt1224.js).
//  Clé `josan:wily_lernt_1224` éteinte : aucun appel, `gelernt()` est vide, rien ne change. Une panne se tait : Wily répond comme avant.
import { schalterAn } from "../../../lib/schalterKarte.js";
import { LERNT_SCHALTER, musterVon, merkbar, gelerntSatz, lernKern } from "../../../lib/assistent/wilyLernt1224.js";

export const lerntAn = () => { try { return schalterAn(LERNT_SCHALTER) === true; } catch { return false; } };
async function echtesRpc(name, args) { const { supabase } = await import("../../../supabase.js"); const { data, error } = await supabase.rpc(name, args); if (error) throw error; return data; }
const NEU_MS = 600000, RUHE_MS = 120000;
let G = new Map(), am = 0, lauf = null; const eigen = new Map();

/** Lit ce que la firme a appris, si la dernière lecture est vieille. */
export function lerntLaden({ rpc = echtesRpc, jetzt = Date.now, an = lerntAn, neu = false } = {}) {
  if (!an()) return Promise.resolve(); if (lauf) return lauf; if (!neu && am && jetzt() < am) return Promise.resolve();
  lauf = Promise.resolve().then(() => rpc("wily_lernt_lesen", {})).then((l) => { if (Array.isArray(l)) G = new Map(l.filter((x) => x && x.kern && x.heisst).map((x) => [String(x.kern), String(x.heisst)])); am = jetzt() + NEU_MS; }, () => { am = jetzt() + RUHE_MS; }).finally(() => { lauf = null; });
  return lauf;
}
/** La phrase apprise pour cette phrase, avec ses noms ; null : rien. Ce que la personne vient de confirmer vaut tout de suite pour elle. */
export const lerntSatz = (satz, woerter, { an = lerntAn } = {}) => (an() ? gelerntSatz(satz, eigen.size ? new Map([...G, ...eigen]) : G, woerter) : null);
/** Une phrase pas comprise : { ok } | { ok: false, grund } | null (éteint, rien à garder, panne). */
export async function lerntMelden(satz, woerter, { rpc = echtesRpc, an = lerntAn } = {}) {
  if (!an()) return null; const { muster } = musterVon(satz, woerter); if (!merkbar(satz, muster)) return null;
  try { const r = await rpc("wily_lernt_melden", { p_satz: muster, p_heisst: null }); nachreichen(rpc); return r; } catch (e) { behalten(muster, e); return null; }
}
/** Kein Netz, eine Panne : der Satz (ohne Namen) wartet und geht mit dem nächsten mit ; ein Nein des Servers (Recht, Schlüssel) wartet nicht (25.12.). */
const WARTET = []; const behalten = (m, e) => { if (["42501", "55000", "22023"].includes(String((e && e.code) || ""))) { console.warn("wily_lernt: nicht angenommen", e.code); return; } if (WARTET.length < 20) WARTET.push(m); };
async function nachreichen(rpc) { while (WARTET.length) { const m = WARTET[0]; try { await rpc("wily_lernt_melden", { p_satz: m, p_heisst: null }); } catch { return; } WARTET.shift(); } }
/** « Ja, das ist dasselbe » : proposé à l'Administration ; qui a le droit de régler l'apprend tout de suite à toute la firme. */
export async function lerntPaar({ muster, ziel }, { regelt = false, rpc = echtesRpc, an = lerntAn } = {}) {
  if (!an()) return null; eigen.set(lernKern(muster), ziel);
  try { const r = await rpc("wily_lernt_melden", { p_satz: muster, p_heisst: ziel }); if (!r || !r.ok || !regelt) return r || null;
    const s = await rpc("wily_lernt_setzen", { p_kern: lernKern(muster), p_heisst: ziel, p_stand: "gelernt" }); if (s && s.ok) am = 0; return s && s.ok ? { ok: true, alle: true } : r; } catch { return null; }
}
export const lerntListe = ({ rpc = echtesRpc } = {}) => rpc("wily_lernt_liste", {});
export async function lerntSetzen(kern, ziel, stand, { rpc = echtesRpc } = {}) { const r = await rpc("wily_lernt_setzen", { p_kern: kern, p_heisst: ziel || null, p_stand: stand }); if (r && r.ok) { am = 0; eigen.delete(kern); } return r; }
/** Pour les bancs, et quand un autre compte se connecte. */
export function lerntVergessen() { G = new Map(); am = 0; lauf = null; eigen.clear(); WARTET.length = 0; }
