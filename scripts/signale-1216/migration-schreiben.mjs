#!/usr/bin/env node
// =============================================================================
// scripts/signale-1216/migration-schreiben.mjs — SIGNALE 16.12 : écrit la migration serveur et son inverse
// À PARTIR de la source unique (src/modules/signale1216/signalPlan.js). Ne pas modifier les .sql à la main.
//   node scripts/signale-1216/migration-schreiben.mjs           → réécrit les deux fichiers
//   node scripts/signale-1216/migration-schreiben.mjs --check   → sort en erreur s'ils ne sont pas à jour
// La migration est ÉCRITE seulement (jamais appliquée par ce script), additive, réversible, inerte clé AUS.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { SIGNALE, BUERO, SIGNALE_V2_SCHALTER } from "../../src/modules/signale1216/signalPlan.js";
import { signalePlanNachDeltas } from "../adapt-jumeau-1216/deltas-1218.mjs";   // ROUGES 1218

const NAME = "20261216300000_signale_v2";
const MIG = path.join(process.cwd(), "supabase/migrations", `${NAME}.sql`);
const INV = path.join(process.cwd(), "supabase/rollback", `${NAME}_inverse.sql`);
const lit = (x) => (x == null ? "null" : `'${String(x).replace(/'/g, "''")}'`);
const arr = (a) => `array[${a.map(lit).join(", ")}]::text[]`;

// une ligne par type de notification (les sources « glocke:<typ> » sans variante « #… », qui dépendent du contenu)
export function planZeilen() {
  const z = [];
  for (const s of SIGNALE) for (const v of s.vorher || []) {
    const m = /^glocke:([a-z0-9_-]+)$/.exec(v);
    if (!m) continue;
    z.push({ typ: m[1], neu: s.typ, profile: s.an.filter((p) => BUERO.includes(p)), kanal: s.kanal, ablauf: s.ablauf,
      fristStd: s.frist && s.frist.std != null ? s.frist.std : null, fristWt: s.frist && s.frist.wt != null ? s.frist.wt : null });
  }
  // un type dont le destinataire dépend du contenu (« glocke:antrag_neu#urlaub » …) : sans profil imposé (rien n'est redirigé),
  // canal « sofort » ; seules les copies aux comptes qui ne portent pas le profil adressé tombent (titulaire présent)
  const varianten = new Map();
  for (const s of SIGNALE) for (const v of s.vorher || []) {
    const m = /^glocke:([a-z0-9_-]+)#/.exec(v);
    if (m && !z.some((x) => x.typ === m[1]) && !varianten.has(m[1])) varianten.set(m[1], s.typ);
  }
  for (const [typ, neu] of varianten) z.push({ typ, neu, profile: [], kanal: "sofort", ablauf: null, fristStd: null, fristWt: null });
  return z.sort((a, b) => a.typ.localeCompare(b.typ));
}

// les tâches planifiées fondues (appliquées seulement par signale_v2_cron_anwenden(), jamais par la migration)
export const CRON_FUSION = Object.freeze([
  { neu: "signale-v2-fuhrpark", schedule: "9 4,5 * * *", alt: ["fuhrpark-glocken", "fuhrpark-tuev-60", "n3-fz-tuev-sortie", "fuhrpark-fristen", "fuhrpark-fs-60", "fuhrpark-adac"],
    grund: "6 tâches lisent les mêmes véhicules, 12 passages par jour pour un fait quotidien → 1 tâche, 2 passages (heure d'été / d'hiver)" },
  { neu: "signale-v2-ln-woche", schedule: "35 5 * * 1", alt: ["ln-offenbach-ln-fehlt", "n3-ln-kw-fehlt-alle"],
    grund: "même lundi, même type ln_kw_fehlt, mêmes destinataires, à 5 min d'écart → une tâche qui joue les deux périmètres l'un après l'autre" },
]);
export const CRON_TAKT = Object.freeze([
  { job: "team-anforderung-auto-erinnern", schedule: "3 * * * *", grund: "Fristen en jours : horaire au lieu de */15 (96 → 24 passages par jour)" },
]);

