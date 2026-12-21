// ============================================================
//  11.11.2026 · REVUE papierkorb (M1.r27) — PK-13, lenteur de la lecture.
//  (20261111419120_papierkorb_lesen_einmal_je_abfrage.sql)
//
//  La policy `papierkorb_lesen` appelait papierkorb_darf_lesen(domaene) —
//  SECURITY DEFINER, jamais inlinée — À CHAQUE LIGNE (1 à 3 authorize()).
//  Mesure PGlite, 4000 lignes, médiane de 5 : verwaltung 200 lignes
//  105,7 → 2,1 ms ; administrateur 4000 lignes 301 → 21,8 ms.
//   ① le plan évalue les droits UNE fois (InitPlan), la policy n'appelle plus
//     la fonction par ligne ;
//   ② la règle n'a pas bougé : pour les 16 rôles et les 12 domaines, la ligne
//     se lit exactement quand papierkorb_darf_lesen(domaene) le dit.
//  ROUGE SANS LE FIX : PK13_OHNE=1 (la base sans la migration) → ① rouge, ② vert.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261111419120_papierkorb_lesen_einmal_je_abfrage.sql";
const OHNE = globalThis.process.env.PK13_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000d13${String(i).padStart(2, "0")}`;
let db, DOMAENEN;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, f) {
  const i = ROLLEN.indexOf(rolle);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid(i), user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await f(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = await r32Base({ ohne: [MIGRATION] });
  if (!OHNE) await db.exec(__anwenden(() => readFileSync(path.join(globalThis.process.cwd(), "supabase", "migrations", MIGRATION), "utf8")));
  const def = (await q("select pg_get_constraintdef(oid) d from pg_constraint where conname = 'papierkorb_domaene'"))[0].d;
  DOMAENEN = [...def.matchAll(/'([a-z_]+)'::text/g)].map((m) => m[1]);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.pk13@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.pk13@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await db.exec("alter table public.papierkorb disable trigger user");
  await db.query(`insert into public.papierkorb (domaene, schluessel, eintrag_id, daten, daten_text, quelle, entfernt_am)
    select d, 'state:pk13:' || d || ':' || i, 'e' || i, jsonb_build_object('titel', 'T' || i), '{}', 'loeschgeste', now() - i * interval '1 minute'
    from unnest($1::text[]) d, generate_series(1, 30) i`, [DOMAENEN]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① les droits se lisent une fois par requête", () => {
  it("la policy n'appelle plus papierkorb_darf_lesen par ligne ; le plan porte des InitPlan", async () => {
    const qual = (await q("select qual from pg_policies where tablename = 'papierkorb' and policyname = 'papierkorb_lesen'"))[0].qual;
    expect(qual).not.toMatch(/papierkorb_darf_lesen\(/);
    const plan = await als("verwaltung", async () => (await q("explain select id from public.papierkorb order by entfernt_am desc, id limit 200")).map((r) => r["QUERY PLAN"]).join("\n"));
    expect(plan).toMatch(/InitPlan/);
    expect(plan).not.toMatch(/papierkorb_darf_lesen/);
  });
});

describe("② la règle n'a pas bougé (16 rôles × chaque domaine)", () => {
  it("une ligne se lit exactement quand papierkorb_darf_lesen(domaene) le dit", async () => {
    expect(DOMAENEN.length).toBeGreaterThanOrEqual(12);
    const abweichung = [];
    let leser = 0;
    for (const r of ROLLEN) {
      await als(r, async () => {
        const sieht = Object.fromEntries((await q("select domaene, count(*)::int n from public.papierkorb where schluessel like 'state:pk13:%' group by 1")).map((x) => [x.domaene, x.n]));
        for (const d of DOMAENEN) {
          const darf = (await q("select public.papierkorb_darf_lesen($1) d", [d]))[0].d;
          const n = sieht[d] || 0;
          if (darf) leser++;
          if (n !== (darf ? 30 : 0)) abweichung.push(`${r} / ${d} : darf ${darf}, sieht ${n}`);
        }
      });
    }
    expect(abweichung).toEqual([]);
    expect(leser, "au moins un rôle lit (sinon le banc ne prouve rien)").toBeGreaterThan(0);
  });
});
