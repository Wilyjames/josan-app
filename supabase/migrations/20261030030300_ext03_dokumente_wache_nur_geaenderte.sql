-- =============================================================================
-- EXT-03 · 28.10.2026 — LA GARDE DE state:dokumente NE JUGE QUE CE QUI CHANGE.
-- =============================================================================
-- Koordinator → EXT-03 (PR #18, 04:53Z), condition avant reprise : state:dokumente
-- est la clé d'écriture la plus chaude ; la garde de 20261030030200 jugeait la
-- liste ENTIÈRE (deux jsonb de plusieurs Mo, puis la règle `liste` sur chaque
-- fiche) : +122 à +487 ms par écriture à 2 000 fiches.
--
-- CE QUI CHANGE — app_state_teilrecht_garde (trg_16, W4 20261027050000), corps
-- inchangé pour toute autre clé ; pour state:dokumente (et sa clé demo:) :
--   ① le raccourci de dokument_setzen (R3.3 P3) : la fonction nomme la SEULE
--     fiche qu'elle change (`josan.dokument_teil`, son texte, et l'empreinte
--     md5 de la liste qu'elle écrit). Comme le miroir (kvs_dokumente,
--     20261029160410), la garde ne prend le raccourci que si la ligne à écrire
--     porte cette empreinte ; elle juge alors [ancienne fiche] → [nouvelle],
--     sans convertir la liste entière ;
--   ② sans raccourci (PATCH entier, repli) : la différence PAR ID, en texte
--     (json_array_elements : chaque fiche garde son texte), et seules les
--     fiches changées, nées ou retirées passent à la règle. Une liste sans id
--     ou à id doublé retombe sur le jugement entier d'avant.
-- Le jugement lui-même (les parts de app_state_teilrecht, app_state_ma_pruefen)
-- ne change pas : la règle `liste` apparie par id, une fiche identique des deux
-- côtés n'y pèse rien. `josan.teilrecht_verglichen` (local) dit combien de
-- fiches ont été jugées — le banc « jugées = changées » le lit.
-- trg_16 est AVANT, trg_95 (miroir) APRÈS : un refus annule l'instruction, le
-- miroir n'est jamais appelé (banc). Le miroir n'est pas touché.
-- MESURÉ (banc src/__tests__/ext03/dokumente-wache-kosten-pglite.test.js,
-- PGlite, garde allumée contre éteinte, fiches de ≈ 8 ko) :
--   dokument_setzen (chemin du client) : 1 200 → Ø ≈ 6 ms, max ≈ 23 ms ;
--                                        2 000 → Ø < 35 ms, max ≈ 95–230 ms ;
--   PATCH entier (repli)               : 1 200 → Ø ≈ 170–200 ms ;
--                                        2 000 → Ø ≈ 300 ms.
-- Le PATCH entier ne tient PAS le budget (lire deux listes de 10–16 Mo coûte
-- seul plus de 50 ms) : FRAGE posée au Koordinator (PR #18).
-- Rejouable : create or replace. ROLLBACK : rejouer app_state_teilrecht_garde
-- de 20261027050000_w4_rls_schreiben_teilrechte.sql et dokument_setzen de
-- 20261029160410 ; drop function public.app_state_dokumente_geaendert(text, text).
-- =============================================================================

create or replace function public.app_state_dokumente_geaendert(p_alt text, p_neu text)
returns table (alt jsonb, neu jsonb, anzahl int)
language plpgsql
stable
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_ganz boolean;
  v_a    jsonb;
  v_n    jsonb;
  v_z    int;
begin
  -- pas deux listes : le jugement entier d'avant (la règle dit la forme)
  if json_typeof(coalesce(p_alt, '[]')::json) <> 'array' or json_typeof(coalesce(p_neu, '[]')::json) <> 'array' then
    return query select p_alt::jsonb, p_neu::jsonb, null::int;
    return;
  end if;
  -- chaque côté déplié UNE fois, en lignes étroites (id, texte de la fiche)
  -- chaque côté déplié UNE fois, en lignes étroites (id, texte de la fiche)
  with a as materialized (select e ->> 'id' i, e::text t from json_array_elements(coalesce(p_alt, '[]')::json) e),
       n as materialized (select e ->> 'id' i, e::text t from json_array_elements(coalesce(p_neu, '[]')::json) e)
  select
    -- une fiche sans id, ou un id doublé : la différence par id ne dirait pas tout
    exists (select 1 from a group by coalesce(i, '') having count(*) > 1 or coalesce(i, '') = '')
      or exists (select 1 from n group by coalesce(i, '') having count(*) > 1 or coalesce(i, '') = ''),
    coalesce(jsonb_agg(d.at::jsonb) filter (where d.at is not null), '[]'::jsonb),
    coalesce(jsonb_agg(d.nt::jsonb) filter (where d.nt is not null), '[]'::jsonb),
    count(*)::int
    into v_ganz, v_a, v_n, v_z
    from (select a.t at, n.t nt from a full join n on a.i = n.i where a.t is distinct from n.t) d;
  if v_ganz then
    return query select p_alt::jsonb, p_neu::jsonb, null::int;
    return;
  end if;
  return query select v_a, v_n, v_z;
end $function$;
revoke all on function public.app_state_dokumente_geaendert(text, text) from public, anon, authenticated;

create or replace function public.dokument_setzen(p_key text, p_dok text, p_version bigint)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
-- LE TEXTE, PAS jsonb. `jsonb` range les clés d'un objet à sa façon : une
-- fiche relue n'aurait plus le texte que le navigateur a écrit, et le client
-- compare des contenus par JSON.stringify (ablage.js, `inhalt`) — chaque
-- démarrage aurait vu « changé » et réécrit (mesuré au banc de démarrage).
-- La liste est donc recousue en TEXTE : les autres fiches gardent leur texte
-- à l'octet, la fiche posée est le texte reçu. jsonb ne sert qu'à vérifier.
declare
  v_dok   jsonb;
  v_id    text;
  v_alt   text;
  v_pos   bigint;
  v_neu   text;
  v_ver   bigint;
  v_alt_dok text;   -- EXT-03
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_setzen : clé non admise (%)', p_key using errcode = '22023';
  end if;
  begin
    v_dok := p_dok::jsonb;
  exception when others then
    raise exception 'dokument_setzen : document sans id (JSON illisible)' using errcode = '22023';
  end;
  v_id := v_dok ->> 'id';
  if v_dok is null or jsonb_typeof(v_dok) <> 'object' or coalesce(v_id, '') = '' then
    raise exception 'dokument_setzen : document sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_setzen : version attendue manquante' using errcode = '22023';
  end if;

  -- La ligne telle que la RLS la montre, à la version lue par le navigateur.
  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_alt := coalesce(v_alt, '[]');
  if json_typeof(v_alt::json) <> 'array' then
    raise exception 'dokument_setzen : la clé ne porte pas une liste' using errcode = '22023';
  end if;

  -- `json` (et non jsonb) rend chaque élément dans son texte d'origine.
  -- EXT-03 (28.10.2026) : la même recherche rend aussi le TEXTE de l'ancienne
  -- fiche (même passe, même coût) ; la garde trg_16 la juge sans relire la liste.
  select o, e::text into v_pos, v_alt_dok from json_array_elements(v_alt::json) with ordinality t(e, o)
   where json_typeof(e) = 'object' and e ->> 'id' = v_id order by o limit 1;
  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
    from (select case when o = v_pos then p_dok else e::text end as t, o
            from json_array_elements(v_alt::json) with ordinality t(e, o)
          union all
          select p_dok, 9223372036854775807 where v_pos is null) x;

  -- Le miroir (kvs_dokumente) apprend QUEL document a changé : il ne relira
  -- pas les deux listes. Local à la transaction ; effacé juste après.
  perform set_config('josan.dokument_teil', v_id, true);
  perform set_config('josan.dokument_teil_daten', p_dok, true);
  -- R3.4 : l'empreinte de la ligne QUE CETTE PORTE écrit. Un déclencheur AVANT
  -- qui la réécrit (la garde du Mitarbeiter) change l'empreinte : le miroir
  -- reprend alors la ligne réellement écrite, pas la demande du navigateur.
  perform set_config('josan.dokument_teil_md5', md5(v_neu), true);
  -- EXT-03 : l'ancienne fiche pour la garde (vide = fiche née) ; local, effacé après.
  perform set_config('josan.dokument_teil_alt', coalesce(v_alt_dok, ''), true);
  perform set_config('josan.dokument_teil_hat_alt', case when v_pos is null then 'f' else 't' end, true);
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokument_teil', '', true);
  perform set_config('josan.dokument_teil_daten', '', true);
  perform set_config('josan.dokument_teil_md5', '', true);
  perform set_config('josan.dokument_teil_alt', '', true);
  perform set_config('josan.dokument_teil_hat_alt', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  return jsonb_build_object('ok', true, 'version', v_ver);
end;
$$;
revoke all on function public.dokument_setzen(text, text, bigint) from public, anon;
grant execute on function public.dokument_setzen(text, text, bigint) to authenticated, service_role;

create or replace function public.app_state_teilrecht_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims   text := coalesce(current_setting('request.jwt.claims', true), '');
  v_gk       text;
  v_drole    text;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_r        record;
  v_grund    text;
  v_gruende  text := '';
  v_gehalten boolean := false;
  v_teil     text;
  v_teil_alt text;
  v_teil_neu text;
  v_hat_alt  text;
  v_anzahl   int;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_gk := public.app_state_grundschluessel(new.key);
  if not exists (select 1 from public.app_state_teilrecht t where t.grundschluessel = v_gk and t.scharf) then
    return new;
  end if;
  if not coalesce((select s.teil_scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  -- le Mitarbeiter est jugé par trg_15, entrée par entrée
  if public.app_state_ma_sitzung() then return new; end if;

  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  if v_alt_text is not distinct from new.value then return new; end if;

  if v_gk = 'state:dokumente' then
    -- EXT-03 : une part LIBRE tenue (sicherung : config.write) laisse tout
    -- passer — la boucle plus bas le dirait aussi, sans rien avoir à déplier.
    if exists (select 1 from public.app_state_teilrecht t
                where t.grundschluessel = v_gk and t.scharf and t.regel = '{"form":"frei"}'::jsonb
                  and (public.authorize('schreiben.' || t.bereich) or (t.recht is not null and public.authorize(t.recht))
                       or public.app_state_drole() = any (public.app_state_bereich_droles(t.bereich)))) then
      return new;
    end if;
    -- EXT-03 : seules les fiches qui changent passent à la règle.
    v_teil := nullif(current_setting('josan.dokument_teil', true), '');
    v_hat_alt := nullif(current_setting('josan.dokument_teil_hat_alt', true), '');
    v_teil_alt := current_setting('josan.dokument_teil_alt', true);
    v_teil_neu := current_setting('josan.dokument_teil_daten', true);
    begin
      -- ① dokument_setzen : la fiche nommée, son ancienne rendue par la porte.
      -- La ligne à écrire doit être EXACTEMENT l'ancienne où cette fiche change
      -- (longueurs en octets : remplacée, ou ajoutée en fin avec sa virgule).
      if v_teil is not null and v_hat_alt in ('t', 'f') and v_alt_text is not null and tg_op = 'UPDATE'
         and octet_length(new.value) = octet_length(v_alt_text) + octet_length(v_teil_neu)
             - (case when v_hat_alt = 't' then octet_length(v_teil_alt)
                     when octet_length(v_alt_text) < 16 and btrim(v_alt_text) = '[]' then 0 else -1 end) then
        v_alt := case when v_hat_alt = 't' then jsonb_build_array(v_teil_alt::jsonb) else '[]'::jsonb end;
        v_neu := jsonb_build_array(v_teil_neu::jsonb);
        v_anzahl := 1;
      else
        -- ② la différence par id
        select g.alt, g.neu, g.anzahl into v_alt, v_neu, v_anzahl from public.app_state_dokumente_geaendert(v_alt_text, new.value) g;
      end if;
    exception when others then
      raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
        using errcode = '42501';
    end;
    -- jugées = les ids qui changent (née, retirée ou autre) ; « ganz » = la liste entière
    perform set_config('josan.teilrecht_verglichen', coalesce(v_anzahl::text, 'ganz'), true);
  else
    begin
      v_alt := v_alt_text::jsonb;
      v_neu := new.value::jsonb;
    exception when others then
      raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
        using errcode = '42501';
    end;
  end if;
  if v_alt = 'null'::jsonb then v_alt := null; end if;
  if v_neu = 'null'::jsonb then v_neu := null; end if;
  if v_alt is not distinct from v_neu then return new; end if;

  v_drole := public.app_state_drole();
  if v_drole is not null and not exists (select 1 from public.app_state_dispo_profil p where p.drole = v_drole) then
    v_drole := null;
  end if;
  for v_r in
    select t.bereich, t.regel from public.app_state_teilrecht t
     where t.grundschluessel = v_gk and t.scharf
       and ((v_drole is not null and v_drole = any (public.app_state_bereich_droles(t.bereich)))
            or public.authorize('schreiben.' || t.bereich)
            or (t.recht is not null and public.authorize(t.recht)))
     order by t.bereich
  loop
    v_gehalten := true;
    v_grund := public.app_state_ma_pruefen(v_r.regel, v_alt, v_neu, null, null,
                 jsonb_build_object('key', v_gk, 'neu', v_neu));
    if v_grund is null then return new; end if;
    v_gruende := v_gruende || case when v_gruende = '' then '' else ' / ' end || v_r.bereich || ': ' || v_grund;
  end loop;
  if not v_gehalten then
    -- hors session Dispo (aucun profil de la Disposition) et sans permission
    -- nommée qui tienne une part : la base se tait, comme la matrice
    -- (app_state_matrix_urteil, torwache.js:71-77).
    if v_drole is null then return new; end if;
    raise exception 'Keine Berechtigung — kein Schreibbereich für %', v_gk using errcode = '42501';
  end if;
  raise exception 'Keine Berechtigung — dieser Teil von % gehört nicht zum eigenen Schreibbereich (%)', v_gk, v_gruende
    using errcode = '42501';
end $function$;

revoke all on function public.app_state_teilrecht_garde() from public, anon, authenticated;
