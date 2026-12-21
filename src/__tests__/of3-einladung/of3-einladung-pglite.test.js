// OF-3 (M12, 03.12) — 20261203001300_einladung_ms.sql : la colonne einladung_absender (ligne '*' seule, forme d'adresse),
// écrite par la Leitung sous la clé ln:mail_ms_1203 (RLS d'OF-2), historisée. Monde complet (droits-fuites/_basis.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function kode(wer, fn) {
  await db.exec("savepoint of3");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint of3"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
beforeAll(async () => {
  db = await basisAufbauen();
  await q(`insert into public.role_permissions (rolle, permission) values ('ln_manager', 'sonder.ln_mail_senden'),
    ('geschaeftsfuehrung', 'sonder.ln_mail_senden'), ('administrator', 'sonder.ln_mail_senden') on conflict do nothing`);
  // le décor donne tout à authenticated : on rejoue les droits des deux migrations (extraits des fichiers)
  const fs = await import("node:fs"); const path = await import("node:path");
  const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8");
  const m2 = lies("20261203001200_ln_mail.sql");
  await db.exec(m2.slice(m2.indexOf("revoke all on public.ln_mail_absender"), m2.indexOf("do $pol$")));
  const m3 = lies("20261203001300_einladung_ms.sql");
  await db.exec(m3.slice(m3.indexOf("grant update (einladung_absender)")));
  await q(`insert into public.app_config (key, value) values ('read_from', '{"ln:mail_ms_1203":"an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"ln:mail_ms_1203":"an"}'::jsonb`);
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("einladung_absender", () => {
  it("colonne nulle par défaut ; '*' seule ; forme d'adresse en minuscules (23514 sinon)", async () => {
    expect((await q("select einladung_absender from public.ln_mail_einstellungen where projekt_key = '*'"))[0].einladung_absender).toBeNull();
    await probe(async () => {
      expect(await kode("master", () => q("update public.ln_mail_einstellungen set einladung_absender = 'einladung@example.com' where projekt_key = '*' returning 1"))).toEqual([{ "?column?": 1 }]);
      expect(await kode("chefin", () => q("update public.ln_mail_einstellungen set einladung_absender = 'Gross@Example.com' where projekt_key = '*'"))).toBe("23514");
      expect(await kode("chefin", () => q("insert into public.ln_mail_einstellungen (projekt_key, einladung_absender) values ('p1', 'a@example.com')"))).toBe("42501");
      await kode("chefin", () => q("insert into public.ln_mail_einstellungen (projekt_key) values ('p1')"));
      expect(await kode("chefin", () => q("update public.ln_mail_einstellungen set einladung_absender = 'a@example.com' where projekt_key = 'p1'"))).toBe("23514");
    });
  });
  it("écriture : Leitung seulement (lnb et les autres : 0 ligne ou 42501) ; historisée avec l'auteur", async () => {
    await probe(async () => {
      const set = () => q("update public.ln_mail_einstellungen set einladung_absender = 'einladung@example.com' where projekt_key = '*' returning 1");
      const lnb = await kode("lnb", set);
      expect(lnb === "42501" || (Array.isArray(lnb) && lnb.length === 0)).toBe(true);
      expect(await kode("einsatzleiter", set)).toSatisfy((x) => x === "42501" || (Array.isArray(x) && x.length === 0));
      await kode("chefin", set);
      const v = await q("select von, nachher->>'einladung_absender' a from public.ln_mail_einstellungen_verlauf order by id desc limit 1");
      expect(v[0]).toEqual({ von: KONTEN.chefin.sub, a: "einladung@example.com" });
    });
  });
});
