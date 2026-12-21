-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261127120000_tagesbericht_anhang.sql (Tagesbericht · Anhänge).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:anhang"] = "aus" (UPDATE ||, jamais un retrait)
-- éteint tout (RPC 42501, policies du bucket fermées). Cet inverse, en plus :
--  · retire les deux policies du bucket tagesbericht-anhang sur storage.objects (quand le schéma storage existe) ;
--  · retire les fonctions neuves (ordre inverse de la pose) ;
--  · GARDE la table tagesbericht_anhaenge avec ses lignes, ses droits et sa classe, et GARDE le bucket et ses fichiers
--    (on archive, on ne supprime pas ; les vider est une décision à part). Sans policy, aucun compte client n'y lit ni
--    n'y dépose ; service_role seul y passe. Le re-aller (la migration se rejoue sans rien toucher) les relit.
-- Aucune fonction posée avant 20261127120000 n'est touchée.
-- =============================================================================
do $$
begin
  if to_regclass('storage.objects') is not null then
    execute 'drop policy if exists tagesbericht_anhang_ablegen on storage.objects';
    execute 'drop policy if exists tagesbericht_anhang_lesen on storage.objects';
  end if;
end $$;

drop function if exists public.tagesbericht_anhang_ablegbar(text);
drop function if exists public.tagesbericht_anhang_lesbar(text);
drop function if exists public.tagesbericht_anhang_archivieren(uuid);
drop function if exists public.tagesbericht_anhaenge_lesen(uuid, date, date);
drop function if exists public.tagesbericht_anhang_bestaetigen(uuid);
drop function if exists public.tagesbericht_anhang_anmelden(date, text, text, bigint);
drop function if exists public.tagesbericht_anhang_json(uuid);
drop function if exists public.tagesbericht_anhang_typ(text, text);
drop function if exists public.tagesbericht_anhang_konto();
drop function if exists public.tagesbericht_anhang_an();
