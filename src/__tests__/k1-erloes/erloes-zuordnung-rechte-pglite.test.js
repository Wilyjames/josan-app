// ============================================================
//  K1-ERLOES (30.10.2026, QCM A1/G1) — state:erloeszuordnung hat ein NEUES,
//  benanntes Recht `schreiben.erloes_zuordnung` (Migration 20261031099910).
//  Für JEDE Rolle der Datenbank, über die REST-Porte (authenticated, RLS) :
//   ① schreiben (app_state_schreibbar) : genau Statistiker, LN-Manager
//     (+ Administrator und GF, die wie heute überall schreiben) — und genau die Rollen, die das Recht in role_permissions
//     tragen (einstellbar, nicht fest an Rollen) ;
//   ② lesen : wie state:finanzen (finanzen.daten_lesen, scharf) ;
//   ③ der Katalog kennt das Recht mit seinem Standard ;
//   ④ kein bestehendes Recht ändert sich (plan.write, schreiben.ln,
//     schreiben.kosten bleiben, wie sie waren).
//  Auf ad11ace5f rot (kein Recht, keine Matrixzeile), mit der Migration grün.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const MIG = "20261031099910_erloes_schicht_zuordnung_recht.sql";
let db, rollen, dispoRollen, vorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ID = {};   // rolle -> uuid (ein Konto je Rolle, Dispo-Profil mit seinem drole)
async function als(rolle, fn) {
  const claims = JSON.stringify({ sub: ID[rolle], user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const liest = (rolle, key) => als(rolle, async () => (await q("select key from public.app_state where key = $1", [key])).length === 1);
const schreibbar = (rolle, key) => als(rolle, async () => (await q("select public.app_state_schreibbar($1) s", [key]))[0].s);
const traeger = async (recht) => (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [recht])).map((x) => x.r);
const ALT = ["plan.write", "schreiben.ln", "schreiben.kosten", "schreiben.plan"];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  const i = liste.findIndex((f) => String(f).endsWith(MIG));
  // die Migration zuletzt : so lassen sich die alten Rechte VORHER messen
  for (const f of liste.filter((_, k) => k !== i)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  vorher = {};
  for (const r of ALT) vorher[r] = await traeger(r);
  if (i >= 0) await spielen(db, liste[i]);
  await supabaseTischrechte(db);
  for (const [k, v] of [["state:finanzen", { rechnungen: [] }],
    ["state:erloeszuordnung", { "KW44|0|1": { nr: "RE-1", von: "x", ts: "2026-10-30T00:00:00Z" } }]])
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
             on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(v)]);
  rollen = (await q("select unnest(enum_range(null::public.rolle))::text r")).map((x) => x.r);
  dispoRollen = [];
  for (const [i, r] of rollen.entries()) {
    ID[r] = `00000000-0000-4000-8000-0000e1a1${String(i).padStart(4, "0")}`;
    const [{ d }] = await q("select public.drole_aus_rolle($1::public.rolle) d", [r]);
    const dispo = !!d && (await q("select 1 from public.app_state_dispo_profil where drole = $1", [d])).length > 0;
    await q("insert into auth.users (id, email) values ($1, $2)", [ID[r], r + "-erl@test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)",
      [ID[r], r + "-erl@test", dispo ? "dispo" : "mitarbeiter", dispo ? d : null]);
    if (dispo) dispoRollen.push(r);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K1-ERLOES · state:erloeszuordnung, Recht schreiben.erloes_zuordnung", () => {
  it("① schreiben genau mit dem neuen Recht : Standard Statistiker, LN-Manager (+ Administrator, GF)", async () => {
    expect(dispoRollen.length).toBeGreaterThan(5);
    expect(await traeger("schreiben.erloes_zuordnung")).toEqual(["administrator", "geschaeftsfuehrung", "ln_manager", "statistiker"]);
    const darf = new Set(await traeger("schreiben.erloes_zuordnung"));
    for (const r of dispoRollen) expect(await schreibbar(r, "state:erloeszuordnung"), r).toBe(darf.has(r));
    expect(await schreibbar("statistiker", "state:erloeszuordnung")).toBe(true);
    expect(await schreibbar("teamleiter", "state:erloeszuordnung")).toBe(false);
  });
  it("① bis — das Recht ist einstellbar : entzogen, schreibt der Statistiker nicht mehr", async () => {
    await q("delete from public.role_permissions where rolle = 'statistiker' and permission = 'schreiben.erloes_zuordnung'");
    try {
      expect(await schreibbar("statistiker", "state:erloeszuordnung")).toBe(false);
    } finally {
      await q("insert into public.role_permissions (rolle, permission) values ('statistiker', 'schreiben.erloes_zuordnung') on conflict do nothing");
    }
    expect(await schreibbar("statistiker", "state:erloeszuordnung")).toBe(true);
  });
  it("② lesen wie state:finanzen, Lesezeile scharf", async () => {
    for (const r of rollen) expect(await liest(r, "state:erloeszuordnung"), r).toBe(await liest(r, "state:finanzen"));
    const [z] = await q("select permission, scharf from public.app_state_lesematrix where grundschluessel = 'state:erloeszuordnung'");
    expect(z).toEqual({ permission: "finanzen.daten_lesen", scharf: true });
  });
  it("③ der Katalog nennt das Recht mit Standard Statistiker + LN-Manager", async () => {
    const [k] = await q("select art, gruppe, standard from public.rechte_katalog where recht = 'schreiben.erloes_zuordnung'");
    expect(k).toEqual({ art: "schreiben", gruppe: "Statistik", standard: ["master", "chefin", "statistiker", "lnb"] });
  });
  it("④ kein bestehendes Recht ändert sich", async () => {
    for (const r of ALT) expect(await traeger(r), r).toEqual(vorher[r]);
  });
});
