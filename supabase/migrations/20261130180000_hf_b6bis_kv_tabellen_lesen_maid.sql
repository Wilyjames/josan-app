-- =============================================================================
-- 20261130180000 · HOTFIX 30.11.2026 — B6bis : LA LECTURE DISPO DE state:wa PAR LES TABLES GARDE LES CLÉS
--   « <tag>#<maId> ». M9, sur demande de la coordination (suite du lot B6bis-2, défaut révélé par 960200).
-- =============================================================================
-- CONSTAT (banc src/__tests__/hf-ma-sicht-1129/b6bis-kvs-tabellen-pglite.test.js, rouge sur e18a7341f1) :
--   en prod read_from["kvs:wa"] = "tables" (src/data/kvLeseQuellen.js l.62 ; instantanés
--   src/__tests__/hf13-karte-1117/prod-karte-hf1124d.json, allumage-37-rendu/prod-read-from-1112.json). La porte
--   kv_tabellen_lesen recompose alors state:wa pour le Dispo depuis wochenplan_versand (kvl_tabellen_text →
--   kvl_wert_text). Depuis B6bis (β) state:wa porte aussi « <tag>#<maId> » → { am, s: [sid] } ; le miroir kvs_wa
--   les passe (960200) : elles ne sont dans AUCUNE table. Avant 960200, chaque clé « # » levait une erreur de
--   miroir et la porte retombait sur le KV (« spiegel_fehler ») ; après 960200, plus d'erreur : la lecture vient
--   des tables et la vue Dispo PERD les clés « # ». Une écriture Dispo pleine construite sur cette vue (App.jsx
--   setWaState → frischRejouer → sSet, CAS sur la version lue, supabase.js set) les efface du KV.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucune table ; aucun déclencheur ; aucun droit nouveau ;
--   aucun DELETE / DROP / TRUNCATE) :
--   public.kv_tabellen_lesen(text[]) : sa DERNIÈRE définition, 20261030130400_ext13_ma_teil_merken.sql
--   (l.211-320), recopiée À L'IDENTIQUE — même signature, même RETURNS TABLE, plpgsql volatile, SECURITY DEFINER,
--   search_path = public, pg_temp, même revoke/grant — plus, et seulement :
--     · deux variables (v_tab, v_kv) ;
--     · dans la branche « tables », pour le domaine 'wa' seul : la FUSION. Les clés par nom viennent des tables
--       (le texte d'aujourd'hui) ; les clés « <tag>#<maId> » (^[^_#]+#, le filtre de 960200) viennent TOUJOURS du
--       KV (app_state.value), valeur telle quelle, et une clé « # » que les tables porteraient (ligne laissée
--       par l'ancien miroir pour une maId à « _ ») est remplacée par celle du KV ou retirée. Sans clé « # » ni
--       dans le KV ni dans les tables : le texte des tables, OCTET POUR OCTET. Valeur illisible : la ligne du
--       KV (quelle 'kv', abweichung 'wa_maid'), comme les autres replis de la porte.
--   kv_tabellen_lesen_versioniert (r34) appelle cette porte pour toute clé qui a bougé : elle suit sans changer.
-- CE QUI NE CHANGE PAS : les modes kv et dual ; tout autre domaine ; la part du Mitarbeiter (quelle 'eigen',
--   kvl_eigen_teil / app_state_eigen_lesen) ; les miroirs ; le chemin d'écriture ; l'application.
-- CONTRÔLE AVANT POSE (coordination, en prod, lecture seule) :
--     select md5(prosrc) from pg_proc where proname = 'kv_tabellen_lesen';
--   attendu AVANT : 8bd866f1fb73b24db308bf3158cb6d0b (le corps de 20261030130400) ;
--   attendu APRÈS : 1bc90691f61d7c4b991f61a700eec8cd (ce fichier). Toute autre valeur avant : NE PAS poser, la prod a dérivé.
-- ORDRE : à poser AVEC 960200 ou AVANT (sans 960200 la fusion est sans effet : la porte retombe déjà sur le KV).
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130180000_hf_b6bis_kv_tabellen_lesen_maid_inverse.sql
--   (le corps de 20261030130400, octet pour octet).
-- =============================================================================

