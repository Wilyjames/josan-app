// « Wer ist da? » · die drei Türen des Servers (Migration 20261226011500) und die Warteliste ohne Netz. Kein React.
//  Ein Druck geht sofort hinaus ; ohne Netz bleibt er auf dem Gerät und geht später einmal hinaus (lib/warteliste.js, dieselbe wie die anderen Gesten).
//  Hat inzwischen jemand anders für dieselbe Person und Woche etwas gesagt, bleibt das andere Wort, und der Schirm sagt es (« erwartet » / « konflikt » der Tür).
import { warteliste } from "../../lib/warteliste.js";
import { rpcFehler } from "../../lib/netzAusfall.js";

const ruf = async (name, p) => { const { supabase } = await import("../../supabase.js"), r = await supabase.rpc(name, p); if (r.error) throw rpcFehler(r, "Nicht gespeichert."); return r.data; };
export const nurZeile = (z) => ({ ma_id: z.ma_id, woche: z.woche, stand: z.stand || null, tage: z.tage || null, grund: z.grund || null });
export const lesen = async (von, bis, { tuer = ruf } = {}) => { const d = (await tuer("verfuegbarkeit_woche_lesen", { p_von: von, p_bis: bis })) || {}; return { zeilen: d.zeilen || [], geprueft: d.geprueft || [], darf: d.darf_schreiben === true }; };

/** Was nach dem Warten noch gilt : `erwartet` = das « am », das beim Drücken da stand (null : keine Zeile). Steht jetzt ein anderes da, hat inzwischen jemand geantwortet, und das bleibt.
 *  Ohne `erwartet` (Druck auf einen eigenen, noch nicht gesendeten Druck) geht die Zeile hinaus. */
export const nochGueltig = (zeilen, server) => zeilen.filter((z) => { if (z.erwartet === undefined) return true; const s = (server || []).find((x) => x.ma_id === z.ma_id && x.woche === z.woche); return ((s && s.am) || null) === z.erwartet; });
const mitErwartet = (z) => (z.erwartet === undefined ? nurZeile(z) : { ...nurZeile(z), erwartet: z.erwartet });

export async function senden(e, { nachgeholt = false } = {}, tuer = ruf) {
  if (e.pruefen) return tuer("verfuegbarkeit_woche_pruefen", { p_woche: e.pruefen, p_an: e.an !== false });
  let z = e.zeilen;
  if (nachgeholt && z.length) { const w = z.map((x) => x.woche).sort(); z = nochGueltig(z, (await lesen(w[0], w[w.length - 1], { tuer })).zeilen); if (!z.length) return { zeilen: [], vorher: [] }; z = z.map(nurZeile); }
  return tuer("verfuegbarkeit_woche_setzen", { p_zeilen: z.map(mitErwartet) });
}
export const warten = warteliste({ vor: "josan:plan:wer-ist-da:warten:", takt: true, sofort: true, senden: (e, wie) => senden(e, wie) });
