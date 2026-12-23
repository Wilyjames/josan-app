// ============================================================
//  V2-TERRAIN LOT R8 (plan 1217) — 20261218200000_v2_ueberwachung sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : melden recopiée à l'identique (seules les lignes « V2-TERRAIN R8 » s'ajoutent), aucune porte de droits redéfinie ; additif ; RLS ;
//   ② clé AUS : la file se ferme comme hier (ende jamais écrit, aucun pouls), la lecture répond 55000 ;
//   ③ clé AN : plus redit → « nicht_mehr_gemeldet » ; redit → rouvert, fin effacée ; fermé par une personne → « geschlossen » ;
//      le pouls de chaque groupe mesuré, même vide (fermeture par une personne : par le déclencheur) ;
//   ④ lecture : Geschäftsführung seule ; comptes par source et groupe ; faits protégés exclus ; jobs « nicht gelesen » sans pg_cron ;
//   ⑤ l'inverse rend les corps d'avant, retire la colonne et le pouls, garde les faits.
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies("supabase/migrations/20261218200000_v2_ueberwachung.sql");
const INV = lies("supabase/rollback/20261218200000_v2_ueberwachung_inverse.sql");
const M730 = lies("supabase/migrations/20261213730000_n4_zwilling_objekt_material.sql");
const fn = (src, name) => { const i = src.indexOf(`create or replace function public.${name}(`); return src.slice(i, src.indexOf("$$;", i) + 3); };
/** Retire exactement ce que R8 ajoute : la fin effacée à la réouverture, la fin écrite à la fermeture, le pouls. */
const ohneR8 = (s) => s
  .replace(/,\n\s*ende = case when public\.v2_ueberwachung_an\(\) then 'nicht_mehr_gemeldet' else z\.ende end[^\n]*/, "")
  .replace(/  if public\.v2_ueberwachung_an\(\) then   -- V2-TERRAIN R8[^]*?end if;\n/, "");
const CLE = "concept:v2_ueberwachung_1218";
const ZUSTAND = "zwilling:ein_zustand_1213";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};
const melden = (H, k, herkunft, fakten) => H.als(k, "select public.zwilling_fakten_melden('kompass', $1::text[], $2::jsonb) r", [herkunft, J(fakten)]);
const fakt = (id, herkunft) => ({ id, herkunft, regel: herkunft, titel: `Banc ${id}`, schwere: "info" });
const zeile = async (H, id) => (await H.q("select offen, ende, geschlossen_am is not null zu from public.zwilling_fakten where id = $1", [id]))[0];

beforeAll(async () => {
  W = await weltAufbauen();
  await helfer(W).schalter({ [ZUSTAND]: "an", "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("melden : corps d'avant + lignes « V2-TERRAIN R8 » seulement ; l'inverse le rend mot pour mot ; schliessen jamais redéfinie", () => {
    expect(ohneR8(fn(MIG, "zwilling_fakten_melden"))).toBe(fn(M730, "zwilling_fakten_melden"));
    expect(fn(INV, "zwilling_fakten_melden")).toBe(fn(M730, "zwilling_fakten_melden"));
    // aucune porte de droits redéfinie : la fermeture par une personne passe par un déclencheur
    expect(MIG).not.toContain("create or replace function public.zwilling_fakt_schliessen(");
    expect(MIG).toContain("create trigger zwilling_fakten_ende before update of offen on public.zwilling_fakten");
  });
  it("additif : aucune suppression, une seule table existante modifiée (colonne ajoutée), RLS sur le pouls ; aucune paie", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+(table|column|function|policy)|truncate)\b/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1])).toEqual(expect.arrayContaining(["public.zwilling_fakten", "public.zwilling_melde_puls"]));
    expect(code).toContain("alter table public.zwilling_melde_puls enable row level security");
    expect(code).not.toMatch(/lohn|gehalt|stundensatz/i);
  });
});

describe("② clé AUS : comme hier", () => {
  it("un fait plus redit se ferme comme avant, sans `ende` ; aucun pouls ; lecture 55000", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    expect(await melden(H, "chefin", ["banc_r8_aus"], [fakt("aus1", "banc_r8_aus")])).toMatchObject({ neu: 1 });
    expect(await melden(H, "chefin", ["banc_r8_aus"], [])).toMatchObject({ geschlossen: 1 });
    expect(await zeile(H, "kompass:aus1")).toEqual({ offen: false, ende: null, zu: true });
    expect((await H.q("select count(*)::int n from public.zwilling_melde_puls"))[0].n).toBe(0);
    expect(await H.als("chefin", "select public.zwilling_ueberwachung_stand() r")).toBe("55000");
  });
});

