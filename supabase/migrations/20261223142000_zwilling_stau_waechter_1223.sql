-- =============================================================================
-- 20261223142000 · C2-BLOCKADEN lot 4 (ordre du Chef, 23.12.2026) — « WARUM GEHT ES NICHT WEITER? » : le contrôle qui tourne seul.
-- À poser par COORD2, après 20261223140000 et 20261223141000.
--   ① zwilling_stau_rechnen(heure) : les causes, avec leur nombre, l'âge du plus ancien et le profil qui doit agir. Une chose est comptée une
--      fois. Jamais la paie, jamais un fait protégé, aucun texte de message, aucun motif.
--   ② zwilling_stau_lesen() : la même chose pour la Geschäftsführung et l'Administrator (écran « Warum geht es nicht weiter? »).
--   ③ zwilling_stau_aufraeumen(heure) : serveur, clé zwilling:selbst_aufraeumen_1223. Les ordres (140000) ; les faits qu'aucun navigateur ne
--      redit depuis 7 jours (fermés, « nicht_mehr_gemeldet ») ; les cloches de bureau restées chez un compte désactivé (retirées avec la raison,
--      après copie au porteur actuel de la même adresse si personne d'autre ne l'a). Rien n'est supprimé.
--   ④ zwilling_stau_ticken(heure) : chaque heure (pg_cron zwilling-stau-waechter). Range, compte, garde un relevé par jour, et UNE cloche par
--      jour au plus à la Geschäftsführung à partir de 7 h (clé zwilling:warum_stau_1223) ; plus rien d'arrêté : la cloche est retirée.
-- Clés AUS : la tâche tourne et n'écrit rien.
-- Inverse : supabase/rollback/20261223142000_zwilling_stau_waechter_1223_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/
-- =============================================================================
create table if not exists public.zwilling_stau_tage (
  tag         date primary key,
  anzahl      int not null,
  ursachen    jsonb not null,
  gemeldet_am timestamptz,
  stand_am    timestamptz not null default now()
);
comment on table public.zwilling_stau_tage is 'C2-BLOCKADEN (23.12.2026) : je Tag, wie viele Punkte nicht weitergehen und warum. Nur Zahlen. Nur über RPC.';
alter table public.zwilling_stau_tage enable row level security;
revoke all on table public.zwilling_stau_tage from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then   -- sans classe, la remise à zéro d'usine refuserait la table
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_stau_tage', 'betrieb', 'C2-BLOCKADEN (23.12.2026) : je Tag die Zahl der Punkte, die nicht weitergehen, und ihre Gründe; nur Zahlen.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- les cloches de bureau ouvertes chez un compte désactivé
create or replace function public.zwilling_stau_glocken_inaktiv()
returns table (id uuid, an text, quelle_id text, erstellt timestamptz) language sql stable security definer set search_path = '' as $$
  select n.id, n.an, n.quelle_id, n.created_at
    from public.notifications n join public.profiles p on p.id = n.empfaenger_id
   where p.aktiv is false and n.zurueckgezogen_am is null and n.bestaetigt_am is null
     and (n.gelesen_am is null or n.prioritaet = 'kritisch')
     and n.an like 'dispo:%' and n.an <> 'dispo:lohn' and n.typ !~* 'lohn|vorschuss|gehalt|pfaendung';
$$;
revoke all on function public.zwilling_stau_glocken_inaktiv() from public, anon, authenticated;
grant execute on function public.zwilling_stau_glocken_inaktiv() to service_role;

