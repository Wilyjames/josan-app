// Z1, 25.12.2026 · 20261224017400 : la même lecture, les mêmes droits, le contenu seulement s'il a changé (arbre entier, données inventées).
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { NUR_LESEND, OHNE_KV } from "../../lib/stillLesen1225.js";
import { weltAufbauen, als } from "../m2-s-droits/_welt.js";

const N = "20261224017400_nur_neues_lesen_1225", lies = (p) => fs.readFileSync(`supabase/${p}/${N}${p === "rollback" ? "_inverse" : ""}.sql`, "utf8");
let W; const q = async (s, p) => (await W.query(s, p)).rows, ruf = async (f, a = {}, h = null) => (await q("select public.nur_neues_lesen_1225($1, $2::jsonb, $3)::text t", [f, JSON.stringify(a), h]))[0].t;
beforeAll(async () => { W = await weltAufbauen(); }, 600000); afterAll(async () => { if (W) await W.close(); });

describe(N, () => {
  it("la réponse est celle de la lecture, au caractère ; la même empreinte ne renvoie rien ; un changement renvoie tout", async () => {
    await als(W, "chefin", async () => {
      for (const [f, a, sql] of [["plan_wochen_lesen", { p_tags: ["21.12-27.12.26"] }, "select public.plan_wochen_lesen(array['21.12-27.12.26'])::text t"],
        ["planspiel_buendel_lesen_1223", { p_rufe: [{ f: "zwilling_regler_lesen", a: {} }] }, `select public.planspiel_buendel_lesen_1223('[{"f":"zwilling_regler_lesen","a":{}}]')::text t`]]) {
        const t = await ruf(f, a), h = JSON.parse(t).h; expect(t).toBe(`{"h":"${h}","d":${(await q(sql))[0].t}}`); expect(JSON.parse(await ruf(f, a, h))).toEqual({ h, am: null }); expect(JSON.parse(await ruf(f, a, "x"))).toHaveProperty("d");
      }
    });
    const keys = { keys: ["read_from"] }, h = await als(W, "chefin", async () => JSON.parse(await ruf("app_config", keys)).h);
    await q("update public.app_config set value = value || '{\"z1:probe\":\"an\"}'::jsonb where key = 'read_from'");
    await als(W, "chefin", async () => { const x = JSON.parse(await ruf("app_config", keys, h)); expect(x.h).not.toBe(h); expect(x.d[0].value["z1:probe"]).toBe("an"); });
  });
  it("les droits, page par page, dans l'ordre de l'app", async () => {
    await als(W, "teamleiter", async () => { const soll = await q("select rolle::text, permission from public.role_permissions r order by r.rolle, r.permission offset 1000 limit 1000"); expect(JSON.parse(await ruf("role_permissions", { von: 1000, zahl: 1000 })).d).toEqual(soll); });
  });
  it("refus : la lecture refusée le reste, une lecture hors liste aussi ; anon n'entre pas", async () => {
    const code = (f, a) => q("select public.nur_neues_lesen_1225($1, $2::jsonb)", [f, JSON.stringify(a)]).then(() => "ok", (e) => e.code);
    await als(W, "ma", async () => { const eigen = await q("select public.zwilling_schirm_mein_lesen()").then(() => "ok", (e) => e.code); expect(await code("zwilling_schirm_mein_lesen", {})).toBe(eigen); });
    await als(W, "chefin", async () => { for (const [f, a] of [["kv_zeilen_setzen", {}], ["plan_wochen_lesen", { p_tags: [], x: 1 }], ["app_config", {}]]) expect(await code(f, a)).toBe("22023"); });
    expect((await q("select has_function_privilege('anon', 'public.nur_neues_lesen_1225(text,jsonb,text)', 'execute') x"))[0].x).toBe(false);
  });
  it("lesen:still_1225 : les lectures au nom hors règle ne peuvent rien écrire ; les écritures exemptées ne nomment pas app_state", async () => {
    expect((await q("select distinct p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any($1) and p.provolatile = 'v'", [[...NUR_LESEND]])).map((x) => x.proname)).toEqual([]);
    expect((await q("select distinct p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any($1) and p.prosrc ~* '(insert into|update|delete from) (public\\.)?app_state\\M'", [[...OHNE_KV]])).map((x) => x.proname)).toEqual([]);
  });
  it("retour et repose", async () => { await W.exec(lies("rollback")); expect((await q("select to_regprocedure('public.nur_neues_lesen_1225(text,jsonb,text)') x"))[0].x).toBeNull(); await W.exec(lies("migrations")); await W.exec(lies("migrations")); expect((await q("select to_regprocedure('public.nur_neues_lesen_1225(text,jsonb,text)') x"))[0].x).not.toBeNull(); });
});
