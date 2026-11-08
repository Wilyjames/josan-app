-- =============================================================================
-- K1-BAU-MAT3 · 31.10.2026 — Rückmeldung Deploy zu 0bd6d5df3 (ROT, 12:46Z).
-- Folge-Migration ; 20261031151000 … 20261031151300 bleiben unverändert.
--
-- M1 (Leistung) · trg_16_material_freigabe_grenze rechnete bei JEDER Schreibung
--   von state:material, ohne frühen Ausstieg, mit einer verschachtelten Schleife
--   neu.rueckgaben × alt.rueckgaben (PGlite 5000 Rückgaben : 7,4 s). Jetzt :
--   · gleicher Text (new.value = old.value) oder gleiche rueckgaben → sofort raus ;
--   · bei UPDATE wird OLD gelesen, kein SELECT ;
--   · der Status je id der Rückgaben « pruefung » EINMAL als jsonb-Objekt (Karte),
--     dann ein linearer Durchgang über die neuen Rückgaben ;
--   · die Positionssumme wird nur für Positionen mit einer echten Freigabe gerechnet.
-- L1 · material_rueckgabe_rest, material_freigabe_grenze, material_name_norm und
--   die neue material_menge_zahl : kein EXECUTE für public, anon, authenticated ;
--   material_name_norm mit festem search_path.
-- L2 · « draußen » wie im Client (logic.js artikelStand) : verbrauch und
--   defekt_erledigt zählen nicht ; rueckgabe/verlust/schaden ziehen ab ; JEDER
--   andere Typ zählt dazu (wie dort) ; Mengen werden gelesen wie mengeZahl
--   (Tausenderpunkt, Komma). Der Saldo des MA wie meinMaterial : ausgabe an ihn
--   dazu, rueckgabe durch ihn ab. Die Abzüge des Clients aus dem Verbrauchs-
--   Tiroir (verbrauchSaldo) und die Verteilung auf Träger (traegerAnteile)
--   rechnet der Server bewusst NICHT : sie senken die Menge im Client nur, der
--   Server bleibt damit eine Obergrenze und sperrt nie, was der Client erlaubt.
--
-- Rechte unverändert, keine Daten.
-- ROLLBACK : die Körper aus 20261031151300 erneut einspielen ;
--   drop function public.material_menge_zahl(jsonb).
-- Bank : src/__tests__/k1/material-rueckgabe-grenzen-pglite.test.js (ⓝ–ⓟ).
-- =============================================================================
create or replace function public.material_menge_zahl(p jsonb)
returns numeric
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select substring(replace(regexp_replace(case when jsonb_typeof(p) = 'number' then p::text
                                               when jsonb_typeof(p) = 'string' then p #>> '{}' end,
                                          '(\d)\.(?=\d{3}(?!\d))', '\1', 'g'), ',', '.')
                   from '-?\d+(?:\.\d+)?')::numeric
$$;

alter function public.material_name_norm(text) set search_path to 'public', 'pg_temp';

