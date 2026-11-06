import { basisAufbauen, als } from "/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/rv-df2/src/__tests__/droits-fuites/_basis.js";
const db = await basisAufbauen();
const q = async (t, p) => (await db.query(t, p)).rows;
console.log("TRIGGERS", JSON.stringify(await q(`select tgname from pg_trigger where tgrelid = 'public.ma_dokumente'::regclass and not tgisinternal`)));
await q("insert into public.mitarbeiter (id, name, source_key) values ('a0000000-0000-4000-8000-0000000000a1', 'Bert Brandt', 'bert-b')");
await q("insert into public.dokument_typen (id, name, kategorie) values ('c0000000-0000-4000-8000-0000000000c1', 'G25-Untersuchung', 'medizinisch')");
await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am) values ('d0000000-0000-4000-8000-0000000000d1', 'a0000000-0000-4000-8000-0000000000a1', 'c0000000-0000-4000-8000-0000000000c1', '2026-12-24')");
await q("update public.ma_dokumente set ablauf_am = '2027-01-31' where id = 'd0000000-0000-4000-8000-0000000000d1'");
for (const r of ["teamleiter", "qm", "lohn", "verwaltung"]) {
  const x = await als(db, r, async () => { try { return await q(`select typ, left(payload::text, 260) p from public.event_log where payload::text like '%d0000000-0000-4000-8000-0000000000d1%' or ref_text like '%d0000000%'`); } catch (e) { return "ERR " + e.code; } });
  console.log(r, JSON.stringify(x));
  const v = await als(db, r, async () => { try { return (await q(`select count(*)::int n from public.verlauf_seite(null, now() - interval '1 day', null, null, null, null, 500) v where v::text like '%d0000000%'`))[0].n; } catch (e) { return "ERR " + e.code; } });
  console.log(r, "verlauf_seite", v);
}
await db.close();