create or replace function public.zwilling_stau_rechnen(p_jetzt timestamptz default now())
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v jsonb;
begin
  with auftrag as (
    select a.id, a.erstellt_am, a.status, a.einspruch_bis, a.entschieden_am, a.ausgefuehrt_am, (d.id is not null) doppelt
      from public.zwilling_auftraege a left join public.zwilling_auftrag_doppelt() d on d.id = a.id
     where a.status in ('vorschlag', 'wartet_ja', 'faellig', 'fehler') and not public.zwilling_blockaden_lohn(a.ablauf)
  ), da as (
    select b profil, public.zwilling_ersatz_profil(b) ersatz, cardinality(public.zwilling_traeger_konten(b)) n from unnest(public.zwilling_buero_profile()) b
  ), ohne as (   -- les profils que personne ne lit : sans compte actif, et la clé du remplacement ne les donne pas encore à quelqu'un
    select coalesce(array_agg(da.profil), '{}'::text[]) p from da
     where da.n = 0 and (da.ersatz is null or not public.zwilling_blockaden_schalter('zwilling:ersatz_person_1223'))
  ), fakt as (
    select z.id, z.quelle, z.erste_am, z.letzte_am, z.inhaber, z.daten, z.katalog_id
      from public.zwilling_fakten z where z.offen and not z.geschuetzt and coalesce(z.regel, '') !~* 'lohn|vorschuss|gehalt'
  ), schritt as (
    select v.id, v.eroeffnet_am, v.frist, v.traeger,
           exists (select 1 from public.profiles p where p.id = v.traeger and coalesce(p.aktiv, true) and public.zwilling_konto_benutzt(p.id)) hat
      from public.netz_motor_vorgaenge v where v.stand = 'offen' and not public.zwilling_blockaden_lohn(v.ablauf_id)
  ), u as (
    select 'schritt_ohne_person' id, 'chefin' profil, count(*)::int n, min(s.eroeffnet_am) alt from schritt s where not s.hat
    union all
    select 'schritt_ueberfaellig', 'einsatzleiter', count(*)::int, min(s.frist::timestamptz) from schritt s where s.hat and s.frist < v_heute
    union all
    select 'schritt_wartet_ja', 'chefin', count(*)::int, min(x.erstellt_am) from public.netz_motor_aktionen x
      where x.zustand = 'vorgeschlagen' and not x.simuliert and x.erstellt_am < p_jetzt - interval '2 days' and not public.zwilling_blockaden_lohn(x.ablauf_id)
    union all
    select 'auftrag_doppelt', 'chefin', count(*)::int, min(a.erstellt_am) from auftrag a where a.doppelt
    union all
    select 'auftrag_wartet_ja', 'chefin', count(*)::int, min(a.erstellt_am) from auftrag a
      where a.status = 'wartet_ja' and not a.doppelt and a.erstellt_am < p_jetzt - interval '2 days'
    union all
    select 'auftrag_vorschlag', 'chefin', count(*)::int, min(a.erstellt_am) from auftrag a
      where a.status = 'vorschlag' and not a.doppelt and a.erstellt_am < p_jetzt - interval '7 days'
    union all
    select 'auftrag_fehler', 'master', count(*)::int, min(a.ausgefuehrt_am) from auftrag a where a.status = 'fehler'
    union all
    select 'auftrag_liegt', 'master', count(*)::int, min(coalesce(a.entschieden_am, a.einspruch_bis, a.erstellt_am)) from auftrag a
      where a.status = 'faellig' and coalesce(a.entschieden_am, a.einspruch_bis, a.erstellt_am) < p_jetzt - interval '1 day'
    union all
    select 'fakt_ohne_person', 'chefin', count(*)::int, min(f.erste_am) from fakt f, ohne o
      where cardinality(f.inhaber) > 0 and f.inhaber <@ o.p and (f.quelle in ('netz', 'ereignis') or f.letzte_am > p_jetzt - interval '24 hours')
        and not exists (select 1 from public.zwilling_katalog k where k.id = f.katalog_id and not (public.zwilling_zeile_profile(k.profile) <@ o.p))
    union all
    select 'fakt_alt', 'master', count(*)::int, min(f.letzte_am) from fakt f where f.quelle in ('kompass', 'assistent') and f.letzte_am < p_jetzt - interval '7 days'
    union all
    select 'ereignis_offen', 'chefin', count(*)::int, min(f.erste_am) from fakt f
      where f.quelle = 'ereignis' and coalesce(f.daten ->> 'spiegel', '') <> '1' and f.letzte_am < p_jetzt - interval '14 days'
    union all
    select 'glocke_konto_zu', 'master', count(*)::int, min(g.erstellt) from public.zwilling_stau_glocken_inaktiv() g
    union all
    -- la même alarme chez plusieurs personnes ne compte qu'une fois
    select 'glocke_kritisch', 'chefin', count(distinct coalesce(n.quelle_id, n.id::text))::int, min(n.created_at)
      from public.notifications n join public.profiles p on p.id = n.empfaenger_id
     where coalesce(p.aktiv, true) and p.role = 'disposition' and n.prioritaet = 'kritisch' and n.bestaetigt_am is null and n.zurueckgezogen_am is null
       and n.created_at < p_jetzt - interval '3 days' and coalesce(n.an, '') <> 'dispo:lohn' and n.typ !~* 'lohn|vorschuss|gehalt|pfaendung'
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'anzahl', u.n, 'aelteste', u.alt, 'profil', coalesce(public.zwilling_ersatz_profil(u.profil), u.profil))
                            order by u.n desc, u.id), '[]'::jsonb) into v from u where u.n > 0;
  return v;