describe("③ ④ clé AN", () => {
  it("plus redit → nicht_mehr_gemeldet ; redit → rouvert sans fin ; le pouls même sans fait", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    await melden(H, "chefin", ["banc_r8"], [fakt("an1", "banc_r8"), fakt("an2", "banc_r8")]);
    expect(await melden(H, "chefin", ["banc_r8"], [fakt("an2", "banc_r8")])).toMatchObject({ geschlossen: 1 });
    expect(await zeile(H, "kompass:an1")).toEqual({ offen: false, ende: "nicht_mehr_gemeldet", zu: true });
    await melden(H, "chefin", ["banc_r8"], [fakt("an1", "banc_r8"), fakt("an2", "banc_r8")]);
    expect(await zeile(H, "kompass:an1")).toEqual({ offen: true, ende: null, zu: false });
    await melden(H, "chefin", ["banc_r8"], [fakt("an2", "banc_r8")]);
    await melden(H, "chefin", ["banc_r8_leer"], []);
    const puls = await H.q("select herkunft from public.zwilling_melde_puls order by herkunft");
    expect(puls.map((x) => x.herkunft)).toEqual(["banc_r8", "banc_r8_leer"]);
  });
  it("un événement fermé par une personne → geschlossen (pas « nicht mehr gemeldet »)", async () => {
    const H = helfer(W);
    const r = await H.als("einsatzleiter", "select public.zwilling_ereignis_melden('planaenderung', 'projekt', 'banc-r8', 'Banc R8', null) r");
    expect(await H.als("chefin", "select public.zwilling_fakt_schliessen($1) r", [r.id])).toMatchObject({ offen: false });
    expect((await zeile(H, r.id)).ende).toBe("geschlossen");
  });
  it("lecture : Geschäftsführung seule ; comptes distincts ; protégés exclus ; sans pg_cron : jobs null (« nicht gelesen »)", async () => {
    const H = helfer(W);
    await H.q("insert into public.zwilling_fakten (id, quelle, herkunft, titel, offen, geschlossen_am, ende, geschuetzt) values ('kompass:geheim', 'kompass', 'banc_r8', 'x', false, now(), 'nicht_mehr_gemeldet', true)");
    for (const k of ["einsatzleiter", "ma", "ohne"]) expect(await H.als(k, "select public.zwilling_ueberwachung_stand() r"), k).toBe("42501");
    const s = await H.als("chefin", "select public.zwilling_ueberwachung_stand() r");
    const g = s.quellen.find((x) => x.quelle === "kompass" && x.herkunft === "banc_r8");
    expect(g).toMatchObject({ offen: 1, nicht_mehr_gemeldet: 1, geschlossen: 0 });
    expect(g.zuletzt).toBeTruthy();
    const e = s.quellen.find((x) => x.quelle === "ereignis" && x.herkunft === "planaenderung");
    expect(e.geschlossen).toBeGreaterThanOrEqual(1);
    expect(s.quellen.find((x) => x.herkunft === "banc_r8_aus")).toMatchObject({ ohne_grund: 1, nicht_mehr_gemeldet: 0 });
    expect(s.jobs).toBe(null);
    expect(await H.als("chefin", "select count(*) r from public.zwilling_melde_puls")).toBe("42501");
  });
});

describe("⑤ l'inverse", () => {
  it("corps d'avant, colonne et pouls retirés, faits gardés", async () => {
    const H = helfer(W);
    const vorher = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    // garde md5 : un corps redéfini par-dessus → refus 55000, rien d'écrit
    await W.exec("begin");
    await W.exec("create or replace function public.zwilling_fakten_melden(p_quelle text, p_herkunft text[], p_fakten jsonb) returns jsonb language sql as $$ select '{}'::jsonb $$");
    await expect(W.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await W.exec("rollback");
    await W.exec(lies("supabase/rollback/20261223623000_zwilling_fakten_melden_auf_einmal_1223_inverse.sql"));   // SRV2-SCHNELL (23.12) posée par-dessus : son inverse d'abord
    await W.exec(INV);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(vorher);
    expect((await H.q("select count(*)::int n from information_schema.columns where table_name = 'zwilling_fakten' and column_name = 'ende'"))[0].n).toBe(0);
    expect((await H.q("select to_regclass('public.zwilling_melde_puls') r"))[0].r).toBe(null);
    expect((await H.q("select count(*)::int n from pg_trigger where tgname = 'zwilling_fakten_ende'"))[0].n).toBe(0);
    expect(await melden(H, "chefin", ["banc_r8"], [])).toMatchObject({ geschlossen: 1 });
    await W.exec(MIG);   // rejouable
    expect((await H.q("select count(*)::int n from information_schema.columns where table_name = 'zwilling_fakten' and column_name = 'ende'"))[0].n).toBe(1);
  });
});
