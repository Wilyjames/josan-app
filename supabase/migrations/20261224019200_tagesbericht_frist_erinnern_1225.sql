-- =============================================================================
-- 20261224019200_tagesbericht_frist_erinnern_1225 · FONCTIONS-1 (25.12.2026, concept 1 n° 6 : D2.tagesbericht.fristErledigen, « eine überfällige Frist erinnert niemanden »)
-- CONSTAT : une échéance récurrente (tagesbericht_fristen, 20261126120000) dépassée restait rouge dans « Mein Tagesbericht » ; personne n'était prévenu.
-- ICI, chaque jour ouvré à 08 h 40 de Berlin, par le serveur :
--   · une cloche à la personne qui portait la fonction le jour d'échéance (la seule qui peut cocher), avec ses échéances dépassées des 28 derniers jours ;
--     absente ce jour-là : rien, elle l'aura à son retour. Même liste encore ouverte : pas de deuxième cloche, sauf le lundi si elle l'a lue ;
--   · une cloche à la Geschäftsführung quand une échéance n'a personne (fonction ungedeckt) ou attend depuis trois jours ouvrés : la fonction et le nombre, JAMAIS un nom.
--   · coché : la cloche suit tout de suite, et se retire quand plus rien n'est ouvert (déclencheur ; il ne fait jamais tomber la coche).
-- CLÉS : read_from["vernetzung:alle_tueren_1225"] ET tagesbericht:modul ET tagesbericht:fristen ; une éteinte : rien n'est lu ni écrit.
-- PAIE : aucun lien. DROITS : service_role seulement. Aucune fonction existante n'est modifiée.
-- INVERSE : supabase/rollback/20261224019200_tagesbericht_frist_erinnern_1225_inverse.sql · BANC : src/__tests__/alle-tueren-1225/frist-erinnern-pglite.test.js
-- =============================================================================
create or replace function public.tagesbericht_frist_erinnern_an_1225()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'vernetzung:alle_tueren_1225' = 'an' from public.app_config c where c.key = 'read_from'), false)
     and public.tagesbericht_an() and public.tagesbericht_fristen_an();
$$;

-- ce qui est dépassé et pas coché : [heute − 28 ; hier], avec qui le portait (null : personne) et l'attente en jours ouvrés
create or replace function public.tagesbericht_fristen_ueberfaellig_1225(p_heute date)
returns table (frist_id uuid, funktion_id text, funktion text, titel text, faellig_am date, traeger uuid, werktage int)
language sql stable security definer set search_path = '' as $$
  select x.frist_id, x.funktion_id, fn.name, t.titel, x.faellig_am, (public.tagesbericht_traeger_am(x.funktion_id, x.faellig_am) ->> 'traeger')::uuid,
         (select count(*)::int from generate_series(x.faellig_am + 1, p_heute, interval '1 day') g(d)
           where extract(isodow from g.d) < 6 and not (g.d::date = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from g.d)::int), '{}'::date[]))))
    from public.tagesbericht_frist_faelle(p_heute - 28, p_heute - 1) x
    join public.tagesbericht_themen t on t.id = x.thema_id
    join public.tagesbericht_funktionen fn on fn.id = x.funktion_id
   where not exists (select 1 from public.tagesbericht_frist_erledigt e where e.frist_id = x.frist_id and e.faellig_am = x.faellig_am and e.archiviert_am is null);
$$;

-- UNE cloche par personne : posée, suivie ou retirée. p_senden = false (déclencheur) : jamais posée ni rallumée.
create or replace function public.tagesbericht_frist_glocke_1225(p_profil uuid, p_titel text, p_text text, p_senden boolean, p_erneut boolean, p_ansicht text default 'tagesbericht')
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  v_quelle constant text := 'tagesbericht:frist-ueberfaellig';
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  alt public.notifications;
begin
  select * into alt from public.notifications n where n.empfaenger_id = p_profil and n.quelle_id = v_quelle;
  if p_text is null then
    if alt.id is null or alt.zurueckgezogen_am is not null then return 'nichts'; end if;
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now() where n.id = alt.id;
    perform set_config('josan.intern', v_intern, true);
    return 'zurueckgezogen';
  end if;
  if not p_senden then
    if alt.id is null or alt.zurueckgezogen_am is not null or alt.text = p_text then return 'nichts'; end if;
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set text = p_text where n.id = alt.id;
    perform set_config('josan.intern', v_intern, true);
    return 'nachgezogen';
  end if;
  if alt.id is not null and alt.zurueckgezogen_am is null and split_part(alt.text, ' · erneut ', 1) = p_text then
    if alt.gelesen_am is null or not p_erneut then return 'unveraendert'; end if;
    p_text := p_text || ' · erneut ' || to_char(now() at time zone 'Europe/Berlin', 'DD.MM.');
  end if;
  perform public.notification_upsert(p_profil, 'tagesbericht_erinnerung', 'wichtig'::public.notification_prioritaet, p_titel, p_text,
                                     jsonb_build_object('view', p_ansicht), v_quelle, null, false);
  return 'gesendet';
end;
$$;

