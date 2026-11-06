-- =============================================================================
-- SRV-APP-STATE-DECLENCHEURS (LAUF 4, point 9 de lenteur) — LES DÉCLENCHEURS DE
-- app_state NE TRAVAILLENT QUE QUAND C'EST UTILE.
-- =============================================================================
-- CONSTAT (inventaire pglite, base a1f95e4a4 + hygiène 150300-150330) :
--  53 déclencheurs sur app_state. À chaque écriture de N'IMPORTE QUELLE clé,
--  PostgreSQL appelle des fonctions plpgsql qui ressortent à leur 1re ligne :
--   · 6 gardes dont la WHEN est « tout sauf state:eventlog% » alors qu'elles
--     ne jugent qu'UNE clé (app_state_grundschluessel(key) = X, le préfixe demo:
--     seul est ôté) ;
--   · 3 gardes sans WHEN qui sortent sans JWT ou sous service_role ;
--   · la quittance d'écriture, sans WHEN, qui sort sans l'en-tête x-schreib-intent.
--  Fiche : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/SRV-APP-STATE-DECLENCHEURS.md.
--
-- WAS (même sémantique, la WHEN est la 1re sortie de la fonction, recopiée) :
--  A · WHEN sur la clé réelle (X ou demo:X) :
--      app_state_override_trg, app_state_schreibrechte_garde_trg (app:stammdaten),
--      trg_10_dokumentregel_wache (app:stammdaten exacte : la fonction compare
--      new.key, sans grundschluessel), trg_15_app_state_ma_tausch
--      (state:sonstige_antraege), trg_15z_app_state_ist_pruefung (state:ist),
--      trg_18_app_state_material_code (state:material).
--  B · WHEN « JWT présent et pas service_role » : trg_15_app_state_ma_eigene
--      (1re sortie d'app_state_ma_sitzung), trg_16_app_state_teilrecht,
--      trg_17_app_state_feldprojektion. Le nullif rend l'expression sûre quel
--      que soit l'ordre d'évaluation ; des claims non JSON lèvent la MÊME erreur
--      qu'avant (le cast est le même). La WHEN n'appelle aucune fonction révoquée
--      (une WHEN s'évalue avec les droits de l'écrivain). Aucune clé n'est
--      filtrée : une écriture d'un MA (state:conf2, state:conf…) passe toujours
--      dans app_state_ma_eigene_garde (corps : lot B.ps01, non touché ici).
--  C · trg_97_schreib_quittung : WHEN sur la présence de x-schreib-intent dans
--      request.headers (1re sortie de schreib_quittung_setzen).
--  O1 · app_state_listen_papierkorb : le test du registre (to_regclass, puis la
--      clé dans app_state_listen_wache) passe AVANT la comparaison des deux
--      valeurs. Les trois sorties rendent null sans effet : seul l'ordre change ;
--      une clé state:* non gardée ne compare plus ses deux valeurs.
--
-- NICHT GEÄNDERT : trg_17_app_state_vorschuss. Sa fonction caste les claims AVANT
--  de lire la clé : une WHEN sur la clé ferait passer, avec des claims non JSON,
--  une écriture qui levait une erreur. Gain trop petit pour un écart de sémantique.
--  Les 42 autres déclencheurs, tous les corps de fonctions sauf O1, aucun droit,
--  aucune donnée. Pas de fusion : les paires x / x_weg existent parce qu'une WHEN
--  ne lit pas new en DELETE ; les fusionner ne retire aucun appel.
-- CONTRÔLE : après pose, total 53, par instruction 1, avec WHEN 50 (46 + 4).
--  Le K1 du contrôle 07.11 (coord/hygiene-controle) attend 46 : à lire en conséquence.
-- REJOUABLE : chaque déclencheur n'est refait que S'IL EXISTE (une base sans sa
--  migration d'origine reste sans lui : les bancs « rouge sans X » le demandent) ;
--  O1 seulement si la fonction existe. Rejouée deux fois : même résultat.
-- ROLLBACK : rejouer les create trigger d'origine (sans WHEN pour 8, 12, 14, 48 ;
--  « new.key not like 'state:eventlog%' and new.key not like
--  'demo:state:eventlog%' » pour les six A) et la fonction de 20261030300000.
-- Banc : src/__tests__/srv-app-state-declencheurs/ausloeser-nur-wenn-noetig-pglite.test.js
-- =============================================================================

-- A ---------------------------------------------------------------------------
do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'app_state_override_trg' and not tgisinternal) then
    drop trigger app_state_override_trg on public.app_state;
    create trigger app_state_override_trg
      after insert or update on public.app_state
      for each row
      when (new.key in ('app:stammdaten', 'demo:app:stammdaten'))
      execute function public.app_state_override_uebernehmen();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'app_state_schreibrechte_garde_trg' and not tgisinternal) then
    drop trigger app_state_schreibrechte_garde_trg on public.app_state;
    create trigger app_state_schreibrechte_garde_trg
      before insert or update on public.app_state
      for each row
      when (new.key in ('app:stammdaten', 'demo:app:stammdaten'))
      execute function public.app_state_schreibrechte_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_10_dokumentregel_wache' and not tgisinternal) then
    drop trigger trg_10_dokumentregel_wache on public.app_state;
    create trigger trg_10_dokumentregel_wache
      before insert or update on public.app_state
      for each row
      when (new.key = 'app:stammdaten')
      execute function public.app_state_dokumentregel_wache();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15_app_state_ma_tausch' and not tgisinternal) then
    drop trigger trg_15_app_state_ma_tausch on public.app_state;
    create trigger trg_15_app_state_ma_tausch
      before insert or update on public.app_state
      for each row
      when (new.key in ('state:sonstige_antraege', 'demo:state:sonstige_antraege'))
      execute function public.app_state_ma_tausch_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15z_app_state_ist_pruefung' and not tgisinternal) then
    drop trigger trg_15z_app_state_ist_pruefung on public.app_state;
    create trigger trg_15z_app_state_ist_pruefung
      before insert or update on public.app_state
      for each row
      when (new.key in ('state:ist', 'demo:state:ist'))
      execute function public.app_state_ist_pruefung_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_18_app_state_material_code' and not tgisinternal) then
    drop trigger trg_18_app_state_material_code on public.app_state;
    create trigger trg_18_app_state_material_code
      before insert or update on public.app_state
      for each row
      when (new.key in ('state:material', 'demo:state:material'))
      execute function public.app_state_material_code_garde();
  end if;
