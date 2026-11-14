import { weltAufbauen } from "/home/user/josan-app/.claude/worktrees/agent-a5ffc86597c927434/src/__tests__/m2-s-droits/_welt.js";
const db = await weltAufbauen();
const q = async (s) => (await db.query(s)).rows;
console.log(await q("select aktiv, uebernommen from public.waechter_uhr"));
console.log(await q("select conname, pg_get_constraintdef(oid) d from pg_constraint where conrelid='public.waechter_uhr'::regclass"));
try { await q("update public.waechter_uhr set aktiv = true where id=1"); console.log("aktiv ok"); } catch(e) { console.log("aktiv err", e.message); }
try { await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung','uk-bedarf'] where id=1"); console.log("ueb ok"); } catch(e) { console.log("ueb err", e.message); }
console.log(await q("select public.waechter_uhr_ticken() r"));
console.log(JSON.stringify(await q("select letzte_zahlen from public.waechter_uhr")));
console.log(await q("select tgname from pg_trigger where tgrelid='public.notifications'::regclass and not tgisinternal order by 1"));
console.log(await q("select md5(prosrc) m, proname from pg_proc where proname in ('ks_beleg_mahnungen_fuehren','uk_bedarf_fuehren')"));