export function migrationSql() {
  const zeilen = planZeilen();
  const values = zeilen.map((z) => `  (${lit(z.typ)}, ${lit(z.neu)}, ${arr(z.profile)}, ${lit(z.kanal)}, ${lit(z.ablauf)}, ${z.fristStd ?? "null"}, ${z.fristWt ?? "null"})`).join(",\n");
  const fusion = CRON_FUSION.map((f) => `  (${lit(f.neu)}, ${lit(f.schedule)}, ${arr(f.alt)}, ${lit(f.grund)})`).join(",\n");
  const takt = CRON_TAKT.map((t) => `  (${lit(t.job)}, ${lit(t.schedule)}, ${lit(t.grund)})`).join(",\n");
  return `-- =============================================================================
-- ${NAME} — SIGNALE 16.12 : les Glocken suivent la source unique des signaux (clé ${SIGNALE_V2_SCHALTER}).
-- GÉNÉRÉ par scripts/signale-1216/migration-schreiben.mjs depuis src/modules/signale1216/signalPlan.js — ne pas modifier.
-- ÉCRITE, non appliquée. ADDITIVE (tables, fonctions, un déclencheur, une tâche) ; inverse :
-- supabase/rollback/${NAME}_inverse.sql. INERTE clé AUS : le déclencheur rend la ligne telle quelle, le digest sort
-- à la première ligne, les tâches fondues ne changent que par un appel explicite (signale_v2_cron_anwenden).
-- Ne touche PAS : les index et la purge de public.notifications (FIX-SERVEUR), la boucle du jumeau (FIX-SERVEUR),
-- la paie (aucun type de paie dans le plan, aucune table de paie lue), le moteur netz_motor_ticken.
--  ① signale_v2_plan : une ligne par type de notification → type v2, profils porteurs, canal, pas, Frist.
--  ② déclencheur trg_01_signale_v2 (BEFORE INSERT on notifications), clé AN seulement :
--     · une copie à un profil du bureau qui ne porte pas le pas (dispo:<x>, x hors profils) ne part plus ; le porteur la
--       reçoit une fois (même quelle_id + « :sv2:<profil> ») ; un compte qui reçoit dispo:<x> sans porter x (expansion de
--       l'Administrator, comptes à plusieurs profils : Lohn, QM, GF) n'a plus la copie, si un titulaire de x existe ;
--       dispo:master seulement pour les décisions de l'Administrator ;
--     · Lohn ne reçoit plus aucun type du plan (aucun n'est de paie) ;
--     · canal : daten.signal_kanal ; « still » et « digest » ne poussent pas (push_ergebnis = 'nur_glocke') ;
--     · adresses personnelles (konto:, ma:) : jamais redirigées (la personne concernée).
--  ③ signale_v2_digest_zustellen() + tâche « signale-v2-digest » (06:13 et 07:13 UTC, une fois par jour et par compte) :
--     une Sammelmeldung poussée par compte qui a des cloches « digest » non lues du jour. Le digest du moteur
--     (netz-signal-digest) ne sert que les actions du moteur : les émetteurs directs n'y passent pas (constat SIGNALE).
--  ④ tâches fondues : signale_v2_cron_anwenden() / signale_v2_cron_zurueck() (la 2e remet EXACTEMENT les tâches d'avant,
--     gardées dans signale_v2_cron_vorher).
--  ⑤ paliers en Std. : signale_v2_stufe(typ, seit, jetzt) → 0..3 pour un type à Frist en Std. (+0 / +4 / +8 Std.).
-- =============================================================================

create or replace function public.signale_v2_an()
returns boolean language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  select coalesce((select value ->> '${SIGNALE_V2_SCHALTER}' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- ① le plan
create table if not exists public.signale_v2_plan (
  typ text primary key,
  neu_typ text not null,
  profile text[] not null default '{}',
  kanal text not null check (kanal in ('sofort', 'digest', 'still')),
  ablauf text,
  frist_std numeric,
  frist_wt int
);
alter table public.signale_v2_plan enable row level security;
revoke all on public.signale_v2_plan from anon, authenticated;
delete from public.signale_v2_plan;
insert into public.signale_v2_plan (typ, neu_typ, profile, kanal, ablauf, frist_std, frist_wt) values
${values};

-- ② le déclencheur
create or replace function public.signale_v2_vor_einfuegen()
returns trigger language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare
  p public.signale_v2_plan%rowtype;
  v_an text;
  v_drole text;
  v_quelle text;
  v_prof text;
begin
  if pg_trigger_depth() > 1 or not public.signale_v2_an() then return new; end if;
  select * into p from public.signale_v2_plan where typ = new.typ;
  if not found then return new; end if;
  v_an := coalesce(new.an, '');
  if v_an like 'dispo:%' and cardinality(p.profile) > 0 then
    if substr(v_an, 7) <> all (p.profile) then
      -- une copie : elle ne part plus ; le porteur la reçoit, une fois
      v_quelle := coalesce(new.quelle_id, 'sv2:' || new.typ || ':' || md5(coalesce(new.titel, '') || '|' || coalesce(new.text, '') || '|' || current_date::text));
      foreach v_prof in array p.profile loop
        insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id, push_gesendet_am, push_ergebnis)
        select e, 'dispo:' || v_prof, new.typ, new.prioritaet, new.titel, new.text, new.ziel,
               coalesce(new.daten, '{}'::jsonb) || jsonb_build_object('signal_kanal', p.kanal, 'signal_typ', p.neu_typ, 'signal_umgeleitet_von', substr(v_an, 7)),
               v_quelle || ':sv2:' || v_prof, new.absender_id,
               case when p.kanal = 'sofort' then null else now() end,
               case when p.kanal = 'sofort' then null else 'nur_glocke' end
          from public.glocke_empfaenger('dispo:' || v_prof) e
         where not exists (select 1 from public.profiles pr where pr.id = e and pr.drole <> v_prof and pr.drole <> all (p.profile)
                             and exists (select 1 from public.glocke_empfaenger('dispo:' || v_prof) e2 join public.profiles p2 on p2.id = e2 where p2.drole = v_prof))
        on conflict do nothing;
      end loop;
      return null;
    end if;
  end if;
  if v_an like 'dispo:%' then
    -- l'Administrator n'est destinataire que de ses propres décisions (master dans les profils du pas)
    if substr(v_an, 7) = 'master' and 'master' <> all (p.profile) then return null; end if;
    -- un compte reçoit dispo:<x> sans porter x (expansion Admin, compte à plusieurs profils : Lohn, QM, GF…) : la copie tombe,
    -- SEULEMENT si un autre compte porte x comme profil principal (jamais de signal perdu)
    select drole into v_drole from public.profiles where id = new.empfaenger_id;
    if v_drole is not null and v_drole <> substr(v_an, 7) and v_drole <> all (p.profile)
       and exists (select 1 from public.glocke_empfaenger(v_an) e join public.profiles pr on pr.id = e
                    where e <> new.empfaenger_id and pr.drole = substr(v_an, 7)) then
      return null;
    end if;
  end if;
  new.daten := coalesce(new.daten, '{}'::jsonb) || jsonb_build_object('signal_kanal', p.kanal, 'signal_typ', p.neu_typ);
  if p.kanal in ('still', 'digest') and new.push_gesendet_am is null then
    new.push_gesendet_am := now();
    new.push_ergebnis := 'nur_glocke';
  end if;
  return new;
end;
$$;
drop trigger if exists trg_01_signale_v2 on public.notifications;
create trigger trg_01_signale_v2 before insert on public.notifications
  for each row execute function public.signale_v2_vor_einfuegen();

-- ③ le digest : une Sammelmeldung par compte et par jour
create or replace function public.signale_v2_digest_zustellen()
returns int language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare v_n int := 0;
begin
  if not public.signale_v2_an() then return 0; end if;
  perform set_config('josan.intern', 'on', true);
  with offen as (
    select n.empfaenger_id, n.daten ->> 'signal_typ' t, count(*) k
      from public.notifications n
     where n.daten ->> 'signal_kanal' = 'digest' and n.gelesen_am is null and n.created_at > now() - interval '1 day'
     group by 1, 2
  ), je as (
    select empfaenger_id, sum(k)::int summe, string_agg(k || ' × ' || t, ', ' order by t) liste from offen group by 1
  ), neu as (
    insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id)
    select je.empfaenger_id, 'konto:' || je.empfaenger_id, 'signal_sammlung', 'info',
           'Deine Sammelmeldung: ' || je.summe || ' offen', je.liste, '{"view":"notifications"}'::jsonb,
           jsonb_build_object('signal_kanal', 'sofort', 'signal_typ', 'signal_sammlung'),
           'sv2-digest:' || je.empfaenger_id || ':' || (now() at time zone 'Europe/Berlin')::date
      from je
    on conflict do nothing
    returning 1
  )
  select count(*) into v_n from neu;
  return v_n;
end;
$$;
revoke all on function public.signale_v2_digest_zustellen() from public, anon, authenticated;
select cron.schedule('signale-v2-digest', '13 5,6 * * *', 'select public.signale_v2_digest_zustellen()');

-- ④ les tâches fondues (appliquées par un appel explicite, jamais par cette migration)
create table if not exists public.signale_v2_cron_fusion (neu text primary key, schedule text not null, alt text[] not null, grund text not null);
create table if not exists public.signale_v2_cron_takt (job text primary key, schedule text not null, grund text not null);
create table if not exists public.signale_v2_cron_vorher (jobname text primary key, schedule text not null, command text not null, active boolean);
alter table public.signale_v2_cron_fusion enable row level security;
alter table public.signale_v2_cron_takt enable row level security;
alter table public.signale_v2_cron_vorher enable row level security;
revoke all on public.signale_v2_cron_fusion, public.signale_v2_cron_takt, public.signale_v2_cron_vorher from anon, authenticated;
delete from public.signale_v2_cron_fusion;
insert into public.signale_v2_cron_fusion (neu, schedule, alt, grund) values
${fusion};
delete from public.signale_v2_cron_takt;
insert into public.signale_v2_cron_takt (job, schedule, grund) values
${takt};

create or replace function public.signale_v2_cron_anwenden()
returns jsonb language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare f record; t record; j record; v_cmd text; v_out jsonb := '[]'::jsonb;
begin
  if not public.signale_v2_an() then raise exception 'signale_v2: Schlüssel ${SIGNALE_V2_SCHALTER} ist nicht an' using errcode = '55000'; end if;
  for f in select * from public.signale_v2_cron_fusion order by neu loop
    if exists (select 1 from cron.job where jobname = f.neu) then continue; end if;
    select string_agg(command, '; ' order by array_position(f.alt, jobname)) into v_cmd from cron.job where jobname = any (f.alt);
    if v_cmd is null then continue; end if;
    for j in select * from cron.job where jobname = any (f.alt) loop
      insert into public.signale_v2_cron_vorher values (j.jobname, j.schedule, j.command, j.active) on conflict (jobname) do nothing;
      perform cron.unschedule(j.jobname);
    end loop;
    perform cron.schedule(f.neu, f.schedule, v_cmd);
    v_out := v_out || jsonb_build_object('neu', f.neu, 'alt', f.alt);
  end loop;
  for t in select * from public.signale_v2_cron_takt loop
    for j in select * from cron.job where jobname = t.job and schedule <> t.schedule loop
      insert into public.signale_v2_cron_vorher values (j.jobname, j.schedule, j.command, j.active) on conflict (jobname) do nothing;
      perform cron.unschedule(j.jobname);
      perform cron.schedule(j.jobname, t.schedule, j.command);
      v_out := v_out || jsonb_build_object('takt', t.job, 'schedule', t.schedule);
    end loop;
  end loop;
  return v_out;
end;
$$;

create or replace function public.signale_v2_cron_zurueck()
returns int language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare f record; j record; v_n int := 0;
begin
  for f in select * from public.signale_v2_cron_fusion loop
    if exists (select 1 from cron.job where jobname = f.neu) then perform cron.unschedule(f.neu); end if;
  end loop;
  for j in select * from public.signale_v2_cron_vorher loop
    if exists (select 1 from cron.job where jobname = j.jobname) then perform cron.unschedule(j.jobname); end if;
    perform cron.schedule(j.jobname, j.schedule, j.command);
    v_n := v_n + 1;
  end loop;
  delete from public.signale_v2_cron_vorher;
  return v_n;
end;
$$;
revoke all on function public.signale_v2_cron_anwenden(), public.signale_v2_cron_zurueck() from public, anon, authenticated;

-- ⑤ paliers en Std. (pas urgents) : 0 = porteur (à la Frist), 1 = Vertretung (+4 Std.), 2 = GF (+8 Std.) ; null = type en Werktage
create or replace function public.signale_v2_stufe(p_typ text, p_seit timestamptz, p_jetzt timestamptz default now())
returns int language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  select case when p.frist_std is null or p_seit is null then null
              when p_jetzt < p_seit + make_interval(secs => (p.frist_std * 3600)::double precision) then null
              when p_jetzt < p_seit + make_interval(secs => ((p.frist_std + 4) * 3600)::double precision) then 0
              when p_jetzt < p_seit + make_interval(secs => ((p.frist_std + 8) * 3600)::double precision) then 1
              else 2 end
    from public.signale_v2_plan p where p.typ = p_typ;
$$;
`;
}