end $do$;

-- B ---------------------------------------------------------------------------
do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_15_app_state_ma_eigene' and not tgisinternal) then
    drop trigger trg_15_app_state_ma_eigene on public.app_state;
    create trigger trg_15_app_state_ma_eigene
      before insert or update on public.app_state
      for each row
      when (coalesce(current_setting('request.jwt.claims', true), '') <> ''
            and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role')
      execute function public.app_state_ma_eigene_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_16_app_state_teilrecht' and not tgisinternal) then
    drop trigger trg_16_app_state_teilrecht on public.app_state;
    create trigger trg_16_app_state_teilrecht
      before insert or update on public.app_state
      for each row
      when (coalesce(current_setting('request.jwt.claims', true), '') <> ''
            and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role')
      execute function public.app_state_teilrecht_garde();
  end if;
end $do$;

do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_17_app_state_feldprojektion' and not tgisinternal) then
    drop trigger trg_17_app_state_feldprojektion on public.app_state;
    create trigger trg_17_app_state_feldprojektion
      before insert or update on public.app_state
      for each row
      when (coalesce(current_setting('request.jwt.claims', true), '') <> ''
            and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role')
      execute function public.app_state_feldprojektion_garde();
  end if;
end $do$;

-- C ---------------------------------------------------------------------------
do $do$ begin
  if exists (select 1 from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname = 'trg_97_schreib_quittung' and not tgisinternal) then
    drop trigger trg_97_schreib_quittung on public.app_state;
    create trigger trg_97_schreib_quittung
      after insert or update on public.app_state
      for each row
      when (strpos(coalesce(current_setting('request.headers', true), ''), 'x-schreib-intent') > 0)
      execute function public.schreib_quittung_setzen();
  end if;
end $do$;

-- O1 --------------------------------------------------------------------------
do $o1$ begin
  if to_regprocedure('public.app_state_listen_papierkorb()') is not null then
    execute $f$
create or replace function public.app_state_listen_papierkorb()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk     text;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rolle  text;
  v_flag   jsonb;
  v_ids    text[];
  v_quelle text;
  v_alt    json;
  v_neu    jsonb;
  v_r      record;
  v_weg    text[];
  v_rollen text[];
begin
  -- SRV-APP-STATE-DECLENCHEURS (07.11) : le registre d'abord, la comparaison des valeurs ensuite (mêmes sorties)
  if to_regclass('public.app_state_listen_wache') is null then return null; end if;
  v_gk := public.app_state_grundschluessel(old.key);
  if not exists (select 1 from public.app_state_listen_wache w where w.grundschluessel = v_gk) then return null; end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return null; end if;

  begin
    v_flag := nullif(current_setting('josan.eintraege_entfernen', true), '')::jsonb;
  exception when others then
    v_flag := null;
  end;
  if tg_op = 'UPDATE' and v_flag is not null and v_flag ->> 'schluessel' = old.key
     and jsonb_typeof(v_flag -> 'ids') = 'array' then
    v_ids := array(select jsonb_array_elements_text(v_flag -> 'ids'));
    v_quelle := 'eintraege_entfernen';
  else
    v_rolle := case when v_claims = '' then '' else coalesce(v_claims::jsonb ->> 'role', '') end;
    v_quelle := case when tg_op = 'DELETE' then 'zeile_geloescht'
                     when v_rolle in ('authenticated', 'anon') then 'schreiben'
                     else 'dienst' end;
    -- un client sans la geste ne perd rien sous une Wache armée : rien à lire
    if v_quelle = 'schreiben' and not exists (select 1 from public.app_state_listen_wache w
                                               where w.grundschluessel = v_gk and not w.scharf) then
      return null;
    end if;
  end if;

  begin
    v_alt := old.value::json;
    if tg_op = 'UPDATE' then v_neu := new.value::jsonb; end if;
  exception when others then
    return null;   -- une ancienne valeur illisible n'a pas d'entrées à déposer
  end;

  v_rollen := case when v_claims = '' then null else public.aktuelle_rollen() end;
  for v_r in select w.teil, w.pfad, w.form, w.id_feld from public.app_state_listen_wache w
              where w.grundschluessel = v_gk order by w.teil loop
    v_weg := array(
      select public.app_state_listen_ids(v_alt::jsonb, v_r.pfad, v_r.form, v_r.id_feld)
      except
      select public.app_state_listen_ids(coalesce(v_neu, 'null'::jsonb), v_r.pfad, v_r.form, v_r.id_feld));
    if v_ids is not null then
      v_weg := array(select unnest(v_weg) intersect select unnest(v_ids));
    end if;
    continue when coalesce(array_length(v_weg, 1), 0) = 0;

    insert into public.papierkorb (domaene, schluessel, teil, eintrag_id, daten, daten_text,
                                   entfernt_von, rolle, grund, quelle, kv_version_vorher)
    select regexp_replace(v_gk, '^state:', ''), old.key, nullif(v_r.teil, ''), x.i, x.roh::jsonb, x.roh,
           auth.uid(), coalesce(array_to_string(v_rollen, ','), 'service'),
           nullif(current_setting('josan.papierkorb_grund', true), ''), v_quelle, old.version
      from (
        select k as i, (v_alt #> v_r.pfad -> k)::text as roh
          from unnest(v_weg) k
         where v_r.form = 'objekt' and json_typeof(v_alt #> v_r.pfad) = 'object'
        union all
        select e ->> v_r.id_feld, e::text
          from json_array_elements(case when v_r.form = 'liste' and json_typeof(v_alt #> v_r.pfad) = 'array'
                                        then v_alt #> v_r.pfad else '[]'::json end) e
         where json_typeof(e) = 'object' and (e ->> v_r.id_feld) = any (v_weg)
      ) x
     where x.roh is not null
    on conflict do nothing;
  end loop;
  return null;
end;
$$
$f$;
    execute 'revoke all on function public.app_state_listen_papierkorb() from public, anon, authenticated';
  end if;
end $o1$;
