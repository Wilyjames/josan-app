-- =============================================================================
-- 20261226010700 · AN WIE VIELE GEHT ES IM SAKRA-KANAL (26.12.2026, ordre de COORD)
-- =============================================================================
-- CONSTAT : avant d'écrire à un groupe, la personne doit voir à combien de personnes son message part. Pour les groupes et « Alle Mitarbeiter »
--  l'app le sait déjà ; pour le Sakra-Kanal, rien ne le disait.
-- CE QUE ÇA POSE : sakra_kanal_zahl() → { sakras: n, buero: n }, l'appelant non compté. Deux nombres : aucun nom, aucune id. Lecture seule.
--  · sakras : les fiches qui portent une Schicht 150, 175, 325 ou 350 (la règle de sakra_kanal_ich) ET ont un compte Mitarbeiter actif ;
--  · buero  : les comptes Disposition actifs de profil lnb, chefin, teamleiter, einsatzleiter ou master (ln/kanal.js#KANAL_ROLLEN).
-- QUI : un Sakra (sakra_kanal_ich), ou l'un de ces profils du bureau ; tout autre : 42501.
-- INVERSE : supabase/rollback/20261226010700_sakra_kanal_wie_viele_1226_inverse.sql. Rejouable. Après 20261226010100.
-- BANC : src/__tests__/sakra-schreibt-1226/sakra-zahl-pglite.test.js
-- =============================================================================
create or replace function public.sakra_kanal_zahl()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich      uuid := auth.uid();
  v_rollen constant text[] := array['lnb', 'chefin', 'teamleiter', 'einsatzleiter', 'master'];
  v_sd     jsonb;
  v_sakras integer;
  v_buero  integer;
begin
  if not exists (select 1 from public.profiles p where p.id = ich and p.role::text = 'disposition' and coalesce(p.aktiv, false) and p.drole::text = any (v_rollen)) then
    perform public.sakra_kanal_ich();
  end if;
  begin
    select s.value::jsonb -> 'mitarbeiter' into v_sd from public.app_state s where s.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  with zellen as (
    select z.maid, z.nk, z.funktion, z.zweit
      from public.app_state_ma_zellen z
      join public.app_state_ma_zellen_stand s on s.key = z.key
      join public.app_state w on w.key = z.key and w.version = s.version
     where z.key like 'plan:week:%'
    union all
    select z.maid, public.app_state_ma_namensschluessel(z.name), z.funktion, z.zweit
      from public.app_state w
      left join public.app_state_ma_zellen_stand s on s.key = w.key
     cross join lateral public.app_state_ma_woche_zellen(public.app_state_ma_json(w.value)) z
     where w.key like 'plan:week:%' and s.version is distinct from w.version
  ), traegt as (
    select distinct z.maid, z.nk from zellen z
     where public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit) or btrim(coalesce(z.funktion, '')) ~ '^(325|350)(\s|$)'
  ), fiche as (
    select btrim(e ->> 'id') as id, public.app_state_ma_namensschluessel(e ->> 'name') as nk, lower(btrim(coalesce(e ->> 'email', ''))) as mail
      from jsonb_array_elements(case when jsonb_typeof(v_sd) = 'array' then v_sd else '[]'::jsonb end) e
     where btrim(coalesce(e ->> 'id', '')) <> ''
  )
  select count(distinct p.id)::integer into v_sakras
    from public.profiles p
    join fiche f on f.id = btrim(coalesce(p.mitarbeiter_id, '')) or (btrim(coalesce(p.mitarbeiter_id, '')) = '' and f.mail <> '' and f.mail = lower(btrim(coalesce(p.email, ''))))
   where p.id <> ich and public.team_ma_konto(p.id)
     and exists (select 1 from traegt t where t.maid = f.id or (t.maid is null and t.nk = f.nk));
  select count(*)::integer into v_buero from public.profiles p
   where p.id <> ich and p.role::text = 'disposition' and coalesce(p.aktiv, false) and p.drole::text = any (v_rollen) and not public.ist_testkonto(p.email);
  return jsonb_build_object('sakras', v_sakras, 'buero', v_buero);
end $$;
revoke all on function public.sakra_kanal_zahl() from public, anon;
grant execute on function public.sakra_kanal_zahl() to authenticated, service_role;
comment on function public.sakra_kanal_zahl() is '26.12.2026 : wie viele Personen den Sakra-Kanal lesen, ohne die fragende Person. Nur zwei Zahlen.';
