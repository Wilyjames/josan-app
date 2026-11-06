// ============================================================
//  AUDIT PAIE (06.11.2026) · volet RESTE2 ① — la table miroir lohn_kv_eintraege
//  (ext_f2 20261031098000, kvs_bueroabschluss) : un profil SANS
//  lohn.betraege_lesen lit-il un € par personne de state:bueroabschluss par la
//  policy select (app_state_lesbar(quelle)) ? Miroir allumé
//  (app_config.kv_spiegel.bueroabschluss = "an") + backfill. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base, PROFILE } from "../../../../__tests__/w4/_r32.js";
import { setzen, U } from "../../../../__tests__/w4/_ma-schreiben.js";
import { bueroSchnappschuss } from "../../buero.js";

const MONAT = "2026-10";
const SD = { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] };
const foto = bueroSchnappschuss({ "anna-a": { stunden: 160, betrag: 3111.11, ausgleich: 345.67 }, "bert-b": { stunden: 80, betrag: 1222.22 } }, SD, MONAT);
const BUERO = { [MONAT]: { monat: MONAT, status: "geschlossen", von: "Lohnbüro", ts: "2026-11-02T10:00:00Z", schnappschuss: foto } };
const PRO_PERSON = /3111\.11|1222\.22|345\.67|2987\.65/g;
const BETRAEGE = ["master", "chefin", "lohn"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const tabelle = (sub, rolle) => als(sub, rolle, async () => {
  try { return JSON.stringify(await q("select * from public.lohn_kv_eintraege where quelle in ('state:bueroabschluss','state:buerokonfig')")); }
  catch (e) { return "ERR " + e.message; }
});

beforeAll(async () => {
  db = await r32Base();
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"bueroabschluss":"an","buerokonfig":"an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"bueroabschluss":"an","buerokonfig":"an"}'::jsonb`);
  await setzen(db, "state:bueroabschluss", BUERO);
  await setzen(db, "state:buerokonfig", { "anna-a": { modus: "fix", fixgehalt: 2987.65, sollStunden: 160 } });
  await q("select public.kv_spiegel_angleichen('bueroabschluss', true)");
  await q("select public.kv_spiegel_angleichen('buerokonfig', true)");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT reste2 ① · lohn_kv_eintraege (bueroabschluss) hors lohn.betraege_lesen", () => {
  it("témoin : le miroir porte bien la photo avec € par personne (superuser)", async () => {
    const z = await q("select daten from public.lohn_kv_eintraege where quelle = 'state:bueroabschluss'");
    expect(z.length).toBeGreaterThan(0);
    expect(JSON.stringify(z)).toMatch(/3111\.11/);
    expect(JSON.stringify(z)).toMatch(/345\.67/);
    expect(JSON.stringify(await q("select daten from public.lohn_kv_eintraege where quelle = 'state:buerokonfig'"))).toMatch(/2987\.65/);
  });
  it("aucun profil sans lohn.betraege_lesen (ni le MA) ne lit une ligne € par la table", async () => {
    const gesehen = {};
    for (const p of [...PROFILE.filter((x) => !BETRAEGE.includes(x)), "anna"]) {
      const v = await tabelle(U[p], p === "anna" ? "mitarbeiter" : p);
      const m = v.match(PRO_PERSON) || [];
      if (m.length) gesehen[p] = [...new Set(m)];
    }
    expect(gesehen).toEqual({});
  }, 120000);
  it("témoin : lohn, chefin et master lisent la table", async () => {
    for (const p of BETRAEGE) { const v = await tabelle(U[p], p); expect(v, p).toMatch(/3111\.11/); expect(v, p).toMatch(/2987\.65/); }
  }, 120000);
});