create or replace function public.material_rueckgabe_rest(p_voll jsonb, p_artikel text, p_baustelle text, p_ma_id text, p_ma_name text)
returns numeric
language sql
stable
set search_path to 'public', 'pg_temp'
as $$
  with b as (
    select x, coalesce(public.material_menge_zahl(x -> 'menge'), 0) as m
      from jsonb_array_elements(case when jsonb_typeof(p_voll -> 'bewegungen') = 'array' then p_voll -> 'bewegungen' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object' and x ->> 'artikelId' = p_artikel
       and coalesce(x ->> 'typ', '') not in ('verbrauch', 'defekt_erledigt')
       and public.material_name_norm(coalesce(nullif(btrim(x ->> 'baustelle'), ''), '—')) = public.material_name_norm(p_baustelle)
  ), s as (
    select
      coalesce(sum(case when x ->> 'typ' in ('rueckgabe', 'verlust', 'schaden') then -m else m end), 0) as draussen,
      coalesce(sum(case when x ->> 'typ' = 'ausgabe'
                         and (public.material_name_norm(x ->> 'empfaenger') = public.material_name_norm(p_ma_name)
                              or (nullif(btrim(coalesce(p_ma_id, '')), '') is not null and x ->> 'empfaengerId' = btrim(p_ma_id))) then m
                        when x ->> 'typ' = 'rueckgabe'
                         and public.material_name_norm(x ->> 'wer') = public.material_name_norm(p_ma_name) then -m
                        else 0 end), 0) as saldo
      from b
  ), p as (
    select coalesce(sum(coalesce(public.material_menge_zahl(r -> 'menge'), 0)), 0) as offen
      from jsonb_array_elements(case when jsonb_typeof(p_voll -> 'rueckgaben') = 'array' then p_voll -> 'rueckgaben' else '[]'::jsonb end) r
     where jsonb_typeof(r) = 'object' and r ->> 'status' = 'pruefung' and r ->> 'artikelId' = p_artikel
       and public.material_name_norm(r ->> 'baustelle') = public.material_name_norm(p_baustelle)
       and public.material_name_norm(r ->> 'maName') = public.material_name_norm(p_ma_name)
       and (nullif(btrim(coalesce(p_ma_id, '')), '') is null or nullif(btrim(coalesce(r ->> 'maId', '')), '') is null or r ->> 'maId' = btrim(p_ma_id))
  )
  select greatest(0, least(greatest(s.saldo, 0), greatest(s.draussen, 0)) - p.offen) from s, p
$$;

create or replace function public.material_freigabe_grenze()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  neu jsonb; alt jsonb := null; v_karte jsonb; z record;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return new; end if;   -- M1 : nichts geändert
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' or jsonb_typeof(neu -> 'rueckgaben') <> 'array' then return new; end if;
  -- M1 : bei UPDATE der alte Wert aus OLD ; nur beim INSERT des Upserts (ohne OLD) aus der Tabelle
  if tg_op = 'UPDATE' then
    begin alt := old.value::jsonb; exception when others then alt := null; end;
  else
    begin select value::jsonb into alt from public.app_state where key = new.key;
    exception when others then alt := null; end;
  end if;
  if alt is null or jsonb_typeof(alt) <> 'object' or jsonb_typeof(alt -> 'rueckgaben') <> 'array' then return new; end if;
  if (neu -> 'rueckgaben') = (alt -> 'rueckgaben') then return new; end if;   -- M1 : Rückgaben unverändert
  -- M1 : die ids « pruefung » des alten Stands EINMAL als Karte
  select jsonb_object_agg(a ->> 'id', true) into v_karte
    from jsonb_array_elements(alt -> 'rueckgaben') a
   where jsonb_typeof(a) = 'object' and a ->> 'status' = 'pruefung' and nullif(a ->> 'id', '') is not null;
  if v_karte is null then return new; end if;
  for z in
    with frei as (
      select n ->> 'artikelId' as artikel, public.material_name_norm(coalesce(nullif(btrim(n ->> 'baustelle'), ''), '—')) as bs,
             min(n ->> 'baustelle') as baustelle, sum(coalesce(public.material_menge_zahl(n -> 'menge'), 0)) as menge
        from jsonb_array_elements(neu -> 'rueckgaben') n
       where jsonb_typeof(n) = 'object' and n ->> 'status' = 'akzeptiert' and v_karte ? (n ->> 'id')
       group by 1, 2
    )
    select f.artikel, f.baustelle, f.menge,
           (select coalesce(sum(case when x ->> 'typ' in ('rueckgabe', 'verlust', 'schaden') then -1 else 1 end
                                * coalesce(public.material_menge_zahl(x -> 'menge'), 0)), 0)
              from jsonb_array_elements(case when jsonb_typeof(alt -> 'bewegungen') = 'array' then alt -> 'bewegungen' else '[]'::jsonb end) x
             where jsonb_typeof(x) = 'object' and x ->> 'artikelId' = f.artikel
               and coalesce(x ->> 'typ', '') not in ('verbrauch', 'defekt_erledigt')
               and public.material_name_norm(coalesce(nullif(btrim(x ->> 'baustelle'), ''), '—')) = f.bs) as draussen
      from frei f
  loop
    if z.menge > greatest(z.draussen, 0) then
      raise exception using errcode = '23514',
        message = 'Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen',
        detail = format('%s · %s : freigegeben %s, draußen %s', z.artikel, z.baustelle, z.menge, greatest(z.draussen, 0));
    end if;
  end loop;
  return new;
end
$$;

-- L1 : nur die Tür (security definer) und der Trigger rufen diese Funktionen
revoke all on function public.material_menge_zahl(jsonb) from public, anon, authenticated;
revoke all on function public.material_name_norm(text) from public, anon, authenticated;
revoke all on function public.material_rueckgabe_rest(jsonb, text, text, text, text) from public, anon, authenticated;
revoke all on function public.material_freigabe_grenze() from public, anon, authenticated;
comment on function public.material_menge_zahl(jsonb) is
  'K1-BAU-MAT3 31.10.2026 : eine Menge gelesen wie mengeZahl (material/logic.js) — Zahl oder Text, Tausenderpunkt, Komma ; sonst null.';
comment on function public.material_freigabe_grenze() is
  'K1-BAU-MAT3 31.10.2026 (151300, linear seit 151400) : eine Freigabe (pruefung → akzeptiert) in state:material gibt je Artikel × Baustelle nie mehr frei, als vorher draußen war. Früher Ausstieg ohne Änderung der rueckgaben ; Karte statt Doppelschleife.';
