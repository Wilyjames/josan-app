// LOT notation-brett (07.11.2026) — Schwarzes Brett : la part du Mitarbeiter
// (app_state_eigen_lesen) et sa signature (app_state_eigen_schreiben) ; la
// Dispo lit la ligne entière comme avant. Toutes migrations jouées. Données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000ac001";
const EL = "00000000-0000-4000-8000-0000000ac003";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibt = (sub, key, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]));
const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
const STORE = { items: [
  { id: "an-alle", titel: "Sommerfest", zielgruppe: "alle" },
  { id: "an-ma", titel: "PSA", zielgruppe: ["mitarbeiter"] },
  { id: "an-sakra", titel: "SAKRA-Info", zielgruppe: ["sakra"] },
  { id: "an-ohne", titel: "Alt ohne Zielgruppe" },
  { id: "an-buero", titel: "Intern", zielgruppe: ["dispo"] },
  { id: "an-el", titel: "Nur EL", zielgruppe: ["einsatzleiter", "chefin"] },
], rufe: ["r-1"] };
const LES = { "an-alle": { "ma-2": "t1", "d:eva@test.invalid": "t2" }, "an-buero": { "d:eva@test.invalid": "t3" }, "an-ma": { "ma-1": "t4" } };
const reset = async () => {
  await q("update public.app_state set value = $1, version = 1 where key = 'state:anschlaege'", [JSON.stringify(STORE)]);
  await q("update public.app_state set value = $1, version = 1 where key = 'state:anschlag_lesungen'", [JSON.stringify(LES)]);
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma1@lot.test'), ($2, 'el@lot.test')", [MA1, EL]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@lot.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'el@lot.test', 'dispo', 'einsatzleiter')", [EL]);
  await q("insert into public.app_state (key, value, version) values ('state:brett', $1, 1), ('state:brettack', $2, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify([{ id: "b1", text: "Alt", von: "Eva" }]), JSON.stringify({ b1: { "eva@test.invalid": "t1", "ma-2": "t2" } })]);
  for (const k of ["state:anschlaege", "state:anschlag_lesungen"]) {
    await q("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do nothing", [k]);
  }
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT notation-brett · la part Brett du Mitarbeiter", () => {
  it("P1 le MA reçoit les Aushänge de sa Zielgruppe (alle, mitarbeiter, sakra, sans Zielgruppe), pas ceux du bureau", async () => {
    await reset();
    const p = await eigen(MA1, "state:anschlaege");
    expect(p.value.items.map((a) => a.id)).toEqual(["an-alle", "an-ma", "an-sakra", "an-ohne"]);
    expect(p.value.rufe).toEqual(["r-1"]);
  });

  it("P2 des signatures, il ne reçoit que la sienne, pour les Aushänge qu'il voit", async () => {
    await reset();
    const p = await eigen(MA1, "state:anschlag_lesungen");
    expect(p.value).toEqual({ "an-alle": {}, "an-ma": { "ma-1": "t4" } });
  });

  it("P3 il signe un Aushang déjà signé par d'autres : leurs signatures restent", async () => {
    await reset();
    const p = await eigen(MA1, "state:anschlag_lesungen");
    const e = await fehler(schreibt(MA1, "state:anschlag_lesungen", { ...p.value, "an-alle": { "ma-1": "t9" } }, p.version));
    expect(e && e.message).toBeNull();
    expect((await voll("state:anschlag_lesungen"))["an-alle"]).toEqual({ "ma-2": "t1", "d:eva@test.invalid": "t2", "ma-1": "t9" });
    expect((await voll("state:anschlag_lesungen"))["an-buero"]).toEqual({ "d:eva@test.invalid": "t3" });
  });

  it("P4 il signe un Aushang neuf (aucune signature) : posée", async () => {
    await reset();
    const p = await eigen(MA1, "state:anschlag_lesungen");
    expect(await fehler(schreibt(MA1, "state:anschlag_lesungen", { ...p.value, "an-sakra": { "ma-1": "t5" } }, p.version))).toBeNull();
    expect((await voll("state:anschlag_lesungen"))["an-sakra"]).toEqual({ "ma-1": "t5" });
  });

  it("P5 il n'écrase pas les signatures d'un Aushang du bureau qu'il ne voit pas", async () => {
    await reset();
    const p = await eigen(MA1, "state:anschlag_lesungen");
    await fehler(schreibt(MA1, "state:anschlag_lesungen", { ...p.value, "an-buero": { "ma-1": "t6" } }, p.version));
    expect((await voll("state:anschlag_lesungen"))["an-buero"]).toEqual({ "d:eva@test.invalid": "t3" });
  });

  it("P7 legacy (balayage C.aud-droits) : le MA ne lit plus state:brett ni state:brettack ; la Dispo, si", async () => {
    for (const k of ["state:brett", "state:brettack"]) {
      expect((await als(MA1, () => q("select key from public.app_state where key = $1", [k]))).length, k).toBe(0);
      expect((await als(EL, () => q("select key from public.app_state where key = $1", [k]))).length, k).toBe(1);
    }
  });

  it("P6 la Dispo lit les deux lignes entières, comme avant", async () => {
    await reset();
    const a = await als(EL, () => q("select value from public.app_state where key = 'state:anschlaege'"));
    expect(JSON.parse(a[0].value).items.map((x) => x.id)).toContain("an-buero");
    const l = await als(EL, () => q("select value from public.app_state where key = 'state:anschlag_lesungen'"));
    expect(JSON.stringify(JSON.parse(l[0].value))).toContain("eva@test.invalid");
  });
});
