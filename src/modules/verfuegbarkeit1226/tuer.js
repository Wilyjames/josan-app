// « Wer ist da? » · die drei Türen des Servers (Migration 20261226011500) und die Warteliste ohne Netz. Kein React.
//  Ein Druck geht sofort hinaus ; ohne Netz bleibt er auf dem Gerät und geht später einmal hinaus (lib/warteliste.js, dieselbe wie die anderen Gesten).
//  Kommt er spät an und hat inzwischen jemand anders (oder ein neuerer Druck) für dieselbe Person und Woche etwas gesagt, gilt das neuere Wort.
import { warteliste } from "../../lib/warteliste.js";
import { rpcFehler } from "../../lib/netzAusfall.js";

const ruf = async (name, p) => { const { supabase } = await import("../../supabase.js"), r = await supabase.rpc(name, p); if (r.error) throw rpcFehler(r, "Nicht gespeichert."); return r.data; };
export const nurZeile = (z) => ({ ma_id: z.ma_id, woche: z.woche, stand: z.stand || null, tage: z.tage || null, grund: z.grund || null });
export const lesen = async (von, bis, { tuer = ruf } = {}) => { const d = (await tuer("verfuegbarkeit_woche_lesen", { p_von: von, p_bis: bis })) || {}; return { zeilen: d.zeilen || [], geprueft: d.geprueft || [], darf: d.darf_schreiben === true }; };

/** Die Zeilen, die nach dem Warten noch gelten : am Server steht nichts Neueres. */
export const nochGueltig = (zeilen, server, um) => zeilen.filter((z) => { const s = (server || []).find((x) => x.ma_id === z.ma_id && x.woche === z.woche); return !s || !s.am || !(Date.parse(s.am) > Date.parse(um)); });

export async function senden(e, { nachgeholt = false } = {}, tuer = ruf) {
  if (e.pruefen) return tuer("verfuegbarkeit_woche_pruefen", { p_woche: e.pruefen, p_an: e.an !== false });
  let z = e.zeilen.map(nurZeile);
  if (nachgeholt && z.length) { const w = z.map((x) => x.woche).sort(); z = nochGueltig(z, (await lesen(w[0], w[w.length - 1], { tuer })).zeilen, e.um); if (!z.length) return { zeilen: [], vorher: [] }; }
  return tuer("verfuegbarkeit_woche_setzen", { p_zeilen: z });
}
export const warten = warteliste({ vor: "josan:plan:wer-ist-da:warten:", takt: true, senden: (e, wie) => senden(e, wie) });
