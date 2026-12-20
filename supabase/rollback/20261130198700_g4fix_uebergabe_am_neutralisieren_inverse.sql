-- =============================================================================
-- INVERSE de 20261130198700_g4fix_uebergabe_am_neutralisieren.sql — M3 vague 4 G4-fix, 30.11.2026. JAMAIS JOUÉ D'OFFICE.
-- Rend l'état de 20261130198300 : app_state_gf03_zuweisen = corps de 198300 (md5 prosrc e9b988855a386712fc48c35553363dda,
-- la garde qui REFUSE), son commentaire, ses droits ; le trigger trg_18_gf03_koordination_zuweisen n'a pas été touché.
-- Aucune donnée, aucun DELETE.
-- Immédiat, sans DDL (aucune garde) :
--   update public.app_config set value = value - 'koordination:uebergabe_am_garde_1130' where key = 'read_from';
-- =============================================================================
create or replace function public.app_state_gf03_zuweisen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
  v_drole text;
  v_alt   jsonb := '[]'::jsonb;
  v_neu   jsonb;
  v_n     jsonb;
  v_a     jsonb;
  -- 198300 (M3 vague 4 G4, C43 b) : la garde de uebergabeAm
  v_ug    jsonb; v_ualt jsonb; v_un jsonb; v_ua jsonb; v_ut timestamptz; v_uat timestamptz;
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return new;                                   -- le service n'est pas jugé
  end if;
  -- 198300 (M3 vague 4 G4, C43 b), sous read_from["koordination:uebergabe_am_garde_1130"] = "an" : uebergabeAm (départ du
  -- délai d'escalade, 196100 ; épisode, 198200) n'entre que tel que l'app l'écrit (koordination/repository.js
  -- todoSpeichern : « uebergabeAm: jetzt() » = toISOString, seulement quand le porteur change ; sinon la valeur d'avant
  -- est recopiée). Une valeur NEUVE ou CHANGÉE (non nulle) doit : ① avoir la forme AAAA-MM-JJTHH:MM:SS.mmmZ et se lire ;
  -- ② ne pas dépasser now() + 5 min (l'horloge du navigateur ; règle 20261105030100) ; ③ sur une tâche déjà là, si elle
  -- est plus récente que l'ancienne (ou s'il n'y en avait pas), venir avec un changement de porteur (besitzerRolle,
  -- sinon besitzerId — aufgabeEskalationTraeger). Une valeur plus ancienne, retirée ou mise à null : acceptée (elle ne
  -- peut que rapprocher l'escalade). Le chemin upsert relit la ligne en place (comme 161400). Une sortie de la garde =
  -- 42501, rien n'est écrit. Le service (cron, RPC serveur) n'est pas jugé.
  if coalesce((select c.value ->> 'koordination:uebergabe_am_garde_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    v_ug := null; v_ualt := null;
    begin
      v_ug := new.value::jsonb -> 'todos';
      if tg_op = 'UPDATE' then v_ualt := old.value::jsonb -> 'todos';
      else select s.value::jsonb -> 'todos' into v_ualt from public.app_state s where s.key = new.key;
      end if;
    exception when others then v_ug := null;
    end;
    if jsonb_typeof(v_ug) = 'array' then
      if jsonb_typeof(v_ualt) is distinct from 'array' then v_ualt := '[]'::jsonb; end if;
      for v_un in select e from jsonb_array_elements(v_ug) e
                   where jsonb_typeof(e) = 'object' and coalesce(e -> 'uebergabeAm', 'null'::jsonb) <> 'null'::jsonb loop
        v_ua := null;
        select e into v_ua from jsonb_array_elements(v_ualt) e where jsonb_typeof(e) = 'object' and e -> 'id' = v_un -> 'id' limit 1;
        continue when v_ua is not null and (v_ua -> 'uebergabeAm') = (v_un -> 'uebergabeAm');   -- inchangée
        v_ut := null;
        if jsonb_typeof(v_un -> 'uebergabeAm') = 'string'
           and (v_un ->> 'uebergabeAm') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3}Z$' then
          begin v_ut := (v_un ->> 'uebergabeAm')::timestamptz; exception when others then v_ut := null; end;
        end if;
        if v_ut is null or v_ut > now() + interval '5 minutes' then
          raise exception 'uebergabe_am_verweigert: uebergabeAm nur im Format der App und nicht in der Zukunft (%)', coalesce(v_un ->> 'id', '?')
            using errcode = '42501', hint = 'G4 (20261130198300) : koordination:uebergabe_am_garde_1130.';
        end if;
        if v_ua is not null then
          v_uat := null;
          begin
            if jsonb_typeof(v_ua -> 'uebergabeAm') = 'string' then v_uat := (v_ua ->> 'uebergabeAm')::timestamptz;
            elsif jsonb_typeof(v_ua -> 'uebergabeAm') = 'number' then v_uat := pg_catalog.to_timestamp((v_ua ->> 'uebergabeAm')::numeric / 1000);
            end if;
          exception when others then v_uat := null;
          end;
          if (v_uat is null or v_ut > v_uat) and coalesce(nullif(btrim(regexp_replace(coalesce(v_ua ->> 'besitzerRolle', ''), '\s+', ' ', 'g')), ''), btrim(regexp_replace(coalesce(v_ua ->> 'besitzerId', ''), '\s+', ' ', 'g'))) = coalesce(nullif(btrim(regexp_replace(coalesce(v_un ->> 'besitzerRolle', ''), '\s+', ' ', 'g')), ''), btrim(regexp_replace(coalesce(v_un ->> 'besitzerId', ''), '\s+', ' ', 'g'))) then
            raise exception 'uebergabe_am_verweigert: uebergabeAm ändert sich nur mit dem Träger (%)', coalesce(v_un ->> 'id', '?')
              using errcode = '42501', hint = 'G4 (20261130198300) : koordination:uebergabe_am_garde_1130.';
          end if;
        end if;
      end loop;
    end if;
  end if;
  v_drole := public.app_state_drole();
  if v_drole is distinct from 'qm' then
    return new;                                   -- seul le profil qui propose est jugé
  end if;
  begin
    v_neu := new.value::jsonb -> 'todos';
    if tg_op = 'UPDATE' then v_alt := coalesce(old.value::jsonb -> 'todos', '[]'::jsonb); end if;
  exception when others then
    return new;
  end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'array' then return new; end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;

  for v_n in select e from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' loop
    -- la QM chez elle (r2). Une tâche SANS porteur (rôle, id ET nom vides) n'est posée chez aucun
    -- service (W4 smoke ⑦ : tous les profils, QM compris, écrivent state:koordination ; T1 :
    -- « aucune » Abteilung) : elle passe d'elle-même, son triplet ne change pas et elle ne devient
    -- pas zugewiesen. Lui donner un rôle, un id ou un nom est un changement de porteur (p2).
    if coalesce(v_n ->> 'besitzerRolle', '') = 'qm' then continue; end if;
    v_a := null;
    if v_n ? 'id' then
      select e into v_a from jsonb_array_elements(v_alt) e
       where jsonb_typeof(e) = 'object' and e ->> 'id' = v_n ->> 'id' limit 1;
    end if;
    -- a) NOUVELLE (v_a null : son porteur « change » de rien) ou b) RÉATTRIBUÉE (d1, d2).
    -- Le porteur est le TRIPLET besitzerRolle / besitzerId / besitzerName (relecture vh7e :
    -- todoFehler admet une tâche confiée à une seule personne, p1/p2) ; vide = absent.
    if (nullif(btrim(coalesce(v_n ->> 'besitzerRolle', '')), ''),
        nullif(btrim(coalesce(v_n ->> 'besitzerId', '')), ''),
        nullif(btrim(coalesce(v_n ->> 'besitzerName', '')), ''))
       is distinct from
       (nullif(btrim(coalesce(v_a ->> 'besitzerRolle', '')), ''),
        nullif(btrim(coalesce(v_a ->> 'besitzerId', '')), ''),
        nullif(btrim(coalesce(v_a ->> 'besitzerName', '')), ''))
       or (coalesce(v_n ->> 'quelle', '') = 'zugewiesen'
           and coalesce(v_a ->> 'quelle', '') <> 'zugewiesen') then          -- c) DEVIENT zugewiesen
      raise exception 'gf03_zuweisen_verweigert: Der Qualitätsmanager schlägt vor, er weist keine Aufgabe zu (%)',
          coalesce(v_n ->> 'id', '?')
        using errcode = '42501',
              hint = 'GF-03 (07.11.2026) : Wortlaut 287, der QM schlägt vor.';
    end if;
  end loop;
  return new;
end
$function$;
revoke all on function public.app_state_gf03_zuweisen() from public, anon, authenticated;
comment on function public.app_state_gf03_zuweisen() is
  'GF-03 (07.11.2026) : une session qm ne pose pas d''Aufgabe quelle=zugewiesen chez un autre profil (Wortlaut 287). G4 (20261130198300), sous read_from["koordination:uebergabe_am_garde_1130"] = "an" : uebergabeAm d''une tâche n''entre que tel que l''app l''écrit (forme toISOString, pas dans le futur, plus récent seulement avec un changement de porteur). Le service n''est pas jugé.';
