// ============================================================
//  NETZ 1a (28.11.2026) — 20261128900100_netz_ablauf_aufgabe_anker : L'ANCRE D'UNE ÉTAPE, SON AUFGABE.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). AVANT (corps de 20261128140000, rejoué par
//  l'inverse) puis APRÈS (la migration rejouée) :
//   ① avant : une étape avec `aufgabe_id` est refusée (22023 « kennt kein Feld ») ;
//   ② après : acceptée si l'Aufgabe existe, est de la MÊME fonction et n'est pas archivée ; gardée dans le modèle ;
//      refusée sinon (autre fonction, archivée, inconnue, kennung invalide) ; archivée admise pour ARCHIVER ;
//   ③ sans ancre : le modèle est écrit À L'OCTET comme avant (les 48 modèles posés ne changent pas) ;
//   ④ droits inchangés ; rejouable ; aucun DELETE.
//  Les 48 modèles du staging (fixtures/e1-ablaufvorlagen-staging.json). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261128900100_netz_ablauf_aufgabe_anker.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261128900100_netz_ablauf_aufgabe_anker_inverse.sql"), "utf8");
const FIX = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"), "utf8"));
const A_TANK = "11111111-1111-4111-8111-111111111111";
const A_ALT = "22222222-2222-4222-8222-222222222222";
const A_STEUER = "33333333-3333-4333-8333-333333333333";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schreiben = (m) => als("chefin", "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [JSON.stringify(m)]);
const modell = async (id) => (await q("select id, name, version, schritte from public.tagesbericht_ablaeufe where id = $1", [id]))[0];
const mitAnker = (m, nr, id) => ({ ...m, archiviert: false, schritte: m.schritte.map((s) => (s.nr === nr ? { ...s, aufgabe_id: id } : s)) });

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:modul":"an","tagesbericht:ablauf":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  for (const f of FIX.funktionen) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3)", [f.id, f.name, f.position]);
  for (const m of FIX.modelle) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3)", [m.id, m.name, JSON.stringify(m.schritte)]);
  await q(`insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab, archiviert_am) values
    ($1, 'tank_ln', 'Tankbelege bereitstellen', 1, '2026-08-01', null),
    ($2, 'tank_ln', 'Alte Aufgabe', 2, '2026-08-01', now()),
    ($3, 'steuer', 'Umsatzsteuer prüfen', 1, '2026-08-01', null)`, [A_TANK, A_ALT, A_STEUER]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ 1a · 20261128900100 — l'ancre d'une étape", () => {
  it("① AVANT (corps de 20261128140000) : une étape avec aufgabe_id est refusée", async () => {
    await db.exec(INV);
    const m = await modell("ust_bwa");
    expect(m.schritte[0].funktion_id).toBe("tank_ln");
    expect(await schreiben(mitAnker(m, 1, A_TANK))).toMatch(/^22023 .*kennt kein Feld/);
  });

  it("② APRÈS : l'Aufgabe de la même fonction est acceptée et gardée ; autre fonction, archivée, inconnue, kennung : refusés", async () => {
    await db.exec(MIG);
    const m = await modell("ust_bwa");
    const r = await schreiben(mitAnker(m, 1, A_TANK));
    expect(r).toMatchObject({ id: "ust_bwa", version: m.version + 1 });
    const n = await modell("ust_bwa");
    expect(n.schritte[0]).toEqual({ nr: 1, funktion_id: "tank_ln", titel: m.schritte[0].titel, frist_werktage: m.schritte[0].frist_werktage, aufgabe_id: A_TANK });
    expect(n.schritte[1]).not.toHaveProperty("aufgabe_id");
    expect(await schreiben(mitAnker(n, 1, A_STEUER))).toMatch(/^22023 .*Schritt 1 — Aufgabe unbekannt, archiviert oder einer anderen Funktion/);
    expect(await schreiben(mitAnker(n, 1, A_ALT))).toMatch(/^22023 .*Schritt 1 — Aufgabe unbekannt/);
    expect(await schreiben(mitAnker(n, 1, "44444444-4444-4444-8444-444444444444"))).toMatch(/^22023 .*Aufgabe unbekannt/);
    expect(await schreiben(mitAnker(n, 1, "kein-uuid"))).toMatch(/^22023 .*Aufgabe \(Kennung\)/);
    expect(await schreiben(mitAnker(n, 1, 42))).toMatch(/^22023 .*Aufgabe \(Kennung\)/);
    // archivée : admise seulement pour ARCHIVER le modèle
    const arch = await schreiben({ ...mitAnker(n, 1, A_ALT), archiviert: true });
    expect(arch).toMatchObject({ id: "ust_bwa", archiviert: true });
    await q("update public.tagesbericht_ablaeufe set archiviert_am = null where id = 'ust_bwa'");
  });

  it("③ sans ancre (ou ancre null) : le modèle s'écrit à l'octet comme avant ; un rejeu identique ne bouge rien", async () => {
    const m = await modell("eingangsrechnung");
    const avant = JSON.stringify(m.schritte);
    const r = await schreiben({ ...m, archiviert: false });
    expect(r).toMatchObject({ version: m.version });
    expect(JSON.stringify((await modell("eingangsrechnung")).schritte)).toBe(avant);
    const r2 = await schreiben({ ...m, archiviert: false, schritte: m.schritte.map((s) => ({ ...s, aufgabe_id: null })) });
    expect(r2).toMatchObject({ version: m.version });
    expect(JSON.stringify((await modell("eingangsrechnung")).schritte)).toBe(avant);
  });

  it("⑤ R2 : après l'inverse, la requête documentée trouve le modèle ancré ; sa réécriture et son archivage sont refusés ; son départ (lecture) reste", async () => {
    const leser = INV.match(/--\s+(select a\.id, a\.version from public\.tagesbericht_ablaeufe a)\s*\n--\s+(where exists[^\n]*;)/);
    expect(leser, "la requête de R2 dans l'inverse").not.toBeNull();
    const sql = `${leser[1]} ${leser[2]}`;
    expect((await q(sql)).map((x) => x.id)).toEqual(["ust_bwa"]);
    const vorher = (await modell("ust_bwa")).schritte[0].aufgabe_id;
    expect(vorher).toMatch(/^[0-9a-f-]{36}$/);
    await db.exec(INV);
    const m = await modell("ust_bwa");
    expect(await schreiben({ ...m, archiviert: false })).toMatch(/^22023 .*kennt kein Feld/);
    expect(await schreiben({ ...m, archiviert: true })).toMatch(/^22023 .*kennt kein Feld/);
    expect((await modell("ust_bwa")).schritte[0].aufgabe_id).toBe(vorher);   // aucune donnée touchée
    await db.exec(MIG);
  });

  it("④ droits inchangés ; rejouable ; aucun DELETE, aucune table", async () => {
    await db.exec(MIG);
    const sig = "tagesbericht_ablauf_schreiben(jsonb)";
    const r = (await q(`select has_function_privilege('authenticated', 'public.${sig}', 'execute') a,
      has_function_privilege('anon', 'public.${sig}', 'execute') n, has_function_privilege('service_role', 'public.${sig}', 'execute') s,
      (select prosecdef from pg_proc where oid = 'public.${sig}'::regprocedure) d,
      (select proconfig from pg_proc where oid = 'public.${sig}'::regprocedure) c`))[0];
    expect(r).toMatchObject({ a: true, n: false, s: true, d: true, c: ["search_path=\"\""] });
    const code = MIG.replace(/^--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|\bcreate\s+table\b|\bgrant\s+[a-z, ]+\s+on\s+table\b/i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
  });
});
