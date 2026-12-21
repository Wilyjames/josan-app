// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — 20261214120600 : « je_bereich » (proposition d'AUTO-RES).
//   ① le fichier : additif, aucun DELETE, search_path '', REVOKE ; l'inverse rend netz_autopilot_heute de 120100 à l'octet
//   ② AN : je_bereich groupe les deux comptes par Bereich ; chaque somme = le total ; un Ablauf ancré « ressourcen » y tombe ;
//      un Ablauf sans ancre tombe dans « ablaeufe » ; aucun nom
//   ③ AUS : netz_automatik_heute ne porte pas je_bereich ; lecture : Leitung seule (42501 sinon), fermé à anon
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "20261214120600_autopilot_je_bereich.sql";
const J = (x) => JSON.stringify(x);
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:vorschlaege_folgen_1202": "an" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (k, sql) => {
  await db.exec("begin");
  try {
    if (k === "anon") await db.exec("set local role anon");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
    }
    const r = (await q(sql))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
let RES = null;

async function aktion(nr, ablauf, zustand, stufe) {
  await q(`insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, anlass, stufe, zustand, faellig_ab, erledigt_am, erledigt_von)
    values ($1, 'erinnern', $2, 1, $1, $3, $4, case when $4 = 'wartet' then now() + interval '5 hours' end,
            case when $4 = 'ausgefuehrt' then now() end, case when $4 = 'ausgefuehrt' then 'motor' end)`,
  [`banc:jb:${nr}`, ablauf, stufe, zustand]);
}

beforeAll(async () => {
  db = await weltAufbauen();
  const k = (await q("select k.id r from public.zwilling_katalog k where public.zwilling_selbst_bereich(k.id) = 'ressourcen' order by 1 limit 1"))[0]?.r ?? null;
  if (k) { await q("insert into public.zwilling_anker (art, element, katalog_id, notiz) values ('modell', 'banc_jb_res', $1, 'banc')", [k]); RES = "banc_jb_res"; }
  await aktion(1, RES ?? "banc_ohne_anker", "ausgefuehrt", 3);
  await aktion(2, RES ?? "banc_ohne_anker", "wartet", 2);
  await aktion(3, "banc_ohne_anker", "ausgefuehrt", 3);
  await aktion(4, "banc_ohne_anker", "ausgefuehrt", 3);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("AUTO-1214 · je_bereich (20261214120600)", () => {
  it("① additif, aucun DELETE, search_path '', REVOKE ; l'inverse rend netz_autopilot_heute de 120100 à l'octet", () => {
    const code = lies(`supabase/migrations/${MIG}`).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\b/i);
    expect((code.match(/security definer/g) || []).length).toBe((code.match(/set search_path = ''/g) || []).length);
    expect(code).toMatch(/'netz_autopilot_bereich\(text\)', 'netz_autopilot_je_bereich\(timestamptz, timestamptz\)'/);
    const koerper = (t) => t.slice(t.indexOf("create or replace function public.netz_autopilot_heute("), t.indexOf("$$;", t.indexOf("create or replace function public.netz_autopilot_heute(")));
    const alt = koerper(lies("supabase/migrations/20261214120100_autopilot_netz.sql"));
    expect(koerper(lies(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`))).toBe(alt);
    const neu = koerper(code).split("\n");
    expect(neu.filter((l) => !alt.split("\n").includes(l))).toEqual(["    'je_bereich', public.netz_autopilot_je_bereich(p_von, p_bis),"]);
  });
  it("③ AUS : pas de je_bereich ; droits : Leitung seule, fermé à anon", async () => {
    await schalter(KEYS);
    const h = await als("master", "select public.netz_automatik_heute() r");
    expect(h).not.toHaveProperty("je_bereich");
    expect(await als("ma", "select public.netz_automatik_heute() r")).toBe("42501");
    expect(await als("anon", "select public.netz_autopilot_je_bereich(now(), now()) r")).toBe("42501");
    expect(await als("ma", "select public.netz_autopilot_bereich('x') r")).toBe("42501");
  });
  it("② AN : les deux comptes par Bereich, sommes = totaux ; ressourcen et ablaeufe ; aucun nom", async () => {
    await schalter({ "zwilling:autopilot_1214": "an" });
    const h = await als("master", "select public.netz_automatik_heute() r");
    expect(h).toMatchObject({ autopilot: true });
    const jb = h.je_bereich;
    const summe = (k) => Object.values(jb).reduce((s, x) => s + x[k], 0);
    expect(summe("automatisch_heute")).toBe(h.automatisch_heute);
    expect(summe("einspruch")).toBe(h.einspruch);
    expect(jb.ablaeufe.automatisch_heute).toBeGreaterThanOrEqual(RES ? 2 : 3);
    expect(RES, "un Ablauf du monde ancré « ressourcen »").not.toBeNull();
    expect(jb.ressourcen).toEqual({ automatisch_heute: 1, einspruch: 1 });
    expect(J(jb)).not.toMatch(/name|titel|profil|betrag/i);
    for (const v of Object.values(jb)) expect(Object.keys(v).sort()).toEqual(["automatisch_heute", "einspruch"]);
    await ohne("zwilling:autopilot_1214");
  });
});
