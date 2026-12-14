// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — 20261214180200_autopilot_verwaltung_dokument_anfordern, arbre ENTIER des migrations.
//  Décision DOK (14.12) : pas de tick ni de demande propres (l'étape nachweis_ablauf#1 sera exécutée par la main du Netz) ;
//  le calcul seul : quels documents réclamer, avec quelle Frist.
//   ① le fichier : additif, une fonction de LECTURE, aucune écriture, aucun pg_cron, aucune paie
//   ② AUS : rien lu
//   ③ AN : la règle est celle de dok_ablauf_ma_soll (PARITÉ, aucune seconde règle) ; une ligne par (document, échéance),
//      id stable ; Frist bornée ; renouvelé → plus rien ; rien écrit ; aucun job planifié
//   ④ droits ; inverse
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261214180200_autopilot_verwaltung_dokument_anfordern.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = `supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`;
const AN = { "autopilot:verwaltung_1214": "an", "zwilling:autopilot_1214": "an" };
const MA = KONTEN.ma.maId;
const TYPEN = [{ id: "t1", name: "Bahnarzt", warnungTage: [60, 30, 7] }];
const DOK = (ablaufAm, id = "dv1") => ({ id, mitarbeiterId: MA, typId: "t1", ablaufAm, createdAt: "2026-10-01", pruefung: { status: "geprueft" } });
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(o)]);
const verwaltung = (docs) => q(`insert into public.app_state (key, value) values ('state:verwaltung', $1) on conflict (key) do update set value = excluded.value`, [J({ dokumentTypen: TYPEN, maDokumente: docs, schulungen: [] })]);
const rechne = async (jetzt) => (await q("select public.verw_dokument_anfordern_soll($1::timestamptz) r", [jetzt]))[0].r;
const spuren = async () => (await q(`select (select count(*)::int from public.team_anforderung) a,
  (select count(*)::int from public.notifications) n, (select count(*)::int from public.event_log) e`))[0];

beforeAll(async () => {
  W = await weltAufbauen();
  await q("insert into public.mitarbeiter (name, source_key) select 'MA Test', $1 where not exists (select 1 from public.mitarbeiter where source_key = $1)", [MA]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, une fonction de lecture, aucune écriture, aucun pg_cron, aucune paie", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/\b(create|alter)\s+table\b/i);
    expect(code).not.toMatch(/\binsert\s+into\b|\bupdate\s+public\./i);
    expect(code).not.toMatch(/cron\.|notification_upsert|set_config/);
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    expect(code).not.toMatch(/\.drole\s*(=|\bin\b|\bis\b)/);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["verw_dokument_anfordern_soll"]);
    expect(code).toMatch(/language plpgsql stable security definer set search_path = ''/);
  });
});

describe("② AUS", () => {
  it("une clé manque : aus", async () => {
    await verwaltung([DOK("2026-12-20")]);
    for (const o of [{}, { "autopilot:verwaltung_1214": "an" }, { "zwilling:autopilot_1214": "an" }]) {
      await schalter(o); expect((await rechne("2026-12-14T08:00:00Z")).lauf, J(o)).toBe("aus");
    }
  });
});

describe("③ AN : le calcul", () => {
  it("parité dok_ablauf_ma_soll ; une ligne par (document, échéance) ; Frist = l'échéance 18:00 Berlin ; rien écrit ; aucun job", async () => {
    await schalter(AN);
    await verwaltung([DOK("2026-12-20")]);
    const vor = await spuren();
    const soll = await q("select quelle_id, an from public.dok_ablauf_ma_soll('2026-12-14'::date)");
    expect(soll.length).toBe(1);
    const r = await rechne("2026-12-14T08:00:00Z");
    expect(r.lauf).toBe("gerechnet");
    expect(r.soll.length).toBe(soll.length);   // parité : la règle d'aujourd'hui, aucune seconde
    const [z] = r.soll;
    expect(z.id).toMatch(/^auto-dok-[0-9a-f]{24}$/);
    expect(z.ma).toBe(MA);
    expect(`ma:${z.ma}`).toBe(soll[0].an);
    expect(z.dokument).toBe("Bahnarzt");
    expect(z.ablauf).toBe("2026-12-20");
    expect(new Date(z.frist).toISOString()).toBe("2026-12-20T17:00:00.000Z");
    // le palier change (stufe), pas le document ni l'échéance : le même id
    expect((await rechne("2026-12-18T08:00:00Z")).soll.map((x) => x.id)).toEqual([z.id]);
    expect(await spuren()).toEqual(vor);
    expect((await q("select count(*)::int n from pg_proc where proname = 'verw_dokument_anfordern_ticken'"))[0].n).toBe(0);
    const job = await q("select 1 from pg_catalog.pg_extension where extname = 'pg_cron'");
    if (job.length) expect((await q("select count(*)::int n from cron.job where jobname = 'auto-verw-dok-anfordern'"))[0].n).toBe(0);
  });
  it("échéance passée : Frist = demain 18:00 Berlin ; lointaine : 14 jours au plus", async () => {
    await verwaltung([DOK("2026-12-10", "dv2")]);
    const [a] = (await rechne("2026-12-14T08:00:00Z")).soll;
    expect(new Date(a.frist).toISOString()).toBe("2026-12-15T17:00:00.000Z");
    await verwaltung([DOK("2027-02-05", "dv3")]);   // palier 60 jours franchi le 07.12
    const [b] = (await rechne("2026-12-14T08:00:00Z")).soll;
    expect(new Date(b.frist).toISOString()).toBe("2026-12-28T08:00:00.000Z");
  });
  it("document renouvelé : plus rien à réclamer", async () => {
    await verwaltung([DOK("2028-12-20", "dv9")]);
    expect((await rechne("2026-12-15T08:00:00Z")).soll).toEqual([]);
  });
});

describe("④ droits et inverse", () => {
  it("aucun compte connecté n'appelle le calcul ; l'inverse retire la fonction", async () => {
    for (const k of ["verwaltung", "chefin", "ma"]) {
      await W.exec("begin");
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      let code = "ok"; try { await q("select public.verw_dokument_anfordern_soll(now())"); } catch (e) { code = e.code; }
      await W.exec("rollback");
      expect(code, k).toBe("42501");
    }
    await W.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname = 'verw_dokument_anfordern_soll'"))[0].n).toBe(0);
    await W.exec(MIG);
  });
});
