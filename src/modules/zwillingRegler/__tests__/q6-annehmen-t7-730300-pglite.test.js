// ============================================================
//  Z1 · Q6 l.166, correctif (arbitrage Z1 13.12) — 20261213730300_q6_annehmen_t7 : zwilling_szenario_annehmen reposée
//  sur le corps de t7 (627100) + le seul refus des sortes du plan (640700).
//   ① le fichier : aides de t7 au caractère près ; annehmen = t7 + l'ajout, rien d'autre ; inverse = texte de 640700 ;
//      rien d'effacé ;
//   ② les deux refus : PT409 de t7 (Vertretung changée depuis la simulation, clé zwilling:q5_t7_1213) et sortes du plan
//      (22023), t7 allumé ou éteint ; t7 éteint = comportement d'hier ;
//   ③ l'inverse rejoué : le texte d'hier, aucun scénario perdu ; la migration se repose par-dessus.
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; personnes du plan : rôles).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213730300_q6_annehmen_t7.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const M640 = lies("supabase/migrations/20261213640700_q6_szenario_uebernehmen.sql");
const T7 = lies("src/modules/zwillingRegler/__tests__/fixtures/t7-627100-annehmen.sql");   // corps le plus récent (t7, 627100)
const RG = "zwilling:regler_1213";
const Q6 = "zwilling:q6_konzept_1213";
const TAG = "q6-166-woche";
const fn = (src, name) => { const i = src.indexOf(`create or replace function public.${name}(`); return src.slice(i, src.indexOf("$$;", i) + 3); };
let W;

const zelle = (wer) => ["100 SI", wer, "", "", "", ""];
const WOCHE = { tag: TAG, monday: "2026-12-14T00:00:00.000Z", blocks: [
  { t: ["Baustelle Nord", "Baustelle Nord", "", "", "", "", ""], p: [[zelle("MA Rolle 1"), zelle("MA Rolle 1"), null, null, null, null, null], [zelle("MA Rolle 2"), null, null, null, null, null, null]] },
] };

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
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  const woche = (w) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [`plan:week:${TAG}`, J(w)]);
  return { q, als, schalter, ohne, woche };
};
const EIN = { woche: TAG, funktion: "100 SI", anzahl: 1, aktionen: [{ b: 0, t: 0, p: 0 }, { b: 0, t: 1, p: 0 }], zeilen: [{ key: "schichten", heute: 3, simuliert: 1 }] };
const speichern = (H, k, modus = "entwurf", e = EIN, art = "ausfall_personal") =>
  H.als(k, "select public.zwilling_szenario_speichern('Ausfall Test', $1, $2, $3::jsonb) r", [art, modus, J(e)]);
const ueber = (H, k, id, ok) => H.als(k, "select public.zwilling_szenario_uebernehmen($1::uuid, $2) r", [id, ok]);

beforeAll(async () => { W = await weltAufbauen(); await helfer(W).woche(WOCHE); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier — annehmen sur le corps de t7 (627100)", () => {
  it("les fonctions de t7 à l'identique, annehmen = t7 + le seul refus des sortes du plan ; l'inverse rend le texte de 640700 ; rien n'est effacé", () => {
    for (const name of ["zwilling_q5_t7_an", "zwilling_szenario_veraltet"]) expect(fn(MIG, name)).toBe(fn(T7, name));
    const ajout = "  if s.art in ('ausfall_personal', 'plan_baustelle') then   -- Q6 l.166 : le plan passe par zwilling_szenario_uebernehmen\n"
      + "    raise exception 'Diese Art wird im Plan übernommen' using errcode = '22023';\n  end if;\n";
    expect(fn(MIG, "zwilling_szenario_annehmen").replace(ajout, "")).toBe(fn(T7, "zwilling_szenario_annehmen"));
    expect(fn(INV, "zwilling_szenario_annehmen")).toBe(fn(M640, "zwilling_szenario_annehmen"));   // l'inverse : le texte fusionné de 640700
    const code = (x) => x.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    for (const x of [MIG, INV]) expect(code(x)).not.toMatch(/\b(delete\s+from|drop\s+|truncate|alter\s+table)\b/i);
  });
});

