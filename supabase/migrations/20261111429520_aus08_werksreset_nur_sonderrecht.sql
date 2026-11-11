-- =============================================================================
-- M2.chef-serveur-2 · 11.11.2026 · AUS-08 (audit M2.audit-serveur, ancien constat
-- AUDIT-BUSINESS K4 38#7) — LE WERKSRESET JUGÉ SUR config.write.
-- =============================================================================
-- CONSTAT : werksreset_tabellen (dernière définition : 20260912370000 l.54)
--  exige authorize('config.write') — Administrator ET Geschäftsführung en prod.
--  Le client exige sonder.werksreset (Administrator seul, rechte_katalog
--  20261028030000 l.240/495) : demo/global.js:58 (nurMaster), lib/backup.js:1043,
--  einsatzsteuerung/saat.js:694 ; le bouton vit dans DiagnoseView (vue
--  « diagnose », Administrator seul). La GF vide donc les tables métier par un
--  appel REST direct.
--
-- CE QUE CE FICHIER POSE : une GREFFE de werksreset_tabellen
--  (pg_get_functiondef + replace, motif exact une fois, marque /* 20261111429520 */) :
--  sous read_from["werksreset.nur_sonderrecht"] = 'ein', la porte juge
--  sonder.werksreset ; AUS (absent) = config.write, mot pour mot comme aujourd'hui.
--  Rien d'autre ne bouge (grant, classes, protocole).
-- Fiche : docs/schalter/werksreset-nur-sonderrecht.md
-- Bancs : src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.test.js
-- ROLLBACK :
--   update public.app_config set value = value - 'werksreset.nur_sonderrecht' where key = 'read_from';
--   -- (complet) la porte d'origine : replace inverse du motif ci-dessous.
-- =============================================================================

do $do$
declare
  v_def text := (select pg_get_functiondef(to_regprocedure('public.werksreset_tabellen(text, text, boolean)')));
  v_alt text := 'if not (select public.authorize(''config.write'')) then';
  v_neu text := 'if not (select case when coalesce((select c.value ->> ''werksreset.nur_sonderrecht'' from public.app_config c'
             || ' where c.key = ''read_from'' and jsonb_typeof(c.value) = ''object''), '''') = ''ein'''
             || ' then public.authorize(''sonder.werksreset'') else public.authorize(''config.write'') end) then   /* 20261111429520 AUS-08 */';
  v_n   int;
begin
  if v_def is null then
    raise notice 'AUS-08 : werksreset_tabellen fehlt in dieser Welt, unveraendert';
    return;
  end if;
  if position('/* 20261111429520 AUS-08 */' in v_def) > 0 then return; end if;   -- rejouable
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception 'AUS-08 : motif de werksreset_tabellen trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
