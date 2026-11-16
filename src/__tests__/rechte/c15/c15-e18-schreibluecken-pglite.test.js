// ============================================================================
//  B-07 · K1E-03 · C15 · TÜR E18 (Befund 38-5) — Schreibmatrix-Lücken:
//  plan:week:* an plan.write, Reset-Journal nur anhängen, Ziele an
//  schreiben.ziele. Schalter `e18`, Standard AUS.
// ============================================================================
//  ① AUS (Standard): jeder Schreibversuch der Liste (Profile mit und ohne
//    Recht, MA, service_role) endet genau wie ohne die Migration (heute).
//  ② EIN: die Lücken sind zu — und nur sie.
//  ③ der Schalter: Zeile e18 AUS ; AUS → EIN → AUS kehrt zurück.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031160200_c15_e18_schreibmatrix_luecken.sql";
const OHNE_ENV = (process.env.C15_OHNE || "").split(",").filter(Boolean);
const U = {
  lohn: "00000000-0000-4000-8000-0000c15e1801",          // ohne plan.write, ohne schreiben.ziele
  einsatzleiter: "00000000-0000-4000-8000-0000c15e1802", // plan.write, ohne schreiben.ziele
  teamleiter: "00000000-0000-4000-8000-0000c15e1803",    // plan.write und schreiben.ziele
  ma: "00000000-0000-4000-8000-0000c15e1804",
};
const AUDIT = [{ id: "r1", grund: "Test" }];
const KOORD = { todos: [{ id: "t1" }], ziele: [{ id: "z1", text: "Ziel" }], berichte: [] };
const START = {
  "plan:week:KW44": { tag: "KW44", blocks: [] },
  "state:admin_reset_audit": AUDIT,
  "state:koordination": KOORD,
  "demo:plan:week:KW44": { tag: "KW44", blocks: [] },
};
// [name, wer, sql-art, key, wert]
const VERSUCHE = [
  ["plan-ohne-recht", "lohn", "upsert", "plan:week:KW44", { tag: "KW44", blocks: [{ a: "neu" }] }],
  ["plan-neu-ohne-recht", "lohn", "upsert", "plan:week:KW45", { tag: "KW45", blocks: [] }],
  ["plan-demo-ohne-recht", "lohn", "upsert", "demo:plan:week:KW44", { tag: "KW44", blocks: [{ a: "neu" }] }],
  ["plan-loeschen-ohne-recht", "lohn", "delete", "plan:week:KW44"],
  ["plan-mit-recht", "einsatzleiter", "upsert", "plan:week:KW44", { tag: "KW44", blocks: [{ a: "neu" }] }],
  ["audit-anhaengen", "lohn", "upsert", "state:admin_reset_audit", [...AUDIT, { id: "r2", grund: "neu" }]],
  ["audit-kuerzen", "lohn", "upsert", "state:admin_reset_audit", []],
  ["audit-aendern", "einsatzleiter", "upsert", "state:admin_reset_audit", [{ id: "r1", grund: "anders" }]],
  ["audit-loeschen", "teamleiter", "delete", "state:admin_reset_audit"],
  ["ziele-ohne-recht", "einsatzleiter", "upsert", "state:koordination", { ...KOORD, ziele: [] }],
  ["ziele-mit-recht", "teamleiter", "upsert", "state:koordination", { ...KOORD, ziele: [...KOORD.ziele, { id: "z2" }] }],
  ["todos-ohne-ziele-recht", "einsatzleiter", "upsert", "state:koordination", { ...KOORD, todos: [] }],
  ["ma-plan", "ma", "upsert", "plan:week:KW44", { tag: "KW44", blocks: [] }],
  ["service-plan", null, "upsert", "plan:week:KW44", { tag: "KW44", blocks: [{ a: "srv" }] }],
  ["service-audit-kuerzen", null, "upsert", "state:admin_reset_audit", []],
];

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
  for (const [k, v] of Object.entries(START))
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  /** Ein Versuch in einer Transaktion, die zurückgerollt wird: Ergebnis = ok | SQLSTATE. */
  const versuch = async ([, wer, art, key, wert]) => {
    await db.exec("begin");
    try {
      if (wer) {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
        await db.exec("set local role authenticated");
      }
      const r = art === "delete"
        ? await db.query("delete from public.app_state where key = $1 returning key", [key])
        : await db.query(`insert into public.app_state (key, value) values ($1, $2)
                            on conflict (key) do update set value = excluded.value returning key`, [key, JSON.stringify(wert)]);
      return r.rows.length ? "ok" : "0 Zeilen";
    } catch (e) { return "fehler " + (e.code || "?"); }
    finally { await db.exec("rollback"); }
  };
  const alle = async () => { const out = {}; for (const v of VERSUCHE) out[v[0]] = await versuch(v); return out; };
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e18'", [an]);
  return { db, q, alle, schalte };
}

