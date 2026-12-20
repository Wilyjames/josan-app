// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — 20261214120700 : les NK ouvertes d'AUTO-VERW branchées sur le Netz (groupe « regel »).
//   ① le fichier : additif, search_path '', REVOKE ; l'inverse rend les deux corps d'hier à l'octet ; fakt_da = hier + UNE ligne
//   ② sans la source (180100 absente) : la réponse d'hier, à l'octet (mêmes faits tausch)
//   ③ source présente : lauf « aus » → aucun fait NK ; « gerechnet » → les deux sortes, objet = id du dossier (forme du Netz),
//      un id hors forme écarté ; la source tausch illisible n'éteint pas les faits NK ; source en erreur → rien, tausch intact
//   ④ netz_motor_fakt_da : regel:nk_* jugé sur le groupe lu (vrai / faux) ; groupe non lu → null
//  La source est SIMULÉE (même signature que 20261214180100, posée après celle-ci sur une autre branche). Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "20261214120700_autopilot_nk_netz.sql";
const J = (x) => JSON.stringify(x);
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0].r;
const regel = () => eins("select public.tagesbericht_netz_ereignisse_regel() r");
const quelle = (antwort) => q(`create or replace function public.verw_nk_offene_schritte(p_jetzt timestamptz default now())
  returns jsonb language plpgsql stable security definer set search_path = '' as $f$ begin ${antwort} end $f$`);
const SONST = { antraege: [{ id: "t1", typ: "tausch", status: "offen" }, { id: "t2", typ: "tausch", status: "genehmigt" }] };

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ "tagesbericht:netz": "an", "netz:regel_server_1204": "an" })]);
  await q("insert into public.app_state (key, value) values ('state:sonstige_antraege', $1) on conflict (key) do update set value = excluded.value", [J(SONST)]);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("AUTO-1214 · NK d'AUTO-VERW → Netz (20261214120700)", () => {
  it("① additif ; l'inverse rend 200220 / 201990 à l'octet ; fakt_da = hier + une ligne", () => {
    const code = lies(`supabase/migrations/${MIG}`).split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\b|create table/i);
    expect((code.match(/security definer/g) || []).length).toBe((code.match(/set search_path = ''/g) || []).length);
    const inv = lies(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`);
    const R = lies("supabase/migrations/20261204200220_netz_regel_server.sql"); const F = lies("supabase/migrations/20261204201990_netz_schritt_ende_greffe.sql");
    expect(korpus(inv, "tagesbericht_netz_ereignisse_regel")).toBe(korpus(R, "tagesbericht_netz_ereignisse_regel"));
    expect(korpus(inv, "netz_motor_fakt_da")).toBe(korpus(F, "netz_motor_fakt_da"));
    const alt = korpus(F, "netz_motor_fakt_da").split("\n"); const neu = korpus(lies(`supabase/migrations/${MIG}`), "netz_motor_fakt_da").split("\n");
    expect(neu.length).toBe(alt.length);
    expect(neu.filter((l) => !alt.includes(l))).toHaveLength(1);
    expect(neu.find((l) => !alt.includes(l))).toContain("'regel:tausch_offen', 'regel:nk_frist_ueberschritten', 'regel:nk_wirksamkeit_offen')");
  });
  it("② sans la source : la réponse d'hier, à l'octet", async () => {
    // la source ôtée DANS la transaction (POSE 3 : 20261214180100 d'AUTO-VERW est dans la welt), rendue au rollback
    await db.exec("begin");
    try {
      await db.exec("drop function if exists public.verw_nk_offene_schritte(timestamptz)");
      expect(await eins("select to_regprocedure('public.verw_nk_offene_schritte(timestamptz)') is null r")).toBe(true);
      const heute = await regel();
      expect(heute).toEqual([{ typ: "regel:tausch_offen", objekt: "t1" }]);
      await db.exec(lies(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`));
      expect(await regel()).toEqual(heute);
    } finally { await db.exec("rollback"); }
  });
  it("③ source « aus » → rien ; « gerechnet » → deux sortes, id hors forme écarté ; tausch illisible n'éteint pas ; erreur → rien", async () => {
    await quelle(`return '{"lauf":"aus"}'::jsonb;`);
    expect(await regel()).toEqual([{ typ: "regel:tausch_offen", objekt: "t1" }]);
    await quelle(`return '{"lauf":"gerechnet","frist_ueberschritten":[{"nk":"nk-2","massnahme":"m1","frist":"2026-12-01"},{"nk":"nk-2","massnahme":"m2","frist":"2026-12-02"},{"nk":"a#b","massnahme":"m","frist":"2026-12-01"}],"wirksamkeit_offen":[{"nk":"nk-7"}]}'::jsonb;`);
    expect(await regel()).toEqual([{ typ: "regel:tausch_offen", objekt: "t1" }, { typ: "regel:nk_frist_ueberschritten", objekt: "nk-2" },
      { typ: "regel:nk_wirksamkeit_offen", objekt: "nk-7" }]);
    await q("update public.app_state set value = '[1,2]' where key = 'state:sonstige_antraege'");
    expect(await regel()).toEqual([{ typ: "regel:nk_frist_ueberschritten", objekt: "nk-2" }, { typ: "regel:nk_wirksamkeit_offen", objekt: "nk-7" }]);
    await q("update public.app_state set value = $1 where key = 'state:sonstige_antraege'", [J(SONST)]);
    await quelle(`raise exception 'kaputt';`);
    expect(await regel()).toEqual([{ typ: "regel:tausch_offen", objekt: "t1" }]);
    await q("update public.app_config set value = value - 'netz:regel_server_1204' where key = 'read_from'");
    await quelle(`return '{"lauf":"gerechnet","frist_ueberschritten":[{"nk":"nk-2"}],"wirksamkeit_offen":[]}'::jsonb;`);
    expect(await regel()).toEqual([]);   // clé du groupe AUS : rien, comme hier
    await q(`update public.app_config set value = value || '{"netz:regel_server_1204":"an"}'::jsonb where key = 'read_from'`);
  });
  it("④ fakt_da : regel:nk_* jugé sur le groupe lu ; non lu → null", async () => {
    const da = (anlass, lage) => eins("select public.netz_motor_fakt_da($1, $2, $3::jsonb) r", ["regel:nk_frist_ueberschritten", anlass, J(lage)]);
    const lage = { ereignisse: { gelesen: ["regel"], liste: [{ typ: "regel:nk_frist_ueberschritten", objekt: "nk-2" }] } };
    expect([await da("nk_frist_ueberschritten:nk-2", lage), await da("nk_frist_ueberschritten:nk-9", lage),
      await da("nk_frist_ueberschritten:nk-2", { ereignisse: { gelesen: [], liste: [] } })]).toEqual([true, false, null]);
    const w = await eins("select public.netz_motor_fakt_da('regel:nk_wirksamkeit_offen', 'nk_wirksamkeit_offen:nk-7', $1::jsonb) r",
      [J({ ereignisse: { gelesen: ["regel"], liste: [{ typ: "regel:nk_wirksamkeit_offen", objekt: "nk-7" }] } })]);
    expect(w).toBe(true);
  });
});
