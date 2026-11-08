// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator : Fehlerklasse aus D6) — SONDE ALS
//  MITARBEITER für die vier U3-Domänen (notifv2, praesenz, kaskade_journal,
//  lohnsaetze). Ein MA-Konto darf durch den Schalter EIN keinen Refus (403)
//  bekommen, wo es heute (AUS) schreiben darf — und keinen Weg, wo es heute
//  keinen hat :
//   ① dieselbe Geste als MA, AUS und EIN : dasselbe Urteil (200/200 bzw.
//      Refus/Refus), bei 200 dasselbe Ergebnis am Server ;
//   ② liest der Browser den Schlüssel « en part » (window.storage
//      .alsTeilGelesen, Eigen-Weg), bleibt er bei EIN beim heutigen Weg :
//      keine Zeilen-RPC (lib/umzugU3Zeilen.js, Wache wie D5).
//  PGlite, alle Migrationen, RLS echt (das MA-Konto des Aufbaus). Alle Daten erfunden.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { H, KONTO, q, aufbauen, abbauen, serverKarte, geraet, imGeraet, serverWert, messNeu } from "./_zwei-geraete.js";

vi.mock("../../supabase.js", async () => (await import("./_zwei-geraete.js")).supabaseMock());
vi.setConfig({ testTimeout: 600000, hookTimeout: 600000 });

const FAELLE = [
  { domaene: "notifv2", key: "state:notifv2", fb: [], start: [], laden: () => import("../../modules/notifications/repository.js"),
    geste: (alt) => [...alt, { id: "ma-eigen-1", an: "ma:u3-ma", typ: "nachricht", titel: "an mich", created_at: "2026-10-31T10:00:00.000Z" }] },
  { domaene: "notifv2", key: "state:notifv2", fb: [], start: [{ id: "fremd-1", an: "dispo", typ: "nachricht", titel: "Büro" }], laden: () => import("../../modules/notifications/repository.js"),
    geste: (alt) => alt.map((n) => (n.id === "fremd-1" ? { ...n, titel: "vom MA geändert" } : n)) },
  { domaene: "praesenz", key: "plan:praesenz:26.10-01.11.2026", fb: {}, start: {}, laden: () => import("../../data/repositories/planung.js"),
    geste: (alt) => ({ ...alt, "sz-ma": { name: "MA", kasten: "0|0", seit: "2026-10-31T10:00:00.000Z", bis: 1893456000000 } }) },
  { domaene: "kaskade_journal", key: "state:kaskade_journal", fb: [], start: [], laden: () => import("../../lib/kaskade-journal.js"),
    geste: (alt) => [...alt, { id: "ma:k1", offen: true, erledigt: {}, zweige: ["x"] }] },
  { domaene: "lohnsaetze", key: "state:lohnsaetze", fb: null, start: { loehne: { m1: { std: 14 } } }, laden: () => import("../../lib/lohnsaetze.js"),
    geste: (alt) => ({ ...alt, loehne: { ...(alt || {}).loehne, m1: { std: 99 } } }) },
];

async function lauf(f, karte, teil = false) {
  H.mess = messNeu(); H.antworten.length = 0; H.teil = teil ? new Set([f.key]) : null;
  await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [f.key, JSON.stringify(f.start)]);
  try { await q("delete from public.kv_zeilen where schluessel = $1", [f.key]); } catch { /* */ }
  await serverKarte(karte);
  const g = await geraet(0, karte, { sub: KONTO.MA, laden: f.laden, lesen: [[f.key, f.fb]] });
  const urteil = await imGeraet(g, async () => {
    const alt = await g.S.sGet(f.key, f.fb);
    try { await g.S.sSet(f.key, f.geste(alt)); return "200"; }
    catch (e) { return "refus:" + (e && (e.status || e.code || (e.kollision ? "kollision" : e.message))); }
  });
  return { urteil, wert: await serverWert(f.key), rpc: H.mess.rpc };
}

beforeAll(async () => { await aufbauen({ spiegel: { praesenz: "an", kaskaden: "an", lohnsaetze: "an" } }); });
afterAll(async () => { H.teil = null; await abbauen(); });

describe("K1-UMZUG-U3 · Sonde als Mitarbeiter · AUS und EIN urteilen gleich", () => {
  for (const [i, f] of FAELLE.entries()) {
    it(`① ${f.domaene} #${i} : AUS und EIN, dasselbe Urteil und derselbe Stand`, async () => {
      const aus = await lauf(f, {});
      const ein = await lauf(f, { ["schreib_zeile." + f.domaene]: "ein" });
      const zeile = `[U3-MA-Sonde] ${f.domaene} #${i} AUS ${aus.urteil} · EIN ${ein.urteil} (rpc ${ein.rpc})`;
      console.log(zeile);
      if (process.env.U3_SONDE_LOG) fs.appendFileSync(process.env.U3_SONDE_LOG, zeile + "\n");   // Messprotokoll fürs RENDU (optional)
      expect(aus.rpc).toBe(0);
      expect(ein.urteil.startsWith("refus") ? "refus" : ein.urteil, "EIN darf keinen neuen Refus bringen").toBe(aus.urteil.startsWith("refus") ? "refus" : aus.urteil);
      if (aus.urteil === "200") expect(ein.wert).toEqual(aus.wert);
    });
    it(`② ${f.domaene} #${i} : « en part » gelesen → bei EIN der heutige Weg, keine Zeilen-RPC`, async () => {
      const aus = await lauf(f, {}, true);
      const ein = await lauf(f, { ["schreib_zeile." + f.domaene]: "ein" }, true);
      expect(ein.rpc, "keine Tür für den Part-Leser").toBe(0);
      expect(ein.urteil).toBe(aus.urteil);
    });
  }
});
