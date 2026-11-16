-- =============================================================================
-- LAUF 4 · lot ln-l123 · L-1 (audit-dokumente 17b02cf1e, BLOQUANT ; balayage KV
-- C.aud-droits 29baf9425 point 4) — LE MITARBEITER DÉPOSE SON NACHWEIS, IL NE
-- LE JUGE PAS : UNE GARDE DE CONTENU SERVEUR SUR state:ln.
-- =============================================================================
-- BEFUND. La schreibregel « karte/blocktag » (20261027035900) laisse la session
-- Mitarbeiter écrire la clé <tag>|<bi>|<d> de son Block-Tag, mais rien au
-- serveur ne jugeait le CONTENU : par REST ou par app_state_eigen_schreiben, il
-- s'acceptait lui-même (st « geprueft », pruefer), rabattait un LN accepté en
-- « hochgeladen » et effaçait le compteur de refus (escalade S-085). Le client
-- (lnRepository.einreichen / entfernen) refusait ces gestes ; la porte, non.
--
-- WAS GESETZT WIRD (même forme que la garde de state:ist, EXT-20 / 20261104080000) :
--  ① app_state_ln_ma_inhalt_garde : pour une session Mitarbeiter (schalter
--    scharf), chaque entrée de state:ln qui CHANGE est jugée :
--    · une entrée ACCEPTÉE (st geprueft / whatsapp / excel) ne change pas et ne
--      part pas (lecture seule) ;
--    · une entrée REFUSÉE (abgelehnt) ne part pas (entfernen la garde aussi) —
--      elle se corrige par un nouveau dépôt ;
--    · une entrée nouvelle ou changée porte st = « hochgeladen » et rien
--      d'autre ; ni pruefer ni pruefTs nouveaux ;
--    · anzahlAblehnungen est de l'HISTOIRE : la valeur d'avant est remise
--      (comme la Meldung de state:ist) — le MA ne la pose ni ne l'efface.
--    Hors session Mitarbeiter (Dispo, service, semis) : rien de changé.
--  ② trg_15w_app_state_ln_ma_inhalt : BEFORE INSERT OR UPDATE, seulement pour
--    state:ln et demo:state:ln (clause WHEN : aucune autre écriture ne paie).
--
-- DÉCISIONS (lot, Wortlaut-esprit, hypothèse la plus sûre) :
--  · « hochgeladen » sur « hochgeladen » reste permis : le Sakra remplace son
--    propre fichier tant qu'il n'est pas jugé (lnRepository.einreichen le fait).
--  · Une fonction À PART (pas app_state_ma_eigene_garde) : B.ps01 redéfinit
--    celle-ci pour state:conf2 ; deux lots ne redéfinissent pas la même.
--
-- NICHT GEÄNDERT : schreibregel, projection state:ln (app_state_ma_ln_sicht),
--   les gestes du LN-Management, l'ordre des autres triggers.
--
-- Banc : src/__tests__/audit-ln/ln-ma-selbst-akzeptiert-pglite.test.js (rouge
--   sans cette migration).
--
-- ROLLBACK (rejouable) :
--   drop trigger if exists trg_15w_app_state_ln_ma_inhalt on public.app_state;
--   drop function if exists public.app_state_ln_ma_inhalt_garde();
-- =============================================================================

create or replace function public.app_state_ln_ma_inhalt_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  c_akz    constant text[] := array['geprueft', 'whatsapp', 'excel'];
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  v_k      text;
  v_a      jsonb;
  v_b      jsonb;
  v_neu_an boolean := false;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:ln' then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  if not coalesce((select s.scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  begin
    v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                           else (select s.value from public.app_state s where s.key = new.key) end);
    v_neu := public.app_state_ma_json(new.value);
  exception when others then return new;   -- trg_15 juge déjà la forme
  end;
  if jsonb_typeof(v_alt) is distinct from 'object' then v_alt := '{}'::jsonb; end if;
  if jsonb_typeof(v_neu) is distinct from 'object' then v_neu := '{}'::jsonb; end if;
  for v_k in select k from (select jsonb_object_keys(v_alt) k union select jsonb_object_keys(v_neu)) x loop
    v_a := case when jsonb_typeof(v_alt -> v_k) = 'object' then v_alt -> v_k end;
    v_b := case when jsonb_typeof(v_neu -> v_k) = 'object' then v_neu -> v_k end;
    continue when (v_alt -> v_k) is not distinct from (v_neu -> v_k);
    if v_a is not null and coalesce(v_a ->> 'st', '') = any (c_akz) then
      raise exception 'Keine Berechtigung — ein akzeptierter Leistungsnachweis ist für das Mitarbeiterkonto nur lesend (%)', v_k
        using errcode = '42501';
    end if;
    if v_b is null then
      if v_a is not null and coalesce(v_a ->> 'st', '') = 'abgelehnt' then
        raise exception 'Keine Berechtigung — ein abgelehnter Leistungsnachweis wird korrigiert, nicht entfernt (%)', v_k
          using errcode = '42501';
      end if;
      continue;   -- retrait d'un dépôt encore ouvert (lnRepository.entfernen)
    end if;
    if coalesce(v_b ->> 'st', '') <> 'hochgeladen' then
      raise exception 'Keine Berechtigung — das Mitarbeiterkonto reicht ein (hochgeladen), es prüft nicht (%)', v_k
        using errcode = '42501';
    end if;
    if (v_b ? 'pruefer' and (v_b -> 'pruefer') is distinct from (v_a -> 'pruefer'))
       or (v_b ? 'pruefTs' and (v_b -> 'pruefTs') is distinct from (v_a -> 'pruefTs')) then
      raise exception 'Keine Berechtigung — die Prüfung setzt nur das LN-Management (%)', v_k
        using errcode = '42501';
    end if;
    -- S-085 : le compte des refus survit au dépôt ; le MA ne le pose ni ne l'efface.
    if (v_b -> 'anzahlAblehnungen') is distinct from (v_a -> 'anzahlAblehnungen') then
      v_b := v_b - 'anzahlAblehnungen';
      if v_a ? 'anzahlAblehnungen' then
        v_b := v_b || jsonb_build_object('anzahlAblehnungen', v_a -> 'anzahlAblehnungen');
      end if;
      v_neu := jsonb_set(v_neu, array[v_k], v_b);
      v_neu_an := true;
    end if;
  end loop;
  if v_neu_an then new.value := v_neu::text; end if;
  return new;
end $function$;
revoke all on function public.app_state_ln_ma_inhalt_garde() from public, anon, authenticated;

-- Après trg_15_app_state_ma_eigene (la clé), avant trg_16 (la part du domaine).
drop trigger if exists trg_15w_app_state_ln_ma_inhalt on public.app_state;
create trigger trg_15w_app_state_ln_ma_inhalt
  before insert or update on public.app_state
  for each row when (new.key in ('state:ln', 'demo:state:ln'))
  execute function public.app_state_ln_ma_inhalt_garde();
