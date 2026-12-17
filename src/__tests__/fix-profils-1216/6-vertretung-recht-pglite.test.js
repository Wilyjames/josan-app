// ============================================================
//  FIX-PROFILS LOT 6 (REPRISE C7, 17.12.2026) — 20261217200500_fix_vertretung_recht sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (comptes de banc _welt.js). B2 : le suppléant reçoit l'étape ET le droit de la faire,
//  borné au jour d'absence et aux droits du profil remplacé, tracé.
//   ① clé AUS : rollen_von rend, pour chaque compte, ce que rend le corps d'avant (inverse) — et rien n'est accordé ;
//   ② clé AN : profil absent → la Vertretung reçoit les rôles du remplacé pour CE jour seulement ; jamais lohn ni master ;
//      rejouable ; meine_vertretung_rechte le dit ; retrait par la Leitung (la ligne reste) ;
//   ③ inverse : rollen_von d'avant, fonctions retirées, journal conservé.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIG = fs.readFileSync("supabase/migrations/20261217200500_fix_vertretung_recht.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217200500_fix_vertretung_recht_inverse.sql", "utf8");
const CLE = "fix:vertretung_recht_1217";
let W, HEUTE;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const rollen = async (k) => (await q("select public.rollen_von($1) r", [KONTEN[k].sub]))[0].r;
async function bild() {
  const out = {};
  for (const k of Object.keys(KONTEN)) out[k] = await rollen(k);
  return out;
}
async function als(k, sql, p) {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = await q(sql, p);
    await W.exec("commit");
    return { r };
  } catch (e) { await W.exec("rollback"); return { code: e.code }; }
}

beforeAll(async () => {
  W = await weltAufbauen();
  [{ d: HEUTE }] = await q("select ((now() at time zone 'Europe/Berlin')::date)::text d");
  // kraftstoff absent aujourd'hui (fenêtre), fuhrpark le remplace ; lohn absent aussi, remplacé par verwaltung (jamais accordé)
  for (const k of ["kraftstoff", "lohn"]) {
    await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2::date, $2::date, 'leitung')", [KONTEN[k].sub, HEUTE]);
  }
  await q("insert into public.zwilling_vertretung (profil, vertretung) values ('kraftstoff', 'fuhrpark'), ('lohn', 'verwaltung') on conflict (profil) do update set vertretung = excluded.vertretung");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("fix:vertretung_recht_1217", () => {
  let hier;
  it("① clé AUS : rollen_von = le corps d'avant, rien n'est accordé", async () => {
    await ohne(CLE);
    hier = await bild();
    await W.exec(INV);
    expect(await bild()).toEqual(hier);
    await W.exec(MIG);
    expect(await bild()).toEqual(hier);
    expect((await q("select public.zwilling_vertretung_rechte_erteilen($1::date) r", [HEUTE]))[0].r.erteilt).toBe(0);
    expect((await q("select count(*)::int n from public.zwilling_vertretung_recht"))[0].n).toBe(0);
    expect((await als("fuhrpark", "select public.meine_vertretung_rechte() r")).r[0].r).toEqual([]);
    await q("insert into public.zwilling_vertretung_recht (konto, profil, von, bis, grund) values ($1, 'kraftstoff', $2::date, $2::date, 'Banc')", [KONTEN.fuhrpark.sub, HEUTE]);
    expect(await bild(), "une ligne sans la clé ne donne rien").toEqual(hier);
    await q("update public.zwilling_vertretung_recht set entzogen_am = now(), entzug_grund = 'Banc'");
  });

  it("② clé AN : le jour d'absence seulement, les droits du remplacé, jamais lohn ni master, rejouable, retirable", async () => {
    await schalter({ [CLE]: "an" });
    expect(hier.fuhrpark).not.toContain("kraftstoff");
    const r = (await q("select public.zwilling_vertretung_rechte_erteilen($1::date) r", [HEUTE]))[0].r;
    expect(r.erteilt).toBe(1);
    expect((await q("select public.zwilling_vertretung_rechte_erteilen($1::date) r", [HEUTE]))[0].r.erteilt).toBe(0);
    const f = await rollen("fuhrpark");
    expect(f).toContain("kraftstoff");
    expect(f).toContain("fuhrpark");
    expect(await rollen("verwaltung")).toEqual(hier.verwaltung);        // lohn n'est jamais prêté
    for (const k of Object.keys(KONTEN)) if (k !== "fuhrpark") expect(await rollen(k), k).toEqual(hier[k]);
    expect((await als("fuhrpark", "select public.meine_vertretung_rechte() r")).r[0].r).toEqual([{ profil: "kraftstoff", bis: HEUTE }]);
    // demain : plus rien
    expect((await q("select count(*)::int n from public.zwilling_vertretung_recht where entzogen_am is null and bis > $1::date", [HEUTE]))[0].n).toBe(0);
    await q("update public.zwilling_vertretung_recht set von = von - 1, bis = bis - 1 where entzogen_am is null");
    expect(await rollen("fuhrpark")).toEqual(hier.fuhrpark);
    await q("update public.zwilling_vertretung_recht set von = von + 1, bis = bis + 1 where entzogen_am is null");
    // aucune écriture directe par le client
    expect((await als("fuhrpark", "select * from public.zwilling_vertretung_recht")).code).toBe("42501");
    expect((await als("fuhrpark", "select public.zwilling_vertretung_rechte_erteilen()")).code).toBe("42501");
    // retrait : seulement la Leitung ; la ligne reste
    const [{ id }] = await q("select id from public.zwilling_vertretung_recht where entzogen_am is null");
    expect((await als("fuhrpark", "select public.zwilling_vertretung_recht_entziehen($1, 'x')", [id])).code).toBe("42501");
    expect((await als("chefin", "select public.zwilling_vertretung_recht_entziehen($1, 'Titular zurück') r", [id])).r[0].r.entzogen).toBe(true);
    expect(await rollen("fuhrpark")).toEqual(hier.fuhrpark);
    expect((await q("select count(*)::int n from public.zwilling_vertretung_recht"))[0].n).toBe(2);
  });

  it("③ inverse : rollen_von d'avant, fonctions retirées, journal conservé", async () => {
    await W.exec(INV);
    expect(await bild()).toEqual(hier);
    const fn = await q(`select proname from pg_proc where pronamespace = 'public'::regnamespace and proname in
      ('fix_vertretung_recht_1217_an','zwilling_vertretung_rechte_erteilen','meine_vertretung_rechte','zwilling_vertretung_recht_entziehen','fix_vertretung_rollen_dazu')`);
    expect(fn).toEqual([]);
    expect((await q("select count(*)::int n from public.zwilling_vertretung_recht"))[0].n).toBe(2);
    await W.exec(MIG);
  });
});
