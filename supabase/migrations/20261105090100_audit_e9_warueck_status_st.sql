-- =============================================================================
-- PRÉPARÉE, PAS APPLIQUÉE. Décision : coordination (délégation du propriétaire,
--  05.11.2026) — « warueck : on corrige ». Pose par la coordination, staging
--  puis prod. Version PG non lue depuis cette session (aucun accès base) :
--  drop + add (portable), plutôt que `set expression` (PG ≥ 17). Aucune perte :
--  la colonne est GÉNÉRÉE depuis `daten`, et aucun lecteur ne la lit.
-- =============================================================================
-- AUDIT 05.11.2026 · LOT E9 · AUD-BACK-G6-013 — bestaetigung_kv_rueckmeldungen.status
-- LIT LA MAUVAISE CLÉ.
--
-- CONSTAT (code + mesure lecture seule du coordinateur, 05.11.2026) : la colonne
--  générée lit `daten ->> 'status'` (20261027020200_kvs_warueck.sql:36), mais
--  un retour WhatsApp porte son état dans `st` (bestaetigung/rueck.js:138
--  « offen » ; repository.js:751 « zurueckgenommen », :804 « validiert »,
--  :854 « verworfen »). Résultat : status NULL sur TOUTES les lignes —
--  staging 3/3, prod 39/39 (st : staging validiert/verworfen/zurueckgenommen
--  1 chacun ; prod offen 3, validiert 36). Aucun lecteur de la colonne dans le
--  code ni dans les migrations (la lecture passe par `daten`).
--
-- WAS : la colonne `status` est redéfinie sur `daten ->> 'st'` (drop + add :
--  portable, la table est petite, aucun index ni vue sur la colonne), puis un
--  CHECK NOT VALID sur la liste des états. Rejouable : rien n'est refait si la
--  colonne lit déjà `st`. Le nom de la colonne ne change pas.
-- NICHT GEÄNDERT : keine Zeile in `daten`, kein Recht, keine Rolle.
-- ROLLBACK :
--   alter table public.bestaetigung_kv_rueckmeldungen drop constraint if exists bestaetigung_kv_rueckmeldungen_status_liste;
--   alter table public.bestaetigung_kv_rueckmeldungen drop column if exists status;
--   alter table public.bestaetigung_kv_rueckmeldungen add column status text generated always as (daten ->> 'status') stored;
-- =============================================================================

do $$
begin
  if not exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'bestaetigung_kv_rueckmeldungen'
       and column_name = 'status' and generation_expression like '%''st''%'
  ) then
    alter table public.bestaetigung_kv_rueckmeldungen drop column if exists status;
    alter table public.bestaetigung_kv_rueckmeldungen
      add column status text generated always as (daten ->> 'st') stored;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'bestaetigung_kv_rueckmeldungen_status_liste') then
    alter table public.bestaetigung_kv_rueckmeldungen add constraint bestaetigung_kv_rueckmeldungen_status_liste
      check (status is null or status in ('offen', 'validiert', 'verworfen', 'zurueckgenommen')) not valid;
  end if;
end $$;

comment on column public.bestaetigung_kv_rueckmeldungen.status is
  'AUD-BACK-G6-013 (E9, 05.11.2026) : l''état du retour WhatsApp, daten->>''st'' (offen → validiert | verworfen → zurueckgenommen).';