create or replace function public.kv_tabellen_lesen(p_keys text[])
returns table (key text, value text, version bigint, da boolean, quelle text, abweichung text)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  k       text;
  d       text;
  q       public.kv_lese_quellen;
  f       public.kv_lese_form;
  v_rf    jsonb;
  v_ver   bigint;
  v_leer  boolean;
  v_bytes integer;
  v_wert  text;
  modus   text;
  grund   text;
  rek     text;
  art     text;
  v_tab   jsonb;   -- 20261130180000 B6bis : state:wa, le texte des tables
  v_kv    jsonb;   -- 20261130180000 B6bis : state:wa, les clés « <tag>#<maId> » du KV
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_tabellen_lesen : trop de clés (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  -- 27.10.2026 perf : read_from une fois par appel
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    if k is null then continue; end if;
    -- LA décision de la RLS du KV, clé par clé. Refusée : la PART du compte
    -- (app_state_eigen_lesen) dans la même requête, quelle = 'eigen'. Clé sans
    -- part : da faux. Erreur de la part : aucune ligne, le client relit.
    if not public.app_state_lesbar(k) then
      begin
        -- 28.10.2026 EXT-13 : la part par kvl_eigen_teil (gardée pour material, sinon app_state_eigen_lesen)
        select t.o_wert, t.o_version into v_wert, v_ver from public.kvl_eigen_teil(k) t;
        key := k; version := null; abweichung := null;
        if v_wert is not null then
          value := v_wert; version := v_ver; da := true; quelle := 'eigen';
        else
          value := null; da := false; quelle := 'verweigert';
        end if;
        return next;
      exception when others then
        null;   -- pas de ligne : le chemin ordinaire du client relit (et dit l'erreur)
      end;
      continue;
    end if;
    -- 27.10.2026 perf : version et taille sans détoaster la valeur (elle n'est lue que si on la rend)
    select s.version, s.value is null, octet_length(s.value) into v_ver, v_leer, v_bytes
      from public.app_state s where s.key = k;
    -- clé absente mais lisible : une ligne da = false
    if not found then
      key := k; value := null; version := null; da := false; quelle := 'kv'; abweichung := null; return next;
      continue;
    end if;
    d := public.kvl_domaene(k);
    modus := case when d is null then 'kv' else coalesce(v_rf ->> ('kvs:' || d), 'kv') end;
    grund := null;
    if modus in ('dual', 'tables') then
      select * into q from public.kv_lese_quellen where domaene = d;
      select * into f from public.kv_lese_form where schluessel = k;
      -- repli sur le KV, dans la même requête : miroir éteint, erreur de miroir
      -- depuis la quittance, valeur trop grosse, forme absente ou d'une autre version
      if not public.kv_spiegel_an(q.spiegel) then grund := 'spiegel_aus';
      elsif exists (select 1 from public.kv_spiegel_fehler e
                     where e.domaene in (q.spiegel, 'lese_' || d) and e.schluessel = k
                       and e.am > coalesce(q.quittiert_am, '-infinity'::timestamptz)) then grund := 'spiegel_fehler';
      elsif coalesce(v_bytes, 0) > public.kvl_max_bytes() then grund := 'gross';
      elsif f.schluessel is null or f.kv_version is distinct from v_ver then grund := 'form';
      end if;
    end if;
    if modus not in ('dual', 'tables') or (modus = 'tables' and grund is not null) or v_leer then
      key := k; value := (select s.value from public.app_state s where s.key = k); version := v_ver;
      da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    if modus = 'dual' and grund is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, v_ver, case when grund in ('form', 'gross') then 'form' else 'spiegel' end) on conflict do nothing;
      key := k; value := (select s.value from public.app_state s where s.key = k); version := v_ver;
      da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    -- 28.10.2026 EXT-13 : tables = le texte gardé (C2/C3), ou la recomposition en un passage
    if modus = 'tables' then
      key := k; value := public.kvl_tabellen_text(d, k, v_ver, q.spec, f.form, f.updated_at); version := v_ver;
      da := true; quelle := 'tabellen'; abweichung := null;
      -- 30.11.2026 B6bis (20261130180000) : state:wa — les clés « <tag>#<maId> » → { am, s } (planSenden.js waMaIdKey)
      -- ne sont pas dans wochenplan_versand (kvs_wa les passe, 960200) : TOUJOURS celles du KV, telles quelles ; les
      -- clés par nom TOUJOURS celles des tables. Aucune clé « # » ni ici ni là : le texte des tables, octet pour octet.
      if d = 'wa' then
        begin
          v_tab := value::jsonb;
          v_kv := (select s.value from public.app_state s where s.key = k)::jsonb;
          if jsonb_typeof(v_tab) = 'object' and jsonb_typeof(v_kv) = 'object' then
            v_kv := (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(v_kv) e where e.key ~ '^[^_#]+#');
            if v_kv <> '{}'::jsonb or exists (select 1 from jsonb_object_keys(v_tab) t(n) where t.n ~ '^[^_#]+#') then
              value := ((select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(v_tab) e
                          where e.key !~ '^[^_#]+#') || v_kv)::text;
            end if;
          end if;
        exception when others then
          -- illisible : le KV fait foi, comme pour les autres replis de la porte
          value := (select s.value from public.app_state s where s.key = k); quelle := 'kv'; abweichung := 'wa_maid';
        end;
      end if;
      return next;
      continue;
    end if;
    -- dual : le KV fait foi, la recomposition se mesure
    rek := public.kvl_wert_text(d, k, q.spec, f.form);
    v_wert := (select s.value from public.app_state s where s.key = k);
    begin
      art := case when rek::jsonb is distinct from v_wert::jsonb then 'spiegel' end;
    exception when others then
      art := 'unlesbar';
    end;
    if art is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, v_ver, art) on conflict do nothing;
    end if;
    key := k; value := v_wert; version := v_ver; da := true; quelle := 'kv';
    abweichung := coalesce(art, 'keine'); return next;
  end loop;
end;
$$;
revoke all on function public.kv_tabellen_lesen(text[]) from public, anon;
grant execute on function public.kv_tabellen_lesen(text[]) to authenticated;
