-- =============================================================================
-- 20261129960100 · HOTFIX 29.11.2026 — B6bis (2/2) : LA PART state:wa DU MITARBEITER REND AUSSI SES CLÉS « <tag>#<maId> ».
--   M9, sur décision de la coordination (β + γ + δ).
-- =============================================================================
-- CONSTAT : même avec B6 vrai (20261129960000), l'ÉCRAN restait vide : app_state_ma_wkarte_sicht (la projection
--   de state:wa, conf… vers le MA) ne rend que les clés « <tag>_<nom> » au nom de la fiche (et, sous A22,
--   « <tag>_<maId> ») ; le juge par case du client (planSenden.js zellUrteil) ne trouvait pas la clé d'envoi.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; signature, STABLE SECURITY DEFINER,
--   search_path et droits inchangés) :
--   public.app_state_ma_wkarte_sicht(text, jsonb, text, text, boolean) : sa DERNIÈRE définition À L'IDENTIQUE
--   (corps de 20261108251000 greffé par 433730, 433735, 20261122080000, 20261122100000 — relevé par
--   pg_get_functiondef après toutes les migrations jusqu'à 20261129950000), plus UN bloc (marqué « 960100
--   B6bis », AJOUT seul), juste après le contrôle de forme : si la carte porte une clé « <tag>#<x> » (regex
--   ^[^_#]+# : aucun « _ » avant le « # », donc jamais une clé par nom) :
--     part = { ses clés « <tag>#<m> », m ∈ p_id ∪ app_state_eigene_ids() } || le chemin d'avant appliqué à la
--     carte SANS AUCUNE clé « # » (même appel, comme 433735). Une clé « # » d'un autre n'est rendue à personne.
--   Aucune clé « # » : le corps continue octet pour octet comme avant.
-- CE QUI NE CHANGE PAS : les clés par nom et par maId « _ » (433735), la branche équipe, les interrupteurs
--   (433730/433735, n°81, sgn), app_state_ma_projektion, les droits (fermée : 433730).
-- PAIRE : 20261129960000 (B6). INVERSE (JAMAIS JOUÉ D'OFFICE) :
--   supabase/rollback/20261129960100_hf_b6bis_wkarte_maid_schluessel_inverse.sql (la définition d'avant).
-- =============================================================================

CREATE OR REPLACE FUNCTION public.app_state_ma_wkarte_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text, p_team boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_tags text[];
  v_grund_neutral boolean := false;   -- 20261122100000 sgn (22.11.2026) : read_from["sakra:grund_neutral_1122"] = "an" → grundId du collègue = « abwesend »
  v_team jsonb;    -- « <tag>|<nk du collègue> » → ['b<bi>:t<d>:p', …] : ses Block-Tag de Sakra (TOUR 2 ⑥ : un ensemble)
  v_proj boolean := false;   -- 20261122080000 n81 (22.11.2026) : read_from["sakra:conf2_team_projektion_1122"] = "an" → Schicht du collègue réduite aux champs lus
begin
  if p_wert is null then return null; end if;
  -- 433730 A22 (14.11.2026) : un nom porté par deux fiches ne sert plus de repli sous read_from["ma:homonym_kein_namensrueckfall"] = "an"
  if p_name is not null and not public.app_state_a22_name_ok(p_name) then p_name := null; end if;
  -- TOUR 2 ③ fail-closed : un type inattendu donne une valeur vide (et une trace)
  if jsonb_typeof(p_wert) <> 'object' then
    raise warning 'DROITS-FUITES B1 : carte « <tag>_<nom> » de type % — part MA vide', jsonb_typeof(p_wert);
    return '{}'::jsonb;
  end if;
  -- 960100 B6bis (29.11.2026) : une entrée « <tag>#<maId> » (planSenden.js waMaIdKey : jamais de « _ » avant le « # ») est à CETTE personne
  -- quand la maId est l'une des SIENNES (p_id, app_state_eigene_ids()) ; celle d'un autre n'est rendue à personne ; le reste suit le chemin d'avant, sans elles
  if exists (select 1 from jsonb_object_keys(p_wert) k where k ~ '^[^_#]+#') then
    return coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                      where x.k ~ '^[^_#]+#'
                        and substr(x.k, strpos(x.k, '#') + 1) = any (array_remove(array[nullif(btrim(coalesce(p_id, '')), '')], null)
                                                                     || coalesce(public.app_state_eigene_ids(), '{}'::text[]))), '{}'::jsonb)
        || coalesce(public.app_state_ma_wkarte_sicht(p_praefix,
             (select coalesce(jsonb_object_agg(x.k, x.v), '{}'::jsonb) from jsonb_each(p_wert) x(k, v) where x.k !~ '^[^_#]+#'),
             p_id, p_name, p_team), '{}'::jsonb);
  end if;
  -- 433735 A22 (14.11.2026) : sous read_from["ma:homonym_kein_namensrueckfall"] = "an", une entrée « <tag>_<maId> » est à CETTE personne ; le reste suit le chemin d'avant
  if p_id is not null and btrim(p_id) <> ''
     and coalesce((select c.value ->> 'ma:homonym_kein_namensrueckfall' from public.app_config c where c.key = 'read_from'), '') = 'an'
     and exists (select 1 from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1 and substr(k, strpos(k, '_') + 1) = p_id) then
    return coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                      where strpos(x.k, '_') > 1 and substr(x.k, strpos(x.k, '_') + 1) = p_id), '{}'::jsonb)
        || coalesce(public.app_state_ma_wkarte_sicht(p_praefix,
             (select coalesce(jsonb_object_agg(x.k, x.v), '{}'::jsonb) from jsonb_each(p_wert) x(k, v)
               where not (strpos(x.k, '_') > 1 and substr(x.k, strpos(x.k, '_') + 1) = p_id)),
             p_id, p_name, p_team), '{}'::jsonb);
  end if;
  if p_name is null then return '{}'::jsonb; end if;
  if not coalesce(p_team, false) then
    -- « endet:_{name} » (app_state_ma_schluessel_eigen) ; TOUR 3 : la clé de nom une fois par NOM distinct
    return coalesce((select jsonb_object_agg(x.k, x.v)
                       from jsonb_each(p_wert) x(k, v)
                       join (select a.s from (select distinct substr(k, strpos(k, '_') + 1) as s from jsonb_object_keys(p_wert) k
                                               where strpos(k, '_') > 0) a
                              where public.app_state_ma_namensschluessel(a.s) = p_name) n
                         on n.s = substr(x.k, strpos(x.k, '_') + 1)
                      where strpos(x.k, '_') > 0 and length(x.k) > length(p_name) + 1), '{}'::jsonb);
  end if;
  -- n°81 (22.11.2026) : l'interrupteur, lu une fois, dans la seule branche équipe. Absente / autre valeur que « an » : AUS, le corps d'avant.
  v_proj := coalesce((select c.value ->> 'sakra:conf2_team_projektion_1122' from public.app_config c where c.key = 'read_from'), '') = 'an';
  v_tags := array(select distinct split_part(k, '_', 1) from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1);   -- TOUR 3 : toutes les semaines (la fenêtre : repli par nom, wochen_kurz)
  -- 20261122100000 (22.11.2026) : l'interrupteur du motif neutre, lu une fois, dans la seule branche équipe. Absente / autre valeur que « an » : AUS.
  v_grund_neutral := coalesce((select c.value ->> 'sakra:grund_neutral_1122' from public.app_config c where c.key = 'read_from'), '') = 'an';
  select coalesce(jsonb_object_agg(w.tag || '|' || t.nk, t.pfs), '{}'::jsonb) into v_team
    from jsonb_each(public.app_state_ma_wochen_kurz(p_praefix, v_tags, p_id, p_name)) w(tag, j),
         jsonb_each(w.j -> 't') t(nk, pfs);
  -- PERF-B1 (08.11.2026) : « une fois par nom distinct » — matérialisé ; sans cela le planificateur aplatit
  -- la sous-requête et calcule app_state_ma_namensschluessel deux fois par ENTRÉE (720 au banc au lieu de 60).
  return coalesce((
    with n as materialized (
      select a.s, public.app_state_ma_namensschluessel(a.s) as nk
        from (select distinct substr(k, strpos(k, '_') + 1) as s from jsonb_object_keys(p_wert) k where strpos(k, '_') > 1) a)
    select jsonb_object_agg(y.k, y.v) from (
      select x.k,
             case when length(x.k) > length(p_name) + 1 and n.nk = p_name then x.v      -- « endet:_{name} » : la sienne
                  when v_team ? (split_part(x.k, '_', 1) || '|' || n.nk) and jsonb_typeof(x.v -> 'schichten') = 'object'
                  then (select case when count(*) = 0 then null
                                    else jsonb_build_object('schichten', jsonb_object_agg(s.k,
                                           -- n°81 (22.11.2026) : sous AN, la Schicht du collègue ne garde que les champs que le Sakra lit
                                           -- (conf2 : projection w1b st, ts, v, snap + aktuelleVersion ; durchfuehrung : st, grundId, maId) ;
                                           -- une valeur qui n'est pas un objet devient {} (fail-closed). AUS : s.v, comme avant.
                                           case when not v_proj then s.v
                                                when jsonb_typeof(s.v) = 'object'
                                                then coalesce((select jsonb_object_agg(f.k, f.v) from jsonb_each(s.v) f(k, v)
                                                                where f.k = any (array['st', 'ts', 'v', 'snap', 'aktuelleVersion', 'grundId', 'maId'])), '{}'::jsonb)
                                                else '{}'::jsonb end)) end
                          from (select s0.k,
                                       -- 20261122100000 (22.11.2026) : sous AN, le motif d'un constat du collègue devient « abwesend » ; AUS : la Schicht telle quelle.
                                       case when v_grund_neutral and jsonb_typeof(s0.v) = 'object' and coalesce(s0.v ->> 'grundId', '') <> ''
                                            then s0.v || '{"grundId": "abwesend"}'::jsonb else s0.v end
                                  from jsonb_each(x.v -> 'schichten') s0(k, v)) s(k, v)
                         where exists (select 1 from jsonb_array_elements_text(v_team -> (split_part(x.k, '_', 1) || '|' || n.nk)) p(pf)
                                        where left(s.k, length(p.pf)) = p.pf))
             end as v
        from jsonb_each(p_wert) x(k, v)
        join n on n.s = substr(x.k, strpos(x.k, '_') + 1)   -- TOUR 3 : une fois par nom distinct
       where strpos(x.k, '_') > 1) y
     where y.v is not null), '{}'::jsonb);
end;
$function$;
revoke all on function public.app_state_ma_wkarte_sicht(text, jsonb, text, text, boolean) from public, anon, authenticated;
