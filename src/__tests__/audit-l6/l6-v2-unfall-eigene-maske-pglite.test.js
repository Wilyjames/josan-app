// ============================================================
//  AUDIT L6 · VAGUE 2 (30.11.2026) — arbeitsunfaelle_eigene ne rend plus `bearbeitet_von` au
//  Mitarbeiter (20261130161400 ③). PGlite, toutes les migrations (monde team-t2k). Un seul monde :
//  SANS 161400 (le rouge), puis AVEC. DONNÉES INVENTÉES.
//   ① SANS : le MA lit l'uuid du compte qui a traité sa déclaration
//   ② AVEC : la clé a disparu ; tout le reste de la ligne est identique ; le Verbandbuch (Verwaltung) la garde
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261130161400_fuhrpark_pflicht_upsert_widerruf.sql";
const ID = "00000000-0000-4000-8000-00000000a6b1";
let db; let rot;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eigene = () => als(db, "anna", () => q("select public.arbeitsunfaelle_eigene() r")).then((r) => r[0].r);

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  await q("update public.profiles set aktiv = true where id = $1", [KONTEN.alt.sub]);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"ma:arbeitsunfall": "an", "arbeitsunfall:bearbeitung_1130": "an"}'::jsonb)
           on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await als(db, "anna", () => q("select public.arbeitsunfall_melden($1, $2, $3, $4, $5, $6, $7, $8, $9)",
    [ID, new Date(Date.now() - 86400e3).toISOString(), "Probe-Baustelle", "Beim Abladen gestolpert", "rechte Hand", null, true, true, null]));
  await als(db, "alt", () => q("select public.verbandbuch_bearbeiten($1, $2, $3)", [ID, null, null]));
  rot = await eigene();
  await spielen(db, MIG); await spielen(db, MIG);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("L6 v2 · le MA ne voit pas qui a traité sa déclaration", () => {
  it("SANS 161400 (rouge) : bearbeitet_von sort chez le MA", () => {
    expect(rot[0].bearbeitet_von).toBe(KONTEN.alt.sub);
  });
  it("AVEC : la clé a disparu, le reste est identique ; le Verbandbuch la garde", async () => {
    const gruen = await eigene();
    expect("bearbeitet_von" in gruen[0]).toBe(false);
    const rest = { ...rot[0] }; delete rest.bearbeitet_von;
    expect(gruen).toEqual([rest]);
    expect(gruen[0].bearbeitet_am).toBeTruthy();
    const buch = (await als(db, "alt", () => q("select public.verbandbuch_lesen() r")))[0].r;
    expect(buch.find((x) => x.id === ID).bearbeitet_von).toBe(KONTEN.alt.sub);
  });
});