-- le texte d'une personne ; null : plus rien d'ouvert
create or replace function public.tagesbericht_frist_text_1225(p_profil uuid, p_heute date)
returns text language sql stable security definer set search_path = '' as $$
  select 'Noch offen: ' || string_agg(left(u.titel, 60) || ' (' || to_char(u.faellig_am, 'DD.MM.') || ')', ', ' order by u.faellig_am, u.titel) filter (where u.nr <= 5)
         || case when count(*) > 5 then ' und ' || (count(*) - 5) || ' weitere' else '' end || '. Bitte in „Mein Tagesbericht“ erledigen und abhaken.'
    from (select x.titel, x.faellig_am, row_number() over (order by x.faellig_am, x.titel) nr
            from public.tagesbericht_fristen_ueberfaellig_1225(p_heute) x where x.traeger = p_profil) u
  having count(*) > 0;
$$;

create or replace function public.tagesbericht_frist_erinnern_1225(p_heute date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := coalesce(p_heute, public.tagesbericht_heute());
  v_n jsonb := '{}'::jsonb;
  v_leitung text;
  v_r text;
  s record;
begin
  if not public.tagesbericht_frist_erinnern_an_1225() then return jsonb_build_object('lauf', 'aus'); end if;
  if extract(isodow from v_heute) >= 6 or v_heute = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])) then
    return jsonb_build_object('lauf', 'kein_werktag');
  end if;
  for s in
    select p.id from public.profiles p
     where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole is distinct from 'chefin' and not public.tagesbericht_abwesend_am(p.id, v_heute)
       and (p.id in (select x.traeger from public.tagesbericht_fristen_ueberfaellig_1225(v_heute) x)
            or exists (select 1 from public.notifications n where n.empfaenger_id = p.id and n.quelle_id = 'tagesbericht:frist-ueberfaellig' and n.zurueckgezogen_am is null))
  loop
    v_r := public.tagesbericht_frist_glocke_1225(s.id, 'Überfällige Frist', public.tagesbericht_frist_text_1225(s.id, v_heute), true, extract(isodow from v_heute) = 1);
    v_n := v_n || jsonb_build_object(v_r, coalesce((v_n ->> v_r)::int, 0) + 1);
  end loop;
  -- la Geschäftsführung : la fonction et le nombre, jamais la personne
  select 'Seit mindestens drei Werktagen offen oder ohne zuständige Person: ' || string_agg(y.funktion || ' (' || y.n || ')', ', ' order by y.funktion) || '.' into v_leitung
    from (select x.funktion, count(*) n from public.tagesbericht_fristen_ueberfaellig_1225(v_heute) x where x.traeger is null or x.werktage >= 3 group by x.funktion) y;
  for s in select p.id from public.profiles p where p.role = 'disposition' and coalesce(p.aktiv, true) and p.drole = 'chefin' loop
    v_r := public.tagesbericht_frist_glocke_1225(s.id, 'Überfällige Fristen im Büro', v_leitung, true, extract(isodow from v_heute) = 1, 'tagesberichte_team');
    v_n := v_n || jsonb_build_object('leitung_' || v_r, coalesce((v_n ->> ('leitung_' || v_r))::int, 0) + 1);
  end loop;
  return jsonb_build_object('lauf', 'getan') || v_n;
end;
$$;

-- pg_cron compte en UTC : deux passages, un seul tombe sur 08 h 40 de Berlin
create or replace function public.tagesbericht_frist_erinnern_ticken_1225()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if extract(hour from now() at time zone 'Europe/Berlin') <> 8 then return jsonb_build_object('lauf', 'nicht_dran'); end if;
  return public.tagesbericht_frist_erinnern_1225();
end;
$$;

create or replace function public.tagesbericht_frist_nachziehen_1225()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_wer uuid := (case when tg_op = 'INSERT' then new.erledigt_von else old.erledigt_von end);
begin
  begin
    if public.tagesbericht_frist_erinnern_an_1225()
       and exists (select 1 from public.notifications n where n.empfaenger_id = v_wer and n.quelle_id = 'tagesbericht:frist-ueberfaellig' and n.zurueckgezogen_am is null) then
      perform public.tagesbericht_frist_glocke_1225(v_wer, null, public.tagesbericht_frist_text_1225(v_wer, public.tagesbericht_heute()), false, false);
    end if;
  exception when others then null;   -- la cloche ne fait JAMAIS tomber la coche
  end;
  return null;
end;
$$;
drop trigger if exists tagesbericht_frist_erledigt_nachziehen_1225 on public.tagesbericht_frist_erledigt;
create trigger tagesbericht_frist_erledigt_nachziehen_1225 after insert or update of archiviert_am on public.tagesbericht_frist_erledigt
  for each row execute function public.tagesbericht_frist_nachziehen_1225();

do $rechte$
declare f text;
begin
  foreach f in array array['tagesbericht_frist_erinnern_an_1225()', 'tagesbericht_fristen_ueberfaellig_1225(date)', 'tagesbericht_frist_glocke_1225(uuid,text,text,boolean,boolean,text)',
                           'tagesbericht_frist_text_1225(uuid,date)', 'tagesbericht_frist_erinnern_1225(date)', 'tagesbericht_frist_erinnern_ticken_1225()', 'tagesbericht_frist_nachziehen_1225()'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
    execute 'grant execute on function public.' || f || ' to service_role';
  end loop;
end $rechte$;

do $cron$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('tagesbericht-frist-erinnern', '40 6,7 * * 1-5', $c$ select public.tagesbericht_frist_erinnern_ticken_1225() $c$);
  end if;
end $cron$;
