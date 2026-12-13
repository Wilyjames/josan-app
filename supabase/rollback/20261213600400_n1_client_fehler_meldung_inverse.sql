-- Inverse de 20261213600400_n1_client_fehler_meldung.sql — N'EFFACE RIEN : le corps d'avant de client_fehler_zaehlen
-- (20261130040000, à l'identique) ; client_fehler_meldungen perd son droit d'exécution. La colonne « meldung », ses
-- messages et les deux fonctions neuves restent (plus personne ne les écrit ni ne les lit).
create or replace function public.client_fehler_zaehlen(p_eintraege jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag      date := (now() at time zone 'Europe/Berlin')::date;
  v_min      timestamptz := date_trunc('minute', now());
  v_takt     int;
  v_frei     int;
  v_gezaehlt int := 0;
  v_verworfen int := 0;
begin
  if auth.uid() is null then
    raise exception 'client_fehler_zaehlen: nicht angemeldet' using errcode = '42501';
  end if;
  if coalesce((select c.value ->> 'diag:fehler_zaehler' from public.app_config c where c.key = 'read_from'), 'aus') <> 'an' then
    return jsonb_build_object('ok', true, 'zaehler', 'aus', 'gezaehlt', 0, 'verworfen', 0);
  end if;
  if p_eintraege is null or jsonb_typeof(p_eintraege) <> 'array' then
    raise exception 'client_fehler_zaehlen: ein Array erwartet' using errcode = '22023';
  end if;
  if jsonb_array_length(p_eintraege) > 50 then
    raise exception 'client_fehler_zaehlen: höchstens 50 Einträge je Aufruf' using errcode = '22023';
  end if;

  -- Débit global, sans identité
  -- la place de cette minute (0..1439) se recycle : une autre minute stockée → n repart de 1 (aucune suppression)
  insert into public.client_fehler_takt as d (platz, minute, n)
  values ((extract(epoch from v_min)::bigint / 60 % 1440)::smallint, v_min, 1)
  on conflict (platz) do update
    set minute = excluded.minute,
        n = case when d.minute = excluded.minute then d.n + 1 else 1 end
  returning d.n into v_takt;
  if v_takt > 600 then
    return jsonb_build_object('ok', true, 'zaehler', 'gedrosselt', 'gezaehlt', 0, 'verworfen', jsonb_array_length(p_eintraege));
  end if;

  v_frei := greatest(1000 - (select count(*) from public.client_fehler_zaehler z where z.tag = v_tag), 0);
  with roh as (
    select t.e, t.ord from jsonb_array_elements(p_eintraege) with ordinality t(e, ord)
  ), gueltig as (
    select r.ord,
           public.client_fehler_ziel_pruefen(case when jsonb_typeof(r.e -> 'ziel') = 'string' then r.e ->> 'ziel' end) ziel,
           r.e ->> 'sqlstate' sqlstate,
           case when (r.e ->> 'k') ~ '^[0-9]{1,6}$' then least(greatest((r.e ->> 'k')::int, 1), 100) else 1 end k
      from roh r
     where jsonb_typeof(r.e) = 'object'
       and ((r.e ->> 'sqlstate') ~ '^[0-9A-Z]{5}$' or (r.e ->> 'sqlstate') in ('netz', 'timeout_client'))
  ), kumuliert as (
    select g.*, sum(g.k) over (order by g.ord) kum from gueltig g
  ), los as (   -- au plus 1 000 par appel : l'entrée qui passe la borne est rognée, les suivantes écartées
    select ziel, sqlstate, least(k, 1000 - (kum - k))::int k from kumuliert where kum - k < 1000
  ), g as (
    select l.ziel, l.sqlstate, sum(l.k)::bigint k, count(*)::int zeilen,
           exists (select 1 from public.client_fehler_zaehler z
                    where z.tag = v_tag and z.ziel = l.ziel and z.sqlstate = l.sqlstate) da
      from los l group by l.ziel, l.sqlstate
  ), zugelassen as (
    select ziel, sqlstate, k from g where da
    union all
    select ziel, sqlstate, k from (select ziel, sqlstate, k from g where not da order by ziel, sqlstate limit v_frei) neu
  ), ins as (
    insert into public.client_fehler_zaehler as z (tag, ziel, sqlstate, n)
    select v_tag, ziel, sqlstate, least(k, 1000000000) from zugelassen
    on conflict (tag, ziel, sqlstate) do update
      set n = least(z.n + excluded.n, 1000000000)
    returning 1
  )
  select coalesce((select sum(k) from zugelassen), 0)::int,
         jsonb_array_length(p_eintraege) - coalesce((select sum(zeilen) from g), 0)::int
    into v_gezaehlt, v_verworfen;
  return jsonb_build_object('ok', true, 'zaehler', 'an', 'gezaehlt', v_gezaehlt, 'verworfen', v_verworfen);
end;
$$;
revoke all on function public.client_fehler_zaehlen(jsonb) from public, anon, authenticated;
grant execute on function public.client_fehler_zaehlen(jsonb) to authenticated, service_role;
revoke execute on function public.client_fehler_meldungen(int) from authenticated;
