-- =============================================================================
-- 20261218520000 · V2-TERRAIN LOT L3 (plan 1217, audit §12.3 règle 4, docs/plan-1217/audit/AUDIT-10-5-12.md) — UNE RÉPONSE REÇUE
-- RETIRE TOUT DE SUITE LES RAPPELS DEVENUS INUTILES. Clé concept:v2_erinnerung_sofort_1218 (AUS par défaut).
-- Fiche : docs/schalter/concept-v2-erinnerung-sofort-1218.md. Décision COORD 21:31 : option 3 seule.
--
-- CONSTAT : les relances de confirmation (bestaetigung_erinnern → « bestaetigung-erinnerung:<tag>:<maId>:<stufe> » chez le MA ;
--  bestaetigung_einsatzplanung_erinnern → « bestaetigung-ep:<tag>:<wer>:<stufe> » chez l'Einsatzplanung, corps de 20261130198600)
--  sont retirées quand tout est répondu — mais SEULEMENT au tick suivant (07:23 Berlin) : une réponse donnée à 10:00 laisse la
--  cloche ouverte ~21 Std.
-- CE QUE POSE CETTE MIGRATION (additive ; aucune fonction existante redéfinie, aucune table, aucun DELETE) :
--  ① v2_erinnerung_sofort_an() ;
--  ② v2_erinnerung_sofort_zurueckziehen() — déclencheur AFTER INSERT OR UPDATE sur app_state, WHEN key = 'state:conf2' :
--     clé AUS → rien (aucune lecture). AN → la MÊME règle de retrait que la fin des deux ticks (« plus rien d'ouvert pour cette
--     personne / cette semaine → zurückziehen »), sur les MÊMES sources (state:wa + state:wa_ohne, conf2, conf, antraege,
--     verwaltung.urlaubFreigaben) et le MÊME juge (bestaetigung_offen_anwesend). Il ne fait QUE retirer : aucune cloche posée,
--     aucun étage avancé, aucun envoi, aucune heure de nuit qui compte (un retrait n'envoie rien).
--     Source illisible → rien (ni retrait, ni erreur) ; toute erreur est avalée : l'écriture de conf2 ne peut JAMAIS échouer
--     à cause de ce déclencheur.
-- LIMITE CONNUE (écrite dans l'audit) : une réponse donnée sur une version dépassée compte comme répondue (le juge lit st seul ;
--  la version de la confirmation n'est pas lue au serveur : « Version der Bestätigung: nicht gelesen »).
-- INVERSE : supabase/rollback/20261218520000_v2_erinnerung_sofort_l3_inverse.sql (déclencheur et deux fonctions retirés).
-- BANC : src/modules/v2/propagation/__tests__/erinnerung-sofort-l3-pglite.test.js
-- =============================================================================

create or replace function public.v2_erinnerung_sofort_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'concept:v2_erinnerung_sofort_1218' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_erinnerung_sofort_an() from public, anon, authenticated;
grant execute on function public.v2_erinnerung_sofort_an() to service_role;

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

drop trigger if exists v2_erinnerung_sofort on public.app_state;
create trigger v2_erinnerung_sofort
  after insert or update of value on public.app_state
  for each row when (new.key = 'state:conf2')
  execute function public.v2_erinnerung_sofort_zurueckziehen();
