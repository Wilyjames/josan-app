// ============================================================
//  C20 (17.12.2026) · ANON N'EXÉCUTE PLUS QUE konto_vor_anfrage() — 20261217420100_c20_anon_rechte (PGlite, arbre entier).
//  DONNÉES INVENTÉES (monde de banc _welt.js, privilèges par défaut de la plateforme).
//   ① catalogue : de public, anon n'exécute que konto_vor_anfrage() ; les trois signale_v2 fermées à anon et authenticated,
//      service_role garde son droit ;
//   ② appels : anon et un compte connecté reçoivent 42501 sur les trois ; service_role passe ;
//   ③ l'app marche comme avant : clé signale_v2 AN, une insertion dans notifications par un rôle SANS aucun droit
//      d'exécution passe par trg_01_signale_v2 et reçoit son canal (le trigger ne demande pas EXECUTE) ;
//   ④ inverse : EXECUTE rendu à PUBLIC (état de 20261216300000), puis la migration se rejoue (idempotente).
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const DATEI = "20261217420100_c20_anon_rechte.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${DATEI.replace(".sql", "_inverse.sql")}`, "utf8");
const DREI = ["public.signale_v2_an()", "public.signale_v2_vor_einfuegen()",
  "public.signale_v2_stufe(text,timestamp with time zone,timestamp with time zone)"];
const AUFRUFE = ["select public.signale_v2_an() r", "select public.signale_v2_stufe('antrag_neu', now(), now()) r"];
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const anonFunktionen = async () => (await q(`select p.oid::regprocedure::text s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute') order by 1`)).map((r) => r.s);
async function als(wer, sql) {
  await W.exec("begin");
  try {
    if (wer === "anon") { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "anon" })]); await W.exec("set local role anon"); }
    else if (wer === "service") { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]); await W.exec("set local role service_role"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]); await W.exec("set local role authenticated"); }
    await q(sql);
    await W.exec("commit");
    return "ok";
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}

describe("C20 — anon n'exécute plus que konto_vor_anfrage()", () => {
  beforeAll(async () => { W = await weltAufbauen(); }, 600000);
  afterAll(async () => { if (W) await W.close(); });

  it("① catalogue : anon n'exécute que konto_vor_anfrage() ; les trois fermées, service_role garde son droit", async () => {
    expect(await anonFunktionen()).toEqual(["konto_vor_anfrage()"]);
    for (const f of DREI) {
      const r = (await q(`select has_function_privilege('anon', $1::regprocedure, 'execute') a, has_function_privilege('authenticated', $1::regprocedure, 'execute') u,
        has_function_privilege('service_role', $1::regprocedure, 'execute') s`, [f]))[0];
      expect(r, f).toEqual({ a: false, u: false, s: true });
    }
  });

  it("② appels : anon et compte connecté → 42501 ; service_role passe", async () => {
    for (const sql of AUFRUFE) {
      expect(await als("anon", sql), `anon ${sql}`).toBe("42501");
      expect(await als("chefin", sql), `chefin ${sql}`).toBe("42501");
      expect(await als("ma", sql), `ma ${sql}`).toBe("42501");
      expect(await als("service", sql), `service ${sql}`).toBe("ok");
    }
  });

  it("③ l'app marche comme avant : le trigger signale_v2 range une notification insérée par un rôle sans droit d'exécution", async () => {
    await W.exec("begin");
    try {
      await q(`insert into public.app_config (key, value) values ('read_from', '{"concept:signale_v2_1216":"an"}'::jsonb)
        on conflict (key) do update set value = public.app_config.value || excluded.value`);
      await W.exec("create role c20_schreiber nologin bypassrls; grant usage on schema public to c20_schreiber; grant insert, select on public.notifications to c20_schreiber");
      expect((await q("select has_function_privilege('c20_schreiber', 'public.signale_v2_vor_einfuegen()'::regprocedure, 'execute') x"))[0].x).toBe(false);
      await W.exec("set local role c20_schreiber");
      await q("insert into public.notifications (empfaenger_id, typ, titel, text) values ($1, 'antrag_neu', 'Antrag', 'Neuer Antrag')", [KONTEN.chefin.sub]);
      const r = (await q("select daten from public.notifications where typ = 'antrag_neu' and empfaenger_id = $1 order by created_at desc limit 1", [KONTEN.chefin.sub]))[0];
      expect(r.daten).toMatchObject({ signal_kanal: "sofort", signal_typ: "abwesenheit_offen" });
    } finally { await W.exec("rollback"); }
  });

  it("④ inverse : EXECUTE rendu à PUBLIC, puis la migration se rejoue", async () => {
    expect(MIG.replace(/--.*$/gm, "")).not.toMatch(/\b(grant|drop|delete|truncate|update|insert)\b/i);
    await W.exec(INV);
    expect(await anonFunktionen()).toEqual(["konto_vor_anfrage()", "signale_v2_an()", "signale_v2_stufe(text,timestamp with time zone,timestamp with time zone)", "signale_v2_vor_einfuegen()"]);
    await W.exec(MIG);
    await W.exec(MIG);
    expect(await anonFunktionen()).toEqual(["konto_vor_anfrage()"]);
  });
});
