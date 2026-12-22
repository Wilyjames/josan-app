// ============================================================
//  K-R8 (compte 3, 19.12.2026) — 20261219691900_v2_ueberwachung_server sur l'arbre ENTIER des migrations (PGlite). ÉCRITE SEULEMENT.
//   ① le fichier : additif, aucune porte existante redéfinie, RLS, job pg_cron = SERVER_JOBS_1219, limite = GRENZE_MINUTEN, aucune paie ;
//   ② clé serveur AUS (ou concept:v2_ueberwachung_1218 AUS, pouls non écrit) : le job dit {aus:true}, rien écrit ; la lecture 55000 ;
//   ③ clé AN, AUCUN CLIENT (commande du job telle qu'écrite, sans claims) : un groupe muet > 120 min → une période « nicht überwacht » ;
//      2ᵉ passage : aucun doublon ; ses faits restent OFFEN, `ende` jamais écrit (≠ nicht_mehr_gemeldet, ≠ geschlossen) ;
//      un navigateur revient → la période se ferme au retour du pouls ; relecture et 3ᵉ passage : aucun doublon ;
//   ④ lecture : Geschäftsführung seule ; faits protégés exclus du compte ; table et gardien fermés aux clients ;
//   ⑤ l'inverse retire tout ce qui a été ajouté, garde faits et pouls ; rejouable.
//  DONNÉES INVENTÉES (comptes de banc _welt.js). Aucune paie lue (PAIE_NAME + nom de migration, avant lecture).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../../__tests__/m2-s-droits/_welt.js";
const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)
import { SERVER_JOBS_1219, SERVER_JOBS_1222, GRENZE_MINUTEN } from "../server1219.js";

const J = (x) => JSON.stringify(x);
const MIGRATION_PAIE = /(^|\/)supabase\/(migrations|rollback)\/[^/]*lohn[^/]*$/i;
const lies = (f) => { if (PAIE_NAME.test(f) || MIGRATION_PAIE.test(f)) throw new Error(`paie : ${f} n'est jamais lu`); return fs.readFileSync(path.join(process.cwd(), f), "utf8"); };
const MIG = lies("supabase/migrations/20261219691900_v2_ueberwachung_server.sql");
const INV = lies("supabase/rollback/20261219691900_v2_ueberwachung_server_inverse.sql");
const CLE = "concept:v2_ueberwachung_server_1219";
const R8 = "concept:v2_ueberwachung_1218";
const ZUSTAND = "zwilling:ein_zustand_1213";
const JOB = /cron\.schedule\('v2-ueberwachung-waechter', '([^']+)', \$c\$([\s\S]*?)\$c\$\)/.exec(MIG);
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
  /** Un passage de pg_cron : la commande du job TELLE QU'ÉCRITE, sans aucun client (aucune claim, rôle propriétaire). */
  const cron = async () => {
    await db.exec("begin");
    try {
      const claims = (await q("select coalesce(current_setting('request.jwt.claims', true), '') c"))[0].c;
      const r = (await q(JOB[2]))[0];
      await db.exec("commit");
      return { claims, r: Object.values(r)[0] };
    } catch (e) { await db.exec("rollback"); throw e; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, cron, schalter, ohne };
};
const melden = (H, herkunft, fakten) => H.als("chefin", "select public.zwilling_fakten_melden('kompass', $1::text[], $2::jsonb) r", [herkunft, J(fakten)]);
const fakt = (id, herkunft) => ({ id, herkunft, regel: herkunft, titel: `Banc ${id}`, schwere: "info" });
const altern = (H, herkunft, min) => H.q("update public.zwilling_melde_puls set zuletzt = now() - make_interval(mins => $2) where herkunft = $1", [herkunft, min]);
const luecken = (H) => H.q("select herkunft, seit, bis from public.zwilling_ueberwachung_luecke order by id");

