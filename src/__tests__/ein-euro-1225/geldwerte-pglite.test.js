// Z2-GELD (25.12.2026) — 20261224018400 et son inverse sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const N = "20261224018400_geldwerte_historie_1225", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8") + "\n" + fs.readFileSync("supabase/migrations/20261226010400_kein_40001_1226.sql", "utf8") /* 26.12 : « inzwischen geändert » = PT409, jamais 40001 */, INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const wer = (k) => q("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" }) : ""]);
const als = async (k, sql, p) => { await wer(k); await W.exec("set role authenticated"); try { return (await q(sql, p))[0].r; } finally { await W.exec("reset role"); await wer(null); } };
const nein = async (k, sql, p) => { await W.exec("savepoint s"); let c = "kein Fehler"; await wer(k); await W.exec("set role authenticated"); try { await q(sql, p); } catch (e) { c = e.code; } await W.exec("rollback to savepoint s; reset role"); await wer(null); return c; };
const LESEN = "select public.geldwerte_lesen() r", SETZEN = "select public.geldwert_setzen($1, $2, $3) r", ZURUECK = "select public.geldwert_zurueck($1) r";
const kv = (key, o) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(o)]);
const stamm = async () => (await q("select value::jsonb j from public.app_state where key = 'app:stammdaten'"))[0].j;
const fp = async () => (await q("select value::jsonb -> 'einstellungen' e from public.app_state where key = 'state:fuhrpark'"))[0].e;
const cfg = async (k) => (await q("select (value #>> '{}')::float v from public.app_config where key = $1", [k]))[0]?.v;
/** `autos` voitures, `je` pleins chacune : 100 km, un ticket de `eur` euros (la voiture i paie i centimes de plus). */
const tank = (autos, je, eur, typ = "auto") => { const S = { anfragen: [], transaktionen: [], belege: [] };
  for (let f = 0; f < autos; f++) for (let i = 0; i < je; i++) { const id = `${typ}${f}-${i}`; S.anfragen.push({ id, fahrzeugId: `${typ}${f}`, fahrzeugTyp: typ, kmBerechnet: 100 }); S.transaktionen.push({ id: `t${id}`, anfrageId: id }); S.belege.push({ transaktionId: `t${id}`, belegBetrag: eur + f / 100 }); } return S; };
