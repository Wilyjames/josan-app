-- =============================================================================
-- INVERSE de 20261130130000_l7_anforderung_beleg_pflicht.sql — JAMAIS JOUÉ D'OFFICE (acte de M3).
-- Rétablit le corps de 20261108203000 (md5 prosrc c5118008de3c45cdaaa2e883289f2251), mêmes droits.
-- =============================================================================
create or replace function public.team_anforderung_antworten(p_id text, p_antwort jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  a public.team_anforderung%rowtype;
  d jsonb := coalesce(p_antwort, '{}'::jsonb);
  v_antwort jsonb := '{}'::jsonb;
  v_punkte jsonb;
  v_status text := 'erledigt';
  v_n integer;
begin
  if not public.team_ma_konto(ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if not exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = p_id and e.profil = ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into a from public.team_anforderung where id = p_id;
  if a.zurueckgezogen_am is not null then raise exception 'Zurückgezogen' using errcode = '22023'; end if;
  if jsonb_typeof(d) <> 'object' then raise exception 'Antwort ungültig' using errcode = '22023'; end if;
  if jsonb_typeof(d -> 'text') = 'string' and btrim(d ->> 'text') <> '' then
    v_antwort := v_antwort || jsonb_build_object('text', left(btrim(d ->> 'text'), 500));
  end if;
  if jsonb_typeof(d -> 'beleg') in ('string', 'number') and btrim(d ->> 'beleg') <> '' then
    v_antwort := v_antwort || jsonb_build_object('beleg', left(btrim(d ->> 'beleg'), 120));
  end if;
  if jsonb_typeof(d -> 'ja') = 'boolean' then
    v_antwort := v_antwort || jsonb_build_object('ja', (d ->> 'ja')::boolean);
  end if;
  if a.typ = 'checkliste' then
    v_n := jsonb_array_length(a.details -> 'punkte');
    select coalesce(jsonb_agg(distinct (x #>> '{}')::int), '[]'::jsonb) into v_punkte
      from jsonb_array_elements(case when jsonb_typeof(d -> 'punkte') = 'array' then d -> 'punkte' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'number' and (x #>> '{}') ~ '^[0-9]+$' and (x #>> '{}')::int < v_n;
    v_antwort := v_antwort || jsonb_build_object('punkte', v_punkte);
    if jsonb_array_length(v_punkte) < v_n then v_status := 'offen'; end if;
  end if;
  update public.team_anforderung_empfaenger
     set antwort = v_antwort, status = v_status, beantwortet_am = now()
   where anforderung_id = p_id and profil = ich;
  insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion) values (p_id, ich, 'beantwortet');
  return jsonb_build_object('id', p_id, 'status', v_status);
end $$;
revoke execute on function public.team_anforderung_antworten(text, jsonb) from public, anon;
grant execute on function public.team_anforderung_antworten(text, jsonb) to authenticated, service_role;
