// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — 20261214120500 : la cloche du Netz s'éteint quand son fait a disparu (A2 d'AUTO-KOMM).
//   ① le fichier : additif, aucun DELETE, search_path '', REVOKE ; l'inverse rend nachziehen de 120100 à l'octet
//   ② AUS (maîtresse absente, ou domaine Abläufe sous 4) : rien ne bouge
//   ③ AN : étape fermée → retirée ; geste hinfällig → retirée ; étape ouverte → gardée ; jamais effacée ; rejeu sans effet
//   ④ droits : fermé à anon et authenticated
//  Données inventées (cas du banc A2 d'AUTO-KOMM, cd75abb240).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "20261214120500_autopilot_glocken.sql";
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const AN = KONTEN.teamleiter.sub;

async function netzGlocke(nr, geschlossen, zustand = "ausgefuehrt") {
  const v = (await q(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, herkunft, stand, geschlossen_am, geschlossen_von, grund)
    values ('banc_glocke', 1, $1, 'motor', $2, $3, $4, $5) returning id`,
  [`banc:glocke:${nr}`, geschlossen ? "geschlossen" : "offen", geschlossen ? new Date().toISOString() : null, geschlossen ? "motor" : null, geschlossen ? "erledigt" : null]))[0].id;
  const a = (await q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, stufe, zustand)
    values ($1, 'erinnern', $2, 'banc_glocke', 1, $3, 3, $4) returning id`, [`banc:glocke:akt:${nr}`, v, `banc:glocke:${nr}`, zustand]))[0].id;
  await q(`select public.notification_upsert($1, 'netz_motor', 'wichtig'::public.notification_prioritaet, 'Banc', 'Banc',
           '{"view":"tagesbericht"}'::jsonb, $2, null, true)`, [AN, `netz:motor:${a}`]);
  return `netz:motor:${a}`;
}
const zurueck = async (quelle) => (await q("select zurueckgezogen_am from public.notifications where empfaenger_id = $1 and quelle_id = $2", [AN, quelle]))[0];
const loeschen = async () => (await q("select public.netz_autopilot_glocken_erloeschen() r"))[0].r;
let G = {};

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.tagesbericht_funktionen (id, name) values ('banc_glocke', 'Banc Glocke') on conflict do nothing");
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ('banc_glocke', 'Banc Glocke', 1,
    '[{"nr":1,"funktion_id":"banc_glocke","titel":"Banc","frist_werktage":1}]') on conflict do nothing`);
  G = { zu: await netzGlocke(1, true), hin: await netzGlocke(2, false, "hinfaellig"), offen: await netzGlocke(3, false) };
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("AUTO-1214 · la cloche du Netz s'éteint (20261214120500)", () => {
  it("① additif, aucun DELETE, search_path '', REVOKE ; l'inverse rend nachziehen de 120100 à l'octet", () => {
    const code = lies(`supabase/migrations/${MIG}`).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\b/i);
    expect((code.match(/security definer/g) || []).length).toBe((code.match(/set search_path = ''/g) || []).length);
    expect(code).toMatch(/revoke all on function public\.netz_autopilot_glocken_erloeschen\(\) from public, anon, authenticated/);
    const koerper = (t) => t.slice(t.indexOf("create or replace function public.netz_autopilot_nachziehen()"), t.indexOf("$$;", t.indexOf("create or replace function public.netz_autopilot_nachziehen()")));
    expect(koerper(lies(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`))).toBe(koerper(lies("supabase/migrations/20261214120100_autopilot_netz.sql")));
    expect(koerper(code)).toContain("n_glocken := public.netz_autopilot_glocken_erloeschen();");
  });
  it("② AUS : rien ne bouge (maîtresse absente ; puis domaine Abläufe sous 4)", async () => {
    expect(await loeschen()).toBe(0);
    await schalter({ "zwilling:autopilot_1214": "an" });
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('ablaeufe', 3, 970, 'Banc')");
    expect(await loeschen()).toBe(0);
    for (const k of ["zu", "hin", "offen"]) expect((await zurueck(G[k])).zurueckgezogen_am, k).toBeNull();
    await q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('ablaeufe', null, 971, 'Banc')");
    await ohne("zwilling:autopilot_1214");
  });
  it("③ AN : étape fermée et geste hinfällig → retirées ; étape ouverte → gardée ; jamais effacée ; rejeu sans effet", async () => {
    const vor = (await q("select count(*)::int n from public.notifications"))[0].n;
    await schalter({ "zwilling:autopilot_1214": "an" });
    expect(await loeschen()).toBe(2);
    expect((await zurueck(G.zu)).zurueckgezogen_am).not.toBeNull();
    expect((await zurueck(G.hin)).zurueckgezogen_am).not.toBeNull();
    expect((await zurueck(G.offen)).zurueckgezogen_am).toBeNull();
    expect(await loeschen()).toBe(0);
    expect((await q("select count(*)::int n from public.notifications"))[0].n).toBe(vor);
    await ohne("zwilling:autopilot_1214");
  });
  it("④ droits : fermé à anon et authenticated", async () => {
    for (const [rolle, sub] of [["anon", null], ["authenticated", AN]]) {
      await db.exec("begin");
      let code = "";
      try {
        if (sub) await q("select set_config('request.jwt.claims', $1, true)", [J({ sub, role: rolle })]);
        await db.exec(`set local role ${rolle}`);
        await q("select public.netz_autopilot_glocken_erloeschen()");
      } catch (e) { code = e.code; }
      await db.exec("rollback");
      expect(code, rolle).toBe("42501");
    }
  });
});
