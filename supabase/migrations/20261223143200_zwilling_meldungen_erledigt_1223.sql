-- =============================================================================
-- 20261223143200 · C2-BLOCKADEN lot 9 (23.12.2026) — TROIS SORTES DE CLOCHES SE FERMENT QUAND L'AFFAIRE EST RÉGLÉE. À poser après 20261223143100.
-- La cloche nomme déjà son objet ; rien ne le relisait. zwilling_meldungen_erledigt(heure), chaque heure, clé zwilling:meldungen_ablegen_1223 :
--   ① notenvorschlag_offen (« notenvorschlag:<id> ») : la proposition est tranchée dans state:notation (statut autre que « vorgeschlagen ») ;
--   ② nachweis_eingereicht (« nachweis-eingereicht:<id> ») : la pièce est reprise dans l'Akte (maDokumente « dok-q-<id> ») ;
--   ③ ma_absage : le jour nommé dans son texte (« ✋ ABSAGE · Baustelle · Montag 22.12.… ») est passé. Texte sans date lisible : elle reste.
-- Retirée avec la raison (« erledigt » ou « vorbei »), jamais effacée. Une source illisible ou absente ne ferme rien. 1 000 par passage.
-- Inverse : supabase/rollback/20261223143200_zwilling_meldungen_erledigt_1223_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/
-- =============================================================================
-- le jour d'une Absage, lu dans son texte ; l'année manquante est celle qui suit l'envoi de plus près
create or replace function public.zwilling_absage_tag(p_text text, p_am timestamptz)
returns date language plpgsql immutable set search_path = '' as $$
declare
  m text[] := regexp_match(p_text, '^✋\s*ABSAGE\s*·.*?·[^·:]*?(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})?(?=\D|$)');
  v_am date := (p_am at time zone 'Europe/Berlin')::date;
  v date;
begin
  if m is null then return null; end if;
  if m[3] is not null then return make_date(case when length(m[3]) = 2 then 2000 + m[3]::int else m[3]::int end, m[2]::int, m[1]::int); end if;
  v := make_date(extract(year from v_am)::int, m[2]::int, m[1]::int);
  if v < v_am - 30 then v := make_date(extract(year from v_am)::int + 1, m[2]::int, m[1]::int); end if;   -- envoyée en décembre pour janvier
  return v;
exception when others then return null;
end;
$$;
revoke all on function public.zwilling_absage_tag(text, timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_absage_tag(text, timestamptz) to service_role;

create or replace function public.zwilling_meldungen_erledigt(p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  v_ids uuid[] := '{}';
  v_vorbei uuid[];
  v_teil uuid[];
  v jsonb;
  n int;
begin
  if not public.zwilling_blockaden_schalter('zwilling:meldungen_ablegen_1223') then return 0; end if;
  if exists (select 1 from public.notifications x where x.typ = 'notenvorschlag_offen' and x.zurueckgezogen_am is null) then
    begin
      select nullif(a.value, '')::jsonb -> 'notenVorschlaege' into v from public.app_state a where a.key = 'state:notation';
      if jsonb_typeof(v) = 'array' then
        select array_agg(x.id) into v_teil from public.notifications x
         where x.typ = 'notenvorschlag_offen' and x.zurueckgezogen_am is null
           and x.quelle_id in (select 'notenvorschlag:' || (e ->> 'id') from jsonb_array_elements(v) e where coalesce(e ->> 'status', 'vorgeschlagen') <> 'vorgeschlagen');
        v_ids := v_ids || coalesce(v_teil, '{}'::uuid[]);
      end if;
    exception when others then null;   -- source illisible : rien n'est fermé
    end;
  end if;
  if exists (select 1 from public.notifications x where x.typ = 'nachweis_eingereicht' and x.zurueckgezogen_am is null) then
    begin
      select nullif(a.value, '')::jsonb -> 'maDokumente' into v from public.app_state a where a.key = 'state:verwaltung';
      if jsonb_typeof(v) = 'array' then
        select array_agg(x.id) into v_teil from public.notifications x
         where x.typ = 'nachweis_eingereicht' and x.zurueckgezogen_am is null
           and x.quelle_id in (select 'nachweis-eingereicht:' || substr(e ->> 'id', 7) from jsonb_array_elements(v) e where e ->> 'id' like 'dok-q-%');
        v_ids := v_ids || coalesce(v_teil, '{}'::uuid[]);
      end if;
    exception when others then null;
    end;
  end if;
  select coalesce(array_agg(x.id), '{}'::uuid[]) into v_vorbei from public.notifications x
   where x.typ = 'ma_absage' and x.zurueckgezogen_am is null and public.zwilling_absage_tag(x.text, x.created_at) < v_heute;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = p_jetzt,
         daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', case when n.id = any (v_vorbei) then 'vorbei' else 'erledigt' end)
   where n.id in (select i from unnest(v_ids || v_vorbei) i limit 1000);
  get diagnostics n = row_count;
  perform set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke all on function public.zwilling_meldungen_erledigt(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_meldungen_erledigt(timestamptz) to service_role;

create or replace function public.zwilling_stau_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v jsonb := public.zwilling_stau_aufraeumen_basis(p_jetzt);
begin
  return v || jsonb_build_object('abgelaufen', public.zwilling_auftrag_frist(p_jetzt), 'erledigt', public.zwilling_meldungen_erledigt(p_jetzt), 'abgelegt', public.zwilling_meldungen_ablegen(p_jetzt));
end;
$$;
revoke all on function public.zwilling_stau_aufraeumen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_stau_aufraeumen(timestamptz) to service_role;
