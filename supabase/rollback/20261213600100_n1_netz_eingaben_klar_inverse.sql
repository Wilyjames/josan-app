-- =============================================================================
-- INVERSE de 20261213600100_n1_netz_eingaben_klar.sql (N1, 13.12.2026) : les quatre corps d'avant, à l'identique
-- (copiés de 20261027040100, 20261031161500, 20261125220000, 20261213030000). Rien n'est effacé, aucun droit changé.
-- =============================================================================

create or replace function public.app_state_eigen_id(p_e jsonb, p_idspec jsonb)
returns text
language sql
immutable
as $$
  select (select string_agg(p_e ->> f, '|' order by o)
            from jsonb_array_elements_text(a.alt) with ordinality t(f, o))
    from jsonb_array_elements(coalesce(p_idspec, '[["id"]]'::jsonb)) with ordinality a(alt, ao)
   where jsonb_typeof(p_e) = 'object'
     and not exists (select 1 from jsonb_array_elements_text(a.alt) f where nullif(p_e ->> f, '') is null)
   order by a.ao
   limit 1;
$$;

create or replace function public.kv_zeilen_liste_text(p_text text, p_s jsonb, p_id text, p_neu text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_pos bigint;
  v     text;
begin
  select min(o) into v_pos from json_array_elements(coalesce(p_text, '[]')::json) with ordinality t(e, o)
   where json_typeof(e) = 'object' and public.kv_zeilen_eid(e::jsonb, p_s) = p_id;
  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v
    from (select case when o = v_pos then p_neu else e::text end as t, o
            from json_array_elements(coalesce(p_text, '[]')::json) with ordinality t(e, o)
           where not (o = v_pos and p_neu is null)
          union all
          select p_neu, 9223372036854775807 where v_pos is null and p_neu is not null) x;
  return v;
end;
$$;

create or replace function public.tagesbericht_faden_gelesen(p_profil uuid, p_datum date)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_dialog_konto();
  ich uuid := auth.uid();
  v_wer uuid := coalesce(p_profil, auth.uid());
  v_q text;
begin
  if v_wer <> ich and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_datum is null or p_datum < date '2026-01-01' or p_datum > public.tagesbericht_heute() + 14 then
    raise exception 'Datum ungültig' using errcode = '22023';
  end if;
  if v_wer <> ich and not public.tagesbericht_dialog_gf(ich) then
    return jsonb_build_object('gemerkt', false);
  end if;
  insert into public.tagesbericht_faden_gelesen as g (leser, profil_id, datum, gelesen_am)
  values (ich, v_wer, p_datum, now())
  on conflict (leser, profil_id, datum) do update set gelesen_am = excluded.gelesen_am;
  v_q := case when v_wer = ich then 'tb:rm:' else 'tb:aw:' end || v_wer::text || ':' || p_datum::text || ':konto:' || ich::text;
  if to_regclass('public.notifications') is not null then
    update public.notifications n set gelesen_am = now()
     where n.empfaenger_id = ich and n.quelle_id = v_q and n.gelesen_am is null;
  end if;
  perform public.tagesbericht_dialog_glocken_aufraeumen(ich);   -- k97p n° 3 : offres verfallen, « Braucht GF » d'hier
  return jsonb_build_object('gemerkt', true);
end;
$$;

create or replace function public.zwilling_vertretung_setzen(p_profil text, p_vertretung text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt text;
  v_neu text := nullif(btrim(coalesce(p_vertretung, '')), '');
begin
  ich := public.zwilling_buero_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if not (p_profil = any (public.zwilling_buero_profile())) or (v_neu is not null and not (v_neu = any (public.zwilling_buero_profile())))
     or v_neu = p_profil then
    raise exception 'Unbekanntes Profil' using errcode = '22023';
  end if;
  select z.vertretung into v_alt from public.zwilling_vertretung z where z.profil = p_profil;
  insert into public.zwilling_vertretung (profil, vertretung, geaendert_am, geaendert_von)
  values (p_profil, v_neu, now(), ich)
  on conflict (profil) do update set vertretung = excluded.vertretung, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  insert into public.zwilling_katalog_verlauf (art, ziel, vorher, nachher, von, von_profil)
  values ('vertretung', p_profil, jsonb_build_object('vertretung', v_alt), jsonb_build_object('vertretung', v_neu), ich,
          case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end);
  return jsonb_build_object('profil', p_profil, 'vertretung', v_neu, 'vorher', v_alt);
end;
$$;