export function inverseSql() {
  return `-- =============================================================================
-- ${NAME}_inverse — SIGNALE 16.12 : retire tout ce que ${NAME} a posé. GÉNÉRÉ (scripts/signale-1216/migration-schreiben.mjs).
-- Remet d'abord les tâches d'avant si elles avaient été fondues (signale_v2_cron_zurueck), puis retire le reste.
-- Les cloches déjà écrites restent (leur daten.signal_kanal est sans effet sans le déclencheur) ; les Sammelmeldungen
-- « signal_sammlung » déjà posées restent lisibles.
-- =============================================================================
do $$ begin
  if to_regprocedure('public.signale_v2_cron_zurueck()') is not null then perform public.signale_v2_cron_zurueck(); end if;
end $$;
do $$ begin
  if exists (select 1 from cron.job where jobname = 'signale-v2-digest') then perform cron.unschedule('signale-v2-digest'); end if;
end $$;
drop trigger if exists trg_01_signale_v2 on public.notifications;
drop function if exists public.signale_v2_vor_einfuegen();
drop function if exists public.signale_v2_digest_zustellen();
drop function if exists public.signale_v2_cron_anwenden();
drop function if exists public.signale_v2_cron_zurueck();
drop function if exists public.signale_v2_stufe(text, timestamptz, timestamptz);
drop table if exists public.signale_v2_cron_vorher;
drop table if exists public.signale_v2_cron_takt;
drop table if exists public.signale_v2_cron_fusion;
drop table if exists public.signale_v2_plan;
drop function if exists public.signale_v2_an();
`;
}

if (process.argv[1] && process.argv[1].endsWith("migration-schreiben.mjs")) {
  const soll = [[MIG, migrationSql()], [INV, inverseSql()]];
  if (process.argv.includes("--check")) {
    const alt = soll.filter(([f, s]) => !fs.existsSync(f) || (f === MIG ? signalePlanNachDeltas(fs.readFileSync(f, "utf8")) : fs.readFileSync(f, "utf8")) !== s);   // ROUGES 1218 : 300000 posée + deltas
    if (alt.length) { console.error(`nicht aktuell: ${alt.map(([f]) => path.relative(process.cwd(), f)).join(", ")}`); process.exit(1); }
    console.log("signale_v2 Migration aktuell");
  } else {
    if (fs.existsSync(MIG)) { console.error("20261216300000 est posée (prod) : ne pas la réécrire — écrire un delta (scripts/adapt-jumeau-1216/deltas-1218.mjs)"); process.exit(1); }   // ROUGES 1218
    for (const [f, s] of soll) fs.writeFileSync(f, s);
    console.log(`geschrieben: ${planZeilen().length} Typen, ${CRON_FUSION.length} Fusionen`);
  }
}
