// ============================================================
//  M12 · audit Glocke (05.12), D1 décidé par M3 — 20261205100100 : les cloches ADAC (fz-adac:*) et Mietmaterial
//  (mat-miete:*) ont une SORTIE. Le palier qui remplace le précédent retire l'ancien ; le fait disparu (ADAC renouvelé,
//  location rendue) retire sa cloche ; RETIRÉE (zurueckgezogen_am), jamais effacée ; aucun balayage sur une liste vide.
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (plaques « XX-… », ids « fz-t* », « mi-t* »).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const J = "2026-12-05T05:39:00.000Z";   // 06:39 Berlin
const TAG = (n) => new Date(Date.parse("2026-12-05T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const L2 = "fuhrpark:glocke_lot2_1205";   // la clé neuve du lot 2 (AUS à la pose)
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const state = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(`insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const zeilen = async (praefix) => q("select quelle_id, count(*)::int n, bool_and(zurueckgezogen_am is not null) weg from public.notifications where quelle_id like $1 group by quelle_id order by quelle_id", [praefix + "%"]);
const offen = async (praefix) => (await zeilen(praefix)).filter((z) => !z.weg).map((z) => z.quelle_id);
const adac = (bis, extra = {}) => ({ fahrzeuge: [{ id: "fz-t1", kennzeichen: "XX-T 1", typ: "auto", adac: true, adacBis: bis, ...extra }], protokolle: [] });
const miete = (plan, extra = {}) => ({ inventar: [], miete: [{ id: "mi-t1", bezeichnung: "Test Bagger", rueckgabeGeplant: plan, ...extra }] });

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await schalter("fuhrpark:adac_frist_1204", "an");
  await schalter("material:miete_ende_server_1204", "an");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("D1 · clé fuhrpark:glocke_lot2_1205 AUS : hier", () => {
  it("palier 7 → palier 0 : les DEUX restent ouvertes, aucun « zurueckgezogen » ; puis la clé passe AN", async () => {
    const tick = async () => (await q("select public.fuhrpark_adac_ticken($1::timestamptz, false) r", [J]))[0].r;
    await state("state:fuhrpark", adac(TAG(5), { id: "fz-t0" })); await tick();
    await state("state:fuhrpark", adac(TAG(0), { id: "fz-t0" })); const r = await tick();
    expect(r.zurueckgezogen).toBeUndefined();
    expect(await offen("fz-adac:fz-t0:")).toEqual([`fz-adac:fz-t0:${TAG(0)}:0:traeger`, `fz-adac:fz-t0:${TAG(5)}:7:traeger`]);
    await schalter(L2, "an");
  });
});

describe("D1 · ADAC : la sortie", () => {
  const tick = async () => (await q("select public.fuhrpark_adac_ticken($1::timestamptz, false) r", [J]))[0].r;
  it("palier 7 → palier 0 : l'ancienne cloche est retirée ; ADAC renouvelé : plus rien n'est ouvert ; aucune ligne effacée", async () => {
    await state("state:fuhrpark", adac(TAG(5))); await tick();
    expect(await offen("fz-adac:fz-t1:")).toEqual([`fz-adac:fz-t1:${TAG(5)}:7:traeger`]);
    await state("state:fuhrpark", adac(TAG(0))); const r = await tick();
    expect(await offen("fz-adac:fz-t1:"), "le palier 0 remplace le palier 7").toEqual([`fz-adac:fz-t1:${TAG(0)}:0:traeger`]);
    expect(r.zurueckgezogen).toBeGreaterThan(0);
    await state("state:fuhrpark", adac(TAG(400))); await tick();
    expect(await offen("fz-adac:fz-t1:"), "ADAC renouvelé : la cloche « läuft ab » est retirée").toEqual([]);
    expect((await zeilen("fz-adac:fz-t1:")).length, "retirées, jamais effacées").toBe(2);
  });
  it("véhicule stillgelegt : retirée ; parc vide (n°266) : aucun balayage", async () => {
    await state("state:fuhrpark", adac(TAG(-3), { id: "fz-t2" })); await tick();
    expect(await offen("fz-adac:fz-t2:")).toEqual([`fz-adac:fz-t2:${TAG(-3)}:abgelaufen:traeger`]);
    await state("state:fuhrpark", { fahrzeuge: [], protokolle: [] }); await tick();
    expect(await offen("fz-adac:fz-t2:"), "liste vide : rien n'est retiré").toHaveLength(1);
    await state("state:fuhrpark", adac(TAG(-3), { id: "fz-t2", status: "stillgelegt" })); await tick();
    expect(await offen("fz-adac:fz-t2:")).toEqual([]);
  });
});

describe("D1 · Mietmaterial : la sortie", () => {
  const tick = async () => (await q("select public.material_miete_ende_ticken($1::timestamptz, false) r", [J]))[0].r;
  it("palier 3 → überfällig : l'ancienne retirée ; location rendue : retirée ; aucune ligne effacée", async () => {
    await state("state:material", miete(TAG(2))); await tick();
    expect(await offen("mat-miete:mi-t1:")).toEqual([`mat-miete:mi-t1:${TAG(2)}:3:traeger`]);
    await state("state:material", miete(TAG(-1))); await tick();
    expect(await offen("mat-miete:mi-t1:")).toEqual([`mat-miete:mi-t1:${TAG(-1)}:ueberfaellig:traeger`]);
    await state("state:material", miete(TAG(-1), { rueckgabeIst: TAG(0) })); const r = await tick();
    expect(await offen("mat-miete:mi-t1:"), "rendue : « überfällig » est retirée").toEqual([]);
    expect(r.zurueckgezogen).toBeGreaterThan(0);
    expect((await zeilen("mat-miete:mi-t1:")).length).toBe(2);
  });
});
