-- =============================================================================
-- 20261219506301 · V2-TERRAIN · A15 ②③ CÔTÉ SERVEUR (compte 2, besoin I120b n° 04, audit 12-33, 19.12.2026) — LA RÉPONSE
-- DONNÉE SUR UNE VERSION DÉPASSÉE NE RETIRE PLUS LES RAPPELS. Clé fix:v2_erinnerung_version_1219 (AUS par défaut).
-- Fiche à écrire par le compte 1 si accepté : docs/schalter/fix-v2-erinnerung-version-1219.md.
--
-- CONSTAT (limite écrite de L3 20261218520000, l. 19-20) : le juge de L3 (bestaetigung_offen_anwesend) lit `st` seul ; une
--  réponse dont la Schicht a changé depuis (conf2 `snap` ≠ plan) compte comme répondue → la cloche est retirée tout de suite.
--  Le client le sait déjà (bestaetigung/logic.js wochenStatus → « geaendert » / « offen + neueVersion », A15 ①).
-- CE QUE POSE CETTE MIGRATION (aucune table, aucun DELETE, aucune porte de droits) :
--  ① v2_erinnerung_version_an() ;
--  ② v2_conf2_version_geprueft(conf2) — PURE (lit le plan, n'écrit rien) : rend conf2 SANS les réponses (bestätigt, abgelehnt,
--     pendeln) dont l'instantané `snap` dit une Funktion (`f` ↔ schicht_zeilen.funktion) ou un Treffpunkt (`t` ↔
--     schichten.treffpunkt) autre que le plan actuel (comparaison stricte : espaces et casse seulement). Le juge les voit
--     « offen ». Réponse sans `snap`, Schicht introuvable : inchangée (« nicht gelesen », comme hier).
--     Datum : la clé de la Schicht porte déjà le jour ; Uhrzeit : ne périme pas une confirmation (ordre du 22.10) ;
--     Baustelle : pas de colonne sûre au serveur → non lue ici (« nicht gelesen »).
--  ③ v2_erinnerung_sofort_zurueckziehen() reposée : le corps de 20261218520000 À L'OCTET, plus UNE ligne (② si la clé est AN).
--  SENS SÛR : une divergence de normalisation avec le client (lib/woche.js normFeld, non lu) ne peut que GARDER une cloche
--  ouverte (le retrait revient au tick de 07:23, rythme d'avant L3) — jamais retirer une cloche que L3 gardait.
-- INVERSE : supabase/rollback/20261219506301_v2_erinnerung_version_server_inverse.sql (corps de 20261218520000 reposé).
-- BANC : src/modules/v2/propagation/__tests__/erinnerung-version-506301-pglite.test.js
-- =============================================================================

create or replace function public.v2_erinnerung_version_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:v2_erinnerung_version_1219' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_erinnerung_version_an() from public, anon, authenticated;
grant execute on function public.v2_erinnerung_version_an() to service_role;

create or replace function public.v2_conf2_version_geprueft(p_conf2 jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  r record;
  v_out jsonb := p_conf2;
begin
  if p_conf2 is null or jsonb_typeof(p_conf2) <> 'object' then return p_conf2; end if;
  for r in
    select distinct e.key as wk, sk.key as sk
      from jsonb_each(p_conf2) e(key, value)
      cross join lateral jsonb_each(case when jsonb_typeof(e.value -> 'schichten') = 'object' then e.value -> 'schichten' else '{}'::jsonb end) sk(key, value)
      join public.plan_wochen pw on pw.deleted_at is null and left(e.key, length(pw.tag) + 1) = pw.tag || '_'
      join public.plan_bloecke pb on pb.woche_id = pw.id
      join public.schichten s on s.block_id = pb.id
      join public.schicht_zeilen z on z.schicht_id = s.id
     where jsonb_typeof(sk.value) = 'object' and jsonb_typeof(sk.value -> 'snap') = 'object'
       and sk.value ->> 'st' in ('bestaetigt', 'abgelehnt', 'pendeln')
       and sk.key = 'b' || pb.block_index || ':t' || s.wochentag || ':p' || z.zeilen_index
       and ((sk.value -> 'snap' ? 'f'
             and lower(regexp_replace(btrim(coalesce(sk.value -> 'snap' ->> 'f', '')), '\s+', ' ', 'g'))
                 <> lower(regexp_replace(btrim(coalesce(z.funktion, '')), '\s+', ' ', 'g')))
         or (sk.value -> 'snap' ? 't'
             and lower(regexp_replace(btrim(coalesce(sk.value -> 'snap' ->> 't', '')), '\s+', ' ', 'g'))
                 <> lower(regexp_replace(btrim(coalesce(s.treffpunkt, '')), '\s+', ' ', 'g'))))
  loop
    v_out := v_out #- array[r.wk, 'schichten', r.sk];
  end loop;
  return v_out;
end;
$$;
revoke all on function public.v2_conf2_version_geprueft(jsonb) from public, anon, authenticated;
grant execute on function public.v2_conf2_version_geprueft(jsonb) to service_role;

create or replace function public.v2_erinnerung_sofort_zurueckziehen()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := now();
  v_wa jsonb; v_conf2 jsonb; v_conf jsonb; v_antr jsonb; v_frei jsonb; v_ohne jsonb;
  v_alt text := current_setting('josan.intern', true);
begin
  if not public.v2_erinnerung_sofort_an() then
    return null;
  end if;
  begin
    -- les sources, lues comme les deux ticks (un \u0000 échappé retiré avant le cast)
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into strict v_wa from public.app_state a where a.key = 'state:wa';
    v_conf2 := regexp_replace(new.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb;
    if jsonb_typeof(v_wa) <> 'object' or jsonb_typeof(v_conf2) <> 'object' then return null; end if;
    -- 20261219506301 (A15 ②③ serveur) : clé AN → une réponse donnée sur une version DÉPASSÉE de la Schicht ne compte pas
    if public.v2_erinnerung_version_an() then v_conf2 := public.v2_conf2_version_geprueft(v_conf2); end if;
    begin
      select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:wa_ohne') into v_ohne;
      if v_ohne is not null and jsonb_typeof(v_ohne) <> 'object' then v_ohne := null; end if;
    exception when others then v_ohne := null;
    end;
    v_wa := (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(v_wa) x(k, v) where left(k, 5) <> 'ohne:')
            || coalesce((select jsonb_object_agg('ohne:' || k, v) from jsonb_each(v_ohne) x(k, v) where jsonb_typeof(v) = 'string'), '{}'::jsonb);
    begin
      select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:conf'), '{}'::jsonb) into v_conf;
      if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
    exception when others then v_conf := '{}'::jsonb;
    end;
    begin
      select coalesce((select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:antraege'), '[]'::jsonb) into v_antr;
      if jsonb_typeof(v_antr) <> 'array' then v_antr := '[]'::jsonb; end if;
    exception when others then v_antr := '[]'::jsonb;
    end;
    begin
      select (select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state a where a.key = 'state:verwaltung') into v_frei;
      v_frei := case when jsonb_typeof(v_frei) = 'object' and jsonb_typeof(v_frei -> 'urlaubFreigaben') = 'object'
                     then v_frei -> 'urlaubFreigaben' else '{}'::jsonb end;
    exception when others then v_frei := null;
    end;

    perform set_config('josan.intern', 'on', true);
    -- la règle de fin des deux ticks : plus rien d'ouvert pour cette personne / cette semaine → zurückziehen (rien n'est posé)
    with offen as (
      select o.tag, o.ma_id, coalesce(o.ma_id, 'n:' || public.namens_schluessel(o.name)) as wer
        from public.bestaetigung_offen_anwesend(v_jetzt, v_wa, v_conf2, v_conf, v_antr, v_frei) o
    )
    update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null
       and ((n.typ = 'bestaetigung_erinnerung' and n.quelle_id like 'bestaetigung-erinnerung:%'
             and not exists (select 1 from offen o where o.ma_id is not null
                              and n.quelle_id like 'bestaetigung-erinnerung:' || o.tag || ':' || o.ma_id || ':%'))
         or (n.typ = 'bestaetigung_offen' and left(n.quelle_id, 16) = 'bestaetigung-ep:'
             and not exists (select 1 from offen o
                              where left(n.quelle_id, length('bestaetigung-ep:' || o.tag || ':' || o.wer || ':')) = 'bestaetigung-ep:' || o.tag || ':' || o.wer || ':')));
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  exception when others then
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
    return null;   -- jamais d'échec de l'écriture de conf2 à cause du retrait
  end;
  return null;
end;
$$;
revoke all on function public.v2_erinnerung_sofort_zurueckziehen() from public, anon, authenticated;
