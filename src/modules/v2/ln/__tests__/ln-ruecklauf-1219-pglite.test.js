// ============================================================
//  K-LN-RUECKLAUF (compte 3, 19.12.2026) — 20261219693000_v2_ln_ruecklauf sur l'arbre ENTIER des migrations (PGlite). ÉCRITE SEULEMENT.
//   ① le fichier : additif (aucune table, aucune donnée), SECURITY INVOKER pour la lecture, aucune paie, aucun identifiant rendu ;
//   ② clé AUS : 55000 ; clé AN : par pièce le jour de la Schicht, l'état, la version, les dates — rien d'autre ;
//   ③ droits EXISTANTS de leistungsnachweise : Geschäftsführung (ln.select) voit tout ; un compte sans ln.select ni pièce
//      à lui : liste vide ; anon : refusé ;
//   ④ de la lecture au calcul (ruecklauf.js) : semaine de prestation et délai médian sur les vraies lignes ;
//   ⑤ l'inverse retire les deux fonctions ; rejouable.
//  Les LN sont les pièces de prestation (Leistungsnachweise), PAS la paie. DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
import { lnRuecklauf, LN_RUECKLAUF_SCHALTER } from "../ruecklauf.js";

const J = (x) => JSON.stringify(x);
const MIGRATION_PAIE = /(^|\/)supabase\/(migrations|rollback)\/[^/]*lohn[^/]*$/i;
const lies = (f) => { if (PAIE_NAME.test(f) || MIGRATION_PAIE.test(f) || /lohn/i.test(f)) throw new Error(`paie : ${f} n'est jamais lu`); return fs.readFileSync(path.join(process.cwd(), f), "utf8"); };
const MIG = lies("supabase/migrations/20261219693000_v2_ln_ruecklauf.sql");
const INV = lies("supabase/rollback/20261219693000_v2_ln_ruecklauf_inverse.sql");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
  on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert]);
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "anon") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]); await db.exec("set local role anon"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const LESEN = "select public.v2_ln_ruecklauf_lesen('2026-11-01'::date) r";
// 4 pièces inventées : jour de la Schicht, état, version, reçue le (instant), demandée le
const STUECKE = [
  ["2026-11-30", "akzeptiert", 1, "2026-12-03T09:00:00Z"],   // reçue 3 jours après
  ["2026-12-01", "eingereicht", 1, "2026-12-08T22:30:00Z"],  // 23:30 à Berlin, le 08.12 : 7 jours
  ["2026-12-02", "angefordert", 1, null],                     // pas reçue
  ["2026-12-03", "eingereicht", 2, "2026-12-20T08:00:00Z"],  // corrigée : hors médiane
];

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");   // données de banc posées sans déclencheurs métier
  const bau = (await q("insert into public.baustellen (name) values ('Baustelle LN erfunden') returning id"))[0].id;
  let i = 0;
  for (const [tag, status, version, ein] of STUECKE) {
    const s = (await q(`insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ($1, $2::date, '06:00', '14:00', $3) returning id`, [bau, tag, `kln-${i++}`]))[0].id;
    await q(`insert into public.leistungsnachweise (baustelle_id, schicht_id, status, version, angefordert_am, eingereicht_am)
             values ($1, $2, $3::public.ln_status, $4, ($5::date)::timestamptz, $6::timestamptz)`, [bau, s, status, version, tag, ein]);
  }
  await db.exec("set session_replication_role = origin");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("① le fichier", () => {
  it("additif, lecture SECURITY INVOKER, aucun identifiant rendu, aucune paie ; contre-épreuve de lies()", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(create table|alter table|insert into|update public\.|delete from|drop |truncate)\b/i);
    expect(code).toMatch(/v2_ln_ruecklauf_lesen\(p_seit date default null\)\s*returns jsonb language plpgsql stable security invoker/);
    expect(code).not.toMatch(/lohn|gehalt|stundensatz|betrag/i);
    const felder = [...code.matchAll(/jsonb_build_object\(([^;]*?)\)/g)].map((m) => m[1]).join(" ");
    expect(felder).not.toMatch(/'(id|schicht_id|baustelle_id|sakra_mitarbeiter_id|datei_id|geprueft_von|created_by)'/);
    expect(code).toContain(`'${LN_RUECKLAUF_SCHALTER}'`);
    for (const p of ["src/lib/woche.js", "src/modules/lohn/x.js", "supabase/migrations/20261030310000_r354_buero_zeilen_lohn.sql"]) expect(() => lies(p), p).toThrow(/paie/);
  });
});

describe("② ③ clé, contenu, droits existants", () => {
  it("clé AUS : 55000 (aussi « aus », « AUS ») ; anon refusé", async () => {
    for (const v of [null, "aus", "AUS", ""]) {
      if (v != null) await schalter(LN_RUECKLAUF_SCHALTER, v);
      expect(await als("chefin", LESEN), String(v)).toBe("55000");
    }
    expect(await als("anon", LESEN)).toBe("42501");
  });
  it("clé AN : Geschäftsführung (ln.select) lit les 4 pièces, champs permis seulement ; sans ln.select ni pièce : vide", async () => {
    await schalter(LN_RUECKLAUF_SCHALTER, "an");
    const r = await als("chefin", LESEN);
    expect(r.zeilen.map((z) => [z.tag, z.status, z.version])).toEqual(STUECKE.map(([t, s, v]) => [t, s, v]));
    for (const z of r.zeilen) expect(Object.keys(z).sort()).toEqual(["angefordert_am", "eingereicht_am", "status", "tag", "version"]);
    expect(J(r)).not.toMatch(/Baustelle LN|[0-9a-f]{8}-[0-9a-f]{4}-/);   // ni chantier ni identifiant
    expect((await als("ma", LESEN)).zeilen).toEqual([]);                  // Mitarbeiter sans pièce à lui : rien
    expect((await als("chefin", "select public.v2_ln_ruecklauf_lesen('2026-12-02'::date) r")).zeilen.map((z) => z.tag)).toEqual(["2026-12-02", "2026-12-03"]);
  });
});

describe("④ de la lecture au calcul", () => {
  it("semaine de prestation, réception à Berlin, médiane sur la première remise ; horizons", async () => {
    const r = await als("chefin", LESEN);
    const b = lnRuecklauf(r, { heute: "2026-12-19" });
    expect(b.wochen).toEqual(["KW 49/2026"]);
    expect(b.median).toBe(5);   // 3 et 7 jours (le 08.12 à Berlin)
    expect(b.offen).toBe(1); expect(b.korrigiert).toBe(1);
    expect(b.horizonte.find((h) => h.horizont === 7)).toMatchObject({ bewertbar: 3, drin: 2 });
  });
});

describe("⑤ l'inverse", () => {
  it("retire les deux fonctions, touche aucune donnée ; rejouable", async () => {
    const n = (await q("select count(*)::int n from public.leistungsnachweise"))[0].n;
    await db.exec(INV);
    for (const f of ["public.v2_ln_ruecklauf_lesen(date)", "public.v2_ln_ruecklauf_an()"]) expect((await q("select to_regprocedure($1) r", [f]))[0].r, f).toBe(null);
    expect((await q("select count(*)::int n from public.leistungsnachweise"))[0].n).toBe(n);
    await db.exec(INV); await db.exec(MIG);
    expect((await als("chefin", LESEN)).zeilen.length).toBe(4);
  });
});
