// ============================================================
//  M2.s-realtime · S-RT-09 — app_config.read_from : deux écritures de la
//  carte ENTIÈRE qui se croisent perdent un interrupteur (ROUGE, le chemin
//  d'aujourd'hui) ; la porte read_from_schalter_setzen (20261111426100)
//  change clé par clé (VERT). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt } from "./_welt.js";

let vorl; const offen = [];
const kopie = async () => { const db = await vorl.clone(); offen.push(db); return db; };
const karte = async (db) => (await db.query("select value from public.app_config where key = 'read_from'")).rows[0].value;
async function dienst(db, sql, params) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
  try { return await db.query(sql, params); } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}
beforeAll(async () => { vorl = await welt(); }, 900000);
afterAll(async () => { for (const db of [...offen, vorl]) if (db) await db.close(); });

describe("S-RT-09 · read_from", () => {
  it("ROUGE : A et B lisent la carte, chacun écrit la carte entière avec SON interrupteur → celui de A disparaît", async () => {
    const db = await kopie();
    const luA = await karte(db); const luB = await karte(db);
    const upsert = "insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = excluded.value";
    await dienst(db, upsert, [JSON.stringify({ ...luA, "probe:a": "ein" })]);
    await dienst(db, upsert, [JSON.stringify({ ...luB, "probe:b": "ein" })]);
    const k = await karte(db);
    expect(k["probe:b"]).toBe("ein");
    expect(k["probe:a"]).toBeUndefined();   // perdu sans refus
  });
  it("VERT : par la porte, les deux interrupteurs tiennent ; le reste de la carte n'a pas bougé", async () => {
    const db = await kopie();
    const vorher = await karte(db);
    await dienst(db, "select public.read_from_schalter_setzen($1)", [JSON.stringify({ "probe:a": "ein" })]);
    await dienst(db, "select public.read_from_schalter_setzen($1)", [JSON.stringify({ "probe:b": "ein" })]);
    expect(await karte(db)).toEqual({ ...vorher, "probe:a": "ein", "probe:b": "ein" });
  });
  it("double envoi identique = un seul effet ; null retire la clé ; retirer deux fois ne casse rien", async () => {
    const db = await kopie();
    const vorher = await karte(db);
    for (let i = 0; i < 2; i++) await dienst(db, "select public.read_from_schalter_setzen($1)", [JSON.stringify({ "probe:a": "ein" })]);
    expect(await karte(db)).toEqual({ ...vorher, "probe:a": "ein" });
    for (let i = 0; i < 2; i++) await dienst(db, "select public.read_from_schalter_setzen($1)", [JSON.stringify({ "probe:a": null })]);
    expect(await karte(db)).toEqual(vorher);
  });
  it("droit : sans JWT de service ni config.write → 42501 ; valeur non texte → 22023", async () => {
    const db = await kopie();
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: "00000000-0000-4000-8000-0000000a4a01", user_role: "mitarbeiter", role: "authenticated" })]);
    await db.exec("set role authenticated");
    let code = null;
    try { await db.query("select public.read_from_schalter_setzen('{\"probe:a\":\"ein\"}')"); } catch (e) { code = e.code; }
    await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)");
    expect(code).toBe("42501");
    await expect(dienst(db, "select public.read_from_schalter_setzen('{\"probe:a\":{\"x\":1}}')")).rejects.toMatchObject({ code: "22023" });
  });
});
