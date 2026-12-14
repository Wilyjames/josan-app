// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — 20261214170000_autopilot_ressourcen_1214, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif, RLS, classe, inverse sans effacement de données, aucune paie lue
//   ② clés : une seule AUS → toutes les RPC neuves 42501, rien écrit
//   ③ droits : anon, MA, profil sans droit du module → 42501 ; profil du module → oui
//   ④ réserver (idempotent), Einspruch 24 h, exécuter après le délai seulement, hinfällig
//   ⑤ la carte : erledigt heute par module, Einsprüche en cours
//   ⑥ inverse : refuse sous clé ; puis fonctions retirées, lignes gardées
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261214170000_autopilot_ressourcen_1214.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const BEIDE = { "autopilot:ressourcen_1214": "an", "zwilling:autopilot_1214": "an" };
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
      await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const nehmen = (k, s, modul = "fuhrpark", std = 0) =>
  als(k, "select public.ressourcen_autopilot_1214_beanspruchen($1, $2, '9c7259e6e5', $3, 'fuhrpark', 'Automatisch: Banc', null) r", [s, modul, std]);
const zeilen = async () => +(await q("select count(*) n from public.ressourcen_autopilot_1214_aktionen"))[0].n;

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS, classe, aucune paie, inverse sans effacement de données", async () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/public\.lohn|lohnsaetze|kvs:|abwesenheit|stundenzettel|zeitbefund/i);
    expect(code).toMatch(/enable row level security/);
    const inv = INV.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(inv).not.toMatch(/\b(delete|truncate|drop\s+table)\b/i);
    const k = await q("select klasse from public.tabellen_klassen where tabelle = 'ressourcen_autopilot_1214_aktionen'");
    expect(k[0]?.klasse).toBe("betrieb");
    const sd = await q(`select p.proname, p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'ressourcen_autopilot_1214%'`);
    expect(sd.length).toBe(8);
    for (const f of sd) { expect(f.prosecdef).toBe(true); expect(f.proconfig).toEqual([`search_path=""`]); }
    const anon = await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'ressourcen_autopilot_1214%' and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('public', p.oid, 'execute'))`);
    expect(anon).toEqual([]);
    const tab = await q("select has_table_privilege('authenticated', 'public.ressourcen_autopilot_1214_aktionen', 'select') a, has_table_privilege('anon', 'public.ressourcen_autopilot_1214_aktionen', 'select') b");
    expect(tab[0]).toEqual({ a: false, b: false });
  });
});

describe("② clés", () => {
  it("absentes, une seule, « ja » → 42501 partout, rien écrit", async () => {
    for (const o of [{}, { "autopilot:ressourcen_1214": "an" }, { "zwilling:autopilot_1214": "an" }, { "autopilot:ressourcen_1214": "ja", "zwilling:autopilot_1214": "an" }]) {
      await ohne("autopilot:ressourcen_1214"); await ohne("zwilling:autopilot_1214");
      if (Object.keys(o).length) await schalter(o);
      expect(await nehmen("fuhrpark", "res:banc:aus")).toBe("42501");
      expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_heute() r")).toBe("42501");
      expect(await als("service", "select public.ressourcen_autopilot_1214_an() r")).toBe(false);
    }
    expect(await zeilen()).toBe(0);
  });
});

describe("③ droits", () => {
  it("anon, MA, profil sans droit → 42501 ; fuhrpark → oui", async () => {
    await schalter(BEIDE);
    expect(await als("service", "select public.ressourcen_autopilot_1214_an() r")).toBe(true);
    expect(await nehmen("anon", "res:banc:d1")).toBe("42501");
    expect(await nehmen("ma", "res:banc:d1")).toBe("42501");
    expect(await nehmen("lohn", "res:banc:d1")).toBe("42501");
    expect(await nehmen("inaktiv", "res:banc:d1")).toBe("42501");
    expect(await zeilen()).toBe(0);
    const r = await nehmen("fuhrpark", "res:banc:d1");
    expect(r.neu).toBe(true);
    expect(r.faellig).toBe(true);
    expect(await als("fuhrpark", "select count(*)::int r from public.ressourcen_autopilot_1214_aktionen")).toBe("42501");
  });
});

describe("④ geste", () => {
  it("rejeu = même ligne ; Einspruch 24 h ; exécution après le délai seulement", async () => {
    await schalter(BEIDE);
    const a = await nehmen("fuhrpark", "res:banc:g1");
    const b = await nehmen("fuhrpark", "res:banc:g1");
    expect(b.id).toBe(a.id); expect(b.neu).toBe(false);
    expect(await nehmen("material", "res:banc:g1", "material")).toBe("22023");   // autre module, même clé
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_ausgefuehrt($1) r", [a.id])).toMatchObject({ zustand: "ausgefuehrt", geaendert: true });
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_ausgefuehrt($1) r", [a.id])).toMatchObject({ geaendert: false });

    const c = await nehmen("fuhrpark", "res:banc:g2", "fuhrpark", 24);
    expect(c.faellig).toBe(false);
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_ausgefuehrt($1) r", [c.id])).toBe("22023");
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_widersprechen($1, '') r", [c.id])).toBe("22023");
    expect(await als("material", "select public.ressourcen_autopilot_1214_widersprechen($1, 'Nein') r", [c.id])).toBe("42501");
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_widersprechen($1, 'Fahrzeug wird gebraucht') r", [c.id])).toMatchObject({ zustand: "eingespruch" });

    const d = await nehmen("fuhrpark", "res:banc:g3", "fuhrpark", 24);
    await q("update public.ressourcen_autopilot_1214_aktionen set faellig_ab = now() - interval '1 minute' where id = $1", [d.id]);
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_ausgefuehrt($1) r", [d.id])).toMatchObject({ zustand: "ausgefuehrt" });
    const e = await nehmen("fuhrpark", "res:banc:g4");
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_hinfaellig($1, null) r", [e.id])).toMatchObject({ zustand: "hinfaellig" });
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_beanspruchen('res:banc:g5', 'fuhrpark', '9c7259e6e5', 200, 'fuhrpark', 'x x', null) r")).toBe("22023");
    expect(await als("fuhrpark", "select public.ressourcen_autopilot_1214_beanspruchen('res:banc:g5', 'fuhrpark', '9c7259e6e5', 0, 'alle', 'x x', null) r")).toMatch(/^23/);
  });
});

describe("⑤ la carte", () => {
  it("erledigt heute (par module visible), Einsprüche en cours", async () => {
    await schalter(BEIDE);
    const w = await nehmen("fuhrpark", "res:banc:k1", "fuhrpark", 24);
    const h = await als("fuhrpark", "select public.ressourcen_autopilot_1214_heute() r");
    expect(h.erledigt).toBe(2);   // g1, g3 (d1 réservé seulement)
    expect(h.je_modul).toEqual({ fuhrpark: 2 });
    expect(h.einspruch_laeuft.map((x) => x.id)).toEqual([w.id]);
    expect(J(h)).not.toMatch(/erstellt_von|erledigt_von/);
    const m = await als("material", "select public.ressourcen_autopilot_1214_heute() r");
    expect(m.erledigt).toBe(0);
    expect(await als("lohn", "select public.ressourcen_autopilot_1214_heute() r")).toBe("42501");
  });
});

describe("⑥ inverse", () => {
  it("refuse sous clé ; puis retire les fonctions, garde les lignes ; re-aller", async () => {
    const n = await zeilen();
    await schalter(BEIDE);
    await expect(W.exec(INV)).rejects.toMatchObject({ code: "55000" });
    await ohne("autopilot:ressourcen_1214");
    await W.exec(INV);
    expect(+(await q("select count(*) n from pg_proc where proname like 'ressourcen_autopilot_1214%'"))[0].n).toBe(0);
    expect(await zeilen()).toBe(n);
    await W.exec(MIG); await W.exec(MIG);
    expect(+(await q("select count(*) n from pg_proc where proname like 'ressourcen_autopilot_1214%'"))[0].n).toBe(8);
    expect(await zeilen()).toBe(n);
  });
});
