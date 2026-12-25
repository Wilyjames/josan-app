// ============================================================
//  FIX-PROFILS LOT 5 (REPRISE C7, 17.12.2026) — 20261217200400_fix_eine_abwesenheit sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (comptes de banc _welt.js, une fiche « Testperson Material », un Antrag fictif).
//   ① clé AUS : zwilling_konto_abwesend et tagesbericht_abwesend_am rendent ce que rendent les corps d'avant ;
//   ② clé AN : une seule règle — le jumeau voit le statut du jour, le Netz voit le congé approuvé ; les deux disent pareil ;
//   ③ correspondance compte Dispo ↔ fiche : proposée en agrégats (aucun nom, aucun id), appliquée seulement sous la clé,
//      seulement si elle est unique, tracée, rejouable ;
//   ④ inverse : les corps d'avant, le lien posé remis à vide, les fonctions retirées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIG = fs.readFileSync("supabase/migrations/20261217200400_fix_eine_abwesenheit.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217200400_fix_eine_abwesenheit_inverse.sql", "utf8");
const CLE = "fix:eine_abwesenheit_1217";
const TAGE = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-21"];
const WER = ["chefin", "material", "kraftstoff", "inaktiv"];
let W, FICHE;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function bild() {
  const out = {};
  for (const k of WER) for (const t of TAGE) {
    const [r] = await q("select public.zwilling_konto_abwesend($1, $2::date) z, public.tagesbericht_abwesend_am($1, $2::date) n", [KONTEN[k].sub, t]);
    out[`${k}|${t}`] = [r.z, r.n];
  }
  return out;
}

beforeAll(async () => {
  W = await weltAufbauen();
  // Z1 (25.12.2026) : ce banc juge 20261217200400 seule ; les migrations bâties sur elle se défont d'abord, la dernière posée en premier (chacune a son banc)
  for (const n of ["20261224015800_plaene_behalten_zwei_1224", "20261223150000_buero_abwesenheit_fiche_1223", "20261222125300_perf_abwesenheit_einmal_1222"]) await W.exec(fs.readFileSync(`supabase/rollback/${n}_inverse.sql`, "utf8"));
  await schalter({ "zwilling:katalog_ueberall_1213": "an" });
  // chefin : statut du jour « urlaub » le 15.12 (le Netz le voit, le jumeau non)
  await q("insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, date '2026-12-15', 'urlaub')", [KONTEN.chefin.sub]);
  // material : une fiche de même courriel, non reliée ; un congé approuvé du 14 au 16.12 sur cette fiche
  [FICHE] = await q("insert into public.mitarbeiter (name, email) values ('Testperson Material', $1) returning id", [`material@m2droits.test`]);
  await q(`insert into public.app_state (key, value) values ('state:antraege', $1)
    on conflict (key) do update set value = excluded.value`, [J([{ id: "a1", mitarbeiterId: FICHE.id, von: "2026-12-14", bis: "2026-12-16", status: "genehmigt", typ: "urlaub" }])]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("fix:eine_abwesenheit_1217", () => {
  let hier;
  it("① clé AUS : les deux fonctions = les corps d'avant", async () => {
    await ohne(CLE);
    hier = await bild();
    await W.exec(INV);
    expect(await bild()).toEqual(hier);
    await W.exec(MIG);
    for (const v of ["aus", "AN"]) { await schalter({ [CLE]: v }); expect(await bild(), v).toEqual(hier); }
    expect(hier["chefin|2026-12-15"]).toEqual([false, true]);   // le constat B3 : deux vérités
  });

  it("③ correspondance : proposée en agrégats, appliquée seulement sous la clé, unique, tracée, rejouable", async () => {
    await ohne(CLE);
    const v = (await q("select public.buero_fiche_vorschlag() r"))[0].r;
    expect(v.eindeutig).toBeGreaterThanOrEqual(1);
    expect(J(v)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|Testperson|@/);
    expect((await q("select public.buero_fiche_vorschlag_anwenden() r"))[0].r.angewendet).toBe(false);
    expect((await q("select mitarbeiter_uuid from public.profiles where id = $1", [KONTEN.material.sub]))[0].mitarbeiter_uuid).toBe(null);
    await schalter({ [CLE]: "an" });
    const r = (await q("select public.buero_fiche_vorschlag_anwenden() r"))[0].r;
    expect(r.verknuepft).toBeGreaterThanOrEqual(1);
    expect((await q("select mitarbeiter_uuid from public.profiles where id = $1", [KONTEN.material.sub]))[0].mitarbeiter_uuid).toBe(FICHE.id);
    expect((await q("select count(*)::int n from public.fix_fiche_link_journal where profil = $1", [KONTEN.material.sub]))[0].n).toBe(1);
    expect((await q("select public.buero_fiche_vorschlag_anwenden() r"))[0].r.verknuepft).toBe(0);
    for (const f of ["buero_fiche_vorschlag", "buero_fiche_vorschlag_anwenden"]) {
      await W.exec("begin");
      let code = null;
      try {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
        await W.exec("set local role authenticated");
        await q(`select public.${f}()`);
      } catch (e) { code = e.code; }
      await W.exec("rollback");
      expect(code, f).toBe("42501");
    }
  });

  it("② clé AN : une seule règle — le jumeau et le Netz disent pareil", async () => {
    await schalter({ [CLE]: "an" });
    const b = await bild();
    for (const [k, [z, n]] of Object.entries(b)) expect(z, k).toBe(k.startsWith("inaktiv") ? z : n);
    expect(b["chefin|2026-12-15"]).toEqual([true, true]);        // le statut du jour, vu des deux
    expect(b["material|2026-12-14"]).toEqual([true, true]);      // le congé approuvé (fiche reliée), vu des deux
    expect(b["material|2026-12-21"]).toEqual([false, false]);
    expect(b["kraftstoff|2026-12-15"]).toEqual([false, false]);
  });

  it("④ inverse : corps d'avant, lien remis à vide, fonctions retirées, journal gardé", async () => {
    await W.exec(INV);
    expect((await q("select mitarbeiter_uuid from public.profiles where id = $1", [KONTEN.material.sub]))[0].mitarbeiter_uuid).toBe(null);
    expect((await q("select to_regprocedure('public.buero_abwesend_am(uuid, date)') f"))[0].f).toBe(null);
    expect((await q("select count(*)::int n from public.fix_fiche_link_journal"))[0].n).toBe(1);
    expect(await bild()).toEqual(hier);
  });
});
