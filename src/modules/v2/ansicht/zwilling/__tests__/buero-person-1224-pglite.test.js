// ============================================================
//  JUMEAU-3 (24.12.2026) — 20261224012900_buero_konten_person_1224.sql dans le monde PGlite (toutes les migrations) :
//   ① chaque compte du bureau porte « person » : la clé de la personne (profiles.mitarbeiter_id) ou, sans lien, son propre id ;
//      deux comptes reliés à la même personne portent la même clé ;
//   ② rien d'autre ne change : mêmes champs sinon, lecture seule, mêmes droits, le filtre 672000 est toujours là ;
//   ③ inverse : « person » disparaît, la fonction reste ; rejouer la migration le remet ; la rejouer deux fois ne change rien.
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../../__tests__/m2-s-droits/_welt.js";

const MIG = "supabase/migrations/20261224012900_buero_konten_person_1224.sql";
const INV = "supabase/rollback/20261224012900_buero_konten_person_1224_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (k, sql) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const lesen = (wer = "chefin") => als(wer, "select public.zwilling_buero_offen_lesen() r");
const def = async () => (await q("select pg_get_functiondef('public.zwilling_buero_offen_lesen()'::regprocedure) d"))[0].d;
const alle = (r) => { const je = new Map(); for (const p of r.profile) for (const k of p.konten) je.set(k.id, k); return je; };

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('concept:v2_zwilling_echt_1218', 'an', 'zwilling:katalog_verteilung_1213', 'an')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  // la même personne (inventée) tient deux comptes du bureau ; un troisième compte n'est relié à personne
  await q("update public.profiles set mitarbeiter_id = 'banc-person-1' where id in ($1, $2)", [KONTEN.einsatzleiter.sub, KONTEN.teamleiter.sub]);
  await q("update public.profiles set mitarbeiter_id = null where id = $1", [KONTEN.chefin.sub]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261224012900 · « person » par compte du bureau", () => {
  it("① la clé de la personne, la même pour ses deux comptes ; sans lien : l'id du compte", async () => {
    const r = await lesen(); expect(typeof r).toBe("object");
    const k = alle(r);
    expect(k.get(KONTEN.einsatzleiter.sub).person).toBe("banc-person-1");
    expect(k.get(KONTEN.teamleiter.sub).person).toBe("banc-person-1");
    expect(k.get(KONTEN.chefin.sub).person).toBe(KONTEN.chefin.sub);
    expect([...k.values()].every((x) => typeof x.person === "string" && x.person !== "")).toBe(true);
  });
  it("② rien d'autre ne change : champs, lecture seule, droits, filtre 672000", async () => {
    const r = await lesen();
    expect(Object.keys(r).sort()).toEqual(["gelesen_am", "offen", "profile", "tag"]);
    expect([...alle(r).values()].every((x) => J(Object.keys(x).sort()) === J(["id", "name", "person"]))).toBe(true);
    expect(J(r.profile.map((p) => p.profil))).not.toMatch(/lohn/);
    const d = await def(); expect(d).toContain("672000"); expect(d).toContain("012900");
    expect((await q("select provolatile v from pg_proc where proname = 'zwilling_buero_offen_lesen'"))[0].v).toBe("s");
    expect(await lesen("ma")).toBe("42501");
    expect((await q("select has_function_privilege('anon', 'public.zwilling_buero_offen_lesen()', 'execute') r"))[0].r).toBe(false);
    expect(/\b(insert|update|delete)\b/i.test(lies(MIG).replace(/--.*$/gm, ""))).toBe(false);
  });
  it("③ inverse : « person » part, la fonction reste ; rejouer remet ; deux fois = pareil", async () => {
    const vorher = await def();
    await db.exec(lies(INV));
    const ohne = await lesen(); expect([...alle(ohne).values()].some((x) => "person" in x)).toBe(false);
    expect(await def()).not.toContain("012900"); expect(await def()).toContain("672000");
    await db.exec(lies(INV));                                   // l'inverse rejoué : rien
    await db.exec(lies(MIG)); expect(await def()).toBe(vorher);
    await db.exec(lies(MIG)); expect(await def()).toBe(vorher);
    expect(alle(await lesen()).get(KONTEN.teamleiter.sub).person).toBe("banc-person-1");
  });
});
