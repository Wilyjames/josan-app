// ============================================================
//  12.11.2026 · M3.vitesse — W1 + express 431350 (verlauf-lohn-verdeckt, M2).
//  Condition du verdict M2 (…50hd) : la lecture W1 de `verlauf_seite` GARDE le
//  masque de paie. Le patch W1 (docs/m3-vitesse-w1-37/W1-37-verlaufTabelle.patch)
//  ne change QUE `p_von` (liveGrenze arrondie à la minute). Ce banc lit
//  `verlauf_seite` dans le monde de droits de production, en TL, QM et EL
//  (Dispo, l'écran du Wochenplan), avec la `p_von` du CLIENT (liveGrenze() du
//  module, patché ou non), sous AUS et sous AN :
//   - AN : aucune entrée de paie pour TL, QM, EL ;
//   - AUS et AN : exactement ce que lit la même RPC avec la borne à la ms (avant W1).
//  Il ne tourne que si 431350 est dans l'arbre (la fusion 35 × 431350 a un
//  conflit hors de mes fichiers : manifest-abweichungen.json). Joué vert le
//  12.11 sur 35 @3980e182c8 + 431350 @15fa3ab089 + patch W1.
//  DONNÉES INVENTÉES (m2-verlauf-lohn-1112/_zeilen.js).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";

const MIG = fileURLToPath(new URL("../../../supabase/migrations/20261112431350_m2_verlauf_lohn_verdeckt.sql", import.meta.url));
const DA = existsSync(MIG);
const LESER = ["teamleiter", "qm", "einsatzleiter"];

describe.skipIf(!DA)("W1 × 431350 · la lecture W1 de verlauf_seite garde le masque de paie", () => {
  let db, q, ids, als, LOHN, ergebnis;
  beforeAll(async () => {
    const welt = await import("../audit-droits/_welt.js");
    const { ZEILEN, LOHN: L } = await import("../m2-verlauf-lohn-1112/_zeilen.js");
    const { liveGrenze } = await import("../../lib/verlaufTabelle.js");
    als = welt.als; LOHN = L;
    db = await welt.weltAufbauen();
    q = async (s, p) => (await db.query(s, p)).rows;
    ids = new Map();
    await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
    for (const [name, , z] of ZEILEN) {
      const cols = Object.keys(z);
      const r = await q(`insert into public.event_log (${cols.join(", ")}) values (${cols.map((c, i) => (c === "payload" ? `$${i + 1}::jsonb` : `$${i + 1}`)).join(", ")}) returning id`,
        cols.map((c) => (c === "payload" ? JSON.stringify(z[c]) : z[c])));
      ids.set(String(r[0].id), name);
    }
    const jetzt = Date.now();
    const vonW1 = liveGrenze(jetzt);                                     // ce que le client envoie (patché : à la minute)
    const vonMs = new Date(jetzt - 14 * 86400000).toISOString();         // la borne d'avant W1, à la ms
    const lesen = async () => {
      const aus = {};
      for (const wer of LESER) aus[wer] = await als(db, wer, async () => {
        const seite = async (von) => [...new Set((await q(`select server_id i from public.verlauf_seite(null, $1::timestamptz, null, null, null, null, 500)`, [von])).map((r) => ids.get(String(r.i))).filter(Boolean))].sort();
        return { w1: await seite(vonW1), ms: await seite(vonMs) };
      });
      return aus;
    };
    ergebnis = {};
    await q(`update public.app_config set value = value - 'verlauf:lohn_verdeckt' where key = 'read_from'`);
    await q(`select public.verlauf_lohn_maske_anwenden()`);
    ergebnis.AUS = await lesen();
    await q(`update public.app_config set value = value || '{"verlauf:lohn_verdeckt":"an"}'::jsonb where key = 'read_from'`);
    await q(`select public.verlauf_lohn_maske_anwenden()`);
    ergebnis.AN = await lesen();
  }, 240000);

  it("AN : TL, QM et EL ne lisent AUCUNE entrée de paie par la lecture W1", () => {
    for (const wer of LESER) {
      expect(ergebnis.AN[wer].w1.length, wer + " lit quelque chose").toBeGreaterThan(0);
      expect(ergebnis.AN[wer].w1.filter((n) => LOHN.has(n)), wer).toEqual([]);
    }
  });
  it("témoin : sous AUS (prod d'aujourd'hui), TL et QM lisent la paie par la même lecture — les lignes sont bien dans la fenêtre", () => {
    for (const wer of ["teamleiter", "qm"]) expect(ergebnis.AUS[wer].w1.filter((n) => LOHN.has(n)).length, wer).toBeGreaterThan(0);
  });
  it("AUS et AN : la borne W1 (minute) lit exactement ce que lisait la borne à la ms", () => {
    for (const mode of ["AUS", "AN"]) for (const wer of LESER) expect(ergebnis[mode][wer].w1, mode + " " + wer).toEqual(ergebnis[mode][wer].ms);
  });
});
