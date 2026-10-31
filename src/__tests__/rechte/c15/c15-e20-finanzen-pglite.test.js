// ============================================================================
//  B-07 · K1E-03 · C15 · TÜR E20 (Befund 38-8) — state:finanzen nur mit
//  rentabilitaet.select. Schalter `e20`, Standard AUS.
// ============================================================================
//  ⓪ wörtlich: app_state_lesbar ist die Fassung 20261029180700 plus EIN
//    erster Zweig ;
//  ① AUS (Standard): jede gemessene Lesung (5 Profile × 4 Schlüssel, Zeile
//    und Tür) ist byte-gleich wie ohne die Migration ;
//  ② EIN: state:finanzen (auch demo:) nur mit rentabilitaet.select ; alles
//    andere wie heute ;
//  ③ der Schalter: Zeile e20 AUS ; AUS → EIN → AUS kehrt zurück.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031160300_c15_e20_finanzen_rentabilitaet.sql";
const ALT = "20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql";
const OHNE_ENV = (process.env.C15_OHNE || "").split(",").filter(Boolean);
const U = {
  einsatzleiter: "00000000-0000-4000-8000-0000c15e2001",
  chefin: "00000000-0000-4000-8000-0000c15e2002",
  unterkunft: "00000000-0000-4000-8000-0000c15e2003",
  statistiker: "00000000-0000-4000-8000-0000c15e2004",
  ma: "00000000-0000-4000-8000-0000c15e2005",
};
const FIN = ["state:finanzen", "demo:state:finanzen"];
const ANDERE = ["state:erloeszuordnung", "state:projekte"];
const WERTE = {
  "state:finanzen": { rechnungen: [{ id: "r1", betrag: 1000 }] },
  "demo:state:finanzen": { rechnungen: [{ id: "r2", betrag: 2000 }] },
  "state:erloeszuordnung": { z: 1 },
  "state:projekte": { p: 1 },
};

async function bauen(mitNeu) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if ((mitNeu || f !== NEU) && !OHNE_ENV.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  for (const [drole, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, drole + "@c15.test"]);
    if (drole === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Anna Muster')", [id, drole + "@c15.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, drole + "@c15.test", drole]);
  }
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e) }; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  const liest = (sub, key) => als(sub, async () => {
    const z = await q("select value from public.app_state where key = $1", [key]);
    const [t] = await q("select value, da from public.kv_tabellen_lesen($1::text[])", [[key]]);
    return { zeile: z.length ? z[0].value : null, tuer: t && t.da ? t.value : null };
  });
  const messen = async () => {
    const r = {};
    for (const [n, sub] of Object.entries(U)) for (const k of [...FIN, ...ANDERE]) r[n + "|" + k] = await liest(sub, k);
    return r;
  };
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e20'", [an]);
  return { db, q, messen, schalte };
}

let A, heute, aus, ein, rent;
beforeAll(async () => {
  const OHNE = await bauen(false);
  heute = await OHNE.messen();
  await OHNE.db.close();
  A = await bauen(true);
  aus = await A.messen();
  await A.schalte(true); ein = await A.messen(); await A.schalte(false);
  rent = (await A.q("select array_agg(rolle::text order by rolle) r from public.role_permissions where permission = 'rentabilitaet.select'"))[0].r;
}, 900_000);
afterAll(async () => { if (A) await A.db.close(); });

const koerper = (sql) => {
  const m = sql.match(/create or replace function public\.app_state_lesbar\(p_key text\)[\s\S]*?as \$\$([\s\S]*?)\$\$/);
  return m && m[1];
};

describe("C15 · E20 · ⓪ wörtlich", () => {
  it("app_state_lesbar = Fassung 20261029180700 plus genau ein erster Zweig", () => {
    const alt = koerper(fs.readFileSync(path.join(MIG, ALT), "utf8"));
    const neu = koerper(fs.readFileSync(path.join(MIG, NEU), "utf8"));
    expect(alt && neu).toBeTruthy();
    const zweig = "  select case when public.c15_tuer_zu('e20') and public.app_state_grundschluessel(p_key) = 'state:finanzen'\n"
      + "                   then public.authorize('rentabilitaet.select')\n";
    expect(neu.startsWith("\n" + zweig)).toBe(true);
    expect(neu.replace(zweig + "              when", "  select case when")).toBe(alt);
  });
  it("die Probe-Profile: EL und Unterkunft ohne rentabilitaet.select, GF und Statistiker mit (Saat)", () => {
    expect(rent).toEqual(expect.arrayContaining(["geschaeftsfuehrung", "statistiker"]));
    expect(rent).not.toContain("einsatzleiter");
    expect(rent).not.toContain("unterkunft");
  });
});

describe("C15 · E20 · ① Schalter AUS = heute", () => {
  it("heute liest die EL state:finanzen (der Befund)", () => {
    expect(heute["einsatzleiter|state:finanzen"].zeile).not.toBe(null);
  });
  it("alle 40 Lesungen sind byte-gleich wie ohne die Migration", () => {
    expect(aus).toEqual(heute);
  });
});

describe("C15 · E20 · ② Schalter EIN", () => {
  it("EL und Unterkunft lesen state:finanzen nicht mehr — Zeile und Tür, auch demo:", () => {
    for (const n of ["einsatzleiter", "unterkunft"]) for (const k of FIN)
      expect(ein[n + "|" + k], n + " " + k).toEqual({ zeile: null, tuer: null });
  });
  it("GF und Statistiker (rentabilitaet.select) lesen wie heute", () => {
    for (const n of ["chefin", "statistiker"]) for (const k of FIN) expect(ein[n + "|" + k], n + " " + k).toEqual(heute[n + "|" + k]);
  });
  it("andere Schlüssel (erloeszuordnung, projekte) und der MA: wie heute", () => {
    for (const n of Object.keys(U)) for (const k of ANDERE) expect(ein[n + "|" + k], n + " " + k).toEqual(heute[n + "|" + k]);
    for (const k of FIN) expect(ein["ma|" + k]).toEqual(heute["ma|" + k]);
  });
});

describe("C15 · E20 · ③ der Schalter", () => {
  it("eine Zeile e20, Standard AUS", async () => {
    expect(await A.q("select tuer, scharf from public.app_state_c15_schalter where tuer = 'e20'")).toEqual([{ tuer: "e20", scharf: false }]);
  });
  it("AUS → EIN → AUS: wieder wie heute", async () => {
    await A.schalte(true); await A.schalte(false);
    expect(await A.messen()).toEqual(heute);
  });
});