let A, heute, aus, ein, rechte;
beforeAll(async () => {
  const OHNE = await bauen(false);
  heute = await OHNE.alle();
  await OHNE.db.close();
  A = await bauen(true);
  aus = await A.alle();
  await A.schalte(true); ein = await A.alle(); await A.schalte(false);
  rechte = Object.fromEntries((await A.q(`select r.rolle::text r, array_agg(r.permission order by r.permission) p from public.role_permissions r
      where r.permission in ('plan.write', 'schreiben.plan', 'schreiben.ziele') group by 1`)).map((x) => [x.r, x.p]));
}, 900_000);
afterAll(async () => { if (A) await A.db.close(); });

describe("C15 · E18 · Voraussetzungen der Probe", () => {
  it("die Probe-Profile tragen die Rechte, die ihr Name sagt (Saat)", () => {
    expect(rechte.lohn || []).not.toContain("plan.write");
    expect(rechte.lohn || []).not.toContain("schreiben.ziele");
    expect(rechte.einsatzleiter).toContain("plan.write");
    expect(rechte.einsatzleiter || []).not.toContain("schreiben.ziele");
    expect(rechte.teamleiter).toEqual(expect.arrayContaining(["plan.write", "schreiben.ziele"]));
  });
  it("heute (ohne die Migration) gehen die Lücken auf: Lohn schreibt den Plan, kürzt das Journal, EL ändert Ziele", () => {
    expect(heute["plan-ohne-recht"]).toBe("ok");
    // ZUG5 (04.11.2026) : S1 EIN (20261103180000 + 180290, banc s1-rls-fermer VERLUST_ERWARTET « state:admin_reset_audit » : lohn)
    // ferme déjà ce trou-là sans E18 — Lohn n'écrit plus le journal des effacements (ni ne le lit).
    expect(heute["audit-kuerzen"]).toBe("fehler 42501");
    expect(heute["ziele-ohne-recht"]).toBe("ok");
  });
});

describe("C15 · E18 · ① Schalter AUS = heute", () => {
  it("alle 15 Versuche enden genau wie ohne die Migration", () => {
    expect(aus).toEqual(heute);
  });
});

describe("C15 · E18 · ② Schalter EIN = die Lücken zu, und nur sie", () => {
  it("Wochenplan ohne plan.write/schreiben.plan: schreiben, neu anlegen, demo: → 42501", () => {
    for (const n of ["plan-ohne-recht", "plan-neu-ohne-recht", "plan-demo-ohne-recht"])
      expect(ein[n], n).toBe("fehler 42501");
  });
  it("Reset-Journal: anhängen geht ; kürzen, ändern → 42501", () => {
    expect(ein["audit-anhaengen"]).toBe(heute["audit-anhaengen"]);
    for (const n of ["audit-kuerzen", "audit-aendern"]) expect(ein[n], n).toBe("fehler 42501");
  });
  it("Löschen: heute schon von der RLS verweigert (0 Zeilen) — bleibt so", () => {
    for (const n of ["plan-loeschen-ohne-recht", "audit-loeschen"]) {
      expect(heute[n], n).not.toBe("ok");
      expect(ein[n], n).toBe(heute[n]);
    }
  });
  it("Ziele ohne schreiben.ziele → 42501 ; mit Recht und todos ohne Ziel-Änderung wie heute", () => {
    expect(ein["ziele-ohne-recht"]).toBe("fehler 42501");
    expect(ein["ziele-mit-recht"]).toBe(heute["ziele-mit-recht"]);
    expect(ein["todos-ohne-ziele-recht"]).toBe(heute["todos-ohne-ziele-recht"]);
  });
  it("Profil mit plan.write, MA und service_role: wie heute", () => {
    for (const n of ["plan-mit-recht", "ma-plan", "service-plan", "service-audit-kuerzen"]) expect(ein[n], n).toBe(heute[n]);
  });
});

describe("C15 · E18 · ③ der Schalter", () => {
  it("eine Zeile e18, Standard AUS", async () => {
    expect(await A.q("select tuer, scharf from public.app_state_c15_schalter where tuer = 'e18'")).toEqual([{ tuer: "e18", scharf: false }]);
  });
  it("AUS → EIN → AUS: wieder wie heute", async () => {
    await A.schalte(true); await A.schalte(false);
    expect(await A.alle()).toEqual(heute);
  });
});
