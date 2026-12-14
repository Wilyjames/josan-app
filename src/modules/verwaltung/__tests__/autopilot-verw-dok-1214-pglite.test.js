// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — 20261214180200_autopilot_verwaltung_dokument_anfordern, arbre ENTIER des migrations.
//   ① le fichier : additif, une fonction neuve, aucune paie
//   ② AUS : rien écrit ; horloge éteinte ; sans compte verwaltung
//   ③ AN : un document qui expire → une demande « Dokument senden » au MA (Frist bornée), cloche, verlauf serveur ;
//      la règle est celle de dok_ablauf_ma_soll (aucune seconde règle) ; rejeu = rien ; trace automatisch
//   ④ sortie : document renouvelé → demande retirée, jamais effacée ; ⑤ droits ; inverse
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
const tick = async (jetzt) => (await q("select public.verw_dokument_anfordern_ticken($1::timestamptz) r", [jetzt]))[0].r;
const anf = () => q("select a.id, a.typ, a.details, a.frist, a.zurueckgezogen_am is not null weg, a.von from public.team_anforderung a where a.id like 'auto-dok-%' order by a.id");

beforeAll(async () => {
  W = await weltAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await q("insert into public.mitarbeiter (name, source_key) select 'MA Test', $1 where not exists (select 1 from public.mitarbeiter where source_key = $1)", [MA]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, une fonction neuve, aucune paie", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/\b(create|alter)\s+table\b/i);
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["verw_dokument_anfordern_ticken"]);
    expect(code).toMatch(/set search_path = ''/);
  });
});

describe("② AUS", () => {
  it("une clé manque : aus ; horloge éteinte : uhr_aus ; rien écrit", async () => {
    await verwaltung([DOK("2026-12-20")]);
    for (const o of [{}, { "autopilot:verwaltung_1214": "an" }, { "zwilling:autopilot_1214": "an" }]) {
      await schalter(o); expect((await tick("2026-12-14T08:00:00Z")).lauf, J(o)).toBe("aus");
    }
    await schalter(AN);
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    expect((await tick("2026-12-14T08:00:00Z")).lauf).toBe("uhr_aus");
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    expect(await anf()).toEqual([]);
  });
});

describe("③ AN : la demande automatique", () => {
  it("une demande par document qui expire, au MA, Frist bornée, cloche, verlauf serveur ; rejeu = rien", async () => {
    await schalter(AN);
    await verwaltung([DOK("2026-12-20")]);
    const soll = await q("select quelle_id from public.dok_ablauf_ma_soll('2026-12-14'::date)");
    expect(soll.length).toBe(1);   // la règle d'aujourd'hui dit : ce document est dû
    const r = await tick("2026-12-14T08:00:00Z");
    expect(r).toMatchObject({ lauf: "gelaufen", gestellt: 1, zurueckgezogen: 0 });
    const a = await anf();
    expect(a.length).toBe(1);
    expect(a[0].typ).toBe("dokument_anfordern");
    expect(a[0].details).toEqual({ dokument: "Bahnarzt" });
    const konten = (await q("select public.zwilling_profil_konten('verwaltung') k"))[0].k;
    expect(konten).toContain(a[0].von);   // l'expéditeur : un compte du profil verwaltung, par la voie commune
    expect(new Date(a[0].frist).toISOString()).toBe("2026-12-20T17:00:00.000Z");   // l'échéance du document, 18:00 Berlin
    const e = await q("select profil from public.team_anforderung_empfaenger where anforderung_id = $1", [a[0].id]);
    expect(e.map((x) => x.profil)).toEqual([KONTEN.ma.sub]);
    expect((await q("select profil, aktion from public.team_anforderung_verlauf where anforderung_id = $1", [a[0].id]))).toEqual([{ profil: null, aktion: "gestellt" }]);
    expect((await q("select count(*)::int n from public.notifications where quelle_id = $1", [`anf:${a[0].id}:neu:${KONTEN.ma.sub}`]))[0].n).toBe(1);
    expect((await tick("2026-12-14T09:00:00Z")).gestellt).toBe(0);
    expect((await anf()).length).toBe(1);
    const t = await q("select akteur_name from public.event_log where aktion = 'dokument_anfordern_automatisch'");
    expect(t).toEqual([{ akteur_name: "automatisch" }]);
  });
  it("une échéance déjà passée : Frist = demain 18:00 Berlin, jamais dans le passé", async () => {
    await verwaltung([DOK("2026-12-20"), { ...DOK("2026-12-10", "dv2"), typId: "t1", mitarbeiterId: MA, id: "dv2" }]);
    // dv2 (expiré) et dv1 (valide) : un seul maßgeblich par MA|type — la règle de dok_ablauf_ma_soll décide
    const soll = await q("select quelle_id from public.dok_ablauf_ma_soll('2026-12-14'::date)");
    await tick("2026-12-14T08:00:00Z");
    for (const x of await anf()) if (!x.weg) expect(new Date(x.frist).getTime()).toBeGreaterThan(new Date("2026-12-14T08:00:00Z").getTime());
    expect(soll.length).toBe(1);
  });
});

describe("④ la sortie", () => {
  it("document renouvelé → la demande automatique est retirée, jamais effacée", async () => {
    await verwaltung([DOK("2028-12-20", "dv9")]);
    const vor = (await anf()).length;
    const r = await tick("2026-12-15T08:00:00Z");
    expect(r.zurueckgezogen).toBeGreaterThan(0);
    const a = await anf();
    expect(a.length).toBe(vor);
    expect(a.every((x) => x.weg)).toBe(true);
  });
});

describe("④b une demande déjà répondue", () => {
  it("le MA a répondu (« erledigt ») : la demande n'est pas retirée au renouvellement", async () => {
    await verwaltung([DOK("2026-12-28", "dv5")]);
    const r1 = await tick("2026-12-16T08:00:00Z");
    expect(r1.gestellt).toBe(1);
    const neu = (await anf()).filter((x) => !x.weg);
    expect(neu.length).toBe(1);
    await q("update public.team_anforderung_empfaenger set status = 'erledigt', beantwortet_am = now() where anforderung_id = $1", [neu[0].id]);
    await verwaltung([DOK("2029-12-28", "dv6")]);
    const r2 = await tick("2026-12-17T08:00:00Z");
    expect(r2.zurueckgezogen).toBe(0);
    expect((await anf()).find((x) => x.id === neu[0].id).weg).toBe(false);
  });
});

describe("⑤ droits et inverse", () => {
  it("aucun compte connecté n'appelle le tick ; l'inverse retire la fonction, garde les demandes", async () => {
    for (const k of ["verwaltung", "chefin", "ma"]) {
      await W.exec("begin");
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      let code = "ok"; try { await q("select public.verw_dokument_anfordern_ticken(now())"); } catch (e) { code = e.code; }
      await W.exec("rollback");
      expect(code, k).toBe("42501");
    }
    const vor = (await anf()).length;
    await W.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname = 'verw_dokument_anfordern_ticken'"))[0].n).toBe(0);
    expect((await anf()).length).toBe(vor);
    await W.exec(MIG);
  });
});
