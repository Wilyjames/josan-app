// ============================================================
//  SRV2-SCHNELL (23.12.2026) — 20261223634000 : « Zur Kenntnis genommen » pour les neuf sortes d'alertes (R16).
//  Monde de toutes les migrations, droits de PRODUCTION. ROUGE d'abord : sans la migration, 42501 pour les neuf types.
//   ① avec elle, chaque compte marque SA ligne ; ② jamais celle d'un autre, ni le texte ; ③ anon dehors ; ④ inverse exact.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const NAME = "20261223634000_kenntnis_genommen_index_recht_1223";
const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const TYPEN = { fz_tuev: "fz-tuev:F1:30", fz_fuehrerschein: "fz-fs:M1:30", fz_bedarf: "fz-bedarf:B1", material_rueckgabe_faellig: "material-rg-faellig:R1", material_bestand_niedrig: "material-bestand:A1",
  material_nicht_erhalten: "mat-nicht-erhalten:N1", kraftstoff_anfrage: "ks-anfrage:K1", tankbeleg_mahnung: "ks-beleg-mahnung:T1:1", tankbeleg_fehlt: "beleg-fehlt:T1" };
const ALLE = [...DROLES, "ma"];
let db; let vorher;
const q = async (s, p) => (await db.query(s, p)).rows;
const rechte = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
/** Une écriture de la personne `k`, comme l'app (table, droits de la personne), puis annulée. → { n } lignes ou { code } */
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    try { return { n: (await db.query(sql, p)).rows.length }; } catch (e) { return { code: e.code, m: e.message }; }
  } finally { await db.exec("rollback"); }
}
const GELESEN = "update public.notifications set gelesen_am = now() where empfaenger_id = $1 and typ = $2 returning id";
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [NAME + ".sql"] });
  await db.exec("set session_replication_role = replica");
  for (const k of ALLE) for (const [typ, quelle] of Object.entries({ ...TYPEN, probe_andere: "probe:1" }))
    await q("insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id) values ($1, $2, 'Probe', 'erfunden', $3)", [KONTEN[k].sub, typ, quelle]);
  await db.exec("set session_replication_role = origin");
  vorher = await rechte();
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("20261223634000 · Zur Kenntnis genommen", () => {
  it("ROUGE sans la migration : refus pour les neuf types, un autre type passe", async () => {
    for (const typ of Object.keys(TYPEN)) expect(await als("chefin", GELESEN, [KONTEN.chefin.sub, typ]), typ).toEqual({ code: "42501", m: "permission denied for function netz_signal_einmal_von" });
    expect(await als("chefin", GELESEN, [KONTEN.chefin.sub, "probe_andere"])).toEqual({ n: 1 });
  });
  it("① avec elle, chaque compte marque sa propre alerte, neuf types", async () => {
    await db.exec(lies("migrations", NAME + ".sql")); await db.exec(lies("migrations", NAME + ".sql"));
    for (const k of ALLE) for (const typ of Object.keys(TYPEN)) expect(await als(k, GELESEN, [KONTEN[k].sub, typ]), `${k} ${typ}`).toEqual({ n: 1 });
  });
  it("② jamais l'alerte d'un autre, jamais son texte, jamais une ligne neuve", async () => {
    for (const k of ALLE.filter((x) => x !== "chefin")) expect(await als(k, GELESEN, [KONTEN.chefin.sub, "fz_tuev"]), k).toEqual({ n: 0 });
    const t = await als("chefin", "update public.notifications set titel = 'anders' where empfaenger_id = $1 and typ = 'fz_tuev' returning id, (titel = 'anders') x", [KONTEN.chefin.sub]);
    const a = await als("chefin", "update public.notifications set titel = 'anders' where empfaenger_id = $1 and typ = 'probe_andere' returning id, (titel = 'anders') x", [KONTEN.chefin.sub]);
    expect(t).toEqual(a);   // le gardien des colonnes répond comme pour tout autre type
    expect((await als("chefin", "insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id) values ($1, 'fz_tuev', 'x', 'x', 'fz-tuev:Z') returning id", [KONTEN.chefin.sub])).code).toBe("42501");
  });
  it("③ anon et PUBLIC restent dehors ; ses trois sœurs restent fermées", async () => {
    const r = await q("select proname n, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') o from pg_proc where proname like 'netz_signal_einmal%' order by 1");
    expect(r).toEqual(["an", "ausgabe", "glocke", "von"].map((x) => ({ n: "netz_signal_einmal_" + x, a: x === "von", o: false })));
  });
  it("④ l'inverse rend l'état d'avant, à l'octet", async () => {
    await db.exec(lies("rollback", NAME + "_inverse.sql")); await db.exec(lies("rollback", NAME + "_inverse.sql"));
    expect(await rechte()).toBe(vorher);
  });
});
