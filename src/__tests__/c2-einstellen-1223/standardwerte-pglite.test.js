// C2-EINSTELLEN W8 (23.12.2026) — 20261223150400 et 150500 avec leurs inverses, sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { STANDARDWERTE, standardSatz } from "../../modules/standardwerte/katalog.js";

const lies = (n) => [fs.readFileSync(`supabase/migrations/${n}.sql`, "utf8"), fs.readFileSync(`supabase/rollback/${n}_inverse.sql`, "utf8")];
const [MIG, INV] = lies("20261223150400_standardwerte_1223"), [LMIG, LINV] = lies("20261223150500_literpreis_eine_stelle_1223");
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
  await W.exec("set role authenticated");
  try { return (await q(sql, p))[0].r; } finally { await W.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
};
const nein = async (k, sql, p) => {   // un refus casse la transaction : le point de reprise passe avant tout le reste
  await W.exec("savepoint s"); let c = "kein Fehler";
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set role authenticated");
  try { await q(sql, p); } catch (e) { c = e.code; }
  await W.exec("rollback to savepoint s; reset role"); return c;
};
const LESEN = "select public.standardwerte_lesen() r", SETZEN = "select public.standardwert_setzen($1, $2) r";
beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223150400", () => {
  it("la Leitung change et remet, chaque geste au journal ; la table admet exactement les valeurs du catalogue", async () => {
    await W.exec("begin"); await W.exec(MIG);
    expect(await als("chefin", LESEN)).toEqual({ werte: [], darf_regeln: true });
    for (const d of STANDARDWERTE) await als("chefin", SETZEN, [d.key, d.wert]);
    expect((await als("chefin", LESEN)).werte.length).toBe(STANDARDWERTE.length);
    await als("chefin", SETZEN, ["nacht", 41.5]); await als("chefin", SETZEN, ["nacht", 41.5]);
    expect(standardSatz((await als("chefin", LESEN)).werte).nacht).toMatchObject({ wert: 41.5, eigen: true });
    await als("chefin", SETZEN, ["nacht", null]);
    expect(standardSatz((await als("chefin", LESEN)).werte).nacht).toMatchObject({ wert: 35, eigen: false });
    expect((await q("select vorher::float v, nachher::float n from public.standardwerte_verlauf where schluessel = 'nacht' order by id"))).toEqual([{ v: null, n: 35 }, { v: 35, n: 41.5 }, { v: 41.5, n: null }]);
    await W.exec("rollback");
  });
  it("refus : clé inconnue, zéro, trop grand, pas la Leitung, table fermée", async () => {
    await W.exec("begin");
    for (const p of [["lohn", 5], ["nacht", 0], ["nacht", 100001], [null, 5]]) expect(await nein("chefin", SETZEN, p)).toBe("22023");
    const andere = Object.keys(KONTEN).filter((k) => !["chefin", "master"].includes(k)); expect(andere.length).toBeGreaterThan(0);
    for (const k of andere) expect([k, await nein(k, SETZEN, ["nacht", 40])]).toEqual([k, "42501"]);
    expect(await nein("chefin", "select wert r from public.standardwerte")).toBe("42501");
    await W.exec("rollback");
  });
  it("inverse : portes fermées, valeurs gardées ; reposée, tout revient", async () => {
    await W.exec("begin"); await als("chefin", SETZEN, ["nacht", 44]); await W.exec(INV); await W.exec(INV);
    expect(await nein("chefin", LESEN)).not.toBe("kein Fehler");
    await W.exec(MIG); expect((await als("chefin", LESEN)).werte).toHaveLength(1);
    await W.exec("rollback");
  });
});

describe("20261223150500", () => {
  const preis = async () => (await q("select (value #>> '{}')::float p from public.app_config where key = 'kraftstoff_preis_eur_l'"))[0]?.p;
  const sd = (o) => q("insert into public.app_state (key, value) values ('app:stammdaten', $1) on conflict (key) do update set value = excluded.value", [typeof o === "string" ? o : JSON.stringify(o)]);
  it("les Stammdaten décident : la pose rattrape, un nouveau prix suit, un prix absurde ne bouge rien", async () => {
    await W.exec("begin; set local session_replication_role = replica"); await W.exec(LINV); await sd({ preis: 1.79, mitarbeiter: [] });
    await W.exec("update public.app_config set value = '2' where key = 'kraftstoff_preis_eur_l'");
    await W.exec("set local session_replication_role = origin"); await W.exec(LMIG); expect(await preis()).toBe(1.79);
    await W.exec("alter table public.app_state disable trigger user; alter table public.app_state enable trigger trg_97_literpreis_1223");
    await sd({ preis: "1,85", mitarbeiter: [] }); expect(await preis()).toBe(1.85);
    for (const p of [0, null, 900, "abc"]) { await sd({ preis: p, mitarbeiter: [] }); expect(await preis()).toBe(1.85); }
    await W.exec(LINV); await sd({ preis: 1.6, mitarbeiter: [] }); expect(await preis()).toBe(1.85);
    await W.exec("rollback");
  });
});
