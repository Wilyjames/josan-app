// ============================================================
//  A.mig · 14.11.2026 · train 42 · A12 — « Matrice incohérente B4 » (audit-prod-0611/6) : MESURE.
//  Conclusion : PAS de migration 20261113433700. Ce banc tient la mesure et la raison.
//   ① QM : ansicht.medizinisch SANS personal.gesundheit_lesen ni dokumente.medizinisch.select —
//      c'est la décision du propriétaire du 27.10 (20261028030300 : « Ansicht offen, Werte maskiert »),
//      pas un oubli : ajouter la santé ou ôter le menu la contredirait ;
//   ② Teamleiter : sonder.verdienst_je_person SANS aucune donnée serveur (ni taux, ni lohn.betraege_lesen) ;
//   ③ sous read_from["lohn:teamleiter_lesen"] = "an", A11 (433690) lui donne les TAUX (lohnsatz.select +
//      lohn.saetze_lesen) : l'€ que l'écran calcule (minutes × Grundlohn) a ses données ;
//   ④ lohn.betraege_lesen (les lignes à € par personne) reste exclu : il rendrait state:monatsabschluss
//      modifiable par le schreiben.abschluss de production (mesuré dans le banc A11 ④).
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";

const A11 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433690_a11_teamleiter_lohn_lesen.sql"), "utf8");
const W4QM = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261028030300_w4_qm_alles_lesend.sql"), "utf8");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const rechte = async (rolle) => (await q("select permission p from public.role_permissions where rolle = $1::public.rolle order by 1", [rolle])).map((r) => r.p);

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.app_state (key, value) values ('state:lohnsaetze', '{\"x\":1}'::jsonb) on conflict do nothing");
}, 600000);

describe("A12 · matrice B4 · mesure (aucune migration)", () => {
  it("① QM : le menu médical sans la santé — décision du 27.10, pas un oubli", async () => {
    const r = await rechte("qualitaetsmanagement");
    expect(r).toContain("ansicht.medizinisch");
    expect(r).not.toContain("personal.gesundheit_lesen");
    expect(r).not.toContain("dokumente.medizinisch.select");
    expect((await q("select standard from public.rechte_katalog where recht = 'ansicht.medizinisch'"))[0].standard).toContain("qm");
    expect(W4QM).toMatch(/Ansicht offen, Werte maskiert/);
    expect(W4QM).toMatch(/'personal\.gesundheit_lesen', 'dokumente\.medizinisch\.select'/);
    const a = await als(db, "qm", async () => (await q("select public.authorize('personal.gesundheit_lesen') g, public.authorize('dokumente.medizinisch.select') m"))[0]);
    expect(a).toEqual({ g: false, m: false });
  });

  it("② Teamleiter : sonder.verdienst_je_person sans donnée serveur", async () => {
    const r = await rechte("teamleiter");
    expect(r).toContain("sonder.verdienst_je_person");
    for (const p of ["lohn.betraege_lesen", "lohnsatz.select", "lohn.saetze_lesen"]) expect(r).not.toContain(p);
    const l = await als(db, "teamleiter", async () => (await q("select public.app_state_lesbar('state:lohnsaetze') l"))[0].l);
    expect(l).toBe(false);
  });

  it("③ A11 sous AN : les taux arrivent (state:lohnsaetze, lohn_stundensaetze) ; AUS : rien", async () => {
    await db.exec(A11);
    expect(await rechte("teamleiter")).not.toContain("lohnsatz.select");
    await q(`insert into public.app_config (key, value) values ('read_from', '{"lohn:teamleiter_lesen":"an"}'::jsonb)
             on conflict (key) do update set value = public.app_config.value || excluded.value`);
    await db.exec(A11);
    const r = await als(db, "teamleiter", async () => ({
      l: (await q("select public.app_state_lesbar('state:lohnsaetze') l"))[0].l,
      t: await q("select count(*)::int n from public.lohn_stundensaetze").then(() => "ok", (e) => e.code),
    }));
    expect(r).toEqual({ l: true, t: "ok" });
    await q("update public.app_config set value = value - 'lohn:teamleiter_lesen' where key = 'read_from'");
  });

  it("④ lohn.betraege_lesen reste hors d'A11 (et le QM n'est pas touché)", async () => {
    expect(A11).not.toMatch(/'lohn\.betraege_lesen'\s*[\],]/);
    expect(await rechte("teamleiter")).not.toContain("lohn.betraege_lesen");
    expect(await rechte("qualitaetsmanagement")).toContain("ansicht.medizinisch");
  });
});