/** Le monde d'avant la migration : l'inverse, puis des lignes posées sans déclencheurs. */
const vorher = async (sd, fuel, fp = null) => { await W.exec("begin"); await W.exec(INV); await W.exec("delete from public.geldwert_verlauf; set local session_replication_role = replica"); await kv("app:stammdaten", sd); await kv("state:fuelreq", fuel); await kv("state:fuhrpark", fp || { fahrzeuge: [], einstellungen: {} }); await W.exec("set local session_replication_role = origin"); };
beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261224018400", () => {
  it("pose la mesure une fois, garde la valeur d'avant, et app_config suit ; reposée, rien ne double", async () => {
    await vorher({ preis: 2, verbrauch: 8, verbrauchBus: 12, mitarbeiter: [] }, tank(8, 5, 17));
    await W.exec(MIG); await W.exec(MIG);
    expect(await stamm()).toMatchObject({ verbrauch: 8.5, verbrauchBus: 12, preis: 2 });
    expect([await cfg("kraftstoff_verbrauch_auto_l100"), await cfg("kraftstoff_verbrauch_bus_l100")]).toEqual([8.5, 12]);
    expect(await q("select schluessel, vorher::float v, nachher::float n, faelle, grund from public.geldwert_verlauf")).toEqual([{ schluessel: "verbrauch_auto", v: 8, n: 8.5, faelle: 40, grund: "Anordnung des Chefs, 25.12.2026" }]);
    await W.exec("rollback");
  });
  it("trop peu de cas : aucune proposition, rien ne bouge", async () => {
    for (const f of [tank(4, 10, 17), tank(6, 4, 17), {}]) { await vorher({ preis: 2, verbrauch: 8, mitarbeiter: [] }, f); await W.exec(MIG); expect((await stamm()).verbrauch).toBe(8); expect(await q("select 1 from public.geldwert_verlauf")).toEqual([]); await W.exec("rollback"); }
  });
  it("une valeur propre au Fuhrpark passait devant : elle entre dans les Stammdaten ; ensuite les trois endroits restent égaux, d'où qu'on règle", async () => {
    await vorher({ preis: 2, verbrauch: 8, verbrauchBus: 12, mitarbeiter: [] }, {}, { fahrzeuge: [{ id: "f1" }], einstellungen: { verbrauchBus: "11,5" } });
    await W.exec(MIG); const drei = async () => { const s = await stamm(), e = await fp(); return [s.verbrauch, s.verbrauchBus, e.verbrauchAuto, e.verbrauchBus, await cfg("kraftstoff_verbrauch_auto_l100"), await cfg("kraftstoff_verbrauch_bus_l100")]; };
    expect(await drei()).toEqual([8, 11.5, 8, 11.5, 8, 11.5]);
    await W.exec("alter table public.app_state disable trigger user; alter table public.app_state enable trigger trg_97_geldwerte_1225");
    await kv("state:fuhrpark", { fahrzeuge: [{ id: "f1" }], einstellungen: { verbrauchAuto: 7, verbrauchBus: 11.5 } }); expect(await drei()).toEqual([7, 11.5, 7, 11.5, 7, 11.5]);
    await kv("app:stammdaten", { ...(await stamm()), verbrauchBus: 13 }); expect(await drei()).toEqual([7, 13, 7, 13, 7, 13]);
    await kv("state:fuhrpark", { fahrzeuge: [], einstellungen: { verbrauchAuto: null, verbrauchBus: 13 } }); expect(await drei()).toEqual([8, 13, 8, 13, 8, 13]);   // vide = 8
    const n = (await q("select count(*)::int n from public.geldwert_verlauf"))[0].n; await kv("state:fuhrpark", { fahrzeuge: [{ id: "f2" }], einstellungen: { verbrauchAuto: 8, verbrauchBus: 13 } });
    expect((await q("select count(*)::int n from public.geldwert_verlauf"))[0].n).toBe(n); expect((await q("select value::jsonb -> 'fahrzeuge' f from public.app_state where key = 'state:fuhrpark'"))[0].f).toEqual([{ id: "f2" }]);
    await W.exec("rollback");
  });
  it("Übernehmen, Rückgängig, et jamais par-dessus quelqu'un", async () => {
    await vorher({ preis: 2, verbrauch: 8, verbrauchBus: 12, mitarbeiter: [] }, tank(8, 5, 17)); await W.exec(MIG);
    const a = (await als("chefin", LESEN)).find((x) => x.schluessel === "verbrauch_auto");
    expect(a).toMatchObject({ wert: 8.5, vorschlag: 8.5, faelle: 40, fahrzeuge: 8, preis: 2, letzte: { vorher: 8, nachher: 8.5 } });
    expect(await als("chefin", ZURUECK, [a.letzte.id])).toMatchObject({ wert: 8 }); expect((await stamm()).verbrauch).toBe(8); expect(await cfg("kraftstoff_verbrauch_auto_l100")).toBe(8);
    expect((await als("chefin", LESEN)).find((x) => x.schluessel === "verbrauch_auto").letzte).toBeNull();
    await W.exec(MIG); expect((await stamm()).verbrauch).toBe(8);   // rendu par une personne : la migration rejouée ne le remet pas
    const s = await als("fuhrpark", SETZEN, ["verbrauch_auto", 8.5, "Aus 40 Tankbelegen"]); await als("kraftstoff", SETZEN, ["verbrauch_auto", 9, null]);
    expect(await nein("chefin", ZURUECK, [s.id])).toBe("PT409"); expect((await stamm()).verbrauch).toBe(9); expect((await stamm()).mitarbeiter).toEqual([]);
    await W.exec("rollback");
  });
  it("refus : valeurs absurdes, profils sans ce droit, table fermée", async () => {
    await vorher({ preis: 2, verbrauch: 8, mitarbeiter: [] }, {}); await W.exec(MIG);
    for (const p of [["lohn", 5, null], ["verbrauch_auto", 0, null], ["verbrauch_auto", 61, null], [null, 8, null]]) expect(await nein("chefin", SETZEN, p)).toBe("22023");
    for (const k of ["ma", "ohne", "inaktiv", "lnb"]) if (KONTEN[k]) expect([k, await nein(k, SETZEN, ["verbrauch_auto", 9, null]), await nein(k, LESEN)]).toEqual([k, "42501", "42501"]);
    expect(await nein("chefin", "select 1 r from public.geldwert_verlauf")).toBe("42501"); expect(await nein("chefin", "select public.geldwert_schreiben('verbrauch_auto', 9, '', null, null) r")).toBe("42501");
    await W.exec("rollback");
  });
  it("Stammdaten et finances changent : app_config suit ; une saisie absurde ne bouge rien", async () => {
    await vorher({ preis: 2, verbrauch: 8, mitarbeiter: [] }, {}); await W.exec(MIG); await W.exec("alter table public.app_state disable trigger user; alter table public.app_state enable trigger trg_97_geldwerte_1225");
    await kv("app:stammdaten", { verbrauch: "7,5", mitarbeiter: [] }); expect(await cfg("kraftstoff_verbrauch_auto_l100")).toBe(7.5);
    for (const v of ["", 0, 900, "abc", null]) { await kv("app:stammdaten", { verbrauch: v }); expect(await cfg("kraftstoff_verbrauch_auto_l100")).toBe(7.5); }
    await kv("state:finanzen", { margeZiel: 18 }); expect(await cfg("marge_ziel")).toBe(18);
    await W.exec("rollback");
  });
  it("inverse : la valeur d'avant revient, une valeur réglée depuis reste, le journal reste ; reposée, la mesure revient", async () => {
    await vorher({ preis: 2, verbrauch: 8, mitarbeiter: [] }, tank(8, 5, 17)); await W.exec(MIG); await W.exec(INV); await W.exec(INV);
    expect((await stamm()).verbrauch).toBe(8); expect((await fp()).verbrauchAuto ?? null).toBeNull(); expect(await nein("chefin", LESEN)).toBe("42883"); expect((await q("select 1 from public.geldwert_verlauf")).length).toBe(2);
    await W.exec(MIG); expect((await stamm()).verbrauch).toBe(8.5);
    await als("chefin", SETZEN, ["verbrauch_auto", 9, null]); await W.exec(INV); expect((await stamm()).verbrauch).toBe(9);
    await W.exec("rollback");
  });
});
