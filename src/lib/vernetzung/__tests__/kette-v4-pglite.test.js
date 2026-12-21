// ============================================================
//  VERNETZUNG V4 (17.12.2026) — 20261217120300_vernetzung_kette.sql dans le monde PGlite (toutes les migrations) :
//   ① le seed : 700 Abläufe, 88 chaînes, 434 membres (= ketten.gen.js) ; fichiers générés à jour
//   ② clé AUS : ni ligne propre, ni héritage (même avec des lignes posées) ; setters 55000
//   ③ la chaîne A → B → C (kette:D1.app.abwesenheitTelefon) : le réglage de la chaîne est hérité par chaque membre ;
//      une ligne propre de B arrête la chaîne pour B (ni écrasée, ni changée) ; l'héritage du déclencheur sans ligne
//   ④ setters : Geschäftsführung, Grund, Kette/Ablauf inconnus, paie jamais (0A000 ; membres de paie sautés), Verlauf
//   ⑤ droits ; gardes t12 ; l'inverse rend le corps d'avant et garde les tables
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { KETTEN, ABLAUF_KETTE } from "../ketten.gen.js";

const MIG = "supabase/migrations/20261217120300_vernetzung_kette.sql";
const INV = "supabase/rollback/20261217120300_vernetzung_kette_inverse.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const J = (x) => JSON.stringify(x);
const K = "kette:D1.app.abwesenheitTelefon";
const [A, B, C] = ["D1.app.abwesenheitTelefon", "D1.app.krankmeldung", "D1.app.antragEntscheidung"];   // A → B → C (et A → C)
const LOHN_K = "kette:D4.antraege.vorschussStellen";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const stufe = async (ablauf, von = null) => (await q("select public.vernetzung_stufe($1, null, null, null, $2, 0) r", [ablauf, von]))[0].r;
const kette = (k, n, g = "Banc V4 Grund", wer = "chefin") => als(wer, "select public.zwilling_kette_stufe_setzen($1, $2, $3) r", [k, n, g]);
const eigen = (a, n, g = "Banc V4 Grund", wer = "chefin") => als(wer, "select public.zwilling_ablauf_stufe_setzen($1, $2, $3) r", [a, n, g]);

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter("zwilling:regler_1213", "an");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("VERNETZUNG V4 · migration 20261217120300", () => {
  it("① seed = ketten.gen.js ; fichiers générés à jour", async () => {
    const rows = await q("select ablauf_id, kette from public.zwilling_ablauf_kette");
    expect(rows.length).toBe(700);
    expect(rows.filter((r) => r.kette).length).toBe(434);
    expect(new Set(rows.filter((r) => r.kette).map((r) => r.kette)).size).toBe(88);
    for (const r of rows) expect(r.kette, r.ablauf_id).toBe(ABLAUF_KETTE[r.ablauf_id] || null);
    expect(KETTEN[K].map((g) => g.id).sort()).toEqual([A, C, B].sort());
    expect(() => execFileSync("node", ["scripts/vernetzung/ketten-bauen.mjs", "--check"], { cwd: process.cwd(), encoding: "utf8" })).not.toThrow();
  });

  it("② clé AUS : setters 55000 ; une ligne posée n'est pas lue, aucun héritage", async () => {
    expect(await kette(K, 4)).toBe("55000");
    expect(await eigen(B, 4)).toBe("55000");
    expect(await als("chefin", "select public.zwilling_ablauf_stufen_lesen() r")).toBe("55000");
    await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 3, 'kette')", [A]);
    expect(await stufe(A)).toMatchObject({ quelle: "standard", stufe: 1 });
    expect(await stufe(B, A)).toMatchObject({ quelle: "standard" });
    await schalter("vernetzung:kette_1217", "an");   // sans la maîtresse : toujours AUS
    expect(await stufe(A)).toMatchObject({ quelle: "standard" });
    await q("update public.zwilling_ablauf_stufe set stufe = 0 where ablauf_id = $1", [A]);
  });

  it("③ chaîne A → B → C : réglage hérité, ligne propre de B respectée, héritage du déclencheur", async () => {
    await schalter("concept:vernetzung_1217", "an");
    expect(await stufe(A)).toMatchObject({ stufe: 0, quelle: "ablauf" });   // la ligne posée en ② est lue maintenant
    expect(await kette(K, 4)).toMatchObject({ kette: K, stufe: 4, gesetzt: 3, eigen: 0, lohn: 0 });
    for (const x of [A, B, C]) expect(await stufe(x), x).toMatchObject({ stufe: 4, quelle: "ablauf", wirksam: 4 });
    expect(await eigen(B, 2)).toMatchObject({ ablauf: B, stufe: 2, vorher: 4, quelle: "eigen" });
    expect(await kette(K, 5)).toMatchObject({ gesetzt: 2, eigen: 1 });   // B n'est pas écrasé
    expect(await stufe(A)).toMatchObject({ stufe: 5 });
    expect(await stufe(B)).toMatchObject({ stufe: 2, quelle: "ablauf" });
    expect(await stufe(C)).toMatchObject({ stufe: 5 });
    const l = await als("chefin", "select public.zwilling_ablauf_stufen_lesen() r");
    expect(l.darf).toBe(true);
    expect(l.stufen[B]).toEqual({ stufe: 2, quelle: "eigen" });
    expect(l.stufen[C]).toEqual({ stufe: 5, quelle: "kette" });
    // un Ablauf SANS ligne, lancé par A : hérite de A (quelle kette) ; lancé par un Ablauf sans réglage : rien hérité
    expect(await stufe("D2.banc.ohneZeile", A)).toMatchObject({ stufe: 5, quelle: "kette" });
    expect(await stufe("D2.banc.ohneZeile", "D2.banc.auchOhne")).toMatchObject({ quelle: "standard" });
  });

  it("④ setters : droits, Grund, inconnus, paie, Verlauf", async () => {
    expect(await kette(K, 3, "Banc", "master")).toBe("42501");
    expect(await eigen(A, 3, "Banc", "master")).toBe("42501");
    expect(await kette(K, 3, "  ")).toBe("22023");
    expect(await kette(K, 6)).toBe("22023");
    expect(await kette("kette:gibt.es.nicht", 3)).toBe("22023");
    expect(await eigen("D9.gibt.es.nicht", 3)).toBe("22023");
    const lohn = KETTEN[LOHN_K].filter((g) => g.paie).map((g) => g.id);
    expect(lohn.length).toBe(5);
    expect(await eigen(lohn[0], 1)).toBe("0A000");
    expect(await kette(LOHN_K, 4)).toMatchObject({ gesetzt: 14, lohn: 5 });
    expect((await q("select count(*)::int n from public.zwilling_ablauf_stufe where ablauf_id = any($1)", [lohn]))[0].n).toBe(0);
    const v = await q("select ziel, nachher, grund, von_profil from public.zwilling_regler_verlauf where ziel in ($1, $2) order by id", [K, `ablauf:${B}`]);
    expect(v.map((x) => x.ziel)).toEqual([K, `ablauf:${B}`, K]);
    expect(v[0]).toMatchObject({ nachher: { stufe: 4 }, grund: "Banc V4 Grund", von_profil: "chefin" });
  });

  it("⑤ droits, gardes t12 ; l'inverse : corps d'avant, tables gardées", async () => {
    for (const r of ["anon", "authenticated"]) {
      for (const t of ["zwilling_ablauf_kette", "zwilling_ablauf_stufe"]) expect((await q(`select has_table_privilege($1, 'public.${t}', 'select') h`, [r]))[0].h).toBe(false);
      expect((await q("select has_function_privilege($1, 'public.vernetzung_kette_an()', 'execute') h", [r]))[0].h).toBe(false);
    }
    const t = lies(MIG);
    const lus = new Set([...t.matchAll(/\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'/g)].map((m) => m[1]));
    expect([...lus].sort()).toEqual(["concept:vernetzung_1217", "vernetzung:kette_1217"]);
    const etat = JSON.parse(lies("docs/schalter/ETAT-CIBLE.json")).eintraege;
    for (const k of lus) expect(etat.some((e) => e.cle === k && e.prod == null), k).toBe(true);
    expect(/\bdelete\s+from\b|\bdrop\s+table\b/i.test(t.replace(/--.*$/gm, "") + lies(INV).replace(/--.*$/gm, ""))).toBe(false);
    const n = (await q("select count(*)::int n from public.zwilling_ablauf_stufe"))[0].n;
    await db.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname = 'vernetzung_kette_an'"))[0].n).toBe(0);
    expect(await stufe(A)).toMatchObject({ quelle: "standard" });   // corps d'avant V4 : ni ligne propre (pas de V4), ni héritage gardé par la clé
    expect((await q("select count(*)::int n from public.zwilling_ablauf_stufe"))[0].n).toBe(n);
    await db.exec(lies(MIG));
    expect(await stufe(A)).toMatchObject({ stufe: 5, quelle: "ablauf" });
  });
});