describe("② les deux refus d'annehmen", () => {
  const VT = { abwesend: ["lnb"], vertretung: { lnb: "einsatzleiter" } };
  const vt = (H) => H.als("chefin", "select public.zwilling_szenario_speichern('Vertretung Test', 'vertretung', 'entwurf', $1::jsonb) r", [J(VT)]);
  const annehmen = (H, id) => H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [id]);
  const geaendert = (H) => H.q(`insert into public.zwilling_vertretung (profil, vertretung, geaendert_am) values ('qm', 'verwaltung', clock_timestamp())
    on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am`);
  it("t7 (zwilling:q5_t7_1213 an) : Vertretung changée depuis la simulation → PT409, rien d'accepté ; inchangée → accepté avec le résultat montré", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an", "zwilling:q5_t7_1213": "an" });
    const a = await vt(H);
    await geaendert(H);
    expect(await annehmen(H, a.id)).toBe("PT409");
    expect((await H.q("select angenommen_am from public.zwilling_szenario where id = $1", [a.id]))[0].angenommen_am).toBeNull();
    const b = await vt(H);
    expect(await annehmen(H, b.id)).toMatchObject({ id: b.id, angenommen: true });
    const v = await H.q("select nachher from public.zwilling_regler_verlauf where art = 'szenario' and ziel = $1", [b.id]);
    expect(v[0].nachher).toHaveProperty("ergebnis");
    expect(v[0].nachher).toHaveProperty("simuliert_am");
  });
  it("t7 éteint : le comportement d'hier (pas de PT409, pas de résultat dans la trace)", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an" });
    await H.ohne("zwilling:q5_t7_1213");
    const a = await vt(H);
    await geaendert(H);
    expect(await annehmen(H, a.id)).toMatchObject({ angenommen: true });
    const v = await H.q("select nachher from public.zwilling_regler_verlauf where art = 'szenario' and ziel = $1", [a.id]);
    expect(v[0].nachher).not.toHaveProperty("ergebnis");
  });
  it("sortes du plan : refusées (22023) par annehmen, t7 allumé ou non", async () => {
    const H = helfer(W);
    for (const t7 of [true, false]) {
      await H.schalter({ [RG]: "an", [Q6]: "an", ...(t7 ? { "zwilling:q5_t7_1213": "an" } : {}) });
      if (!t7) await H.ohne("zwilling:q5_t7_1213");
      const { id } = await speichern(H, "chefin");
      expect(await annehmen(H, id)).toBe("22023");
      expect((await H.q("select angenommen_am from public.zwilling_szenario where id = $1", [id]))[0].angenommen_am).toBeNull();
    }
  });
});

describe("③ l'inverse", () => {
  it("rejoué à la main : annehmen d'hier (640700), plus de PT409 ; les scénarios restent ; la migration se repose", async () => {
    const H = helfer(W);
    await H.schalter({ [RG]: "an", [Q6]: "an", "zwilling:q5_t7_1213": "an" });
    const VT = { abwesend: ["lnb"], vertretung: { lnb: "einsatzleiter" } };
    const a = await H.als("chefin", "select public.zwilling_szenario_speichern('Vertretung Inverse', 'vertretung', 'entwurf', $1::jsonb) r", [J(VT)]);
    await H.q(`insert into public.zwilling_vertretung (profil, vertretung, geaendert_am) values ('qm', 'verwaltung', clock_timestamp())
      on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am`);
    const vorher = (await H.q("select count(*)::int n from public.zwilling_szenario"))[0].n;
    await W.exec(INV);
    expect(await H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [a.id])).toMatchObject({ angenommen: true });
    expect((await H.q("select count(*)::int n from public.zwilling_szenario"))[0].n).toBe(vorher);
    await W.exec(MIG);
    const b = await H.als("chefin", "select public.zwilling_szenario_speichern('Vertretung Inverse 2', 'vertretung', 'entwurf', $1::jsonb) r", [J(VT)]);
    await H.q("update public.zwilling_vertretung set geaendert_am = clock_timestamp() where profil = 'qm'");
    expect(await H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [b.id])).toBe("PT409");
  });
});