end;
$$;
revoke all on function public.zwilling_stau_rechnen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_stau_rechnen(timestamptz) to service_role;

create or replace function public.zwilling_stau_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v jsonb;
begin
  if not public.zwilling_blockaden_schalter('zwilling:warum_stau_1223') then raise exception 'Die Übersicht ist ausgeschaltet' using errcode = '55000'; end if;
  if ich is null or not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  v := public.zwilling_stau_rechnen(now());
  return jsonb_build_object(
    'ursachen', (select coalesce(jsonb_agg(x.e || jsonb_build_object('wer', (select coalesce(jsonb_agg(p.name order by p.name), '[]'::jsonb) from public.profiles p
                    where p.id = any (public.zwilling_verteil_konten(x.e ->> 'profil')) and p.name is not null)) order by x.o), '[]'::jsonb)
                   from jsonb_array_elements(v) with ordinality x(e, o)),
    'anzahl', (select coalesce(sum((e ->> 'anzahl')::int), 0) from jsonb_array_elements(v) e),
    'ohne_konto', (select coalesce(jsonb_agg(jsonb_build_object('profil', b, 'ersatz', public.zwilling_ersatz_profil(b))), '[]'::jsonb)
                     from unnest(public.zwilling_buero_profile()) b where b <> 'lohn' and cardinality(public.zwilling_traeger_konten(b)) = 0),
    'ereignisse', (select coalesce(jsonb_agg(jsonb_build_object('id', z.id, 'titel', z.titel, 'seit', z.erste_am) order by z.erste_am), '[]'::jsonb)
                     from (select f.* from public.zwilling_fakten f where f.offen and not f.geschuetzt and f.quelle = 'ereignis' and coalesce(f.daten ->> 'spiegel', '') <> '1'
                              and f.letzte_am < now() - interval '14 days' order by f.erste_am limit 20) z),
    'vorher', (select jsonb_build_object('tag', t.tag, 'anzahl', t.anzahl) from public.zwilling_stau_tage t
                where t.tag < (now() at time zone 'Europe/Berlin')::date order by t.tag desc limit 1),
    'raeumt_selbst', public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223'), 'stand', now());
end;
$$;
revoke all on function public.zwilling_stau_lesen() from public, anon;
grant execute on function public.zwilling_stau_lesen() to authenticated;

create or replace function public.zwilling_stau_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_a jsonb;
  n_f int := 0;
  n_k int := 0;
  n_g int := 0;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return jsonb_build_object('aus', true); end if;
  v_a := public.zwilling_auftrag_aufraeumen(p_jetzt);
  update public.zwilling_fakten z set offen = false, geschlossen_am = p_jetzt, ende = 'nicht_mehr_gemeldet'
   where z.offen and z.quelle in ('kompass', 'assistent') and z.letzte_am < p_jetzt - interval '7 days';
  get diagnostics n_f = row_count;
  perform set_config('josan.intern', 'on', true);
  -- d'abord la copie : la même adresse, ses porteurs d'aujourd'hui, seulement si aucun compte actif n'a déjà eu cette cloche
  insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id, created_at)
  select e, n.an, n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.deadline,
         coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('uebernommen', 'konto_inaktiv'), n.quelle_id, n.absender_id, n.created_at
    from (select distinct on (g.an, g.quelle_id) g.id, g.an from public.zwilling_stau_glocken_inaktiv() g where g.quelle_id is not null order by g.an, g.quelle_id, g.erstellt desc) w
    join public.notifications n on n.id = w.id
    cross join lateral public.glocke_empfaenger(n.an) e
   where n.prioritaet <> 'info' and n.created_at > p_jetzt - interval '30 days'
     and not exists (select 1 from public.notifications m join public.profiles p on p.id = m.empfaenger_id
                      where m.quelle_id = n.quelle_id and coalesce(p.aktiv, true))
  on conflict do nothing;
  get diagnostics n_k = row_count;
  update public.notifications n set zurueckgezogen_am = p_jetzt, daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', 'konto_inaktiv')
   where n.id in (select g.id from public.zwilling_stau_glocken_inaktiv() g);
  get diagnostics n_g = row_count;
  perform set_config('josan.intern', v_intern, true);
  return jsonb_build_object('auftraege', v_a, 'fakten', n_f, 'glocken', n_g, 'uebernommen', n_k);
