// JUMEAU-3 (24.12.2026) — banc de 20261224013250 : la corbeille de l'Unterkunft s'écrit par qui écrit state:unterkunft, et le Mitarbeiter ne la lit pas. Données inventées.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als } from "../audit-droits/_welt.js";

const lies = (d, re) => fs.readFileSync(path.resolve("supabase", d, fs.readdirSync(path.resolve("supabase", d)).find((f) => re.test(f))), "utf8");
const HIN = lies("migrations", /^20261224013250_/), ZURUECK = lies("rollback", /^20261224013250_/), V4 = lies("migrations", /^20261113432600_/);
const AMORCE = V4.slice(V4.indexOf("insert into public.role_permissions (rolle, permission) values"), V4.indexOf("-- fin de l'amorçage ①"));
const KORB = "state:unterkunft_papierkorb", ROLLEN = ["ma", "master", "chefin", "unterkunft", "teamleiter", "einsatzleiter", "verwaltung", "kraftstoff", "fuhrpark", "statistiker", "material", "lnb", "projektmanager", "lohn", "fahrgemeinschaft"];
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const darf = (key) => Promise.all([]).then(async () => { const o = {}; for (const r of ROLLEN) o[r] = await als(db, r, async () => (await q("update public.app_state set value = '[]', version = version + 1 where key = $1 returning 1", [key])).length); return o; });
const neu = (r) => als(db, r, async () => { try { return (await q("insert into public.app_state (key, value) values ($1, '[]') returning 1", [KORB])).length; } catch { return 0; } });

describe("20261224013250 · der Papierkorb der Unterkunft", () => {
  beforeAll(async () => { db = await weltAufbauen(); await db.exec(AMORCE); });
  it("die erste Ablage legt die Zeile an ; wer die Unterkunft nicht schreibt, kann es nicht", async () => { expect(await neu("material")).toBe(0); expect(await neu("unterkunft")).toBe(1); });
  it("schreiben dürfen genau die, die state:unterkunft_zuordnungen schreiben ; der Mitarbeiter liest nichts", async () => {
    await q("insert into public.app_state (key, value) values ('state:unterkunft_zuordnungen', '{}') on conflict (key) do nothing");
    expect(await darf(KORB)).toEqual(await darf("state:unterkunft_zuordnungen")); expect((await darf(KORB)).unterkunft).toBe(1);
    expect(await als(db, "ma", async () => (await q("select 1 from public.app_state where key = $1", [KORB])).length)).toBe(0);
  });
  it("der Rückweg schließt das Schreiben, die Zeile bleibt ; zweimal gelegt ist einmal", async () => {
    await db.exec(ZURUECK); expect((await darf(KORB)).unterkunft).toBe(0); expect(await q("select 1 from public.app_state where key = $1", [KORB])).toHaveLength(1);
    await db.exec(HIN); await db.exec(HIN); expect((await darf(KORB)).unterkunft).toBe(1);
  });
});
