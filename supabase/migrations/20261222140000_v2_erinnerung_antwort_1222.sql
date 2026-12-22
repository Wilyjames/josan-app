-- =============================================================================
-- 20261222140000 · C2-KONZEPT-RESTE P6d (concept V2, §4.1 : « une réponse reçue supprime les rappels devenus inutiles ; après un
-- transfert, l'issue est relue »). Clé concept:v2_erinnerung_antwort_1222 (AUS par défaut).
-- Fiche : docs/schalter/concept-v2-erinnerung-antwort-1222.md. Même modèle que 20261218520000 (lot L3).
--
-- CONSTAT : quatre familles de cloches survivent au fait qui les a fait naître :
--  ① « anf:<id>:… » chez l'Empfänger qui a répondu ; « auto-terrain:anf-absender:<id> » et « auto-terrain:anf-schliessen:<id> »
--     chez l'émetteur quand plus personne n'est ouvert ;
--  ② « auto-terrain:checkin-ma|sakra|einsatzleitung:<zref> » une fois « vor Ort » gemeldet, « auto-terrain:feierabend-ma:<zref> »
--     une fois « Feierabend » gemeldet (zref = ma_checkin_status.zuweisung_ref, elle porte la personne) ;
--  ③ « auto-terrain:meldung:<msg> » chez la Geschäftsführung quand le Mitarbeiter a retiré son message ;
--  ④ « qm-nachfass:antrag|tankanfrage:<id>… » quand la demande est décidée.
-- CE QUE POSE CETTE MIGRATION (additive ; aucune fonction existante redéfinie, aucune table) : une lecture de clé, un index
--  partiel et quatre déclencheurs AFTER. Ils ne font QUE retirer (zurueckgezogen_am) : aucune cloche posée, aucun envoi, aucun
--  effacement. Clé AUS → sortie immédiate. Toute erreur est avalée : l'écriture métier ne peut JAMAIS échouer à cause d'eux.
--  Demande introuvable dans la liste, liste illisible, statut inconnu → la cloche RESTE (rien d'inventé).
-- INVERSE : supabase/rollback/20261222140000_v2_erinnerung_antwort_1222_inverse.sql
-- BANC : src/modules/v2/propagation/__tests__/erinnerung-antwort-1222-pglite.test.js
-- =============================================================================

create or replace function public.v2_erinnerung_antwort_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'concept:v2_erinnerung_antwort_1222' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_erinnerung_antwort_an() from public, anon, authenticated;
grant execute on function public.v2_erinnerung_antwort_an() to service_role;

-- ① Anforderung beantwortet ----------------------------------------------------------------------------------------------
create or replace function public.v2_erinnerung_antwort_anforderung()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_alt text := current_setting('josan.intern', true);
begin
  if not public.v2_erinnerung_antwort_an() then return null; end if;
  begin
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now()
     where n.empfaenger_id = new.profil and n.zurueckgezogen_am is null
       and n.typ = 'team_anforderung' and n.quelle_id like 'anf:%' and n.ziel ->> 'anforderung' = new.anforderung_id;
    -- deux dernières réponses en même temps : la seconde attend la première, puis relit
    perform 1 from public.team_anforderung a where a.id = new.anforderung_id for no key update;
    if not exists (select 1 from public.team_anforderung_empfaenger e where e.anforderung_id = new.anforderung_id and e.status = 'offen') then
      update public.notifications n set zurueckgezogen_am = now()
       where n.quelle_id in ('auto-terrain:anf-absender:' || new.anforderung_id, 'auto-terrain:anf-schliessen:' || new.anforderung_id)
         and n.zurueckgezogen_am is null;
    end if;
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  exception when others then
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  end;
  return null;
end;
$$;
revoke all on function public.v2_erinnerung_antwort_anforderung() from public, anon, authenticated;

drop trigger if exists v2_erinnerung_antwort on public.team_anforderung_empfaenger;
create trigger v2_erinnerung_antwort
  after update of status on public.team_anforderung_empfaenger
  for each row when (new.status = 'erledigt' and old.status is distinct from new.status)
  execute function public.v2_erinnerung_antwort_anforderung();

-- ② Check-in / Feierabend gemeldet ---------------------------------------------------------------------------------------
create or replace function public.v2_erinnerung_antwort_checkin()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_alt text := current_setting('josan.intern', true);
  v_ids text[] := array['auto-terrain:checkin-ma:' || new.zuweisung_ref, 'auto-terrain:checkin-sakra:' || new.zuweisung_ref,
                        'auto-terrain:checkin-einsatzleitung:' || new.zuweisung_ref];
begin
  if not public.v2_erinnerung_antwort_an() then return null; end if;
  begin
    if new.feierabend_am is not null then v_ids := v_ids || ('auto-terrain:feierabend-ma:' || new.zuweisung_ref); end if;
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now()
     where n.quelle_id = any (v_ids) and n.zurueckgezogen_am is null;
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  exception when others then
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  end;
  return null;
end;
$$;
revoke all on function public.v2_erinnerung_antwort_checkin() from public, anon, authenticated;

drop trigger if exists v2_erinnerung_antwort on public.ma_checkin_status;
create trigger v2_erinnerung_antwort
  after insert or update of vor_ort_am, feierabend_am on public.ma_checkin_status
  for each row when (new.vor_ort_am is not null or new.feierabend_am is not null)
  execute function public.v2_erinnerung_antwort_checkin();

-- ③ le message d'origine est retiré → son transfert aussi ----------------------------------------------------------------
create or replace function public.v2_erinnerung_antwort_meldung()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_alt text := current_setting('josan.intern', true);
  v_msg text := substring(new.quelle_id from '^ma-meldung:(.+):dispo:[a-z_]+$');
begin
  if v_msg is null or not public.v2_erinnerung_antwort_an() then return null; end if;
  begin
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now()
     where n.quelle_id = 'auto-terrain:meldung:' || v_msg and n.zurueckgezogen_am is null;
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  exception when others then
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  end;
  return null;
end;
$$;
revoke all on function public.v2_erinnerung_antwort_meldung() from public, anon, authenticated;

drop trigger if exists v2_erinnerung_antwort on public.notifications;
create trigger v2_erinnerung_antwort
  after update of zurueckgezogen_am on public.notifications
  for each row when (new.zurueckgezogen_am is not null and old.zurueckgezogen_am is null and left(new.quelle_id, 11) = 'ma-meldung:')
  execute function public.v2_erinnerung_antwort_meldung();

-- ④ demande décidée → la relance du QM s'éteint --------------------------------------------------------------------------
-- index partiel, presque vide : la question « une relance ouverte ? » ne parcourt pas la table des cloches
create index if not exists notifications_qm_nachfass_offen_idx on public.notifications (quelle_id)
  where typ = 'qm_nachfass' and zurueckgezogen_am is null;

create or replace function public.v2_erinnerung_antwort_nachfass()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_alt text := current_setting('josan.intern', true);
  v_art text := case new.key when 'state:fuelreq' then 'tankanfrage' else 'antrag' end;
  v_praefix text;
  v_liste jsonb;
begin
  if not public.v2_erinnerung_antwort_an() then return null; end if;
  begin
    v_praefix := 'qm-nachfass:' || v_art || ':';
    -- sans relance ouverte, la liste n'est même pas lue (le cas de presque toutes les écritures)
    if not exists (select 1 from public.notifications n
                    where n.typ = 'qm_nachfass' and n.zurueckgezogen_am is null and left(n.quelle_id, length(v_praefix)) = v_praefix) then
      return null;
    end if;
    v_liste := regexp_replace(new.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb;
    if v_art = 'tankanfrage' then v_liste := v_liste -> 'anfragen'; end if;
    if v_liste is null or jsonb_typeof(v_liste) <> 'array' then return null; end if;
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now()
     where n.typ = 'qm_nachfass' and n.zurueckgezogen_am is null and left(n.quelle_id, length(v_praefix)) = v_praefix
       and exists (select 1 from jsonb_array_elements(v_liste) x
                    where coalesce(x ->> 'id', '') <> ''
                      -- « <id>:<rolle> » ou « <id>#<n>:<rolle> » (audit/nachfassen.js)
                      and regexp_replace(substr(n.quelle_id, length(v_praefix) + 1), '(#[0-9]+)?:[a-z_]+$', '') = x ->> 'id'
                      and case v_art
                            when 'tankanfrage' then x ->> 'status' in ('angenommen', 'abgelehnt', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen')
                            else x ->> 'status' in ('genehmigt', 'abgelehnt', 'abgezogen', 'umgesetzt', 'entfallen', 'storniert', 'zurueckgezogen')
                          end);
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  exception when others then
    perform set_config('josan.intern', coalesce(v_alt, ''), true);
  end;
  return null;
end;
$$;
revoke all on function public.v2_erinnerung_antwort_nachfass() from public, anon, authenticated;

drop trigger if exists v2_erinnerung_antwort on public.app_state;
create trigger v2_erinnerung_antwort
  after insert or update of value on public.app_state
  for each row when (new.key in ('state:antraege', 'state:fuelreq'))
  execute function public.v2_erinnerung_antwort_nachfass();
