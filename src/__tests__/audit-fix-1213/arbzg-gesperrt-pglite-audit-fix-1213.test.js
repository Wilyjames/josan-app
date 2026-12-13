// ============================================================
//  Z1 AUDIT-FIX 13.12.2026 — migration 20261213110000 : « an » de la
//  Arbeitszeitregelung est refusé par le serveur (55000), « aus » reste,
//  le contrôle de droit reste premier (42501), la carte ne bouge pas.
//  Rouge sans le correctif : `ohne` = toutes les migrations sauf ce fichier.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261213110000_audit_fix_arbzg_gesperrt.sql";
const GF = "00000000-0000-4000-8000-00000000f5a1";
const EL = "00000000-0000-4000-8000-00000000f5a2";

async function welt({ mitFix = true } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== DATEI) await spielen(db, f);
  if (mitFix) await spielen(db, DATEI);   // rejoué ×2
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, role, drole] of [[GF, "dispo", "chefin"], [EL, "dispo", "einsatzleiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@afx.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)", [id, `${drole}@afx.test`, role, drole]);
  }
  await db.query("update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"planung:arbzg_streng\":\"aus\",\"andere:taste\":\"an\"}'::jsonb where key = 'read_from'");
  return db;
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return `${e.code || ""} ${e.message || e}`; } };
async function als(db, konto, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setzen = (db, an) => db.query("select public.arbzg_regelung_setzen($1) as r", [an]);
const karte = async (db) => (await db.query("select value from public.app_config where key = 'read_from'")).rows[0]?.value || {};

describe("Z1 audit-fix 13.12 — Arbeitszeitregelung gesperrt (serveur)", () => {
  let db, ohne;
  beforeAll(async () => { db = await welt(); ohne = await welt({ mitFix: false }); }, 300000);

  it("GF : an → 55000 « von der Inhaberin gesperrt », la carte ne bouge pas", async () => {
    const vorher = await karte(db);
    expect(await als(db, GF, () => fehler(setzen(db, true)))).toMatch(/55000.*Inhaberin gesperrt/);
    expect(await karte(db)).toEqual(vorher);
  });
  it("GF : aus reste permis", async () => {
    const r = await als(db, GF, async () => (await setzen(db, false)).rows[0].r);
    expect(r.nachher).toBe("aus");
    expect((await karte(db))["andere:taste"]).toBe("an");
  });
  it("sans le droit : 42501 d'abord (le contrôle existant reste premier)", async () => {
    expect(await als(db, EL, () => fehler(setzen(db, true)))).toMatch(/42501/);
    expect(await als(db, EL, () => fehler(setzen(db, false)))).toMatch(/42501/);
  });
  it("rouge sans le correctif : an passe", async () => {
    const r = await als(ohne, GF, async () => (await setzen(ohne, true)).rows[0].r);
    expect(r.nachher).toBe("an");
  });
  it("fichier : aucun DELETE, search_path fixé ; l'inverse n'efface rien", () => {
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b/i);
    expect(sql).toMatch(/set search_path = public, pg_temp/);
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase", "rollback", "20261213110000_audit_fix_arbzg_gesperrt_inverse.sql"), "utf8").replace(/--.*$/gm, "");
    expect(inv).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b/i);
  });
});
