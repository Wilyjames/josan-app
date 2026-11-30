-- =============================================================================
-- 20261130198700 · M3 vague 4 G4-fix, 30.11.2026 — réserve 2 de la relecture de 198300 : NEUTRALISER, NE PLUS REFUSER.
--   Clé EXISTANTE (198300), toujours AUS : read_from["koordination:uebergabe_am_garde_1130"] = "an".
-- =============================================================================
-- CONSTAT : sous AN, la règle ③ (uebergabeAm qui avance sans changement de porteur) refusait l'écriture (42501). Cas
--  légitime perdu : un tiers réattribue A → B à 10:00 ; un appareil hors ligne fait la même réattribution A → B à 10:30
--  et la rejoue ; la fusion à trois voies (dreiWegeZusammenfuehren) donne B / 10:30, la base porte B / 10:00 ⇒ refus,
--  et TOUTE l'écriture rejouée (state:koordination est un seul document : les autres tâches, les ziele, les berichte)
--  était perdue.
-- CORRECTIF (CORPS DE DÉPART = 198300, md5 prosrc e9b98885…) : dans le même bloc de app_state_gf03_zuweisen, une valeur
--  qui sort de la garde est NEUTRALISÉE : l'uebergabeAm de CETTE tâche reprend dans NEW sa valeur d'avant (la ligne en
--  place ; ôté si la tâche n'en portait pas ou est neuve), et le reste de l'écriture passe. Tout le reste du corps
--  (déclencheur, règle GF-03, sortie du service) est inchangé, octet pour octet.
-- LES TROIS RÈGLES, UN SEUL TRAITEMENT — la neutralisation, aussi pour ① (forme toISOString exacte) et ② (> now() + 5 min) :
--  · « ne jamais perdre une écriture légitime » : une écriture porte TOUT le document ; un refus pour une date en perd
--    toutes les autres modifications, une neutralisation n'en retire que la date. ② peut toucher une écriture
--    LÉGITIME (todoSpeichern sur un appareil dont l'horloge avance de plus de 5 min : la réattribution, le titre, les
--    autres tâches seraient perdus) ; ① ne touche que des valeurs que l'app n'écrit pas, mais sur un document entier
--    (une tâche restaurée, une fusion) le refus emporterait aussi le légitime voisin ;
--  · le forgé reste inopérant : la base garde la valeur d'avant, l'escalade ne part ni plus tard ni plus tôt qu'elle
--    l'aurait fait ; un refus n'apprenait rien de plus à l'appareil fautif (aucun écran ne lit ce 42501) ;
--  · le prix : sur une réattribution faite par un appareil à l'horloge en avance, la date du changement de porteur est
--    celle d'avant (l'escalade peut partir plus tôt, jamais plus tard) — mesuré en prod (event_log, 30 j) : 0 horloge en
--    avance de plus d'une minute.
--  Après neutralisation, NEW.value est RECOMPOSÉ SUR LE TEXTE ÉCRIT (json_each / json_array_elements, ordinalité) :
--  chaque clé, chaque tâche et chaque valeur gardent leur texte et leur ordre (JSON.stringify de l'app : à l'octet),
--  seuls les uebergabeAm neutralisés changent (relecture G4-fix : la réécriture jsonb → texte réordonnait les clés de
--  TOUT le document, cf. 20261130122000). Le texte recomposé n'est retenu que s'il vaut exactement la valeur neutralisée
--  (comparaison jsonb) ; sinon (clé « todos » en double, …) : réécriture jsonb → texte, comme 20261027035900. Les
--  déclencheurs suivants voient la valeur neutralisée. Si l'uebergabeAm était le seul changement, la ligne garde sa
--  valeur (version +1).
-- MESURE PROD (30.11, lecture seule) : 1 ligne state:koordination ; app_state.value est de type text. À LA POSE : rien ne
--  change (clé absente).
-- DROITS : re-émis à l'identique (SECURITY DEFINER, search_path public, pg_temp ; revoke all from public, anon,
--  authenticated) ; trigger trg_18_gf03_koordination_zuweisen non touché ; commentaire complété. Aucun DELETE, aucun DROP.
--  Rejouable.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select md5(prosrc) from pg_proc where proname = 'app_state_gf03_zuweisen';
--  attendu AVANT : e9b988855a386712fc48c35553363dda (198300) ; APRÈS : 11c70efdfab251c72c5fa1b9743c3596. Toute autre
--  valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130198700_g4fix_uebergabe_am_neutralisieren_inverse.sql (→ 198300).
-- FICHE : docs/schalter/koordination-uebergabe-am-garde-1130.md.
-- BANC : src/__tests__/v4-g4-fix/uebergabe-am-neutralisieren-pglite.test.js (G4FIX_OHNE=1 : rouge sans ce fichier).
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
  -- G4-fix (20261130198700) : la neutralisation (la valeur d'avant remise dans NEW, le reste passe)
  v_ugq   jsonb; v_ui int; v_uweg boolean; v_uneu boolean := false;
  -- G4-fix2 : le texte écrit est gardé hors des uebergabeAm neutralisés (ordre des clés, format)
  v_uidx  int[] := '{}'; v_utxt text;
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
  -- peut que rapprocher l'escalade). Le chemin upsert relit la ligne en place (comme 161400). Le service (cron, RPC
  -- serveur) n'est pas jugé.
  -- G4-fix (20261130198700) : une sortie de la garde n'est plus REFUSÉE mais NEUTRALISÉE — pour ①, ② et ③, l'uebergabeAm
  -- de CETTE tâche reprend sa valeur d'avant (ôté si la tâche n'en avait pas, ou si elle est neuve) et tout le reste de
  -- l'écriture passe. state:koordination est UN seul document : un refus perdait toute l'écriture (le rejeu hors ligne
  -- d'une réattribution déjà faite par un tiers, une horloge en avance), la neutralisation ne perd que la date fautive,
  -- et le forgé reste inopérant (la base garde la valeur d'avant).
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
      v_ugq := v_ug;
      for v_un, v_ui in select x.e, (x.o - 1)::int from jsonb_array_elements(v_ugq) with ordinality x(e, o)
                   where jsonb_typeof(x.e) = 'object' and coalesce(x.e -> 'uebergabeAm', 'null'::jsonb) <> 'null'::jsonb loop
        v_ua := null;
        select e into v_ua from jsonb_array_elements(v_ualt) e where jsonb_typeof(e) = 'object' and e -> 'id' = v_un -> 'id' limit 1;
        continue when v_ua is not null and (v_ua -> 'uebergabeAm') = (v_un -> 'uebergabeAm');   -- inchangée
        v_ut := null;
        if jsonb_typeof(v_un -> 'uebergabeAm') = 'string'
           and (v_un ->> 'uebergabeAm') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3}Z$' then
          begin v_ut := (v_un ->> 'uebergabeAm')::timestamptz; exception when others then v_ut := null; end;
        end if;
        v_uweg := v_ut is null or v_ut > now() + interval '5 minutes';                          -- ① ②
        if not v_uweg and v_ua is not null then
          v_uat := null;
          begin
            if jsonb_typeof(v_ua -> 'uebergabeAm') = 'string' then v_uat := (v_ua ->> 'uebergabeAm')::timestamptz;
            elsif jsonb_typeof(v_ua -> 'uebergabeAm') = 'number' then v_uat := pg_catalog.to_timestamp((v_ua ->> 'uebergabeAm')::numeric / 1000);
            end if;
          exception when others then v_uat := null;
          end;
          v_uweg := (v_uat is null or v_ut > v_uat) and coalesce(nullif(btrim(regexp_replace(coalesce(v_ua ->> 'besitzerRolle', ''), '\s+', ' ', 'g')), ''), btrim(regexp_replace(coalesce(v_ua ->> 'besitzerId', ''), '\s+', ' ', 'g'))) = coalesce(nullif(btrim(regexp_replace(coalesce(v_un ->> 'besitzerRolle', ''), '\s+', ' ', 'g')), ''), btrim(regexp_replace(coalesce(v_un ->> 'besitzerId', ''), '\s+', ' ', 'g')));   -- ③
        end if;
        if v_uweg then                                                                         -- neutralisée
          v_ug := case when v_ua is not null and v_ua ? 'uebergabeAm'
                       then jsonb_set(v_ug, array[v_ui::text, 'uebergabeAm'], v_ua -> 'uebergabeAm')
                       else v_ug #- array[v_ui::text, 'uebergabeAm'] end;
          v_uneu := true; v_uidx := v_uidx || v_ui;
        end if;
      end loop;
      if v_uneu then
        -- G4-fix2 : NEW.value est recomposé sur le TEXTE écrit (json, pas jsonb) : chaque clé et chaque élément gardent
        -- leur texte et leur ordre, seuls les uebergabeAm neutralisés changent. Le résultat n'est retenu que s'il vaut
        -- exactement la valeur neutralisée (jsonb) ; sinon (clé todos en double, texte inattendu) : la réécriture jsonb.
        v_utxt := null;
        begin
          select case when count(*) filter (where d.k = 'todos') = 1 then
                   '{' || string_agg(to_json(d.k)::text || ':' || case when d.k <> 'todos' then d.v::text else (
                     select '[' || coalesce(string_agg(case when not ((e.o - 1)::int = any(v_uidx)) then e.v::text else (
                       select '{' || coalesce(string_agg(to_json(f.k)::text || ':'
                                || case when f.k = 'uebergabeAm' then (v_ug -> (e.o - 1)::int -> 'uebergabeAm')::text else f.v::text end,
                              ',' order by f.o) filter (where f.k <> 'uebergabeAm' or (v_ug -> (e.o - 1)::int) ? 'uebergabeAm'), '') || '}'
                         from json_each(e.v) with ordinality f(k, v, o)) end, ',' order by e.o), '') || ']'
                       from json_array_elements(d.v) with ordinality e(v, o)) end, ',' order by d.o) || '}' end
            into v_utxt from json_each(new.value::json) with ordinality d(k, v, o);
          if v_utxt is null or v_utxt::jsonb is distinct from jsonb_set(new.value::jsonb, '{todos}', v_ug) then v_utxt := null; end if;
        exception when others then v_utxt := null;
        end;
        new.value := coalesce(v_utxt, jsonb_set(new.value::jsonb, '{todos}', v_ug)::text);
      end if;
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
  'GF-03 (07.11.2026) : une session qm ne pose pas d''Aufgabe quelle=zugewiesen chez un autre profil (Wortlaut 287). G4 (20261130198300) et G4-fix (20261130198700), sous read_from["koordination:uebergabe_am_garde_1130"] = "an" : uebergabeAm d''une tâche n''entre que tel que l''app l''écrit (forme toISOString, pas dans le futur, plus récent seulement avec un changement de porteur) ; sinon il reprend sa valeur d''avant et le reste de l''écriture passe. Le service n''est pas jugé.';
