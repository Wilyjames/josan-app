// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — 20261214180000_autopilot_verwaltung_sicherheitsrisiko, sur l'arbre ENTIER des migrations.
//   ① le fichier : additif (aucune table, aucun DELETE), aucune fonction existante remplacée, aucune paie ; inverse
//   ② clés AUS (domaine seul, maîtresse seule, aucune) : 55000, rien écrit
//   ③ clés AN : fait rouge à la GF seule, cloche kritisch à dispo:chefin (une par fait, rejeu = rien), trace automatisch
//   ④ droits : anon / Mitarbeiter refusés ; helpers internes fermés ; format refusé 22023 ; plafond 3/jour
//   ⑤ inverse : portes retirées, faits et cloches intacts
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261214180000_autopilot_verwaltung_sicherheitsrisiko.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = `supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`;
const VW = "autopilot:verwaltung_1214";
const MASTER = "zwilling:autopilot_1214";
const ZU = "zwilling:ein_zustand_1213";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
        await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [J(o)]);
  return { q, als, schalter };
};
const MELDEN = "select public.verw_sicherheitsrisiko_melden($1, $2) r";

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, aucune fonction existante remplacée, aucune paie, fonctions neuves seulement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/\b(create|alter)\s+table\b/i);
    expect(code).not.toMatch(/public\.lohn|\blohn\w*\s*\(/i);
    const fonctions = [...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]);
    expect(fonctions.sort()).toEqual(["autopilot_verwaltung_an", "verw_sicherheitsrisiko_melden"]);
    for (const f of fonctions) {
      const autres = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((x) => x !== MIGRATION && x < MIGRATION && lies(`supabase/migrations/${x}`).includes(`function public.${f}(`));
      expect(autres, f).toEqual([]);
    }
    expect(code).toMatch(/set search_path = ''/);
    expect(lies(INV)).not.toMatch(/\b(delete|truncate)\b/i);
  });
});

describe("② clés éteintes : l'app d'hier", () => {
  it("domaine seul, maîtresse seule, aucune : 55000, rien écrit", async () => {
    const H = helfer(W);
    for (const o of [{ [ZU]: "an" }, { [ZU]: "an", [VW]: "an" }, { [ZU]: "an", [MASTER]: "an" }, { [ZU]: "an", [VW]: "aus", [MASTER]: "an" }]) {
      await H.schalter(o);
      expect(await H.als("einsatzleiter", MELDEN, ["schicht", "banc-sid-1"]), J(o)).toBe("55000");
    }
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where herkunft = 'sicherheitsrisiko'"))[0].n).toBe(0);
    expect((await H.q("select count(*)::int n from public.notifications where typ = 'sicherheitsrisiko'"))[0].n).toBe(0);
  });
});

describe("③ clés allumées : l'alarme directe à la GF", () => {
  it("fait rouge, GF seule ; cloche kritisch à dispo:chefin ; trace automatisch ; rejeu = une cloche", async () => {
    const H = helfer(W);
    await H.schalter({ [ZU]: "an", [VW]: "an", [MASTER]: "an" });
    const r = await H.als("einsatzleiter", MELDEN, ["schicht", "KW50-banc-b0-d2"]);
    expect(r.id).toBe("ereignis:sicherheitsrisiko:schicht:kw50-banc-b0-d2");
    expect(r.profile).toEqual(["chefin"]);
    const z = await H.q("select schwere, inhaber, offen, quelle, titel from public.zwilling_fakten where id = $1", [r.id]);
    expect(z).toEqual([{ schwere: "rot", inhaber: ["chefin"], offen: true, quelle: "ereignis", titel: "Sicherheitsrisiko gemeldet — sofort prüfen" }]);
    const g = await H.q("select an, prioritaet::text p, empfaenger_id from public.notifications where typ = 'sicherheitsrisiko'");
    expect(g.length).toBeGreaterThan(0);
    expect(g.every((x) => x.an === "dispo:chefin" && x.p === "kritisch")).toBe(true);
    const chefs = (await H.q("select g from public.glocke_empfaenger('dispo:chefin') g")).map((x) => x.g);
    expect(g.map((x) => x.empfaenger_id).sort()).toEqual(chefs.sort());
    const nochmal = await H.als("einsatzleiter", MELDEN, ["schicht", "KW50-banc-b0-d2"]);
    expect(nochmal.glocken).toBe(0);
    expect((await H.q("select count(*)::int n from public.notifications where typ = 'sicherheitsrisiko'"))[0].n).toBe(g.length);
    const t = await H.q("select akteur_name, domaene, aktion, payload from public.event_log where aktion = 'sicherheitsrisiko_gemeldet' order by id");
    expect(t.length).toBe(2);
    expect(t[0]).toMatchObject({ akteur_name: "automatisch", domaene: "verwaltung" });
    expect(Object.keys(t[0].payload).sort()).toEqual(["fakt", "glocken", "objekt_art"]);
  });
});

describe("④ droits et garde-fous", () => {
  it("anon et Mitarbeiter refusés ; helper interne fermé ; format 22023 ; plafond 3 par jour", async () => {
    const H = helfer(W);
    await H.schalter({ [ZU]: "an", [VW]: "an", [MASTER]: "an" });
    expect(await H.als("anon", MELDEN, ["schicht", "x1"])).toBe("42501");
    expect(await H.als("ma", MELDEN, ["schicht", "x1"])).toBe("42501");
    expect(await H.als("chefin", "select public.autopilot_verwaltung_an() r")).toBe("42501");
    expect(await H.als("service", "select public.autopilot_verwaltung_an() r")).toBe(true);
    expect(await H.als("einsatzleiter", MELDEN, ["person", "x1"])).toBe("22023");
    expect(await H.als("einsatzleiter", MELDEN, ["schicht", "x 1;drop"])).toBe("22023");
    for (const ref of ["b-2", "b-3", "b-4", "b-5"]) expect(typeof (await H.als("fuhrpark", MELDEN, ["baustelle", ref]))).toBe("object");
    const proTag = await H.q("select empfaenger_id, count(*)::int n from public.notifications where typ = 'sicherheitsrisiko' group by 1");
    expect(proTag.every((x) => x.n <= 3)).toBe(true);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where herkunft = 'sicherheitsrisiko'"))[0].n).toBe(5);   // le fait, lui, est toujours écrit
  });
});

describe("⑤ inverse", () => {
  it("portes retirées, faits et cloches intacts", async () => {
    const H = helfer(W);
    const vor = (await H.q("select count(*)::int n from public.notifications where typ = 'sicherheitsrisiko'"))[0].n;
    await W.exec(lies(INV));
    expect((await H.q("select count(*)::int n from pg_proc where proname in ('verw_sicherheitsrisiko_melden', 'autopilot_verwaltung_an')"))[0].n).toBe(0);
    expect((await H.q("select count(*)::int n from public.notifications where typ = 'sicherheitsrisiko'"))[0].n).toBe(vor);
    expect((await H.q("select count(*)::int n from public.zwilling_fakten where herkunft = 'sicherheitsrisiko'"))[0].n).toBe(5);
    await W.exec(MIG);
  });
});
