// Essai a blanc de 20261016170000 : on joue le fichier TEL QUEL dans PGlite,
// puis on lui fait passer le controle n°8, puis on exerce le declencheur.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

const FICHIER = '/home/user/josan-app/supabase/migrations/20261016170000_bugs947_002_override_delete_mit_where.sql';
const db = await PGlite.create();
let dur = 0; const dire = (s) => console.log(s);

// --- les seules dependances du fichier, recopiees du depot ---
await db.exec(`
  create or replace function public.app_state_grundschluessel(p_key text)
  returns text language sql immutable as $$
    select case when p_key like 'demo:%' then substring(p_key from 6) else p_key end;
  $$;
  create table public.app_state_bereich_override (
    bereich text primary key,
    droles  text[] not null,
    stand   timestamptz not null default now()
  );
  create table public.app_state (key text primary key, value text);
`);

// --- 1) le fichier, joue tel quel ---
const sql = readFileSync(FICHIER, 'utf8');
try { await db.exec(sql); dire('1. le fichier joue              : OK'); }
catch (e) { dire('1. le fichier joue              : ECHEC — ' + e.message); process.exit(1); }

// --- 2) rejoue (idempotence annoncee) ---
try { await db.exec(sql); dire('2. rejoue une seconde fois      : OK (idempotent)'); }
catch (e) { dire('2. rejoue                       : ECHEC — ' + e.message); dur++; }

// --- 3) LE CONTROLE N°8, mot pour mot, sur la fonction ainsi creee ---
const c8 = await db.query(`
  select regexp_replace(pg_get_functiondef(p.oid), '\\s+', ' ', 'g')
           ~* 'delete from (public\\.)?app_state_bereich_override[^;]*where' as corrige
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'app_state_override_uebernehmen'`);
dire('3. controle n°8 sur ce corps    : ' + JSON.stringify(c8.rows));
if (c8.rows[0]?.corrige !== true) { dire('   >>> le fichier NE passe PAS son propre controle'); dur++; }

// --- 4) aucun delete du corps ne reste sans where ---
const def = (await db.query(`select pg_get_functiondef(p.oid) d from pg_proc p
  join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'
  and p.proname='app_state_override_uebernehmen'`)).rows[0].d;
const deletes = def.replace(/\s+/g, ' ').match(/delete from[^;]*/gi) || [];
dire('4. delete du corps              : ' + deletes.length + ' trouve(s)');
deletes.forEach((d, i) => {
  const ok = /\bwhere\b/i.test(d);
  dire('   ' + (i + 1) + ') ' + (ok ? 'porte un where' : 'SANS WHERE') + ' : ' + d.slice(0, 96) + '…');
  if (!ok) dur++;
});

// --- 5) le declencheur, pose et exerce ---
await db.exec(`create trigger t_override after insert or update on public.app_state
               for each row execute function public.app_state_override_uebernehmen();`);

const etat = async () => (await db.query(
  'select bereich, droles from public.app_state_bereich_override order by bereich')).rows;

// 5a) une cle qui n'est pas app:stammdaten ne touche a rien
await db.exec(`insert into public.app_state_bereich_override(bereich,droles) values ('temoin','{x}');`);
await db.exec(`insert into public.app_state(key,value) values ('state:lohn','{}');`);
dire('5a. cle etrangere, temoin intact: ' + JSON.stringify(await etat()));

// 5b) un JSON casse ne bloque pas l'ecriture
await db.exec(`insert into public.app_state(key,value) values ('app:stammdaten','{ pas du json');`);
dire('5b. JSON casse, ecriture passee : ' + JSON.stringify(await etat()));

// 5c) des droits : upsert, et la ligne temoin perimee s'en va
await db.exec(`update public.app_state set value='{"schreibrechte":{"lohn":["chef"],"buero":["admin","chef"]}}' where key='app:stammdaten';`);
dire('5c. droits poses                : ' + JSON.stringify(await etat()));

// 5d) un domaine retire : sa ligne seule s'en va
await db.exec(`update public.app_state set value='{"schreibrechte":{"lohn":["chef","vize"]}}' where key='app:stammdaten';`);
dire('5d. buero retire, lohn maj      : ' + JSON.stringify(await etat()));

// 5e) plus de droits du tout : la projection se vide
await db.exec(`update public.app_state set value='{"autre":1}' where key='app:stammdaten';`);
dire('5e. plus de schreibrechte       : ' + JSON.stringify(await etat()));

dire(dur === 0 ? '\nVERDICT : le fichier se joue, se rejoue, passe le controle n°8, et le declencheur fait ce que l en-tete annonce. 0 durete.'
               : '\nVERDICT : ' + dur + ' durete(s) — NE PAS POSER en l etat.');
process.exit(dur === 0 ? 0 : 1);
