-- =============================================================================
-- INVERSE de 20261130132000_l7_rappels_vertagung_aushang.sql — JAMAIS JOUÉ D'OFFICE (acte de M3).
-- Rétablit notify_auto_taeglich_soll de 20261112402130 (md5 prosrc 39e67a5906386650ca087e81e860d299), mêmes droits.
-- =============================================================================
create or replace function public.notify_auto_taeglich_soll(p_heute date default null)
returns table (objekt text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb, schon_heute text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_koord jsonb; t jsonb; v_frist jsonb; v_tag date; v_rolle text; v_id text; v_an text; v_titel text;
begin
  -- ① Unterweisung fällig (0..14 jours)
  return query
    select 'uw:' || m.schulung_id || ':' || m.ablauf_roh || ':ma:' || m.ma, 'ma:' || m.ma, 'unterweisung_faellig',
           case when m.tage <= 3 then 'wichtig' else 'info' end,
           case when m.tage = 0 then 'Deine Unterweisung läuft heute ab' else 'Deine Unterweisung läuft bald ab' end,
           coalesce(nullif(m.thema, ''), 'Unterweisung') || ' — gültig bis ' || to_char(m.ablauf, 'DD.MM.YYYY')
             || ' · Bitte vereinbare die Auffrischung mit der Verwaltung.',
           '{"tab": "profil"}'::jsonb,
           jsonb_build_object('schulungId', m.schulung_id, 'ablaufAm', m.ablauf_roh, 'auto', 'taeglich'),
           'uw-faellig:' || m.schulung_id || ':' || m.ablauf_roh || ':%'
      from public.uw_massgeblich(v_heute) m
     where m.tage between 0 and 14 and coalesce(m.ma, '') <> '';

  -- ② LN à signer : la demande vivante, née avant ce jour
  return query
    select distinct on (n.quelle_id, n.an)
           'ln:' || n.quelle_id, n.an, 'ln_unterschrift_angefordert', 'wichtig',
           'Erinnerung: Leistungsnachweis zur Unterschrift', n.text, n.ziel,
           coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(n.quelle_id, '%', '\%'), '_', '\_') || '%'
      from public.notifications n
     where n.quelle_id like 'ln-zur-unterschrift:%' and n.quelle_id not like '%:erinnerung:%'
       and n.zurueckgezogen_am is null and coalesce(n.an, '') <> ''
       and (n.created_at at time zone 'Europe/Berlin')::date < v_heute
     order by n.quelle_id, n.an, n.created_at;

  -- ③ Todo échu, au porteur (aufgabenErinnerungen)
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_koord := null;                                 -- illisible → rien (n°266)
  end;
  if v_koord is not null and jsonb_typeof(v_koord) = 'array' then
    for t in select e from jsonb_array_elements(v_koord) e where jsonb_typeof(e) = 'object' loop
      if coalesce(t ->> 'status', '') not in ('offen', 'zugewiesen', 'in_arbeit', 'blockiert', 'unzureichend') then continue; end if;
      v_frist := case when t ->> 'organisationStatus' = 'akzeptiert' and coalesce(t ->> 'organisationDeadline', '') <> ''
                      then t -> 'organisationDeadline' else t -> 'deadline' end;
      v_tag := public.e6_js_berlin_tag(v_frist);
      if v_tag is null or v_tag > v_heute then continue; end if;
      v_id := btrim(coalesce(t ->> 'id', ''));
      if v_id = '' then continue; end if;
      v_rolle := btrim(coalesce(t ->> 'besitzerRolle', ''));
      v_an := null;
      if v_rolle <> '' and exists (select 1 from public.profiles p
                                    where p.drole = v_rolle or v_rolle = any (coalesce(p.droles, '{}'))) then
        v_an := 'dispo:' || v_rolle;
      elsif btrim(coalesce(t ->> 'besitzerId', '')) <> '' then
        v_an := 'konto:' || btrim(t ->> 'besitzerId');
      end if;
      if v_an is null then continue; end if;
      v_titel := btrim(coalesce(t ->> 'titel', ''));
      objekt := 'todo:' || v_id; an := v_an; typ := 'aufgabe_erinnerung';
      prioritaet := case when v_tag < v_heute then 'wichtig' else 'info' end;
      titel := case when v_tag < v_heute then 'Aufgabe überfällig' else 'Aufgabe heute fällig' end;
      text := case when v_tag < v_heute then 'Aufgabe überfällig seit ' || to_char(v_tag, 'DD.MM.YYYY') || ': ' || v_titel
                   else 'Aufgabe heute fällig: ' || v_titel end;
      ziel := '{"view": "todos"}'::jsonb;
      daten := jsonb_build_object('aufgabeId', v_id, 'auto', 'taeglich');
      schon_heute := 'aufgabe:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':erinnerung';
      return next;
    end loop;
  end if;

  -- ④ Échéance d'un document de la personne (la donnée du lot E6)
  return query
    select 'dok:' || s.quelle_id, s.an, s.typ, s.prioritaet, s.titel, s.text, s.ziel,
           coalesce(s.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(s.quelle_id, '%', '\%'), '_', '\_')
      from public.dok_ablauf_ma_soll(v_heute) s
     where s.an like 'ma:%' and s.an <> 'ma:*';                               -- la personne, pas le bureau
end $$;
revoke all on function public.notify_auto_taeglich_soll(date) from public, anon, authenticated;
