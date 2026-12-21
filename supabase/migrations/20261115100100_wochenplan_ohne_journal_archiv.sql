-- =============================================================================
-- HOTFIX 15.11.2026 · ORDRE DU PROPRIÉTAIRE : « Le Wochenplan ne doit rien
-- enregistrer ni rien archiver. Ça doit être comme avant. »
-- Les déclencheurs d'ENREGISTREMENT (journal d'audit, ligne par ligne) et
-- d'ARCHIVE (copie à la corbeille, archive du chat de la Schicht) sont ÉTEINTS
-- sur les tables du Wochenplan : plan_wochen, plan_bloecke, schichten.
-- Restent allumés : les droits (spalten_check), created_by, updated_at, les
-- versions (CAS), l'ArbZG (déjà éteint par sa clé), la notification de storno.
-- ÉTEINT ≠ supprimé : aucune donnée touchée, aucun DELETE. Retour arrière :
-- « alter table … enable trigger … » sur la même liste.
-- =============================================================================
do $aus$
declare
  r record;
begin
  for r in
    select * from (values
      ('plan_wochen',  'trg_99_audit'),
      ('plan_bloecke', 'trg_99_audit'),
      ('plan_bloecke', 'trg_93_plan_bloecke_papierkorb'),
      ('schichten',    'trg_99_audit'),
      ('schichten',    'trg_93_schichten_papierkorb'),
      ('schichten',    'trg_74_chat_archiv')
    ) v(tab, trg)
  loop
    if exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid
               join pg_namespace n on n.oid = c.relnamespace
               where n.nspname = 'public' and c.relname = r.tab and t.tgname = r.trg and not t.tgisinternal) then
      execute format('alter table public.%I disable trigger %I', r.tab, r.trg);
    end if;
  end loop;
end
$aus$;
