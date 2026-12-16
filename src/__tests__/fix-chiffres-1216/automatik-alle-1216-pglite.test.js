// ============================================================
//  FIX-CHIFFRES 16.12.2026 — G14 (hotfix:automatik_alle_1216) : 20261216100100 + la phrase de la Selbstständigkeit.
//  Monde INVENTÉ. ① fichier additif ; ② clé AUS : 55000 ; ③ clé AN : comptes par Bereich, Leitung seule (42501 sinon) ;
//  ④ la phrase : AUS celle d'hier, AN tous les Bereiche ; un journal non lu → « mindestens … nicht gemessen ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { heuteAlleTeil, heuteAlleLesen } from "../../lib/hotfixAutomatikAlle1216.js";
import { katalogSatzKlar } from "../../lib/hotfixChiffresRegler1215.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "supabase/migrations/20261216100100_automatik_alle_bereiche.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const J = (x) => JSON.stringify(x);
const als = async (k, sql) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
  for (let i = 0; i < 44; i += 1) await q("insert into public.autopilot_terrain_1214_journal (art, ref, grund, stand, erledigt_am) values ('checkin_ma', $1, 'banc', 'erledigt', now())", [`banc:${i}`]);
  await q("insert into public.autopilot_terrain_1214_journal (art, ref, grund, stand) values ('checkin_ma', 'banc:einspruch', 'banc', 'einspruch')");
  await q("insert into public.autopilot_terrain_1214_journal (art, ref, grund, stand, erledigt_am) values ('checkin_ma', 'banc:gestern', 'banc', 'erledigt', now() - interval '2 days')");
  for (let i = 0; i < 3; i += 1) await q("insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund) values ('lexoffice_freigabe', $1, true, 'banc')", [`banc:${i}`]);
  await q("insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund) values ('lexoffice_freigabe', 'banc:hand', false, 'banc')");
  await q("insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund) values ('einspruch', 'banc:ein', true, 'banc')");
  await q("insert into public.komm_autopilot_1214_spur (art, grund, anzahl) values ('vertretung_glocke', 'banc', 2), ('glocke_erloschen', 'banc', 5)");
  await q("insert into public.autopilot_planung_spur (art, grund, profil, anzahl) values ('banc', 'banc', 'einsatzleiter', 1)");
}, 600000);
afterAll(async () => { if (db) await db.close(); });
afterEach(() => schalterLeserSetzen(null));

describe("20261216100100", () => {
  it("① additif : ni DELETE, ni DROP, ni TRUNCATE ; lecture seule (stable)", () => {
    expect(/\b(delete\s+from|drop\s|truncate|insert\s+into|update\s+public)\b/i.test(lies(MIG).replace(/^--.*$/gm, ""))).toBe(false);
  });
  it("② clé AUS : 55000", async () => { expect(await als("chefin", "select public.zwilling_automatik_alle_heute() r")).toBe("55000"); });
  it("③ clé AN : Terrain 44, Geld 3, Kommunikation 2, Planung 1 ; hors Leitung 42501", async () => {
    await schalter({ "hotfix:automatik_alle_1216": "an" });
    const r = await als("chefin", "select public.zwilling_automatik_alle_heute() r");
    expect([r.terrain, r.geld, r.kommunikation, r.planung]).toEqual([44, 3, 2, 1]);
    expect(await als("material", "select public.zwilling_automatik_alle_heute() r")).toBe("42501");
  });
});

describe("④ la phrase", () => {
  const v = { aktionen: 765, allein: 0, bleiben: 765 };
  const a = { autopilot: true, automatisch_heute: 3, alle: { terrain: 44, geld: 0, kommunikation: 0, planung: 0 } };
  it("AUS : la phrase d'hier (« durch das Netz der Abläufe »)", () => {
    schalterLeserSetzen(() => ({}));
    expect(katalogSatzKlar(v, a)).toBe("765 Aktionen im Katalog, heute 3 durch das Netz der Abläufe ausgeführt (laut Protokoll)");
  });
  it("AN : tous les Bereiche", () => {
    schalterLeserSetzen(() => ({ "hotfix:automatik_alle_1216": "an" }));
    expect(katalogSatzKlar(v, a)).toBe("765 Aktionen im Katalog, heute 47 automatisch ausgeführt (Netz 3 · Terrain 44 · Geld 0 · Kommunikation 0 · Planung 0)");
    expect(heuteAlleTeil(3, null)).toBe("heute mindestens 3 automatisch ausgeführt (Netz 3 · Terrain, Geld, Kommunikation, Planung: nicht gemessen)");
  });
  it("la porte réunit les deux lectures ; Netz refusé → la réponse du Netz telle quelle", async () => {
    expect(await heuteAlleLesen(async (n) => (n === "netz_automatik_heute" ? { autopilot: true, automatisch_heute: 3 } : { terrain: 1 })))
      .toEqual({ autopilot: true, automatisch_heute: 3, alle: { terrain: 1 } });
    expect(await heuteAlleLesen(async (n) => (n === "netz_automatik_heute" ? { fehler: true, code: "42501" } : { terrain: 1 }))).toEqual({ fehler: true, code: "42501" });
  });
});