beforeAll(async () => {
  W = await weltAufbauen();
  await helfer(W).schalter({ [ZUSTAND]: "an", "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", [R8]: "an" });
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif : aucune porte existante redéfinie, aucune suppression, RLS ; job = SERVER_JOBS_1219 ; limite = GRENZE_MINUTEN ; aucune paie", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]).sort())
      .toEqual(["v2_ueberwachung_server_an", "zwilling_ueberwachung_luecken_lesen", "zwilling_ueberwachung_waechter"]);
    expect(code).not.toMatch(/\b(delete\s+from|drop\s+(table|column|function|policy|trigger)|truncate|alter\s+table\s+public\.zwilling_fakten)\b/i);
    expect(code).not.toMatch(/update public\.zwilling_fakten|\bende\s*=/i);   // le gardien ne ferme aucun fait
    expect(code).toContain("alter table public.zwilling_ueberwachung_luecke enable row level security");
    expect(code).not.toMatch(/lohn|gehalt|stundensatz/i);
    expect(JOB && JOB[1]).toBe("*/15 * * * *");
    expect([...code.matchAll(/cron\.schedule\('([^']+)'/g)].map((m) => m[1])).toEqual(SERVER_JOBS_1219.filter((n) => !SERVER_JOBS_1222.includes(n)));
    expect([...code.matchAll(/interval '(\d+) minutes'/g)].map((m) => Number(m[1]))).toEqual([GRENZE_MINUTEN]);
    expect([...code.matchAll(/'grenze_minuten', (\d+)/g)].map((m) => Number(m[1]))).toEqual([GRENZE_MINUTEN, GRENZE_MINUTEN]);
  });
  it("contre-épreuve paie : lies() refuse un chemin de paie AVANT lecture", () => {
    for (const p of ["src/lib/woche.js", "src/modules/lohn/x.js", "supabase/rollback/20261113433000_ld7_lohnfreigabe_brutto_recht_inverse.sql"]) expect(() => lies(p), p).toThrow(/paie/);
  });
});

describe("② clé AUS", () => {
  it("clé serveur absente : le job (sans client) dit {aus:true}, rien écrit ; lecture 55000", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    await melden(H, ["banc_k8_aus"], [fakt("k8aus", "banc_k8_aus")]);
    await altern(H, "banc_k8_aus", 600);
    expect((await H.cron()).r).toEqual({ aus: true });
    for (const v of ["aus", "AUS", "", "true"]) { await H.schalter({ [CLE]: v }); expect((await H.cron()).r, v).toEqual({ aus: true }); }
    expect(await luecken(H)).toEqual([]);
    expect(await H.als("chefin", "select public.zwilling_ueberwachung_luecken_lesen() r")).toBe("55000");
  });
  it("clé serveur AN mais concept:v2_ueberwachung_1218 AUS (pouls non tenu) : {aus:true}, rien écrit", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    await H.ohne(R8);
    expect((await H.cron()).r).toEqual({ aus: true });
    expect(await luecken(H)).toEqual([]);
    await H.schalter({ [R8]: "an" });
  });
});

describe("③ clé AN, aucun client", () => {
  it("groupe muet > 120 min → une période ; 2ᵉ passage sans doublon ; faits restés offen, ende jamais écrit ; groupe frais : rien", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an", [R8]: "an" });
    await melden(H, ["banc_k8"], [fakt("k8a", "banc_k8"), fakt("k8b", "banc_k8")]);
    await melden(H, ["banc_k8_frisch"], [fakt("k8f", "banc_k8_frisch")]);
    await altern(H, "banc_k8", 180);
    await altern(H, "banc_k8_aus", 600);
    await altern(H, "banc_k8_frisch", 100);   // sous la limite
    const l1 = await H.cron();
    expect(l1.claims).toBe("");   // aucun client
    expect(l1.r).toEqual({ neu: 2, zurueck: 0, grenze_minuten: 120 });
    expect((await luecken(H)).map((x) => [x.herkunft, x.bis]).sort()).toEqual([["banc_k8", null], ["banc_k8_aus", null]]);
    expect((await H.cron()).r).toMatchObject({ neu: 0, zurueck: 0 });
    expect((await luecken(H)).length).toBe(2);
    const f = await H.q("select id, offen, ende, geschlossen_am from public.zwilling_fakten where id in ('kompass:k8a','kompass:k8b','kompass:k8aus') order by id");
    expect(f.map((x) => [x.id, x.offen, x.ende, x.geschlossen_am])).toEqual([["kompass:k8a", true, null, null], ["kompass:k8aus", true, null, null], ["kompass:k8b", true, null, null]]);
  });
  it("un navigateur revient : la période se ferme au retour du pouls ; relecture puis 3ᵉ passage : aucun doublon ; « nicht mehr gemeldet » reste distinct", async () => {
    const H = helfer(W);
    await melden(H, ["banc_k8"], [fakt("k8a", "banc_k8")]);   // k8b n'est plus redit : nicht_mehr_gemeldet (R8 1218), PAS par le gardien
    const puls = (await H.q("select zuletzt from public.zwilling_melde_puls where herkunft = 'banc_k8'"))[0].zuletzt;
    expect((await H.cron()).r).toMatchObject({ neu: 0, zurueck: 1 });
    const l = (await luecken(H)).find((x) => x.herkunft === "banc_k8");
    expect(new Date(l.bis).getTime()).toBe(new Date(puls).getTime());
    expect(new Date(l.bis).getTime()).toBeGreaterThan(new Date(l.seit).getTime());
    await melden(H, ["banc_k8"], [fakt("k8a", "banc_k8")]);
    expect((await H.cron()).r).toMatchObject({ neu: 0, zurueck: 0 });
    expect((await luecken(H)).filter((x) => x.herkunft === "banc_k8").length).toBe(1);
    const e = await H.q("select id, offen, ende from public.zwilling_fakten where id in ('kompass:k8a','kompass:k8b') order by id");
    expect(e).toEqual([{ id: "kompass:k8a", offen: true, ende: null }, { id: "kompass:k8b", offen: false, ende: "nicht_mehr_gemeldet" }]);
  });
  it("muet à nouveau après le retour : une NOUVELLE période (l'ancienne reste fermée)", async () => {
    const H = helfer(W);
    await altern(H, "banc_k8", 200);
    expect((await H.cron()).r).toMatchObject({ neu: 1, zurueck: 0 });
    expect((await luecken(H)).filter((x) => x.herkunft === "banc_k8").map((x) => x.bis === null)).toEqual([false, true]);
  });
});

