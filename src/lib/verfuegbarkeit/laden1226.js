// ============================================================
//  WER IST DA? · DIE ZEILEN LESEN (JUMEAU-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226) — für die Rechnungen, auch wenn das Blatt « Wer ist da? » nie offen war.
//  Nur lesen, über die Funktion des Servers (sie prüft die Rechte). Nicht lesbar: der letzte Stand bleibt, nie eine erfundene leere Liste. Schlüssel aus: keine Anfrage.
// ============================================================
import { dayDate, isoDay } from "../dates.js";
import { werDaAn, werDaFrisch, werDaSetzen } from "./wirksam1226.js";

const ISO = /^\d{4}-\d\d-\d\d$/, haus = async (name, p) => (await import("../../supabase.js")).supabase.rpc(name, p);
const montagVon = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
/** Der Montag einer Woche, so wie der Plan ihn schreibt: Datum, « 2026-12-28 » oder « 2026-12-27T23:00:00.000Z » (Mitternacht in Berlin, vom 26.12. an so gelesen ; der abgeschnittene Text war die Woche davor). */
const tag = (x) => { const t = ISO.test(x || "") ? x : isoDay(dayDate(x, 0)); return ISO.test(t) ? montagVon(t) : null; };
let laeuft = new Map();
/** Liest die Wochen `montage` (Tage oder Daten) und meldet sie den Rechnungen. → true gelesen, false nicht. Wirft nie. */
export async function werDaLaden(montage, { rpc = haus } = {}) {
  if (!werDaAn()) return false; const m = [...new Set((montage || []).map(tag).filter(Boolean))].sort(); if (!m.length) return false;
  const von = m[0], bis = m[m.length - 1], k = `${von}|${bis}`; if (werDaFrisch(von, bis)) return true; if (laeuft.has(k)) return laeuft.get(k);
  const p = (async () => {
    try { const { data, error } = await rpc("verfuegbarkeit_woche_lesen", { p_von: von, p_bis: bis }); if (error || !data || !Array.isArray(data.zeilen)) throw new Error((error && (error.message || error.code)) || "keine Zeilen");
      werDaSetzen({ zeilen: data.zeilen, geprueft: data.geprueft, von, bis, selbst: true }); return true; } catch (e) { console.warn("[wer-da] nicht gelesen", e && e.message); return false; } finally { laeuft.delete(k); }
  })(); laeuft.set(k, p); return p;
}
