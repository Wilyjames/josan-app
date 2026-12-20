// ============================================================
//  TAGESBERICHT · AUDIT LOT B (28.11.2026) — une affectation EXISTANTE de la Geschäftsführung se clôt (20261128110000).
//  Monde de la matrice RLS (droits de PRODUCTION), toutes les migrations SAUF la nôtre, puis la nôtre. Données INVENTÉES,
//  comptes techniques seulement.
//   ① avant : la garde ⑥ de 20261127110000 voit l'upsert du Stamm comme un INSERT — clore (gueltig_bis) ou poser le rang
//      d'une affectation active de la GF → 22023 ; seul l'archivage passe (ROUGE sans le correctif)
//   ② après : clore / raccourcir / rang → ok (korrekturen gardent l'avant) ; toujours refusés : une affectation neuve,
//      la réactivation, l'élargissement (début plus tôt, rouverte, fin plus tard), le changement de rolle ;
//      archiver reste permis ; un compte Büro n'est pas touché
//   ③ le texte : droits (aucun EXECUTE), SECURITY DEFINER, search_path '' ; le déclencheur suit aussi les dates et la rolle
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261128110000_tagesbericht_zuordnung_ohne_gf_beenden.sql";
const NEIN = "22023 Zuordnung: die Geschäftsführung schreibt keinen Tagesbericht";
const U = (i) => `00000000-0000-4000-8000-0000b12811${String(i).padStart(2, "0")}`;
const GF = KONTEN.chefin.sub;
const BUERO = KONTEN.verwaltung.sub;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function stamm(ops) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.master.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    await db.query("select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
    await db.exec("commit");
    return "ok";
  } catch (e) {
    await db.exec("rollback");
    return `${e.code} ${e.message}`;
  }
}
const zeile = (id) => eins("select gueltig_ab::text ab, gueltig_bis::text bis, art, rang, archiviert_am is not null arch, korrekturen from public.tagesbericht_zuordnungen where id = $1", [id]);
// l'affectation de la GF, telle qu'elle existe d'avant (staging : posée avant 20261127110000)
const gfZ = (extra = {}) => ({ art: "zuordnung", id: U(1), profil_id: GF, funktion_id: "qm", rolle: "vertretung",
  gueltig_ab: "2026-11-01", gueltig_bis: null, archiviert: false, ...extra });

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
  [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" })]);
  expect(await stamm([
    { art: "funktion", id: "qm", name: "QM", position: 0 },
    { art: "zuordnung", id: U(2), profil_id: BUERO, funktion_id: "qm", rolle: "haupt", gueltig_ab: "2026-11-01" },
  ])).toBe("ok");
  await db.exec("set session_replication_role = replica");
  for (const [id, rang] of [[U(1), 2], [U(3), null]])
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values ($1, $2, 'qm', 'vertretung', '2026-11-01', $3)", [id, GF, rang]);
  await db.exec("set session_replication_role = origin");
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("ohne-gf-beenden · 20261128110000 — l'affectation existante de la GF se clôt", () => {
  it("① avant : clore ou poser le rang d'une affectation active de la GF → 22023 (seul l'archivage passait)", async () => {
    expect((await eins("select public.tagesbericht_schreibt($1) s", [GF])).s).toBe(false);
    expect(await stamm([gfZ({ gueltig_bis: "2026-11-27" })])).toBe(NEIN);
    expect(await stamm([gfZ({ rang: 3 })])).toBe(NEIN);
    expect((await zeile(U(1))).bis).toBe(null);
    expect(await stamm([gfZ({ id: U(3), archiviert: true })])).toBe("ok");
  });

  it("② après : clore, raccourcir, rang → ok ; neuve, réactivée, élargie, autre rolle → 22023 ; archiver ok ; Büro intact", async () => {
    await spielen(db, MIG);
    // clore à la veille (« Beenden ab Datum ») : la trace D0 garde l'avant
    expect(await stamm([gfZ({ gueltig_bis: "2026-11-27" })])).toBe("ok");
    let z = await zeile(U(1));
    expect(z.bis).toBe("2026-11-27");
    expect(z.korrekturen.map((k) => [k.feld, k.vorher])).toEqual([["gueltig_bis", null]]);
    // raccourcir encore, puis le rang
    expect(await stamm([gfZ({ gueltig_bis: "2026-11-20" })])).toBe("ok");
    expect(await stamm([gfZ({ gueltig_bis: "2026-11-20", rang: 4 })])).toBe("ok");
    z = await zeile(U(1));
    expect([z.bis, z.rang]).toEqual(["2026-11-20", 4]);
    // jamais élargie : rouverte, fin plus tard, début plus tôt ; ni une autre rolle
    expect(await stamm([gfZ({ gueltig_bis: null })])).toBe(NEIN);
    expect(await stamm([gfZ({ gueltig_bis: "2026-11-25" })])).toBe(NEIN);
    expect(await stamm([gfZ({ gueltig_ab: "2026-10-01", gueltig_bis: "2026-11-20" })])).toBe(NEIN);
    expect(await stamm([gfZ({ rolle: "haupt", gueltig_bis: "2026-11-20" })])).toBe(NEIN);
    z = await zeile(U(1));
    expect([z.ab, z.bis, z.art]).toEqual(["2026-11-01", "2026-11-20", "vertretung"]);
    // jamais neuve
    expect(await stamm([{ art: "zuordnung", id: U(4), profil_id: GF, funktion_id: "qm", rolle: "vertretung", gueltig_ab: "2026-11-28" }])).toBe(NEIN);
    expect(await eins("select id from public.tagesbericht_zuordnungen where id = $1", [U(4)])).toBeUndefined();
    // archivée : elle ne revient pas (ni telle quelle, ni raccourcie)
    expect(await stamm([gfZ({ id: U(3), archiviert: false })])).toBe(NEIN);
    expect(await stamm([gfZ({ id: U(3), gueltig_bis: "2026-11-10", archiviert: false })])).toBe(NEIN);
    expect((await zeile(U(3))).arch).toBe(true);
    // archiver reste permis
    expect(await stamm([gfZ({ gueltig_bis: "2026-11-20", archiviert: true })])).toBe("ok");
    expect((await zeile(U(1))).arch).toBe(true);
    // témoin : un compte Büro s'élargit et reçoit une affectation neuve comme avant
    expect(await stamm([{ art: "zuordnung", id: U(2), profil_id: BUERO, funktion_id: "qm", rolle: "haupt", gueltig_ab: "2026-10-01" }])).toBe("ok");
    expect(await stamm([{ art: "zuordnung", id: U(5), profil_id: BUERO, funktion_id: "qm", rolle: "vertretung", gueltig_ab: "2026-12-01" }])).toBe("ok");
  });

  it("③ le texte : aucun EXECUTE, SECURITY DEFINER, search_path '' ; déclencheur sur les dates et la rolle ; rejouable", async () => {
    const f = await eins("select p.proacl::text acl, p.prosecdef s, p.proconfig::text c from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_zuordnung_ohne_gf()')");
    expect(f.s).toBe(true);
    expect(f.c).toBe('{"search_path=\\"\\""}');
    expect(String(f.acl || "")).not.toMatch(/(^|,)(=|anon=|authenticated=)X/);
    const t = await eins("select pg_get_triggerdef(t.oid) d from pg_trigger t where t.tgname = 'tagesbericht_zuordnung_ohne_gf'");
    expect(t.d).toContain("BEFORE INSERT OR UPDATE OF archiviert_am, profil_id, gueltig_ab, gueltig_bis, art");
    await spielen(db, MIG);
    expect((await eins("select count(*)::int n from pg_trigger where tgname = 'tagesbericht_zuordnung_ohne_gf'")).n).toBe(1);
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect(sql).not.toMatch(/\bdelete\s+from\b|\bcreate\s+table\b|\bgrant\b/i);
  });
});
