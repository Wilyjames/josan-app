// ============================================================
//  G39 · DÉCISION DE LE PROPRIÉTAIRE (09.11.2026, audit Business) : la session
//  Mitarbeiter ne lit que ce qui est à elle.  Migration : 20261109110400.
//
//  ① glocke_meldungen rend à la MA SES cloches seulement (ma:*, ma:<son id>,
//    konto:<son compte>, son empfaenger_id) — plus celles des autres ni du bureau ;
//  ② le bureau (Dispo) lit comme avant, toutes les cloches ;
//  ③ la porte C15 E16 basculée (la copie KV state:notifv2 fermée à la MA, le geste
//    de A) : la MA garde SES cloches par glocke_meldungen ; le bureau lit tout ;
//  ④ le masque m6 tient : la MA ne reçoit pas `anrufen`.
//  Mutant : sans la migration (G39_OHNE=1) → ① ③ ROUGES. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { U, setzen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261109110400_g39_ma_glocke_nur_eigene.sql";
const OHNE = process.env.G39_OHNE === "1";
const KEY = "state:notifv2";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const glocken = (wer, rolle) => als(wer, rolle, async () =>
  (await q("select an, titel, daten from public.glocke_meldungen(null)")).map((r) => r.an).sort());

let ALLE;
beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  ALLE = [
    ["ma:anna-a", null], ["ma:bert-b", null], ["dispo:lohn", null], ["ma:*", null],
    ["konto:" + U.anna, null], ["konto:" + U.bert, null], ["dispo", U.anna],
  ];
  let i = 0;
  for (const [an, emp] of ALLE) {
    i += 1;
    await q(`insert into public.notifications (empfaenger_id, an, quelle_id, typ, prioritaet, titel, daten)
             values ($1, $2, $3, 'g39_test', 'wichtig', $4, $5)`,
      [emp, an, "g39-" + i, "AUDIT " + an, JSON.stringify({ anrufen: "AUDIT-0000", ziel: "x" })]);
  }
  await setzen(db, KEY, ALLE.map(([an], k) => ({ id: "n" + k, an, titel: "AUDIT " + an })));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("G39 · la MA ne lit que ses cloches", () => {
  it("① glocke_meldungen : Anna reçoit les siennes, ni Bert ni le bureau", async () => {
    const a = await glocken("anna", "mitarbeiter");
    expect(a).toEqual(["dispo", "konto:" + U.anna, "ma:*", "ma:anna-a"].sort());
    const b = await glocken("bert", "mitarbeiter");
    expect(b).toEqual(["konto:" + U.bert, "ma:*", "ma:bert-b"].sort());
  });
  it("② le bureau lit toutes les cloches, comme avant", async () => {
    expect(await glocken("dispo", "einsatzleiter")).toEqual(ALLE.map(([an]) => an).sort());
  });
  it("③ porte E16 basculée (la copie KV fermée à la MA) : Anna garde SES cloches, le bureau lit tout", async () => {
    await q("update public.app_state_c15_schalter set scharf = true where tuer = 'e16'");
    try {
      const zeile = await als("anna", "mitarbeiter", () => q("select key from public.app_state where key = $1", [KEY]));
      expect(zeile, "E16 EIN : Anna lit encore la copie").toEqual([]);
      expect(await glocken("anna", "mitarbeiter")).toEqual(["dispo", "konto:" + U.anna, "ma:*", "ma:anna-a"].sort());
      const buero = await als("dispo", "einsatzleiter", () => q("select value from public.app_state where key = $1", [KEY]));
      expect(JSON.parse(buero[0].value)).toHaveLength(ALLE.length);
      expect(await glocken("dispo", "einsatzleiter")).toHaveLength(ALLE.length);
    } finally {
      await q("update public.app_state_c15_schalter set scharf = false where tuer = 'e16'");
    }
  });
  it("④ le masque m6 tient : pas de numéro à rappeler pour la MA", async () => {
    const d = await als("anna", "mitarbeiter", () => q("select daten from public.glocke_meldungen(null)"));
    for (const r of d) expect(r.daten && r.daten.anrufen).toBeUndefined();
  });
});
