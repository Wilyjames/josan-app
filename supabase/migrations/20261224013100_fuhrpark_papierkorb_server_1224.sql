-- =============================================================================
-- 20261224013100 · JUMEAU-3 (24.12.2026) — LE SERVEUR REMPLIT LA CORBEILLE DU
-- FUHRPARK POUR QUI NE LA VOIT PAS.
--
-- Un profil qui écrit au Fuhrpark sans le lire en entier (Einsatzleitung sous
-- fuhrpark:fuehrerschein_tl_el) écrit par sa part « dispo ». Il ne reçoit pas
-- `papierkorb` (20261224013000) ; ce qu'il envoie ne porte donc que SA ligne, et
-- app_state_ma_einblenden l'aurait posée À LA PLACE de toute la corbeille.
-- Désormais, pour cette part : la corbeille d'avant reste entière ; de l'envoi on
-- ne garde que les lignes neuves dont la chose existait avant et n'existe plus
-- après, et leur contenu est repris de la VRAIE ligne (coûts compris, que la
-- personne n'a pas vus). Un envoi ne peut ni vider, ni changer, ni inventer.
-- Clé cliente éteinte : aucun envoi ne porte `papierkorb`, la fonction rend la
-- valeur telle quelle.
-- Greffe dans app_state_eigen_schreiben, juste après la garde du Fuhrpark.
-- Rejouable. Aucune donnée, aucun droit touché. À poser après 20261224013000 et
-- AVANT d'allumer fuhrpark:papierkorb_1224.
-- =============================================================================
create or replace function public.app_state_fuhrpark_korb(p_voll jsonb, p_aus jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_liste constant jsonb := '{"versicherung": "versicherungen", "kosten": "kfzKosten", "dokument": "dokumente", "fahrzeug": "fahrzeuge"}'::jsonb;
  v_alt   jsonb := case when jsonb_typeof(p_voll -> 'papierkorb') = 'array' then p_voll -> 'papierkorb' else '[]'::jsonb end;
  v_korb  jsonb := v_alt;
  v_echt  jsonb;
  v_kask  jsonb;
  v_feld  text;
  v_teil  text;
  w       jsonb;
begin
  if jsonb_typeof(p_voll) is distinct from 'object' or jsonb_typeof(p_aus) is distinct from 'object'
     or (p_aus -> 'papierkorb') is not distinct from (p_voll -> 'papierkorb') then return p_aus; end if;
  for w in select x from jsonb_array_elements(case when jsonb_typeof(p_aus -> 'papierkorb') = 'array' then p_aus -> 'papierkorb' else '[]'::jsonb end) x loop
    if jsonb_typeof(w) <> 'object' or coalesce(w ->> 'id', '') = '' then continue; end if;
    v_feld := v_liste ->> (w ->> 'art');
    if v_feld is null or v_alt @> jsonb_build_array(w) then continue; end if;
    v_echt := null;
    select e into v_echt from jsonb_array_elements(case when jsonb_typeof(p_voll -> v_feld) = 'array' then p_voll -> v_feld else '[]'::jsonb end) e
     where jsonb_typeof(e) = 'object' and e ->> 'id' = w ->> 'id' limit 1;
    if v_echt is null
       or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_aus -> v_feld) = 'array' then p_aus -> v_feld else '[]'::jsonb end) e
                   where jsonb_typeof(e) = 'object' and e ->> 'id' = w ->> 'id') then continue; end if;
    w := w || jsonb_build_object('eintrag', v_echt);
    if w ->> 'art' = 'fahrzeug' then
      -- ce que la voiture emporte vraiment : ce qui était à elle avant et n'est plus là après
      v_kask := '{}'::jsonb;
      foreach v_teil in array array['zuordnungen', 'ereignisse', 'dokumente', 'protokolle'] loop
        v_kask := v_kask || jsonb_build_object(v_teil, coalesce((
          select jsonb_agg(e order by n)
            from jsonb_array_elements(case when jsonb_typeof(p_voll -> v_teil) = 'array' then p_voll -> v_teil else '[]'::jsonb end) with ordinality t(e, n)
           where jsonb_typeof(e) = 'object' and e ->> 'fahrzeugId' = w ->> 'id'
             and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_aus -> v_teil) = 'array' then p_aus -> v_teil else '[]'::jsonb end) y
                              where y = e or (jsonb_typeof(y) = 'object' and coalesce(y ->> 'id', '') <> '' and y ->> 'id' = e ->> 'id'))), '[]'::jsonb));
      end loop;
      w := w || jsonb_build_object('kaskade', v_kask);
    end if;
    v_korb := v_korb || jsonb_build_array(w);
  end loop;
  if v_korb = '[]'::jsonb and not (p_voll ? 'papierkorb') then return p_aus - 'papierkorb'; end if;
  return p_aus || jsonb_build_object('papierkorb', v_korb);
end;
$$;
revoke all on function public.app_state_fuhrpark_korb(jsonb, jsonb) from public, anon, authenticated;

do $do$
declare
  v_def text;
  v_alt text := E'      perform public.app_state_fuhrpark_garde(v_voll, v_aus);\n';
  v_neu text := v_alt || E'      v_aus := public.app_state_fuhrpark_korb(v_voll, v_aus);   -- 013100 : la corbeille, remplie par le serveur\n';
begin
  if to_regprocedure('public.app_state_eigen_schreiben(text, text, bigint)') is null then return; end if;
  v_def := pg_get_functiondef('public.app_state_eigen_schreiben(text, text, bigint)'::regprocedure);
  if position('app_state_fuhrpark_korb' in v_def) > 0 then return; end if;
  if position('app_state_fuhrpark_garde' in v_def) = 0 then
    raise notice '013100 : garde du Fuhrpark absente dans ce monde — aucune écriture par la part, rien à greffer';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '013100 : la garde du Fuhrpark est introuvable ou multiple dans app_state_eigen_schreiben' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
