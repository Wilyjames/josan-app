// ============================================================
//  T21 · 12.11.2026 — ARCHIVER UNE SEMAINE DE PLANNING
//  (20261112402100_t21_plan_woche_archivieren.sql).
//  ① archivée = absente du plan (plan_woche_lesen, plan_wochen_lesen,
//    plan:index, la liste des semaines) et présente dans la corbeille ;
//    aucune ligne effacée ; une ligne au Verlauf.
//  ② restauration par la corbeille = la semaine à l'identique, à sa place
//    dans plan:index ; une seconde fois refusée.
//  ③ un compte sans sonder.vollzugriff est refusé (42501), rien n'a bougé.
//  ④ AUS (interrupteur absent) : rien ne change, rien n'est déposé.
//  ROUGE SANS LE FIX : T21_OHNE=1 (la base sans 20261112402100).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { setzen, lesen } from "../w4/_ma-schreiben.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261112402100_t21_plan_woche_archivieren.sql";
// ACTE A.mig 15.11.2026 (hotfix 20261113433840, ordre du propriétaire : archivage des semaines retiré) : ce banc
// prouve l'ANCIENNE garde / l'ancien geste T21 ; son monde écarte donc 433840 (le retrait est prouvé par
// src/__tests__/a-mig-1115/archiv-weg-pglite.test.js). Aucune assertion changée.
const ARCHIV_WEG = "20261113433840_archiv_weg_plan_woche.sql";
const OHNE = process.env.T21_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000f21${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

const tag = (p, d) => [d < 5 ? "07:00-16:00" : "", `Kunde ${p}`, `A-${p}${d}`,
  "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const zeile = (fn, name) => Array.from({ length: 7 }, () => [fn, name, ""]);
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d)), p: [zeile("Vorarbeiter", `Person ${p}1`)], m: [] });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const lesenAls = async (rolle, t) => als(rolle, async () => (await q("select public.plan_woche_lesen($1) r", [t]))[0].r);
const archivAls = (rolle, t, grund = null) => als(rolle, async () => (await q("select public.plan_woche_archivieren($1, $2) r", [t, grund]))[0].r);
const zurueckAls = (rolle, id) => als(rolle, async () => (await q("select public.papierkorb_wiederherstellen($1) r", [id]))[0].r);
const korb = (t) => q("select * from public.papierkorb where schluessel = $1 and teil = 'woche' order by entfernt_am", ["plan:week:" + t]);
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = case when $2 then public.app_config.value || $1::jsonb
                                               else public.app_config.value - 'planung:woche_archivieren' end`,
  [JSON.stringify({ "planung:woche_archivieren": "an" }), an]);
const zaehlen = async () => (await q(`select (select count(*) from public.plan_bloecke)::int b,
  (select count(*) from public.schichten)::int s, (select count(*) from public.plan_wochen)::int w`))[0];

async function neueWoche(t) {
  const r = await als("administrator", async () => (await q("select public.plan_woche_schreiben($1, $2, null) r",
    [t, JSON.stringify({ monday: "2026-11-02", blocks: ["A", "B"].map((x) => kasten(t + x)) })]))[0].r);
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
}

beforeAll(async () => {
  db = await r32Base({ ohne: [...(OHNE ? [MIGRATION] : []), ARCHIV_WEG] });
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.t21@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.t21@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  for (const t of ["W1", "W2", "W3", "W4"]) await neueWoche(t);
  await setzen(db, "plan:index", ["W1", "W2", "W3", "W4"]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T21 · plan_woche_archivieren", () => {
  it("④ AUS : rien ne change, rien n'est déposé", async () => {
    await schalter(false);
    const vorher = { woche: await lesenAls("administrator", "W2"), index: await lesen(db, "plan:index"), n: await zaehlen() };
    const r = await archivAls("administrator", "W2");
    expect(r).toEqual({ ok: false, grund: "schalter_aus" });
    expect(await lesenAls("administrator", "W2")).toEqual(vorher.woche);
    expect(await lesen(db, "plan:index")).toEqual(vorher.index);
    expect(await zaehlen()).toEqual(vorher.n);
    expect(await korb("W2")).toEqual([]);
  });

  it("③ sans le droit : refusé (42501), rien n'a bougé", async () => {
    await schalter(true);
    const index = await lesen(db, "plan:index");
    for (const rolle of ROLLEN.filter((r) => !["administrator", "geschaeftsfuehrung"].includes(r))) {
      const f = await fehler(archivAls(rolle, "W2"));
      expect(f?.code, rolle).toBe("42501");
    }
    expect(await lesen(db, "plan:index")).toEqual(index);
    expect(await korb("W2")).toEqual([]);
    expect((await lesenAls("administrator", "W2")).woche).toBeTruthy();
  });

  let vorher, indexVorher, archiv;
  it("① archivée : absente du plan, présente dans la corbeille, aucune ligne effacée, Verlauf", async () => {
    await schalter(true);
    vorher = await lesenAls("administrator", "W2");
    indexVorher = await lesen(db, "plan:index");
    const kvWoche = await q("select value from public.app_state where key = 'plan:week:W2'");
    const n = await zaehlen();
    const r = await archivAls("geschaeftsfuehrung", "W2", "Altbestand");
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true, tag: "W2", index_pos: 1 });
    // absente du plan
    expect((await lesenAls("administrator", "W2"))?.woche ?? null).toBeNull();
    const liste = await als("administrator", async () => (await q("select public.plan_wochen_lesen($1) r", [["W1", "W2", "W3"]]))[0].r);
    expect(JSON.stringify(liste)).not.toContain("W2A");
    expect((await lesen(db, "plan:index")).value).toEqual(["W1", "W3", "W4"]);
    expect((await q("select tag from public.plan_wochen where deleted_at is null and kopf is not null order by tag")).map((x) => x.tag))
      .toEqual(["W1", "W3", "W4"]);
    // présente dans la corbeille, lisible par la chefin
    const k = await korb("W2");
    expect(k.length).toBe(1);
    expect(k[0]).toMatchObject({ domaene: "plan", teil: "woche", eintrag_id: "W2", quelle: "woche_archivieren",
      grund: "Altbestand", entfernt_von: SUB.geschaeftsfuehrung, bezeichnung: "Woche W2" });
    expect(k[0].daten.woche).toEqual(vorher.woche);
    archiv = k[0];
    const sicht = await als("geschaeftsfuehrung", async () => q("select id from public.papierkorb where id = $1", [archiv.id]));
    expect(sicht.length).toBe(1);
    // jamais de DELETE : toutes les lignes sont là, la copie KV à l'octet
    expect(await zaehlen()).toEqual(n);
    expect(await q("select value from public.app_state where key = 'plan:week:W2'")).toEqual(kvWoche);
    // Verlauf
    const ev = await q("select aktion, akteur, grund from public.event_log where ref_id = $1", [archiv.id]);
    expect(ev).toEqual([{ aktion: "plan_woche_archiviert", akteur: SUB.geschaeftsfuehrung, grund: "Altbestand" }]);
    // deux fois : refusé
    expect((await archivAls("administrator", "W2")).grund).toBe("schon_archiviert");
    expect((await korb("W2")).length).toBe(1);
  });

  it("② restauration par la corbeille : la semaine à l'identique, à sa place ; une seule fois", async () => {
    expect((await fehler(zurueckAls("teamleiter", archiv.id)))?.code).toBe("42501");
    const r = await zurueckAls("administrator", archiv.id);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true, tag: "W2", teil: "woche" });
    expect(await lesenAls("administrator", "W2")).toEqual(vorher);
    expect((await lesen(db, "plan:index")).value).toEqual(indexVorher.value);
    expect((await korb("W2"))[0].wiederhergestellt_am).not.toBeNull();
    expect((await zurueckAls("administrator", archiv.id)).grund).toBe("schon_wiederhergestellt");
    const ev = await q("select aktion from public.event_log where ref_id = $1 order by am", [archiv.id]);
    expect(ev.map((e) => e.aktion)).toEqual(["plan_woche_archiviert", "papierkorb_wiederhergestellt"]);
  });

  it("② les autres entrées « plan » passent toujours par l'ancienne porte", async () => {
    const r = await als("administrator", async () => (await q("select public.plan_woche_lesen('W3') r"))[0].r);
    const woche = structuredClone(r.woche); woche.blocks = [woche.blocks[0]];
    const w = await als("administrator", async () => (await q("select public.plan_woche_schreiben('W3', $1, $2) r",
      [JSON.stringify(woche), JSON.stringify(r.gelesen)]))[0].r);
    expect(w.ok).toBe(true);
    const k = await q("select id from public.papierkorb where schluessel = 'plan:week:W3' and teil = 'kasten'");
    expect(k.length).toBe(1);
    expect(await zurueckAls("administrator", k[0].id)).toMatchObject({ ok: true, teil: "kasten" });
  });
});
