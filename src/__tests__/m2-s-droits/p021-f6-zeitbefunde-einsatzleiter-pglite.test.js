// ============================================================
//  M2.s-droits · P021-F6 (RENDU de M1.r15a, 11.11.2026) — « Einsatzleiter :
//  schreibbar sans lesbar sur state:zeitbefunde → 403 muet ».
//  CE QUE LE BANC TIENT (côté SERVEUR, vert) : la règle est COHÉRENTE.
//   · Par la TABLE, l'Einsatzleitung ne voit pas la ligne : `select version` rend 0 ligne,
//     `insert … returning` 42501, `update` 0 ligne. C'est voulu : la valeur entière porte
//     les taux et écarts en € (satzCentProStunde, abweichungCent).
//   · Par la PART (app_state_eigen_lesen / app_state_eigen_schreiben), elle lit et écrit :
//     taux masqués à la lecture, et gardés intacts à l'écriture.
//  Élargir `app_state_lesbar` serait donc une FUITE (taux à l'Einsatzleitung) : on ne le fait
//  pas. Le 403 vient du CLIENT, qui prend le chemin table quand la clé n'a pas encore été lue
//  en part dans la session (src/supabase.js:353) → banc p021-f6-client.rouge.mjs, FAUTE à
//  A.l-supakv. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "./_welt.js";

const KEY = "state:zeitbefunde";
const WERT = { "zb-1": { ma: "anna-a", tag: "2026-11-02", stunden: 8, korrekturen: { k1: { stunden: 1, satzCentProStunde: 1850, abweichungCent: 1850, grund: "m2" } } } };
let db;
const q = async (s, p) => (await db.query(s, p)).rows;

async function als(name, fn) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[name].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return await fn();
  } catch (e) { return { code: e.code, message: e.message }; } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(WERT)]);
}, 120000);
afterAll(async () => { await db?.close(); });

describe("P021-F6 · state:zeitbefunde × Einsatzleitung — le serveur", () => {
  it("chemin TABLE : la ligne est invisible (select 0, update 0, insert returning 42501)", async () => {
    expect(await als("einsatzleiter", async () => (await q("select version from public.app_state where key = $1", [KEY])).length)).toBe(0);
    expect(await als("einsatzleiter", async () => (await db.query("update public.app_state set version = version where key = $1", [KEY])).affectedRows)).toBe(0);
    const r = await als("einsatzleiter", () => db.query("insert into public.app_state (key, value, version, updated_at) values ($1, '{}', 1, now()) returning version", [KEY]));
    expect(r.code).toBe("42501");
  });

  it("chemin PART : elle lit la valeur SANS les montants, avec la version", async () => {
    const r = await als("einsatzleiter", async () => (await q("select public.app_state_eigen_lesen($1) j", [KEY]))[0].j);
    expect(r.version).toBe(1);
    const wert = typeof r.value === "string" ? JSON.parse(r.value) : r.value;
    expect(wert["zb-1"].stunden).toBe(8);
    expect(wert["zb-1"].korrekturen.k1.stunden).toBe(1);
    expect(wert["zb-1"].korrekturen.k1.satzCentProStunde).toBeUndefined();
    expect(wert["zb-1"].korrekturen.k1.abweichungCent).toBeUndefined();
  });

  it("chemin PART : elle écrit ; le serveur garde les montants qu'elle n'a pas vus", async () => {
    const neu = { "zb-1": { ma: "anna-a", tag: "2026-11-02", stunden: 9, korrekturen: { k1: { stunden: 1, grund: "m2" } } } };
    await db.exec("begin");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.einsatzleiter.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q("select public.app_state_eigen_schreiben($1, $2, 1) j", [KEY, JSON.stringify(neu)]))[0].j;
    await db.exec("reset role");
    const zeile = (await q("select value, version from public.app_state where key = $1", [KEY]))[0];
    await db.exec("rollback");
    expect(Number(r.version)).toBe(2);
    expect(Number(zeile.version)).toBe(2);
    const v = typeof zeile.value === "string" ? JSON.parse(zeile.value) : zeile.value;
    expect(v["zb-1"].stunden).toBe(9);
    expect(v["zb-1"].korrekturen.k1.satzCentProStunde).toBe(1850);
  });

  it("Lohnbuchhaltung (lohn.betraege_lesen) lit la valeur ENTIÈRE par la table", async () => {
    const r = await als("lohn", async () => (await q("select value from public.app_state where key = $1", [KEY])));
    expect(r.length).toBe(1);
  });
});
