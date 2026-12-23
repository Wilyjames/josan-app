// S5-LAGE · 23.12.2026 — 20261223360000 sous un vrai Postgres (PGlite) : une lecture, mêmes gardes, même contenu.
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
let db;
const karte = (k) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(k)]);
const ruf = (wer, sql) => als(db, wer, () => db.query(sql)).then((r) => r.rows[0].r, (e) => e.code);
const AN = { "smart.auftragsbuch_server": "ein", "josan.gedaechtnis": "ein" };
const [a, b] = Object.keys(KONTEN).filter((k) => KONTEN[k] && KONTEN[k].sub);
beforeAll(async () => { db = await weltAufbauen(); await karte(AN); }, 600000);
afterAll(async () => { await db?.close(); });
describe("josan_konto_lesen", () => {
  it("rend les mêmes cinq listes que les deux fonctions d'hier, la ligne du compte seulement", async () => {
    await ruf(a, `select public.josan_gedaechtnis_schreiben('favoriten', '["Was fehlt?"]'::jsonb, 0) r`);
    await ruf(a, `select public.smart_konto_schreiben('auftraege', '[{"id":"x"}]'::jsonb, 0) r`);
    const alles = await ruf(a, "select public.josan_konto_lesen() r");
    for (const art of ["auftraege", "aufschuebe"]) expect(alles[art]).toEqual(await ruf(a, `select public.smart_konto_lesen('${art}') r`));
    for (const art of ["verlauf", "favoriten", "wachen"]) expect(alles[art]).toEqual(await ruf(a, `select public.josan_gedaechtnis_lesen('${art}') r`));
    expect(alles.favoriten).toEqual({ wert: ["Was fehlt?"], stand: 1 });
    expect((await ruf(b, "select public.josan_konto_lesen() r")).favoriten).toEqual({ wert: [], stand: 0 });
  });
  it("un interrupteur éteint rend null, jamais une liste vide", async () => {
    await karte({ "josan.gedaechtnis": "ein" });
    const x = await ruf(a, "select public.josan_konto_lesen() r");
    expect([x.auftraege, x.aufschuebe]).toEqual([null, null]); expect(x.favoriten.stand).toBe(1);
    await karte(AN);
  });
  it("anon refusé ; search_path vide ; rejouable ; le retour l'enlève", async () => {
    const f = (await db.query("select prosecdef, proconfig, has_function_privilege('anon', oid, 'execute') anon, has_function_privilege('authenticated', oid, 'execute') auth from pg_proc where proname = 'josan_konto_lesen'")).rows;
    expect(f).toEqual([{ prosecdef: true, proconfig: ['search_path=""'], anon: false, auth: true }]);
    await db.exec(readFileSync("supabase/migrations/20261223360000_josan_konto_lesen_1223.sql", "utf8"));
    await db.exec(readFileSync("supabase/rollback/20261223360000_josan_konto_lesen_1223_inverse.sql", "utf8"));
    expect((await db.query("select 1 from pg_proc where proname = 'josan_konto_lesen'")).rows).toHaveLength(0);
  });
});
