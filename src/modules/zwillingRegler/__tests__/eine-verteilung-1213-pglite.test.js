// ============================================================
//  Z1 · HF4 (13.12.2026) — 20261213690000_zwilling_eine_verteilung, clé zwilling:eine_verteilung_1213, sur l'arbre ENTIER
//  des migrations (PGlite). Contre-audit Mission Z1, lignes 181-182 : la règle de distribution est LUE (zwilling_verteil_profile),
//  plus refaite dans le navigateur.
//   ① clé AUS : zwilling_katalog_stand() rend la sortie de son corps d'hier (030000), à l'octet (hors l'horodatage gelesen_am)
//   ② clé AN : `meine` = zwilling_verteil_profile(moi), pour chaque compte du bureau ; le reste de la sortie inchangé
//   ③ clé AN + fix:nur_hauptprofil_1213 : un compte choisi par la propriétaire comme Träger d'un autre profil le reçoit dans
//      `meine` — exactement ce que rend la règle du serveur
//   ④ garde HF2 : le SQL neuf ne lit ni `droles`, ni `.drole`, ni zwilling_hp_hauptprofil, ni zwilling_konto_profile
//   ⑤ inverse : le corps d'hier, l'interrupteur retiré
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213690000_zwilling_eine_verteilung.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const KAT = "zwilling:katalog_verteilung_1213";
const CLE = "zwilling:eine_verteilung_1213";
const HP = "fix:nur_hauptprofil_1213";
const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material",
  "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"].filter((k) => KONTEN[k]);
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
const ohneZeit = (r) => { const { gelesen_am: _z, ...rest } = r; return rest; };
const regel = async (H, k) => (await H.q("select to_jsonb(public.zwilling_verteil_profile($1)) r", [KONTEN[k].sub]))[0].r;

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("zwilling:eine_verteilung_1213 — la règle de distribution lue, plus refaite", () => {
  it("① clé AUS : la sortie du corps d'hier (030000), à l'octet, pour chaque compte du bureau", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an" });
    await H.ohne(CLE);
    const jetzt = {};
    for (const k of BUERO) jetzt[k] = await H.als(k, "select public.zwilling_katalog_stand() r");
    expect(Object.keys(jetzt.chefin).sort()).toEqual(["gelesen_am", "vertreten", "zeilen"]);
    // le corps d'hier, posé dans une transaction qu'on annule
    await W.exec("begin");
    await W.exec(INV.replace(/drop function[^;]*;/g, ""));
    const hier = {};
    for (const k of BUERO) {
      await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      hier[k] = (await W.query("select public.zwilling_katalog_stand() r")).rows[0].r;
      await W.exec("reset role");
    }
    await W.exec("rollback");
    for (const k of BUERO) expect(J(ohneZeit(jetzt[k])), k).toBe(J(ohneZeit(hier[k])));
  });

  it("② clé AN : `meine` = zwilling_verteil_profile(moi) ; le reste inchangé", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an" });
    await H.ohne(CLE);
    const aus = await H.als("verwaltung", "select public.zwilling_katalog_stand() r");
    await H.schalter({ [CLE]: "an" });
    for (const k of BUERO) {
      const r = await H.als(k, "select public.zwilling_katalog_stand() r");
      expect(r.meine, k).toEqual(await regel(H, k));
    }
    const an = await H.als("verwaltung", "select public.zwilling_katalog_stand() r");
    const { meine: _m, ...rest } = ohneZeit(an);
    expect(J(rest)).toBe(J(ohneZeit(aus)));
    await H.ohne(CLE);
  });

  it("③ + fix:nur_hauptprofil_1213 : le Träger choisi par la propriétaire reçoit le profil dans `meine` (règle du serveur)", async () => {
    const H = helfer(W);
    await H.schalter({ [KAT]: "an", [CLE]: "an", [HP]: "an" });
    const vorher = await H.als("verwaltung", "select public.zwilling_katalog_stand() r");
    expect(vorher.meine).not.toContain("fuhrpark");
    expect(typeof await H.als("chefin", "select public.zwilling_profil_traeger_setzen('fuhrpark', array[$1]::uuid[]) r", [KONTEN.verwaltung.sub])).toBe("object");
    const nachher = await H.als("verwaltung", "select public.zwilling_katalog_stand() r");
    expect(nachher.meine).toContain("fuhrpark");
    expect(nachher.meine).toEqual(await regel(H, "verwaltung"));
    await H.als("chefin", "select public.zwilling_profil_traeger_setzen('fuhrpark', array[]::uuid[]) r");
    await H.ohne(HP); await H.ohne(CLE);
  });

  it("④ garde HF2 : le SQL neuf ne distribue que par la règle résolue", () => {
    const code = MIG.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\bdroles\b/);
    expect(code).not.toMatch(/\.drole\b/);
    expect(code).not.toMatch(/zwilling_hp_hauptprofil|zwilling_konto_profile/);
    expect(code).toMatch(/zwilling_verteil_profile\(\$1\)\)\)' into v_meine using ich/);
    expect(code).not.toMatch(/\b(delete|drop|truncate|alter table)\b/i);
  });

  it("⑤ inverse : le corps d'hier, l'interrupteur retiré", async () => {
    await W.exec("begin");
    await W.exec(INV);
    const f = (await W.query("select count(*)::int n from pg_proc where proname = 'zwilling_eine_verteilung_an'")).rows[0].n;
    const body = (await W.query("select prosrc s from pg_proc where proname = 'zwilling_katalog_stand'")).rows[0].s;
    await W.exec("rollback");
    expect(f).toBe(0);
    expect(body).not.toMatch(/meine/);
  });
});