end;
$$;
revoke all on function public.zwilling_stau_aufraeumen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_stau_aufraeumen(timestamptz) to service_role;

create or replace function public.zwilling_stau_ticken(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_auf jsonb;
  v jsonb;
  v_n int;
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_gem timestamptz;
  v_k uuid;
  v_ziele uuid[];
  n_g int := 0;
begin
  v_auf := public.zwilling_stau_aufraeumen(p_jetzt);
  if not public.zwilling_blockaden_schalter('zwilling:warum_stau_1223') then return jsonb_build_object('aufgeraeumt', v_auf, 'aus', true); end if;
  v := public.zwilling_stau_rechnen(p_jetzt);
  select coalesce(sum((e ->> 'anzahl')::int), 0) into v_n from jsonb_array_elements(v) e;
  insert into public.zwilling_stau_tage as t (tag, anzahl, ursachen, stand_am) values (v_tag, v_n, v, p_jetzt)
  on conflict (tag) do update set anzahl = excluded.anzahl, ursachen = excluded.ursachen, stand_am = excluded.stand_am
  returning t.gemeldet_am into v_gem;
  if v_n = 0 then
    perform set_config('josan.intern', 'on', true);
    update public.notifications set zurueckgezogen_am = p_jetzt where quelle_id = 'zwilling_stau' and zurueckgezogen_am is null;
    perform set_config('josan.intern', '', true);
  elsif v_gem is null and extract(hour from p_jetzt at time zone 'Europe/Berlin') >= 7 then
    v_ziele := public.zwilling_verteil_konten(coalesce(public.zwilling_ersatz_profil('chefin'), 'master'));
    foreach v_k in array v_ziele loop
      perform public.notification_upsert(v_k, 'zwilling_stau', 'wichtig', 'Warum geht es nicht weiter?',
        case when v_n = 1 then '1 Punkt geht nicht weiter' else v_n || ' Punkte gehen nicht weiter' end || ' (Stand ' || to_char(v_tag, 'DD.MM.YYYY') || '). Die Gründe stehen in der Zwilling-Steuerung.',
        jsonb_build_object('view', 'zwilling_regler'), 'zwilling_stau');
      n_g := n_g + 1;
    end loop;
    if n_g > 0 then update public.zwilling_stau_tage set gemeldet_am = p_jetzt where tag = v_tag; end if;
  end if;
  return jsonb_build_object('aufgeraeumt', v_auf, 'anzahl', v_n, 'glocken', n_g);
end;
$$;
revoke all on function public.zwilling_stau_ticken(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_stau_ticken(timestamptz) to service_role;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    if to_regclass('cron.job') is not null and to_regprocedure('cron.unschedule(text)') is not null
       and exists (select 1 from cron.job where jobname = 'zwilling-stau-waechter') then
      perform cron.unschedule('zwilling-stau-waechter');
    end if;
    perform cron.schedule('zwilling-stau-waechter', '38 * * * *', $c$ select public.zwilling_stau_ticken(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-stau-waechter" à planifier au staging/prod.';
  end if;
end
$job$;
