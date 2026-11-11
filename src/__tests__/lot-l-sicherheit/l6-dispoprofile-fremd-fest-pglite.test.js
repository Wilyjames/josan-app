// ============================================================
//  LOT L · 6 (11.11.2026) — state:dispoprofiles : app_state_eigen_schreiben
//  laissait tout compte de bureau réécrire la fiche d'un collègue dans
//  l'annuaire (la RLS, elle, le refuse). 20261111111500 : sans le droit de
//  l'annuaire, on n'écrit que SA fiche — derrière l'interrupteur
//  read_from.dispoprofile_fremd_fest (AUS par défaut).
//  `LOTL_OHNE=1` : sans la migration, ② est rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, code, KONTEN } from "./_welt.js";

const MIGRATION = "20261111111500_lot_l_dispoprofile_fremde_eintraege_fest.sql";
const T = KONTEN.tom.email, E = KONTEN.eva.email;
const START = { [T]: { email: T, id: KONTEN.tom.sub, name: "Tom Leiter", tel: "0151 111" }, [E]: { email: E, id: KONTEN.eva.sub, name: "Eva Einsatz", tel: "0151 222" } };
let db;
const stand = async () => { const r = (await db.query("select value, version from public.app_state where key = 'state:dispoprofiles'")).rows[0]; return { v: JSON.parse(r.value), version: Number(r.version) }; };
const schreiben = async (wer, wert) => { const { version } = await stand(); return code(als(db, wer, () => db.query("select public.app_state_eigen_schreiben('state:dispoprofiles', $1, $2)", [JSON.stringify(wert), version]))); };
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"dispoprofile_fremd_fest": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'dispoprofile_fremd_fest' where key = 'read_from'");

beforeAll(async () => {
  db = await welt([MIGRATION]);
  await db.query("insert into public.app_state (key, value) values ('state:dispoprofiles', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(START)]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("lot L 6 · dans l'annuaire, chacun n'écrit que sa fiche", () => {
  it("① interrupteur AUS (défaut) : rien ne change — Eva écrit encore l'annuaire entier", async () => {
    const { v } = await stand();
    expect(await schreiben("eva", { ...v, [T]: { ...v[T], name: "Tom L." } })).toBe("ok");
    expect((await stand()).v[T].name).toBe("Tom L.");
    await db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'", [JSON.stringify(START)]);
  });

  it("② EIN : Eva (Einsatzleiter, sans droit d'annuaire) ne change plus la fiche de Tom, n'en ajoute ni n'en retire", async () => {
    await schalter(true);
    const { v } = await stand();
    expect(await schreiben("eva", { ...v, [T]: { ...v[T], name: "GEFÄLSCHT", drole: "master" } })).toBe("42501");
    expect(await schreiben("eva", { [E]: v[E] }), "retirer la fiche de Tom").toBe("42501");
    expect(await schreiben("eva", { ...v, "neu@x.invalid": { email: "neu@x.invalid", name: "Phantom" } })).toBe("42501");
    expect((await stand()).v).toEqual(START);
  });

  it("③ EIN : rien ne se retire — Eva tient SA fiche, et pose son statut", async () => {
    const { v } = await stand();
    expect(await schreiben("eva", { ...v, [E]: { ...v[E], tel: "0151 999", geburtstag: "03-14" } })).toBe("ok");
    expect((await stand()).v[E].tel).toBe("0151 999");
    expect(await code(als(db, "eva", () => db.query("select public.dispo_status_setzen('Im Termin', '📅', null)")))).toBe("ok");
    expect((await stand()).v[E].status.text).toBe("Im Termin");
    expect((await stand()).v[T]).toEqual(START[T]);
  });

  it("④ EIN : qui porte le droit de l'annuaire écrit toujours les fiches des autres ; le serveur aussi", async () => {
    await db.query("update public.profiles set drole = 'master', droles = '{master}' where id = $1", [KONTEN.probe.sub]);
    const { v } = await stand();
    expect(await schreiben("probe", { ...v, [T]: { ...v[T], tel: "0151 333" } })).toBe("ok");
    expect((await stand()).v[T].tel).toBe("0151 333");
    await db.query("update public.app_state set value = $1 where key = 'state:dispoprofiles'", [JSON.stringify(START)]);
    expect((await stand()).v).toEqual(START);
  });

  it("⑤ bascule arrière : AUS rend le comportement d'avant", async () => {
    await schalter(false);
    const { v } = await stand();
    expect(await schreiben("eva", { ...v, [T]: { ...v[T], name: "Tom L." } })).toBe("ok");
  });
});
