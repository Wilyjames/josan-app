#!/usr/bin/env node
// PROFILS-1111 · verw-l · LE PLAN DU SERVEUR derrière le tic de relève (PR-verw-l-01).
// Monde PGlite du banc (toutes les migrations + seed) + N clés inventées dans app_state ; la requête de
// src/supabase.js#aenderungenSeit (key, version, updated_at ; updated_at > seit ; order by updated_at ; limit 1000),
// jouée sous le rôle `authenticated` avec les claims d'un compte Verwaltung, comme PostgREST.
//   node scripts/profils-1111/verw-l-serveur-plan.mjs [--zeilen 5000]
// Sortie JSON : nœuds du plan, lignes lues, lignes écartées par le filtre. ROUGE (exit 1) tant que le plan est un
// parcours séquentiel de toute la table ; VERT (exit 0) quand il passe par un index sur updated_at.
import { weltBauen, KONTEN } from "../r33/boot-bank/welt.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const N = Number(arg("zeilen", 5000));
const { db } = await weltBauen({ ma: 66 });
await db.query(`insert into public.app_state (key, value, version, updated_at)
  select 'geo:bank-plan-' || g, '{"lat":49.4,"lon":8.6}', 1, now() - (g || ' minutes')::interval from generate_series(1, $1) g on conflict (key) do nothing`, [N]);
await db.exec("analyze public.app_state");
const k = KONTEN.find((x) => x.drole === "verwaltung");
const plan = await db.transaction(async (tx) => {
  await tx.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify({ sub: k.id, role: "authenticated" }), k.id]);
  await tx.exec("set local role authenticated");
  const r = await tx.query(`explain (analyze, format json) select key, version, updated_at from public.app_state where updated_at > now() - interval '2 minutes' order by updated_at asc limit 1000`);
  return r.rows[0]["QUERY PLAN"][0];
});
const knoten = []; const geh = (p) => { knoten.push({ typ: p["Node Type"], relation: p["Relation Name"] || null, index: p["Index Name"] || null, zeilen: p["Actual Rows"], verworfen: p["Rows Removed by Filter"] ?? null }); for (const c of p.Plans || []) geh(c); };
geh(plan.Plan);
const gesamt = Number((await db.query("select count(*)::int n from public.app_state")).rows[0].n);
const seq = knoten.find((x) => x.typ === "Seq Scan" && x.relation === "app_state");
const aus = { zeilen_in_app_state: gesamt, ausfuehrung_ms: Math.round(plan["Execution Time"] * 10) / 10, knoten, seq_scan: !!seq, gelesen_fuer_nichts: seq ? seq.verworfen : 0 };
console.log(JSON.stringify(aus, null, 1));
process.exit(seq ? 1 : 0);
