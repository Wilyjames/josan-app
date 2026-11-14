-- =============================================================================
-- 20261113433615 · A16 bis (A.mig, 14.11.2026, train 42) — Wochenplan, exception REST « ses colonnes » :
-- les colonnes de public.schichten qu'AUCUNE garde ne juge restent à schreiben.plan. SOUS AUS (même clé
-- que 433610). Suit 433610 (condition de M4, 12:15Z : « LN et Material ne touchent QUE leurs colonnes »).
-- =============================================================================
-- CONSTAT (banc src/__tests__/t42-sql/a16-rest-spalten-ln-material-pglite.test.js, jeton produit par
--   custom_access_token_hook comme en production, colonne par colonne) : sous AN, avec 433610 seule,
--   ln_manager modifie en REST, en plus de ses colonnes (schichten.ln_nr, lohn_nr, rechnung_nr ;
--   schicht_zeilen.lnw_buchstabe), trois colonnes de schichten : belegt, roh, sid. Aucune garde ne les
--   juge (pruefe_spalten_rechte et pruefe_spalten_rechte_plan_zusatz ne les nomment pas). Material :
--   aucune colonne (propre). plan_bloecke : refusée entièrement (audit_g6_plan_tabellen_wache).
--   Sous AUS, c'est l'accès d'aujourd'hui (plan.write), que ce fichier ne change pas.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucun droit de role_permissions touché) :
--   ⓐ public.plan_a16_rest_spalten_garde() — fonction NEUVE (déclencheur), exécutable par PERSONNE,
--     SANS security definer (current_user = le rôle REST). Elle rend new sans rien juger si :
--       josan.intern = 'on' (chemins serveur) ; current_user n'est ni authenticated ni anon (RPC
--       security definer, service_role, migrations) ; interrupteur AUS ; l'appelant a schreiben.plan.
--     Sinon (REST direct, AN, sans schreiben.plan : LN / Material) : toute colonne changée HORS de la
--     liste des colonnes jugées par les gardes existantes → 42501. Liste blanche : une colonne ajoutée
--     plus tard est fermée d'office à LN / Material.
--   ⓑ trg_02_a16_spalten_rest : BEFORE UPDATE sur public.schichten (après trg_00 / trg_01, qui jugent
--     les familles de colonnes par rôle).
-- INTERRUPTEUR : app_config.read_from["planung:nur_schreiben_plan"] = "an" (celui de 433610). Clé absente
--   (aujourd'hui) : la fonction rend new dès la lecture de l'interrupteur.
-- ROLLBACK : drop trigger if exists trg_02_a16_spalten_rest on public.schichten;
--            drop function if exists public.plan_a16_rest_spalten_garde();
-- BANC : src/__tests__/t42-sql/a16-rest-spalten-ln-material-pglite.test.js.
-- =============================================================================

create or replace function public.plan_a16_rest_spalten_garde()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  -- colonnes que pruefe_spalten_rechte / pruefe_spalten_rechte_plan_zusatz jugent déjà (par rôle ou
  -- comme techniques), plus l'horodatage posé par trg_90_updated_at
  v_gejudged constant text[] := array[
    'datum', 'von', 'bis', 'baustelle_id', 'typ', 'status', 'kritisch', 'notiz',
    'version', 'source_key', 'created_by', 'created_at', 'woche_id', 'block_id',
    'ln_nr', 'lohn_nr', 'rechnung_nr', 'kunde', 'auftrag_nr', 'treffpunkt', 'ansprechpartner',
    'projekt_nr', 'share_id', 'sap_nr', 'block_index', 'wochentag', 'uhrzeit_text',
    'status_v1', 'kritisch_v1', 'ln_status', 'updated_at'];
  v_spalte text;
begin
  -- 433615 A16
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return new; end if;
  if current_user not in ('authenticated', 'anon') then return new; end if;
  if not public.plan_nur_schreiben_plan_an() then return new; end if;
  if public.authorize('schreiben.plan') then return new; end if;
  select n.key into v_spalte
    from jsonb_each(to_jsonb(new)) n
   where n.value is distinct from (to_jsonb(old) -> n.key)
     and n.key <> all (v_gejudged)
   order by n.key
   limit 1;
  if v_spalte is not null then
    raise exception 'Die Spalte »%« von »schichten« schreibt nur die Planung (schreiben.plan)', v_spalte
      using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function public.plan_a16_rest_spalten_garde() from public, anon, authenticated;

drop trigger if exists trg_02_a16_spalten_rest on public.schichten;
create trigger trg_02_a16_spalten_rest
  before update on public.schichten
  for each row execute function public.plan_a16_rest_spalten_garde();
