// ============================================================
//  HOTFIX 13.11 — LA MIGRATION 20261113432680 (interrupteur « Arbeitszeitregelung »).
//
//  ① la GF (chefin) et le master posent an / aus : SEULE la clé
//    planung:arbzg_streng de read_from change, les autres clés restent ;
//  ② chaque geste laisse UNE entrée du Verlauf (system.arbzg_regelung, qui,
//    vorher, nachher) ;
//  ③ un Dispo sans le droit (einsatzleiter) et un Mitarbeiter : 42501, la clé
//    ne bouge pas ; anon : 42501 (REVOKE public, anon) ;
//  ④ le droit est au catalogue (standard chefin, master) ; poser la migration
//    ne change pas la clé ; le fichier : aucun DELETE, search_path fixé, rejoué ×2.
//  Rouge sans le correctif : `ohne` = toutes les migrations sauf ce fichier.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const DATEI = "20261113432680_hotfix_arbzg_regelung_schalter.sql";
const SPERRE = "20261213110000_audit_fix_arbzg_gesperrt.sql";   // Z1 audit-fix 13.12 : « an » verrouillé ; ce banc garde la porte d'hier, la sperre a son banc (audit-fix-1213)
const GF = "00000000-0000-4000-8000-00000000f4a1";
const MASTER = "00000000-0000-4000-8000-00000000f4a4";
const EL = "00000000-0000-4000-8000-00000000f4a2";
const MAK = "00000000-0000-4000-8000-00000000f4a3";

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== SPERRE && (mitFix || f !== DATEI)) await spielen(db, f);
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, role, drole] of [[GF, "dispo", "chefin"], [MASTER, "dispo", "master"], [EL, "dispo", "einsatzleiter"], [MAK, "mitarbeiter", "mitarbeiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@hfrg.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)", [id, `${drole}@hfrg.test`, role, drole]);
  }
  return db;
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return `${e.code || ""} ${e.message || e}`; } };
async function als(db, konto, fn, rolle = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(konto ? { sub: konto, role: rolle } : { role: rolle })]);
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setzen = (db, an) => db.query("select public.arbzg_regelung_setzen($1) as r", [an]);
const karte = async (db) => (await db.query("select value from public.app_config where key = 'read_from'")).rows[0]?.value || {};
const spur = async (db) => (await db.query(`select akteur::text as akteur, vorher, nachher, aktion, domaene, ref_text from public.event_log
  where quelle_key = 'verlauf' and aktion = 'arbzg_regelung' order by id`)).rows;

describe("hotfix 13.11 — Arbeitszeitregelung, serveur", () => {
  let db, ohne, vorher;
  beforeAll(async () => {
    db = await welt({ zweimal: true }); ohne = await welt({ mitFix: false });
    await db.query("update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"planung:arbzg_streng\":\"aus\",\"josan.arbzg_tor\":\"aus\",\"andere:taste\":\"an\"}'::jsonb where key = 'read_from'");
    vorher = await karte(db);
  }, 240000);

  it("④ poser la migration ne change pas la clé ; le droit est au catalogue (chefin, master)", async () => {
    expect(vorher["planung:arbzg_streng"]).toBe("aus");
    const k = (await db.query("select standard, unentziehbar from public.rechte_katalog where recht = 'sonder.arbzg_regelung'")).rows;
    expect(k).toHaveLength(1);
    expect([...k[0].standard].sort()).toEqual(["chefin", "master"]);
    const rp = (await db.query("select rolle::text as r from public.role_permissions where permission = 'sonder.arbzg_regelung' order by 1")).rows.map((x) => x.r);
    expect(rp).toEqual(["administrator", "geschaeftsfuehrung"]);
  });

  it("① la GF met AN : seule planung:arbzg_streng change ; ② une entrée au Verlauf", async () => {
    const r = await als(db, GF, async () => (await setzen(db, true)).rows[0].r);
    expect(r).toEqual({ an: true, vorher: "aus", nachher: "an" });
    const k = await karte(db);
    expect(k).toEqual({ ...vorher, "planung:arbzg_streng": "an" });
    expect(await spur(db)).toEqual([{ akteur: GF, vorher: "aus", nachher: "an", aktion: "arbzg_regelung", domaene: "system", ref_text: "planung:arbzg_streng" }]);
    expect((await db.query("select public.arbzg_streng_an() as an")).rows[0].an).toBe(true);
  });

  it("① le master remet AUS ; ② deuxième entrée, au nom du master", async () => {
    const r = await als(db, MASTER, async () => (await setzen(db, false)).rows[0].r);
    expect(r).toEqual({ an: false, vorher: "an", nachher: "aus" });
    expect(await karte(db)).toEqual(vorher);
    const s = await spur(db);
    expect(s).toHaveLength(2);
    expect(s[1]).toMatchObject({ akteur: MASTER, vorher: "an", nachher: "aus" });
    expect((await db.query("select public.arbzg_streng_an() as an")).rows[0].an).toBe(false);
  });

  it("③ sans le droit (einsatzleiter, Mitarbeiter) : 42501, rien ne bouge, rien au Verlauf", async () => {
    expect(await als(db, EL, () => fehler(setzen(db, true)))).toMatch(/42501.*Geschäftsführung/);
    expect(await als(db, MAK, () => fehler(setzen(db, true)))).toMatch(/42501/);
    expect(await karte(db)).toEqual(vorher);
    expect(await spur(db)).toHaveLength(2);
  });

  it("③ anon : 42501", async () => {
    expect(await als(db, null, () => fehler(setzen(db, true)), "anon")).toMatch(/42501|permission denied/);
    expect(await karte(db)).toEqual(vorher);
  });

  it("p_an null : 22023", async () => {
    expect(await als(db, GF, () => fehler(setzen(db, null)))).toMatch(/22023/);
  });

  it("sans le correctif : la fonction n'existe pas (le rouge)", async () => {
    expect(await als(ohne, GF, () => fehler(setzen(ohne, true)))).toMatch(/arbzg_regelung_setzen/);
  });

  it("④ le fichier : aucun DELETE, search_path fixé, REVOKE public, anon", () => {
    const t = fs.readFileSync(path.join(MIG, DATEI), "utf8").split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(t).not.toMatch(/\bdelete\s+from\b/i);
    expect(t).toMatch(/set search_path = public, pg_temp/);
    expect(t).toMatch(/revoke all on function public\.arbzg_regelung_setzen\(boolean\) from public, anon;/);
  });
});
