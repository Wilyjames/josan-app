-- =============================================================================
-- W2 (27.10.2026) — les trois photos complètes ne se LISENT plus que par
-- config.write (décision du propriétaire, sur proposition du DB-Agent)
-- =============================================================================
-- BEFUND (Production, lecture seule, 27.10.2026) : backup:admin_reset:latest
-- (≈ 1 Mo) est une photo COMPLÈTE du KV, paie et personnel compris. Aucune
-- règle ne la vise : app_state_lesbar finit par « else true », tout compte
-- connecté la lit par REST — elle contourne tous les verrous de lecture.
-- backup:werksreset:latest et backup:vor_wiederherstellung:latest (+ ses
-- parties backup:vor_wiederherstellung:t:<clé>) portent la même photo.
--
-- QUI LES LIT ET LES ÉCRIT DANS LE CODE (mesuré) : DiagnoseView seul
-- (letztesResetBackup, vorWiederherstellungBackup, sicherungAblegen,
-- werksReset, dashboardsZuruecksetzen, adminProtokolleLoeschen,
-- verwaisteBaustellendatenBereinigen, backupWiederherstellen). Diagnose
-- s'ouvre pour la seule vue Dispo `master` (App.jsx : view==="diagnose" &&
-- drole==="master"). En Production, `master` = 1 compte, rôle administrator ;
-- config.write = administrator, geschaeftsfuehrung. Aucun écran ne se vide.
--
-- HORS DE CE GESTE (écrites aussi par la Dispo, à mesurer avant) : les
-- sauvegardes horodatées (woche-ersetzen, kw41-*, excel-import*, verlauf-reset,
-- fit-*), backup:wiederherstellung_abbruch (le bandeau, lu largement),
-- backup:rueckweg_verloren, backup:vor_monat_oeffnen:latest.
--
-- LE GESTE :
--  1) trois lignes ARMÉES de app_state_lesematrix (config.write) ;
--  2) app_state_lese_urteil : une partie backup:vor_wiederherstellung:t:<clé>
--     est jugée comme sa tête backup:vor_wiederherstellung:latest. Pour toute
--     autre clé, le verdict est celui d'avant, à l'identique.
-- EFFET SUR L'ÉCRITURE : la matrice d'écriture ne vise aucune clé backup:* →
-- app_state_schreibbar retombe sur app_state_lesbar : seuls les profils
-- config.write écrivent ces clés. Les écrivains réels (Diagnose, master)
-- en font partie.
--
-- ROLLBACK :
--   delete from public.app_state_lesematrix
--    where grundschluessel in ('backup:admin_reset:latest', 'backup:werksreset:latest',
--                              'backup:vor_wiederherstellung:latest');
--   puis rejouer app_state_lese_urteil de 20261016091000 (la jointure sur
--   public.app_state_grundschluessel(p_key) seule).
-- =============================================================================

create or replace function public.app_state_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when m.grundschluessel is null then null
              when not m.scharf             then null
              else public.authorize(m.permission) end
    from (select 1) eins
    left join public.app_state_lesematrix m
           on m.grundschluessel =
              case when public.app_state_grundschluessel(p_key) like 'backup:vor_wiederherstellung:t:%'
                   then 'backup:vor_wiederherstellung:latest'
                   else public.app_state_grundschluessel(p_key) end;
$$;

comment on function public.app_state_lese_urteil(text) is
  'Le verdict de lecture pour cette cle : true/false quand la cle est dans app_state_lesematrix ET armee, NULL sinon (le repli d''avant vaut). '
  'W2 27.10.2026 : une partie backup:vor_wiederherstellung:t:<cle> est jugee comme backup:vor_wiederherstellung:latest.';

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('backup:admin_reset:latest', 'config.write', true,
   'W2 27.10.2026 : photo complete du KV (paie, personnel). Lue et ecrite par DiagnoseView seul (vue master = administrator).'),
  ('backup:werksreset:latest', 'config.write', true,
   'W2 27.10.2026 : photo complete avant Werksreset. Lue et ecrite par DiagnoseView seul (vue master = administrator).'),
  ('backup:vor_wiederherstellung:latest', 'config.write', true,
   'W2 27.10.2026 : photo complete avant restauration, et ses parties backup:vor_wiederherstellung:t:*. DiagnoseView seul.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
