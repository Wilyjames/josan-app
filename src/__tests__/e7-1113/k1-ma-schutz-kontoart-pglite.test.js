// ============================================================
//  13.11.2026 · train 39 · E7 · 20261113433010 (K1-MA-SCHUTZ, QCM S1 + S1.b du
//  propriétaire) : la session MA tient au type de compte, la colonne
//  « Mitarbeiter » des droits est verrouillée — SEULEMENT sous
//  read_from["ma:schutz_kontoart"] = "an". AUS = la prod d'aujourd'hui
//  (20261103120000, 20261028030000). Monde de la matrice RLS (droits de
//  PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = path.join(process.cwd(), "supabase", "migrations", "20261113433010_e7_k1_ma_schutz_kontoart.sql");
const CLE = "ma:schutz_kontoart";
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [CLE]: "an" })])
  : db.query("update public.app_config set value = value - $1 where key = 'read_from'", [CLE]);
/** app_state_ma_sitzung() telle que les gardes l'appellent (security definer, claims de la session). */
async function sitzung(wer) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    return (await db.query("select public.app_state_ma_sitzung() s")).rows[0].s;
  } finally { await db.exec("rollback"); }
}
async function essai(wer, sql, params = []) {
  await db.exec("begin");
  try {
    const claims = wer === "anon" ? { role: "anon" } : { sub: KONTEN[wer].sub, role: "authenticated" };
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.exec(wer === "anon" ? "set local role anon" : "set local role authenticated");
    await db.query(sql, params);
    return "ok";
  } catch (e) { return e.code || String(e.message || e); } finally { await db.exec("rollback"); }
}
const setzen = (wer, rolle, recht, an) => essai(wer, "select public.rechte_setzen($1::jsonb)", [JSON.stringify([{ rolle, recht, an }])]);
let FREMD, EIGEN;
const MA_ZEILE = () => db.query("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', $1) on conflict do nothing", [FREMD]);
const MA_ZEILE_WEG = () => db.query("delete from public.role_permissions where rolle = 'mitarbeiter' and permission = $1", [FREMD]);
const M = {};
async function messen() {
  const o = { ohneZeile: {}, mitZeile: {} };
  for (const w of ["ma", "ma2", "chefin", "teamleiter", "lohn"]) o.ohneZeile[w] = await sitzung(w);
  await MA_ZEILE();
  for (const w of ["ma", "ma2", "chefin", "teamleiter", "lohn"]) o.mitZeile[w] = await sitzung(w);
  await MA_ZEILE_WEG();
  o.setzenFremd = await setzen("master", "mitarbeiter", FREMD, true);
  o.setzenEigen = await setzen("master", "mitarbeiter", EIGEN, true);
  o.setzenDispo = await setzen("master", "lohn", FREMD, true);
  return o;
}

beforeAll(async () => {
  db = await weltAufbauen();
  // un droit que le catalogue ne prévoit PAS pour le Mitarbeiter, et un qu'il prévoit (Sakra & co.)
  FREMD = (await db.query("select recht from public.rechte_katalog where not ('mitarbeiter' = any (coalesce(standard, '{}'))) and recht like 'ansicht.%' and recht <> 'rechte.write' order by recht limit 1")).rows[0].recht;
  EIGEN = (await db.query("select recht from public.rechte_katalog where 'mitarbeiter' = any (coalesce(standard, '{}')) order by recht limit 1")).rows[0]?.recht;
  // le compte Dispo « marqué » : un profil Dispo qui porte aussi un mitarbeiter_id
  await db.query("update public.profiles set mitarbeiter_id = 'tl-marke' where id = $1", [KONTEN.teamleiter.sub]);
  await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));   // pose x2 (la 1re vient de la liste des migrations)
  M.aus = await messen();
  await schalter(true); M.an = await messen();
  await schalter(false); M.zurueck = await messen();
}, 600000);

describe("E7 433010 · K1-MA-SCHUTZ : type de compte et colonne Mitarbeiter, sous AUS", () => {
  it("le catalogue donne un droit « étranger » et un droit « Mitarbeiter »", () => { expect(FREMD).toBeTruthy(); expect(EIGEN).toBeTruthy(); });
  it("AUS : la prod d'aujourd'hui — une ligne rolle = mitarbeiter éteint la session MA (le défaut) ; master donne n'importe quel droit à la colonne", () => {
    expect(M.aus.ohneZeile).toEqual({ ma: true, ma2: true, chefin: false, teamleiter: false, lohn: false });
    expect(M.aus.mitZeile).toEqual({ ma: false, ma2: false, chefin: false, teamleiter: false, lohn: false });
    expect(M.aus).toMatchObject({ setzenFremd: "ok", setzenEigen: "ok", setzenDispo: "ok" });
  });
  it("AN : le compte Mitarbeiter reste une session MA même avec une ligne ; les comptes Dispo (dont le compte marqué) restent Dispo", () => {
    expect(M.an.ohneZeile).toEqual({ ma: true, ma2: true, chefin: false, teamleiter: false, lohn: false });
    expect(M.an.mitZeile).toEqual({ ma: true, ma2: true, chefin: false, teamleiter: false, lohn: false });
  });
  it("AN : la colonne Mitarbeiter refuse un droit non prévu (42501) et garde les droits prévus ; les autres colonnes ne changent pas", () => {
    expect(M.an).toMatchObject({ setzenFremd: "42501", setzenEigen: "ok", setzenDispo: "ok" });
  });
  it("retour AUS : exactement la mesure AUS", () => { expect(M.zurueck).toEqual(M.aus); });
  it("droits des fonctions inchangés : ma_sitzung fermée ; rechte_setzen fermée à anon (42501)", async () => {
    const r = (await db.query(`select has_function_privilege('anon', 'public.app_state_ma_sitzung()', 'execute') a,
      has_function_privilege('authenticated', 'public.app_state_ma_sitzung()', 'execute') b,
      has_function_privilege('anon', 'public.rechte_setzen(jsonb)', 'execute') c,
      has_function_privilege('authenticated', 'public.rechte_setzen(jsonb)', 'execute') d`)).rows[0];
    expect(r).toEqual({ a: false, b: false, c: false, d: true });
    expect(await setzen("anon", "mitarbeiter", "ansicht.plan", true)).toBe("42501");
  });
});
