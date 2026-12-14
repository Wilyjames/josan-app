// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — 20261214180100_autopilot_verwaltung_nk_fristen, sur l'arbre ENTIER des migrations.
//   ① le fichier : additif, une fonction neuve, aucune paie, aucun nom lu
//   ② AUS (une clé manque) : {lauf:"aus"}, rien écrit ; horloge éteinte : uhr_aus ; registre illisible : rien retiré
//   ③ AN : mesure en retard (jour de Berlin) → cloche wichtig au QM ; efficacité à vérifier → info ; rejeu = rien ;
//      parité avec nkOffeneSchritte (client) ; trace automatisch sans nom
//   ④ sortie : mesure déclarée faite / dossier clos → cloche retirée, jamais effacée ; plafonds
//   ⑤ droits : personne n'appelle le tick ; inverse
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
const tick = async (jetzt) => (await q("select public.verw_nk_fristen_ticken($1::timestamptz) r", [jetzt]))[0].r;
const glocken = () => q("select quelle_id, prioritaet::text p, an, zurueckgezogen_am is not null weg, empfaenger_id from public.notifications where typ = 'auto_verw_nk' order by quelle_id, empfaenger_id");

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

beforeAll(async () => {
  W = await weltAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, une fonction neuve, aucune paie, aucun champ nominatif lu", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/\b(create|alter)\s+table\b/i);
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    expect(code).not.toMatch(/verantwortlich'|'titel'|gemeldetVon|gemeldetText/);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["verw_nk_fristen_ticken"]);
    expect(code).toMatch(/set search_path = ''/);
  });
});

describe("② AUS, horloge, source", () => {
  it("une clé manque : aus, rien écrit ; horloge éteinte : uhr_aus ; registre illisible : rien envoyé ni retiré", async () => {
    await register(NK());
    for (const o of [{}, { "autopilot:verwaltung_1214": "an" }, { "zwilling:autopilot_1214": "an" }]) {
      await schalter(o); expect((await tick("2026-12-14T08:00:00Z")).lauf, J(o)).toBe("aus");
    }
    expect(await glocken()).toEqual([]);
    await schalter(AN);
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    expect((await tick("2026-12-14T08:00:00Z")).lauf).toBe("uhr_aus");
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    await register("{kaputt");
    expect((await tick("2026-12-14T08:00:00Z")).lauf).toBe("quelle_unlesbar");
    expect(await glocken()).toEqual([]);
  });
});

describe("③ AN : la relance automatique", () => {
  it("retard (jour de Berlin) → wichtig ; efficacité → info ; parité client ; rejeu = rien ; trace sans nom", async () => {
    await schalter(AN);
    await register(NK());
    const r = await tick("2026-12-13T23:30:00Z");   // 00:30 à Berlin le 14 : la Frist du 13 est dépassée
    expect(r.lauf).toBe("gelaufen");
    const g = await glocken();
    const ids = [...new Set(g.map((x) => x.quelle_id))];
    expect(ids).toEqual(["auto-verw-nk-frist:NK-1:M01", "auto-verw-nk-wirksam:NK-2"]);
    const qm = (await q("select g from public.glocke_empfaenger('dispo:qm') g")).map((x) => x.g).sort();
    expect(qm).toContain(KONTEN.qm.sub);
    expect(g.filter((x) => x.quelle_id.includes("frist")).map((x) => x.empfaenger_id).sort()).toEqual(qm);
    expect(g.every((x) => x.an === "dispo:qm")).toBe(true);
    expect(g.find((x) => x.quelle_id.includes("frist")).p).toBe("wichtig");
    expect(g.find((x) => x.quelle_id.includes("wirksam")).p).toBe("info");
    // parité avec la règle du client
    const s = nkOffeneSchritte(NK(), { jetzt: new Date("2026-12-13T23:30:00Z") });
    expect(s.fristUeberschritten.map((x) => `auto-verw-nk-frist:${x.id}:${x.massnahme}`)).toEqual(["auto-verw-nk-frist:NK-1:M01"]);
    expect(s.wirksamkeitOffen.map((x) => `auto-verw-nk-wirksam:${x.id}`)).toEqual(["auto-verw-nk-wirksam:NK-2"]);
    const zahl = g.length;
    expect((await tick("2026-12-14T08:00:00Z")).gesetzt).toBe(0);
    expect((await glocken()).length).toBe(zahl);
    const t = await q("select akteur_name, domaene, payload::text p from public.event_log where aktion = 'nk_fristen_automatisch'");
    expect(t.length).toBe(1);
    expect(t[0].akteur_name).toBe("automatisch");
    expect(t[0].p).not.toMatch(/Erika|Max|Geheim/);
    const texte = (await q("select titel || ' ' || text t from public.notifications where typ = 'auto_verw_nk'")).map((x) => x.t).join(" ");
    expect(texte).not.toMatch(/Erika|Max|Geheim/);
  });
});

describe("④ la sortie et les plafonds", () => {
  it("mesure faite / efficacité vérifiée → cloches retirées, jamais effacées", async () => {
    const neu = NK();
    neu[0].massnahmen[0].gemeldetAm = "2026-12-14";
    neu[1].wirksamkeit = { wirksam: true };
    await register(neu);
    const vor = (await glocken()).length;
    const r = await tick("2026-12-14T09:00:00Z");
    expect(r.zurueckgezogen).toBe(vor);
    const g = await glocken();
    expect(g.length).toBe(vor);
    expect(g.every((x) => x.weg)).toBe(true);
  });
  it("3 neuves par destinataire et par jour, 10 par lauf", async () => {
    const viele = Array.from({ length: 8 }, (_, i) => ({ id: `NK-P${i}`, massnahmen: [{ id: "M01", frist: "2026-12-01", gemeldetAm: null }] }));
    await register(viele);
    const r = await tick("2026-12-15T09:00:00Z");
    expect(r.gekappt).toBeGreaterThan(0);
    const proTag = await q("select empfaenger_id, count(*)::int n from public.notifications where typ = 'auto_verw_nk' and (created_at at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date group by 1");
    expect(proTag.every((x) => x.n <= 3)).toBe(true);
    expect(r.gesetzt).toBeLessThanOrEqual(10);
  });
});

describe("⑤ droits et inverse", () => {
  it("aucun compte connecté ni service_role n'appelle le tick ; l'inverse retire la fonction, garde les cloches", async () => {
    for (const k of ["qm", "chefin", "verwaltung"]) {
      await W.exec("begin");
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      let code = "ok"; try { await q("select public.verw_nk_fristen_ticken(now())"); } catch (e) { code = e.code; }
      await W.exec("rollback");
      expect(code, k).toBe("42501");
    }
    const vor = (await glocken()).length;
    await W.exec(lies(INV));
    expect((await q("select count(*)::int n from pg_proc where proname = 'verw_nk_fristen_ticken'"))[0].n).toBe(0);
    expect((await glocken()).length).toBe(vor);
    await W.exec(MIG);
  });
});
