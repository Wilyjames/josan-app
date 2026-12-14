// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — 20261214180100_autopilot_verwaltung_nk_fristen, sur l'arbre ENTIER des migrations.
//  Décision DOK (14.12) : pas de tick propre ; le calcul seul (jumeau serveur de nkOffeneSchritte), lu plus tard par le Netz.
//   ① le fichier : additif, une fonction de LECTURE, aucune écriture, aucun pg_cron, aucune paie, aucun nom lu
//   ② AUS (une clé manque) : {lauf:"aus"} ; registre illisible : quelle_unlesbar
//   ③ AN : mesure en retard (jour de Berlin) et efficacité à vérifier ; PARITÉ avec nkOffeneSchritte ; aucun nom ;
//      rien écrit (ni cloche, ni trace) ; aucun job planifié
//   ④ droits : personne n'appelle le calcul ; inverse
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { nkOffeneSchritte } from "../../../lib/audit/nichtkonformitaeten.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261214180100_autopilot_verwaltung_nk_fristen.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = `supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`;
const AN = { "autopilot:verwaltung_1214": "an", "zwilling:autopilot_1214": "an" };
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(o)]);
const register = (liste) => q(`insert into public.app_state (key, value) values ('state:nichtkonformitaeten', $1) on conflict (key) do update set value = excluded.value`, [typeof liste === "string" ? liste : J(liste)]);
const rechne = async (jetzt) => (await q("select public.verw_nk_offene_schritte($1::timestamptz) r", [jetzt]))[0].r;
const spuren = async () => (await q(`select (select count(*)::int from public.notifications) n,
  (select count(*)::int from public.event_log) e`))[0];

const NK = () => [
  { id: "NK-1", titel: "Geheim Titel", massnahmen: [
    { id: "M01", art: "korrektur", verantwortlich: "Erika Muster", frist: "2026-12-13", gemeldetAm: null },
    { id: "M02", art: "vorbeugung", verantwortlich: "Erika Muster", frist: "2026-12-20", gemeldetAm: null },
    { id: "M03", art: "korrektur", verantwortlich: "Erika Muster", frist: "2026-12-01", gemeldetAm: null, zurueckgezogenAm: "2026-12-02" },
  ] },
  { id: "NK-2", titel: "Zwei", massnahmen: [{ id: "M01", art: "korrektur", verantwortlich: "Max", frist: "2026-12-01", gemeldetAm: "2026-12-05" }] },
  { id: "NK-3", titel: "Drei", abschluss: { am: "2026-12-10" }, massnahmen: [{ id: "M01", frist: "2026-12-01", gemeldetAm: null }] },
  { id: "NK-4", titel: "Vier", massnahmen: [{ id: "M01", frist: "2026-12-01", gemeldetAm: "2026-12-03" }], wirksamkeit: { wirksam: true } },
];
const parClient = (liste, jetzt) => {
  const s = nkOffeneSchritte(liste, { jetzt: new Date(jetzt) });
  return {
    frist_ueberschritten: s.fristUeberschritten.map((x) => ({ nk: x.id, massnahme: x.massnahme })),
    wirksamkeit_offen: s.wirksamkeitOffen.map((x) => ({ nk: x.id })),
  };
};
const ohneFrist = (r) => ({
  frist_ueberschritten: r.frist_ueberschritten.map(({ nk, massnahme }) => ({ nk, massnahme })),
  wirksamkeit_offen: r.wirksamkeit_offen,
});

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, une fonction de lecture, aucune écriture, aucun pg_cron, aucune paie, aucun champ nominatif lu", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/\b(create|alter)\s+table\b/i);
    expect(code).not.toMatch(/\binsert\s+into\b|\bupdate\s+public\./i);
    expect(code).not.toMatch(/cron\.|notification_upsert|set_config/);
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    expect(code).not.toMatch(/verantwortlich'|'titel'|gemeldetVon|gemeldetText/);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["verw_nk_offene_schritte"]);
    expect(code).toMatch(/language plpgsql stable security definer set search_path = ''/);
  });
});

describe("② AUS et source", () => {
  it("une clé manque : aus ; registre illisible : quelle_unlesbar", async () => {
    await register(NK());
    for (const o of [{}, { "autopilot:verwaltung_1214": "an" }, { "zwilling:autopilot_1214": "an" }]) {
      await schalter(o); expect((await rechne("2026-12-14T08:00:00Z")).lauf, J(o)).toBe("aus");
    }
    await schalter(AN);
    await register("{kaputt");
    expect((await rechne("2026-12-14T08:00:00Z")).lauf).toBe("quelle_unlesbar");
  });
});

describe("③ AN : le calcul, en parité avec le client", () => {
  it("retard (jour de Berlin) et efficacité à vérifier ; parité nkOffeneSchritte ; aucun nom ; rien écrit ; aucun job", async () => {
    await schalter(AN);
    await register(NK());
    const vor = await spuren();
    const jetzt = "2026-12-13T23:30:00Z";   // 00:30 à Berlin le 14 : la Frist du 13 est dépassée
    const r = await rechne(jetzt);
    expect(r.lauf).toBe("gerechnet");
    expect(r.frist_ueberschritten).toEqual([{ nk: "NK-1", massnahme: "M01", frist: "2026-12-13" }]);
    expect(r.wirksamkeit_offen).toEqual([{ nk: "NK-2" }]);
    expect(ohneFrist(r)).toEqual(parClient(NK(), jetzt));
    // la veille à Berlin (22:30 UTC le 13 = 23:30 Berlin le 13) : la Frist du 13 n'est pas encore dépassée, des deux côtés
    const r2 = await rechne("2026-12-13T22:30:00Z");
    expect(r2.frist_ueberschritten).toEqual([]);
    expect(ohneFrist(r2)).toEqual(parClient(NK(), "2026-12-13T22:30:00Z"));
    expect(J(r)).not.toMatch(/Erika|Max|Geheim/);
    expect(await spuren()).toEqual(vor);
    expect((await q("select count(*)::int n from pg_proc where proname = 'verw_nk_fristen_ticken'"))[0].n).toBe(0);
    const job = await q("select 1 from pg_catalog.pg_extension where extname = 'pg_cron'");
    if (job.length) expect((await q("select count(*)::int n from cron.job where jobname = 'auto-verw-nk-fristen'"))[0].n).toBe(0);
  });
});

describe("④ droits et inverse", () => {
  it("aucun compte connecté n'appelle le calcul ; l'inverse retire la fonction", async () => {
    for (const k of ["qm", "chefin", "verwaltung"]) {
      await W.exec("begin");
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      let code = "ok"; try { await q("select public.verw_nk_offene_schritte(now())"); } catch (e) { code = e.code; }
      await W.exec("rollback");
      expect(code, k).toBe("42501");
    }
    await W.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname = 'verw_nk_offene_schritte'"))[0].n).toBe(0);
    await W.exec(MIG);
  });
});
