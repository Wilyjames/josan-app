import { basisAufbauen, DF_ALLE } from "/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/rv-df2/src/__tests__/droits-fuites/_basis.js";
import { spielen } from "/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/rv-df2/src/__tests__/bugs947/l15/_pglite-dekor.js";
const db = await basisAufbauen();
const q = async (t, p) => (await db.query(t, p)).rows;
const snap = async () => {
  const f = Object.fromEntries((await q(`select p.oid::regprocedure::text k, pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prokind='f'`)).map(r => [r.k, r.d]));
  const pol = Object.fromEntries((await q(`select tablename||'.'||policyname k, coalesce(qual,'')||'|'||coalesce(with_check,'') d from pg_policies where schemaname='public'`)).map(r => [r.k, r.d]));
  return { f, pol };
};
const a = await snap();
for (let i = 0; i < 2; i++) for (const f of DF_ALLE) await spielen(db, f);
const b = await snap();
for (const kind of ["f", "pol"]) for (const k of new Set([...Object.keys(a[kind]), ...Object.keys(b[kind])])) if (a[kind][k] !== b[kind][k]) {
  console.log("DIFF", kind, k);
  const x = (a[kind][k] || "").split("\n"), y = (b[kind][k] || "").split("\n");
  for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) { console.log("  - " + (x[i] || "").slice(0, 220)); console.log("  + " + (y[i] || "").slice(0, 220)); }
}
// la source de « G25 » dans event_log
await db.exec(`insert into public.app_state (key, value, version) values ('state:verwaltung', '{"dokumentTypen":[{"id":"t-g25","name":"G25-Untersuchung","kategorie":"medizinisch"}],"maDokumente":[{"id":"med-x","mitarbeiterId":"bert-b","typId":"t-g25","ablaufAm":"2026-12-24"}]}', 1) on conflict (key) do update set value = excluded.value`);
console.log("EVENTLOG", JSON.stringify(await q(`select aktion, typ, tabelle, left(ref_text,60) r, left(payload::text, 300) p from public.event_log where payload::text like '%G25%' or coalesce(ref_text,'') like '%G25%' limit 5`)));
await db.close();
