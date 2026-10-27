-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — la matrice de LECTURE apprend les familles,
-- les alternatives et le jeton @dispo ; les sauvegardes backup:* ne se lisent
-- plus que par config.write
-- =============================================================================
-- BEFUND (Deploy-Agent sur Staging, puis code mesuré) : backup:woche-ersetzen:*
-- et les autres sauvegardes horodatées (kw41-*, fit-*, verlauf-reset, …)
-- portent des semaines de planning complètes — des noms, des Schichten, des
-- présences. Aucune ligne de app_state_lesematrix ne les vise : app_state_lesbar
-- finit par « else true », tout compte connecté les lit par REST.
--
-- QUI LES ÉCRIT ET LES LIT (mesuré, src/ et scripts/) :
--  · horodatées : écrites par les OUTILS (scripts/dispo/*.mjs, service_role,
--    hors RLS), lues par AUCUN écran ;
--  · backup:excel-import:latest : écrite par l'import Excel du planning
--    (legacy/App.jsx, porte « plan ») — upsert sans lecture préalable, donc
--    l'écrivain doit pouvoir lire la ligne (ON CONFLICT exige la lecture) ;
--  · backup:vor_monat_oeffnen:latest : abschluss/repository.js →
--    monatOeffnenSicherung (lit puis écrit), Diagnose la relit (master) ;
--  · backup:wiederherstellung_abbruch, backup:rueckweg_verloren : écrites par
--    backupWiederherstellen (nurMaster), lues par DiagnoseView (master) seul.
--
-- LE GESTE :
--  1) app_state_lese_urteil : une ligne exacte d'abord ; sinon la FAMILLE la
--     plus longue (« préfixe* ») ; la partie backup:vor_wiederherstellung:t:*
--     reste jugée comme sa tête (20261027030200). `permission` peut nommer des
--     ALTERNATIVES « a|b » (une seule suffit) et le jeton @dispo = tout rôle
--     serveur autre que mitarbeiter (pour les clés dont le Mitarbeiter ne lit
--     que SA part, par app_state_eigen_lesen — 20261027040100).
--  2) quatre lignes ARMÉES : backup:* → config.write ; excel-import →
--     plan.write ; vor_monat_oeffnen → abschluss.write. Les trois photos
--     complètes de 20261027030200 gardent leur ligne exacte.
-- EFFET SUR L'ÉCRITURE : aucune clé backup:* dans la matrice d'écriture →
-- app_state_schreibbar retombe sur app_state_lesbar : les écrivains réels
-- (outils en service_role, master, plan, abschluss) en font tous partie.
--
-- ROLLBACK :
--   delete from public.app_state_lesematrix
--    where grundschluessel in ('backup:*', 'backup:excel-import:latest', 'backup:vor_monat_oeffnen:latest');
--   puis rejouer app_state_lese_urteil de 20261027030200.
-- =============================================================================

create or replace function public.app_state_lese_recht(p_permission text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select exists (
    select 1 from unnest(string_to_array(coalesce(p_permission, ''), '|')) as t(p)
     where case when btrim(t.p) = '@dispo'
                  then exists (select 1 from unnest(public.aktuelle_rollen()) r where r <> 'mitarbeiter')
                when btrim(t.p) = '' then false
                else public.authorize(btrim(t.p)) end);
$$;
revoke all on function public.app_state_lese_recht(text) from public, anon;
grant execute on function public.app_state_lese_recht(text) to authenticated, service_role;
comment on function public.app_state_lese_recht(text) is
  'W4 27.10.2026 : le droit d''une ligne de app_state_lesematrix. « a|b » = une des permissions suffit ; @dispo = tout rôle serveur autre que mitarbeiter.';

create or replace function public.app_state_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  with g as (
    select case when public.app_state_grundschluessel(p_key) like 'backup:vor_wiederherstellung:t:%'
                then 'backup:vor_wiederherstellung:latest'
                else public.app_state_grundschluessel(p_key) end as k
  )
  select case when m.grundschluessel is null then null
              when not m.scharf             then null
              else public.app_state_lese_recht(m.permission) end
    from g
    left join lateral (
      select lm.grundschluessel, lm.permission, lm.scharf
        from public.app_state_lesematrix lm
       where lm.grundschluessel = g.k
          or (right(lm.grundschluessel, 1) = '*'
              and left(g.k, length(lm.grundschluessel) - 1) = left(lm.grundschluessel, length(lm.grundschluessel) - 1))
       order by (lm.grundschluessel = g.k) desc, length(lm.grundschluessel) desc
       limit 1) m on true;
$$;

comment on function public.app_state_lese_urteil(text) is
  'Le verdict de lecture pour cette cle : true/false quand une ligne de app_state_lesematrix la vise ET est armee, NULL sinon (le repli d''avant vaut). '
  'W2 27.10.2026 : une partie backup:vor_wiederherstellung:t:<cle> est jugee comme backup:vor_wiederherstellung:latest. '
  'W4 27.10.2026 : ligne exacte d''abord, sinon la famille « prefixe* » la plus longue ; permission « a|b » et @dispo (app_state_lese_recht).';

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('backup:*', 'config.write', true,
   'W4 27.10.2026 : toutes les sauvegardes (horodatees des outils, bandeaux de la restauration). Ecrites par les outils (service_role) et par master, lues par DiagnoseView (master) seul.'),
  ('backup:excel-import:latest', 'plan.write', true,
   'W4 27.10.2026 : photo des semaines remplacees par l''import Excel du planning (porte plan). Upsert sans lecture : l''ecrivain doit lire la ligne.'),
  ('backup:vor_monat_oeffnen:latest', 'abschluss.write', true,
   'W4 27.10.2026 : photo avant reouverture d''un mois (abschluss/repository.js, profils abschluss : master, chefin, lohn), relue par Diagnose.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
