// C2-EINSTELLEN W10 (23.12.2026) — 20261223150200 et son inverse sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const NAME = "20261223150200_ln_mail_absender_heute_1223";
const MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
const CLE = "ln:mail_ersatz_lnb_1223";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const lesen = () => q("select * from public.ln_mail_absender_heute_1223()");
const als = async (uid, rolle, fn) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: rolle })]);
  await W.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await W.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
};
beforeAll(async () => {
  W = await weltAufbauen();
  await W.exec(MIG); await W.exec(MIG);
  // le droit de lire l'envoi des LN est posé à la main en production (comme dans offenbach-mail-1204-welt)
  await q("insert into public.role_permissions (rolle, permission) values ('ln_manager', 'sonder.ln_mail_senden') on conflict do nothing");
  await schalter({ "zwilling:katalog_ueberall_1213": "an", "fix:eine_abwesenheit_1217": "an" });
  for (const [k, mail] of [["material", "material.w10@example.com"], ["lnb", "lnb.w10@example.com"], ["kraftstoff", "kraftstoff.w10@example.com"]])
    await q("update auth.users set email = $2 where id = $1", [KONTEN[k].sub, mail]);
  await q(`insert into public.ln_mail_absender (adresse, testmail_status) values ('material.w10@example.com', 'ok'), ('lnb.w10@example.com', 'ok'), ('gemeinsam.w10@example.com', 'ok')`);
  await q("insert into public.ln_mail_absender (adresse, konto) values ('alias.w10@example.com', $1)", [KONTEN.kraftstoff.sub]);
  const heute = (await q("select to_char((now() at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') d"))[0].d;
  const m = (await q("insert into public.mitarbeiter (name, email) values ('Testperson Material', 'material.w10@example.com') returning id"))[0].id;
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [m, KONTEN.material.sub]);
  await q(`insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify([{ id: "a1", mitarbeiterId: m, von: heute, bis: heute, status: "genehmigt", typ: "urlaub" }])]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223150200", () => {
  it("clé éteinte : aucune ligne", async () => { expect(await lesen()).toEqual([]); });
  it("clé allumée : absence du jour et LN-Management, par le courriel ou par le compte noté ; une adresse sans compte n'est à personne", async () => {
    await schalter({ [CLE]: "an" });
    expect(await lesen()).toEqual([
      { adresse: "alias.w10@example.com", weg_heute: false, ln_management: false },
      { adresse: "gemeinsam.w10@example.com", weg_heute: false, ln_management: false },
      { adresse: "lnb.w10@example.com", weg_heute: false, ln_management: true },
      { adresse: "material.w10@example.com", weg_heute: true, ln_management: false }]);
  });
  it("un compte fermé du LN-Management ne prend pas la suite ; une adresse désactivée n'apparaît pas", async () => {
    await W.exec("begin");
    await q("update public.profiles set aktiv = false where id = $1", [KONTEN.lnb.sub]);
    await q("update public.ln_mail_absender set aktiv = false where adresse like 'gemeinsam%'");
    const r = await lesen();
    expect(r.find((x) => x.adresse.startsWith("lnb")).ln_management).toBe(false);
    expect(r.some((x) => x.adresse.startsWith("gemeinsam"))).toBe(false);
    await W.exec("rollback");
  });
  it("droits : qui lit la liste des adresses lit ceci, un Mitarbeiter ne lit rien, sans compte l'appel est refusé", async () => {
    expect((await als(KONTEN.lnb.sub, "authenticated", lesen)).length).toBe(4);
    expect(await als(KONTEN.ma2.sub, "authenticated", lesen)).toEqual([]);
    expect((await q("select has_function_privilege('anon', 'public.ln_mail_absender_heute_1223()', 'execute') a, has_function_privilege('service_role', 'public.ln_mail_absender_heute_1223()', 'execute') s"))[0]).toEqual({ a: false, s: true });
  });
  it("l'inverse enlève la fonction, deux fois sans erreur", async () => {
    await W.exec(INV); await W.exec(INV);
    expect((await q("select to_regprocedure('public.ln_mail_absender_heute_1223()') f"))[0].f).toBe(null);
  });
});
