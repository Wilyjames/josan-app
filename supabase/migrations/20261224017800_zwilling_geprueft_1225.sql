-- =============================================================================
-- 20261224017800_zwilling_geprueft_1225 · ZWILLING-SMART-3 (25.12.2026 ; ordre de COORD, 04:17 : « une petite table, droits du dossier, effacement automatique après sept jours, jamais de raison d'absence dedans »)
-- CE QU'UN BOUTON A RÉGLÉ ET QUE LA SOURCE RELUE A CONFIRMÉ, gardé jusqu'au lendemain et vu par les collègues du même service.
-- Une ligne = la cause, la chose par son numéro, l'écran qu'il faut avoir, l'heure. Aucun nom, aucun texte, aucun montant, aucun motif ; ni qui a appuyé.
-- DROITS : ceux du dossier (src/lib/zwilling/dossierSpeicher1225.js#dossierDarf) : le service de la chose → la permission « ansicht.<écran> ». Lire et écrire demandent la même.
-- CLÉ : read_from["zwilling:dossier_1225"]. AUS : la porte rend une liste vide et n'écrit rien. Sans cette migration, l'app garde ses lignes sur l'appareil.
-- EFFACEMENT : après sept jours une ligne n'est plus rendue, et la tâche de nuit l'enlève.
-- La liste « geprueft » du compte (20261224017600) reste où elle est ; l'app ne la lit plus.
-- INVERSE : supabase/rollback/20261224017800_zwilling_geprueft_1225_inverse.sql · BANC : src/__tests__/smart-srv/zwilling-geprueft-1225-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_geprueft (
  ursache text not null check (ursache ~ '^[a-z_]{2,40}$'),
  ding    text not null check (ding ~ '^[A-Za-z0-9_:.|~#-]+$' and char_length(ding) <= 300 and ding !~* '(krank|urlaub|attest|elternzeit|mutterschutz)'),
  sicht   text not null check (sicht ~ '^[a-z_]{2,40}$'),
  am      timestamptz not null,
  primary key (ursache, ding)
);
create index if not exists zwilling_geprueft_am on public.zwilling_geprueft (am desc);
alter table public.zwilling_geprueft enable row level security;
revoke all on public.zwilling_geprueft from public, anon, authenticated, service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
    ('zwilling_geprueft', 'system', '25.12 (20261224017800) : was gelöst und nachgelesen ist, nur Kennungen, sieben Tage.', null, 0)
  on conflict (tabelle) do nothing;
end $kl$;

-- le service d'une chose → l'écran (même table que dossierSpeicher1225.js ; un essai compare les deux)
create or replace function public.zwilling_geprueft_sicht(p_ursache text, p_dienst text)
returns text language sql immutable set search_path = '' as $$
  select case when p_ursache = 'abwesend' then 'abwesenheiten' when p_ursache = 'person' then 'plan' else case p_dienst
    when 'lohn' then 'lohnmonat' when 'verwaltung' then 'dokumente' when 'einsatzleiter' then 'plan' when 'fuhrpark' then 'fzliste' when 'kraftstoff' then 'fuel'
    when 'material' then 'material' when 'lnb' then 'ln' when 'qm' then 'qmcockpit' when 'unterkunft' then 'unterkunft' when 'fahrgemeinschaft' then 'fahrgemeinschaft'
    when 'statistiker' then 'rentab' when 'projektmanager' then 'projekte' when 'teamleiter' then 'durchfuehrung' when 'chefin' then 'entscheidungen' end end;
$$;
revoke all on function public.zwilling_geprueft_sicht(text, text) from public, anon, authenticated, service_role;

/* La seule porte : poser ce qui a changé ([] : rien), et recevoir ce que ce profil a le droit de voir.
   p = [{ id: « cause¦chose », dienst, da: true|false, am }]. Une ligne mal formée ou sans droit est passée, jamais une erreur : elle bloquerait les autres sur l'appareil. */
create or replace function public.zwilling_geprueft_tausch(p jsonb default '[]'::jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  e record;
  v_darf text[];
begin
  if not exists (select 1 from public.profiles x where x.id = auth.uid() and coalesce(x.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if not coalesce((select c.value ->> 'zwilling:dossier_1225' = 'an' from public.app_config c where c.key = 'read_from'), false) then return '[]'::jsonb; end if;
  select coalesce(array_agg(s), '{}') into v_darf
    from unnest(array['lohnmonat', 'dokumente', 'plan', 'fzliste', 'fuel', 'material', 'ln', 'qmcockpit', 'unterkunft', 'fahrgemeinschaft', 'rentab', 'projekte', 'durchfuehrung', 'entscheidungen', 'abwesenheiten']) s
   where public.authorize('ansicht.' || s);
  for e in
    select split_part(z.id, '¦', 1) ursache, substr(z.id, strpos(z.id, '¦') + 1) ding, z.da, z.am, public.zwilling_geprueft_sicht(split_part(z.id, '¦', 1), z.dienst) sicht
      from (select t.o, t.x ->> 'id' id, t.x ->> 'dienst' dienst, t.x ->> 'da' = 'true' da,
                   case when t.x ->> 'am' ~ '^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d{1,6})?Z$'
                        then least(((left(t.x ->> 'am', 7) || '-01')::date + (substr(t.x ->> 'am', 9, 2)::int - 1) + rtrim(substr(t.x ->> 'am', 12), 'Z')::time) at time zone 'UTC', clock_timestamp()) end am   -- un 31 février ne lève rien
              from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end) with ordinality t(x, o) where t.o <= 400) z
     where z.am > now() - interval '7 days' and z.id ~ '^[a-z_]{2,40}¦[A-Za-z0-9_:.|~#-]+$' and char_length(z.id) <= 340 and z.id !~* '(krank|urlaub|attest|elternzeit|mutterschutz)'
     order by z.o
  loop
    if e.sicht is null or not e.sicht = any (v_darf) or char_length(e.ding) > 300 then continue; end if;
    if e.da then
      insert into public.zwilling_geprueft as g (ursache, ding, sicht, am) values (e.ursache, e.ding, e.sicht, e.am)
      on conflict (ursache, ding) do update set am = excluded.am, sicht = excluded.sicht where g.am < excluded.am and g.sicht = any (v_darf);
    else
      delete from public.zwilling_geprueft g where g.ursache = e.ursache and g.ding = e.ding and g.am <= e.am and g.sicht = any (v_darf);
    end if;
  end loop;
  return coalesce((select jsonb_agg(jsonb_build_object('id', l.ursache || '¦' || l.ding, 'am', to_char(l.am at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')) order by l.am desc, l.ursache, l.ding)
                     from (select * from public.zwilling_geprueft g where g.sicht = any (v_darf) and g.am > now() - interval '7 days' order by g.am desc limit 200) l), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_geprueft_tausch(jsonb) from public, anon, service_role;
grant execute on function public.zwilling_geprueft_tausch(jsonb) to authenticated;

create or replace function public.zwilling_geprueft_weg()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare n int;
begin
  delete from public.zwilling_geprueft where am <= now() - interval '7 days';
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.zwilling_geprueft_weg() from public, anon, authenticated, service_role;
do $cron$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-geprueft-weg', '47 1 * * *', $c$ select public.zwilling_geprueft_weg() $c$);
  end if;
end $cron$;
