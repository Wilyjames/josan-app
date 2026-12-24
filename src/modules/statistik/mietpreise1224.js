// A4, 24.12.2026 (Chef 18:44, Punkt 9) — die Mietpreise für die Rentabilität des Statistikers : eine eigene Lesetür des Servers
// (statistik_mietpreise_lesen, 20261224010700). Sie gibt nur Preis und Nebenkosten ohne Kaution, und nur mit material.miete_preis_lesen.
// Wer die Preise schon in seiner Zeile hat, fragt nicht. Keine Antwort : nichts wird erfunden, der Hinweis « nicht gemessen » bleibt.
let da = false;
/** Sind die fehlenden Mietpreise in der letzten Lesung angekommen? */
export const mietpreiseDa = () => da;
const verborgen = (m) => !!m && !!m.id && !("preis" in m);
const holen = async () => { const { supabase } = await import("../../supabase.js"); const { data, error } = await supabase.rpc("statistik_mietpreise_lesen"); return error ? null : data; };

/** `mat` mit den Preisen, die der Server diesem Konto gibt ; sonst `mat` selbst. Der Zwischenspeicher des Materials wird nie geändert. */
export async function mitMietpreisen(mat, { lesen = holen } = {}) {
  const miete = mat && Array.isArray(mat.miete) ? mat.miete : [];
  if (!miete.some(verborgen)) { da = false; return mat; }
  const l = await lesen().catch(() => null);
  da = Array.isArray(l); if (!da) return mat;
  const je = new Map(l.map((x) => [x.id, x]));
  return { ...mat, miete: miete.map((m) => (verborgen(m) && je.has(m.id) ? { ...m, preis: je.get(m.id).preis, nebenkosten: je.get(m.id).nebenkosten || [] } : m)) };
}
