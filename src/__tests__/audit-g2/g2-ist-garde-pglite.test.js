// ============================================================
//  AUDIT G2 (04.11.2026) — Migration 20261104080000_audit_g2_ist_garde_und_person.
//   AUD-D07-G2-005 : le Mitarbeiter ne pose pas st:"ok" sur son Ist (42501) ;
//                    la Dispo, si ; une case « ok » laissée telle quelle passe.
//   AUD-D07-G2-006 : la projection ist_zeiten porte mitarbeiter_id et ma_name
//                    (depuis la case, sinon depuis la cellule du plan).
//  ROUGE sans la migration (bauen(false)). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { verborgenFuer, teilAendern } from "../droits-fuites/_teil-schreiben.js";

const MIGRATION = "20261104080000_audit_g2_ist_garde_und_person.sql";
const EMRE = "00000000-0000-4000-8000-0000000a0201", EL = "00000000-0000-4000-8000-0000000a0202";
const MA_UUID = "00000000-0000-4000-8000-0000000a0299";
const WOCHE = { tag: "KW45", monday: "2026-11-02T00:00:00.000Z", blocks: [
  { a: "Nord", rn: "R1", t: ["", "", "Nord", "", "", "", ""],
    d: [null, null, ["07:00-15:30", "Kunde A"], null, null, null, null],
    p: [[null, null, ["250 BAE", "Emre Test", "", "", "m02", ""], null, null, null, null]], m: [] }] };

async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // 06.11.2026 · R1/ZF-06 (B.r1) : 20261107137500 redéfinit la MÊME garde (déplacement pur) et
  // rapporte donc aussi la règle G2-005 ; le monde « sans la migration » la saute aussi.
  // 12.11.2026 · r1 (M1.ba-04) : 20261112418590 redéfinit kvs_ist, qui appelle kvs_ist_person (née ICI) ; même règle.
  for (const f of migrationsListe()) if (mitFix || (f !== MIGRATION && !String(f).includes("20261107137500_r1_ist_garde_reine_verschiebung") && !String(f).includes("20261112418590_itfails_c2_kvs_ist_occupant"))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'emre@g2.test'), ($2, 'el@g2.test')", [EMRE, EL]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'emre@g2.test', 'mitarbeiter', 'm02', 'Emre Test')", [EMRE]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'el@g2.test', 'einsatzleiter', 'einsatzleiter', 'Einsatzleiter')", [EL]);
  await q("insert into public.mitarbeiter (id, name, source_key) values ($1, 'Emre Test', 'm02')", [MA_UUID]);
  const setzen = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "m02", name: "Emre Test", email: "emre@g2.test", funktionen: ["250"] }] });
  await setzen("plan:week:KW45", WOCHE);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  };
  const ist = async (sub, k, wert) => {
    // DROITS-FUITES B1 (06.11.2026) : la ligne cachée au Mitarbeiter, le client écrit sur SA part.
    if (await verborgenFuer(db, (fn) => als(sub, fn), "state:ist"))
      return teilAendern(db, (fn) => als(sub, fn), "state:ist", (t) => ({ ...(t || {}), [k]: wert }));
    const [z] = await q("select value, version from public.app_state where key = 'state:ist'");
    const neu = { ...JSON.parse(z.value), [k]: wert };
    try {
      const r = await als(sub, () => q(`update public.app_state set value = $2, version = $3 where key = $1 and version = $4 returning version`,
        ["state:ist", JSON.stringify(neu), Number(z.version) + 1, Number(z.version)]));
      return r.length ? { ok: true } : { ok: false, code: "0ROWS" };
    } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
  };
  const frisch = (v = {}) => setzen("state:ist", v);
  return { db, q, ist, frisch, mitFix };
}

let A, OHNE;
beforeAll(async () => { [A, OHNE] = await Promise.all([bauen(true), bauen(false)]); }, 600000);
afterAll(async () => { if (A) await A.db.close(); if (OHNE) await OHNE.db.close(); });
const K = "KW45_0_2_0";

describe("AUD-D07-G2-005 · le salarié déclare, il ne libère pas", () => {
  it("MA : st « ok » sous la tolérance → 42501", async () => {
    await A.frisch();
    const r = await A.ist(EMRE, K, { von: "07:10", bis: "15:45", st: "ok", plan: 480 });
    expect(r.ok).toBe(false); expect(r.code).toBe("42501");
  });
  it("ROUGE sans la migration : le même geste passe", async () => {
    await OHNE.frisch();
    expect(await OHNE.ist(EMRE, K, { von: "07:10", bis: "15:45", st: "ok", plan: 480 })).toMatchObject({ ok: true });
  });
  it("MA : st « offen » → ok", async () => {
    await A.frisch();
    expect(await A.ist(EMRE, K, { von: "07:10", bis: "15:45", st: "offen", plan: 480 })).toMatchObject({ ok: true });
  });
  it("MA : une case « ok » posée par la Dispo, heures changées en gardant « ok » → 42501 ; inchangée → ok", async () => {
    await A.frisch({ [K]: { von: "07:00", bis: "15:30", st: "ok" } });
    const r = await A.ist(EMRE, K, { von: "07:00", bis: "16:30", st: "ok" });
    expect(r.code).toBe("42501");
    expect(await A.ist(EMRE, K, { von: "07:00", bis: "15:30", st: "ok", ts: "2026-11-04T16:00:00Z" })).toMatchObject({ ok: true });
  });
  it("Einsatzleitung : bestätigen (st « ok ») → ok", async () => {
    await A.frisch({ [K]: { von: "07:10", bis: "15:45", st: "offen" } });
    expect(await A.ist(EL, K, { von: "07:10", bis: "15:45", st: "ok" })).toMatchObject({ ok: true });
  });
});

describe("AUD-D07-G2-006 · la projection sait de qui est l'Ist", () => {
  const projizieren = async (B, wert) => {
    await B.q("delete from public.ist_zeiten");
    await B.q("select public.kvs_ist(null, $1, 7, 'state:ist')", [JSON.stringify({ [K]: wert })]);
    const [z] = await B.q("select mitarbeiter_id, ma_name from public.ist_zeiten where source_key = $1", ["state:ist|" + K]);
    return z;
  };
  it("sans maId dans la case : la cellule du plan donne la personne", async () => {
    expect(await projizieren(A, { von: "07:10", bis: "15:45", st: "offen" })).toEqual({ mitarbeiter_id: MA_UUID, ma_name: "Emre Test" });
  });
  it("avec maId/name dans la case (saveIst) : la case fait foi", async () => {
    expect(await projizieren(A, { von: "07:10", bis: "15:45", st: "offen", maId: "m02", name: "Emre Test" })).toEqual({ mitarbeiter_id: MA_UUID, ma_name: "Emre Test" });
  });
  it("ROUGE sans la migration : mitarbeiter_id et ma_name restent vides", async () => {
    expect(await projizieren(OHNE, { von: "07:10", bis: "15:45", st: "offen", maId: "m02", name: "Emre Test" })).toEqual({ mitarbeiter_id: null, ma_name: null });
  });
});
