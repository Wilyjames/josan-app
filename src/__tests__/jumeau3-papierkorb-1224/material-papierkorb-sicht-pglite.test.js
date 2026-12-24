// JUMEAU-3 (24.12.2026) — banc de 20261224013200 : la corbeille du Material n'est pas dans la part du Mitarbeiter, et son écriture ne la vide pas. Données inventées.
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als } from "../audit-droits/_welt.js";

const lies = (d) => fs.readFileSync(path.resolve("supabase", d, fs.readdirSync(path.resolve("supabase", d)).find((f) => /^20261224013200_/.test(f))), "utf8");
const HIN = lies("migrations"), ZURUECK = lies("rollback");
const KORB = [{ id: "a9", art: "artikel", eintrag: { id: "a9", name: "Kegel Banc" }, bewegungen: [{ id: "b9", artikelId: "a9", empfaenger: "P-GEHEIM" }], geloeschtAm: "2026-12-24T08:00:00Z" }];
const WERT = { inventar: [{ id: "a1", name: "Leuchte Banc", bestand: 3 }], bewegungen: [], rueckgaben: [], verbrauch: [], audit: [], papierkorb: KORB };
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const sicht = (wer) => als(db, wer, async () => {
  const d = await q(`select value::text v from public.app_state where key = 'state:material'`);
  if (d.length) return JSON.parse(d[0].v);
  const r = (await q(`select public.app_state_eigen_lesen('state:material') r`))[0].r; return r && r.value ? JSON.parse(r.value) : null;
});
const def = async () => (await q(`select pg_get_functiondef('public.app_state_ma_material_sicht(jsonb, text, text)'::regprocedure) f`))[0].f;

describe("20261224013200 · der Papierkorb des Materials", () => {
  beforeAll(async () => { db = await weltAufbauen(); await q(`insert into public.app_state (key, value) values ('state:material', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(WERT)]); });
  it("der Mitarbeiter sieht ihn nicht, das Material-Büro sieht ihn", async () => {
    const ma = await sicht("ma"); expect(ma && ma.inventar, "ma liest seinen Teil").toHaveLength(1); expect("papierkorb" in ma).toBe(false); expect(JSON.stringify(ma)).not.toContain("P-GEHEIM");
    for (const wer of ["chefin", "material"]) expect((await sicht(wer)).papierkorb, wer).toEqual(KORB);
  });
  it("schreibt der Mitarbeiter seinen Teil zurück, bleibt der Papierkorb ganz", async () => {
    const r = await als(db, "ma", async () => (await q(`select public.app_state_eigen_lesen('state:material') r`))[0].r);
    const neu = { ...JSON.parse(r.value), audit: [] };
    const aus = await als(db, "ma", async () => { try { return JSON.stringify((await q(`select public.app_state_eigen_schreiben('state:material', $1, $2) r`, [JSON.stringify(neu), r.version]))[0].r); } catch (e) { return "Fehler: " + e.message; } });
    const da = JSON.parse((await q(`select value::text v from public.app_state where key = 'state:material'`))[0].v); expect(da.papierkorb, aus).toEqual(KORB); expect(aus).not.toContain("Fehler");
  });
  it("zweimal gelegt ändert nichts ; der Rückweg stellt die alte Funktion her", async () => {
    const nach = await def(); await db.exec(HIN); expect(await def()).toBe(nach);
    await db.exec(ZURUECK); expect(await def()).toBe(nach.replace(" - 'papierkorb'", "")); expect("papierkorb" in (await sicht("ma"))).toBe(true);
    await db.exec(HIN); expect(await def()).toBe(nach);
  });
});
