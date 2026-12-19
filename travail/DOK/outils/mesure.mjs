import { sql } from "/home/user/wt-cmp/scripts/v10/balayage/sql-mondes.mjs";
const M = process.argv[2] || "production";
const q = {
  corps: "select md5(p.prosrc) || ' ' || p.proname x from pg_proc p where p.proname in ('netz_schutz_wortliste','netz_eskalation_ketten') order by p.proname",
  roh28: "explain (analyze, timing off, summary on) select public.netz_zwilling_verlauf_roh(28, null)",
  salzen: "explain (analyze, timing off, summary on) select public.netz_perf_salzen(public.netz_zwilling_verlauf_roh(28, null), 'mesure')",
  geld1: "explain (analyze, timing off, summary on) select public.netz_geld_stufe1_verlauf('mesure')",
  eskal: "explain (analyze, timing off, summary on) select public.netz_eskalation_ketten()",
};
for (const [k, s] of Object.entries(q)) {
  const t0 = Date.now();
  try {
    const r = await sql(M, `begin transaction read only; ${s}; rollback;`);
    const txt = JSON.stringify(r);
    const ex = txt.match(/Execution Time: [\d.]+ ms/g);
    console.log(k, ex ? ex.join(" ") : txt.slice(0, 300), `(${Date.now() - t0} ms mur)`);
  } catch (e) { console.log(k, "ERREUR", String(e.message || e).slice(0, 200)); }
}
