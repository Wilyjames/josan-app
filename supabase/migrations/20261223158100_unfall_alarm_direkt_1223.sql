-- =============================================================================
-- 20261223158100 · C2-PLAFONDS lot 2 (23.12.2026, point 4.8 du verdict) — UN ARBEITSUNFALL SONNE TOUT DE SUITE CHEZ LA GESCHÄFTSFÜHRUNG.
-- CONSTAT : les cloches partent du téléphone du salarié, après l'envoi (arbeitsunfall/repository.js) ; il se ferme : personne n'est prévenu. Et la
--   Geschäftsführung n'en reçoit aucune, elle voit l'accident seulement en ouvrant son cockpit.
-- CE QUE POSE CE FICHIER, clé zwilling:unfall_alarm_1223 (AUS : rien)
--   ① zwilling_vertreter_konten(profil, jour) : qui répond pour un profil absent ou sans personne — sa Vertretung, sinon l'Einsatzleitung, sinon la
--      Geschäftsführung, sinon l'Administrator : le premier qui a un compte utilisé et présent. « lohn » : jamais.
--   ② à l'enregistrement de la déclaration, dans la même transaction : une cloche « kritisch » par compte de la Geschäftsführung ; toute absente
--      ou sans personne : aussi chez qui répond pour elle. Aucune autre étape n'est attendue.
--   ③ une déclaration archivée retire la cloche.
-- Le texte porte la Baustelle et l'heure. Jamais : le nom, le déroulé, la partie du corps, l'incapacité, le témoin, la photo.
-- Une cloche qui échoue ne bloque jamais la déclaration (obligation légale) ; les cloches du téléphone restent.
-- Dépend de 20261223140000 et 20261223141000. Inverse : supabase/rollback/…_inverse.sql · Banc : src/__tests__/c2-plafonds-1223/
-- =============================================================================
create or replace function public.zwilling_vertreter_konten(p_profil text, p_tag date)
returns uuid[] language plpgsql stable security definer set search_path = '' as $$
declare
  v text;
  k uuid[];
begin
  if p_profil is null or p_profil = 'lohn' then return '{}'::uuid[]; end if;
  foreach v in array array_remove(array[(select t.vertretung from public.zwilling_vertretung t where t.profil = p_profil), 'einsatzleiter', 'chefin', 'master']::text[], null) loop
    if v in (p_profil, 'lohn') then continue; end if;
    select coalesce(array_agg(u), '{}'::uuid[]) into k from unnest(public.zwilling_traeger_konten(v)) u
     where not public.zwilling_konto_abwesend(u, p_tag) and not (u = any (public.zwilling_verteil_konten(p_profil)));
    if cardinality(k) > 0 then return k; end if;
  end loop;
  return '{}'::uuid[];
end;
$$;
revoke all on function public.zwilling_vertreter_konten(text, date) from public, anon, authenticated;
grant execute on function public.zwilling_vertreter_konten(text, date) to service_role;

create or replace function public.zwilling_unfall_alarm()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_gf uuid[];
  v_da uuid[];
  k uuid;
begin
  begin
    if tg_op = 'UPDATE' then
      if new.archiviert_am is not null and old.archiviert_am is null then
        perform set_config('josan.intern', 'on', true);
        update public.notifications n set zurueckgezogen_am = now(), daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', 'erledigt')
         where n.quelle_id = 'unfall-alarm:' || new.id and n.zurueckgezogen_am is null;
        perform set_config('josan.intern', v_intern, true);
      end if;
      return null;
    end if;
    if not public.zwilling_blockaden_schalter('zwilling:unfall_alarm_1223') then return null; end if;
    v_gf := public.zwilling_verteil_konten('chefin');
    select coalesce(array_agg(u), '{}'::uuid[]) into v_da from unnest(public.zwilling_traeger_konten('chefin')) u where not public.zwilling_konto_abwesend(u, v_tag);
    if cardinality(v_da) = 0 then v_gf := v_gf || public.zwilling_vertreter_konten('chefin', v_tag); end if;
    foreach k in array v_gf loop
      perform public.notification_upsert(k, 'arbeitsunfall', 'kritisch', 'Alarm: Arbeitsunfall gemeldet',
        left(new.baustelle, 120) || ' · ' || to_char(new.unfall_am at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') || '. Einzelheiten nur im Verbandbuch.',
        jsonb_build_object('view', 'gfcockpit'), 'unfall-alarm:' || new.id);
    end loop;
  exception when others then
    raise warning 'Unfall-Alarm nicht gesendet: %', sqlstate;
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_unfall_alarm() from public, anon, authenticated;

do $tr$
begin
  if to_regclass('public.arbeitsunfaelle') is null then raise notice 'arbeitsunfaelle fehlt: kein Alarm'; return; end if;
  drop trigger if exists trg_unfall_alarm_1223 on public.arbeitsunfaelle;
  create trigger trg_unfall_alarm_1223 after insert or update on public.arbeitsunfaelle for each row execute function public.zwilling_unfall_alarm();
end
$tr$;
