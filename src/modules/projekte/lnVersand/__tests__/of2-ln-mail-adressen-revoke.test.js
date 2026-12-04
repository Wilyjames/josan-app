// ============================================================
//  OF-2 (M12, 04.12) — 20261204300000 : anon n'exécute plus ln_mail_adressen_ok (rouge de sécurité trouvé par M13).
//  authenticated GARDE l'exécution (le CHECK ln_mail_einstellungen_adressen l'appelle au nom de qui écrit) ; service_role
//  aussi (edge). Monde = toutes les migrations + droits de production ; droits des deux migrations rejoués (extraits).
//  Données inventées, adresses @example.com.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../../../../__tests__/droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn, sub = null) {
  await db.exec("begin");
  try {
    if (sub) await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec(`set local role ${rolle}`);
    return await fn();
  } catch (e) { return e.code || String(e.message || e); } finally { await db.exec("rollback"); }
}
const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8");

beforeAll(async () => {
  db = await basisAufbauen();
  await q(`insert into public.role_permissions (rolle, permission) values ('ln_manager', 'sonder.ln_mail_senden'),
    ('geschaeftsfuehrung', 'sonder.ln_mail_senden'), ('administrator', 'sonder.ln_mail_senden') on conflict do nothing`);
  const mig = lies("20261203001200_ln_mail.sql");
  await db.exec(mig.slice(mig.indexOf("revoke all on public.ln_mail_absender"), mig.indexOf("do $pol$")));
  for (const l of lies("20261204300000_ln_mail_adressen_ok_revoke.sql").split("\n").filter((x) => /^(revoke|grant) /.test(x))) await db.exec(l);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"ln:mail_ms_1203":"an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"ln:mail_ms_1203":"an"}'::jsonb`);
}, 240_000);
afterAll(async () => { await db?.close(); });

describe("ln_mail_adressen_ok : EXECUTE", () => {
  it("anon : 42501 ; authenticated et service_role : exécutent", async () => {
    expect(await als("anon", () => q("select public.ln_mail_adressen_ok(array['a@example.com'])"))).toBe("42501");
    expect(await als("authenticated", async () => (await q("select public.ln_mail_adressen_ok(array['a@example.com']) r"))[0].r)).toBe(true);
    expect(await als("service_role", async () => (await q("select public.ln_mail_adressen_ok(array['A@example.com']) r"))[0].r)).toBe(false);
  });
  it("le CHECK des réglages marche toujours pour un utilisateur authentifié (Leitung) : bonne adresse passe, mauvaise 23514", async () => {
    const sub = KONTEN.master.sub;
    expect(await als("authenticated", async () => {
      await q("update public.ln_mail_einstellungen set an = array['ln@example.com'], cc = array['cc@example.com'] where projekt_key = '*'");
      return (await q("select an from public.ln_mail_einstellungen where projekt_key = '*'"))[0].an;
    }, sub)).toEqual(["ln@example.com"]);
    expect(await als("authenticated", () => q("update public.ln_mail_einstellungen set an = array['Gross@Example.com'] where projekt_key = '*'"), sub)).toBe("23514");
  });
  it("droits lus dans le catalogue : ni PUBLIC ni anon, mais authenticated et service_role", async () => {
    const r = (await q(`select has_function_privilege('anon', 'public.ln_mail_adressen_ok(text[])', 'execute') a,
      has_function_privilege('authenticated', 'public.ln_mail_adressen_ok(text[])', 'execute') u,
      has_function_privilege('service_role', 'public.ln_mail_adressen_ok(text[])', 'execute') s,
      exists (select 1 from pg_proc p, aclexplode(p.proacl) x where p.proname = 'ln_mail_adressen_ok' and x.grantee = 0) pub`))[0];
    expect(r).toEqual({ a: false, u: true, s: true, pub: false });
  });
});