describe("④ lecture", () => {
  it("Geschäftsführung seule ; ouvertes d'abord ; faits protégés exclus du compte ; table et gardien fermés aux clients", async () => {
    const H = helfer(W);
    await H.q("insert into public.zwilling_fakten (id, quelle, herkunft, titel, offen, geschuetzt) values ('kompass:k8geheim', 'kompass', 'banc_k8', 'x', true, true)");
    for (const k of ["einsatzleiter", "ma", "ohne"]) expect(await H.als(k, "select public.zwilling_ueberwachung_luecken_lesen() r"), k).toBe("42501");
    const s = await H.als("chefin", "select public.zwilling_ueberwachung_luecken_lesen() r");
    expect(s.grenze_minuten).toBe(120);
    const k8 = s.luecken.filter((x) => x.herkunft === "banc_k8");
    expect(k8.map((x) => x.bis === null)).toEqual([true, false]);
    expect(k8[0].offen).toBe(1);   // k8a ouvert ; k8b nicht_mehr_gemeldet ; k8geheim protégé : exclu
    expect(s.luecken.find((x) => x.herkunft === "banc_k8_aus").offen).toBe(1);
    expect(await H.als("chefin", "select count(*) r from public.zwilling_ueberwachung_luecke")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_ueberwachung_waechter(now()) r")).toBe("42501");
  });
});

describe("⑤ l'inverse", () => {
  it("retire table, fonctions, lecteur de clé ; garde faits et pouls ; rejouable", async () => {
    const H = helfer(W);
    const fakten = (await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n;
    const puls = (await H.q("select count(*)::int n from public.zwilling_melde_puls"))[0].n;
    await W.exec(INV);
    expect((await H.q("select to_regclass('public.zwilling_ueberwachung_luecke') r"))[0].r).toBe(null);
    for (const f of ["public.zwilling_ueberwachung_waechter(timestamptz)", "public.zwilling_ueberwachung_luecken_lesen()", "public.v2_ueberwachung_server_an()"])
      expect((await H.q("select to_regprocedure($1) r", [f]))[0].r, f).toBe(null);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten"))[0].n).toBe(fakten);
    expect((await H.q("select count(*)::int n from public.zwilling_melde_puls"))[0].n).toBe(puls);
    expect(await H.als("chefin", "select public.zwilling_ueberwachung_stand() r")).toMatchObject({ quellen: expect.any(Array) });   // R8 1218 intacte
    await W.exec(INV);   // l'inverse est rejouable
    await W.exec(MIG);   // la migration aussi
    expect((await H.cron()).r).toMatchObject({ neu: 2, zurueck: 0 });   // périodes recalculées depuis le pouls gardé (banc_k8, banc_k8_aus) ; banc_k8_frisch sous la limite
  });
});
