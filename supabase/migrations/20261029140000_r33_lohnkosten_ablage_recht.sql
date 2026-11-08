-- =============================================================================
-- 27.10.2026 · R3.3 INHABER-ENTSCHEID — `schreiben.lohnkosten_ablage`.
-- =============================================================================
-- Mesure R3.3 (src/modules/statistik/__tests__/r33-lohnkosten-ablage-je-rolle-
-- pglite.test.js) : l'agrégat des coûts salariaux par chantier (state:lohnkosten,
-- lu par les profils SANS taux — Statistiker, QM) n'était déposé que par
-- master/chefin. La rôle `lohn` a les taux, la base l'acceptait (lohn.write),
-- mais la porte du client la refusait (`torWache("kosten")` = schreiben.kosten :
-- master, chefin, statistiker) — en silence.
--
-- Décision du propriétaire (transmise par la coordination R3.3, 27.10.2026) :
-- un droit NOMMÉ « Lohnkosten-Ablage », porteurs lohn, chefin, master
-- (administrator). La clé state:lohnkosten s'écrit désormais par CE droit, et
-- par lui seul : le Statistiker (sans taux) reste refusé, comme avant.
-- Rien d'autre ne change de droits.
--
-- Rejouable : insert … on conflict do nothing, create or replace.
-- ROLLBACK :
--   delete from public.role_permissions where permission = 'schreiben.lohnkosten_ablage';
--   delete from public.app_state_bereich_standard where bereich = 'lohnkosten_ablage';
--   delete from public.rechte_katalog where recht = 'schreiben.lohnkosten_ablage';
--   update public.app_state_schreibmatrix set bereich = 'kosten'
--    where grundschluessel = 'state:lohnkosten' and bereich = 'lohnkosten_ablage';
--   puis rejouer app_state_schreibbar de 20261028020400_r32_feldprojektion_stammdaten.sql.
-- =============================================================================

-- Le catalogue (W4, 20261028030000) et la table des domaines (20261016090000)
-- n'existent pas dans toutes les bases reconstruites des bancs : on ne s'y écrit
-- que s'ils sont là. (Le catalogue reçoit la ligne aussi par la saat W4.)
do $do$
begin
  if to_regclass('public.rechte_katalog') is not null then
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.lohnkosten_ablage', 'schreiben', 'Statistik', 'Lohnkosten-Ablage (Statistik)', 'Darf im Bereich „Lohnkosten-Ablage (Statistik)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.', array['master', 'chefin', 'lohn']::text[], array['master', 'chefin']::text[])
    on conflict (recht) do nothing;
  end if;
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole) values
      ('lohnkosten_ablage', 'master'), ('lohnkosten_ablage', 'chefin'), ('lohnkosten_ablage', 'lohn')
    on conflict do nothing;
  end if;
  -- La matrice clé → domaine suit le code (torWache("lohnkosten_ablage")) :
  -- le semis reste recalculable depuis le code (JOSAN-V2-001 ⑥).
  if to_regclass('public.app_state_schreibmatrix') is not null then
    update public.app_state_schreibmatrix
       set bereich = 'lohnkosten_ablage'
     where grundschluessel = 'state:lohnkosten' and bereich = 'kosten'
       and not exists (select 1 from public.app_state_schreibmatrix
                        where grundschluessel = 'state:lohnkosten' and bereich = 'lohnkosten_ablage');
  end if;
end
$do$;

insert into public.role_permissions (rolle, permission) values
  ('administrator',      'schreiben.lohnkosten_ablage'),
  ('geschaeftsfuehrung', 'schreiben.lohnkosten_ablage'),
  ('lohn',               'schreiben.lohnkosten_ablage')
on conflict do nothing;


-- La branche nommée passe AVANT `app_state_ist_lohn` (state:lohn% → lohn.write) :
-- l'agrégat n'est pas la paie, il a son propre droit. Le reste du corps est
-- celui de 20261028020400, mot pour mot.
-- Posée seulement si les fonctions de ce corps existent (matrice 20261016090000,
-- lacunes 20261027110000, projection 20261028020400) : une base reconstruite
-- SANS l'une d'elles (bancs « ROUGE sans la migration ») garde son corps à elle.
do $do$
begin
  if to_regprocedure('public.app_state_feld_oeffnet(text)') is null
     or to_regprocedure('public.app_state_luecken_urteil(text)') is null
     or to_regprocedure('public.app_state_matrix_urteil(text)') is null then
    raise notice 'r33 lohnkosten_ablage : corps de app_state_schreibbar non posé (dépendance absente)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'app:ui'
                   then public.authorize('anzeige.write')
              when public.app_state_grundschluessel(p_key) = 'state:verwaltung'
                   then public.authorize('verwaltung.write')
              when public.app_state_grundschluessel(p_key) = 'state:lohnklaerung'
                   then public.authorize('lohn.write') or public.authorize('lohnklaerung.antworten')
              when public.app_state_grundschluessel(p_key) = 'state:woerterbuch'
                   then public.authorize('woerterbuch.write')
              -- 27.10.2026 R3.3 Inhaber-Entscheid : l'agrégat Lohnkosten par son droit nommé.
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('schreiben.lohnkosten_ablage')
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              when public.app_state_matrix_urteil(p_key) is not null
                   then public.app_state_matrix_urteil(p_key) or public.app_state_feld_oeffnet(p_key)
              -- 27.10.2026 (rebase sur R3.1) : la branche des lacunes (20261027110000) reste.
              when public.app_state_luecken_urteil(p_key) is not null
                   then public.app_state_luecken_urteil(p_key) or public.app_state_feld_oeffnet(p_key)
              else public.app_state_lesbar(p_key) end;
$$
$fn$;
end
$do$;
