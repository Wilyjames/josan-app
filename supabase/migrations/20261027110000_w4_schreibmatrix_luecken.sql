-- =============================================================================
-- Release 3.1 · Befund A1 (27.10.2026) — LES CLÉS SANS LIGNE DE MATRICE
-- =============================================================================
-- BEFUND : app_state_schreibbar retombe sur app_state_lesbar pour toute clé
-- que app_state_schreibmatrix ne nomme pas. La dérivation
-- (src/__tests__/bugs947/l15/_matrix-aus-dem-code.js) écarte VOLONTAIREMENT
-- toute clé qu'une méthode hors porte écrit (ohneWache, cascade) : la matrice
-- ne doit jamais refuser plus que la porte. Six clés de domaine tombaient
-- ainsi sur « qui lit écrit » — p. ex. kraftstoff écrivait state:material.
--
-- LE GESTE : une seconde table de jugement, EN DUR dans la fonction, qui
-- couvre la porte du domaine ET chaque chemin hors porte mesuré (inventaire :
-- docs/W4-SCHREIBMATRIX-LUECKEN.md). Les droits sont NOMMÉS (schreiben.<bereich>,
-- union des rôles via authorize) ; leur semis suit SCHREIB_BEREICHE[b].standard
-- de src/lib/roles.js (banc : r31-schreibmatrix-luecken-pglite.test.js).
--  · state:notation       notation ∪ durchfuehrung (bewertungEinmalig/
--                         Zuruecknehmen, checkinKorrigieren) ∪ plan (cascade)
--  · state:fuhrpark       fuhrpark ∪ verwaltung (mitarbeiterEntfernt) ∪ plan
--  · state:material       material ∪ verwaltung (mitarbeiterEntfernt) ∪ plan ;
--                         uebersicht ne persiste que sous darfSchreiben(material)
--  · state:anschlaege     anschlaege (la migration de boot avale son refus)
--  · state:anschlag_lesungen  lesequittung ∪ anschlaege (rétention)
--  · state:koordination   koordination (ziele, berichte_lesen en sont des parts)
-- Hors session Dispo (Mitarbeiter, drole nul ou inconnu) le jugement se TAIT,
-- comme app_state_matrix_urteil : le Mitarbeiter garde ses chemins (RPC eigen,
-- trg_15). Le défaut des clés inconnues RESTE lesbar (voir la doc : les
-- familles plan:week:*, file:*, chat:*, clés legacy d'App.jsx… sont écrites
-- par trop de rôles pour un refus par défaut en 3.1).
--
-- ROLLBACK : update public.app_state_matrix_schalter set scharf = false;
--   (même interrupteur que la matrice), ou rétablir app_state_schreibbar de
--   20261016090000.
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select distinct public.rolle_aus_drole('dispo', s.drole), 'schreiben.' || s.bereich
  from (values
    ('notation', 'master'), ('notation', 'chefin'), ('notation', 'einsatzleiter'),
    ('durchfuehrung', 'master'), ('durchfuehrung', 'chefin'), ('durchfuehrung', 'einsatzleiter'),
    ('durchfuehrung', 'teamleiter'), ('durchfuehrung', 'lohn'),
    ('plan', 'master'), ('plan', 'chefin'), ('plan', 'einsatzleiter'),
    ('fuhrpark', 'master'), ('fuhrpark', 'chefin'), ('fuhrpark', 'fuhrpark'),
    ('verwaltung', 'master'), ('verwaltung', 'chefin'), ('verwaltung', 'verwaltung'),
    ('material', 'master'), ('material', 'chefin'), ('material', 'einsatzleiter'), ('material', 'material'),
    ('anschlaege', 'master'), ('anschlaege', 'chefin'), ('anschlaege', 'teamleiter'),
    ('anschlaege', 'einsatzleiter'), ('anschlaege', 'material'), ('anschlaege', 'unterkunft'),
    ('anschlaege', 'verwaltung'), ('anschlaege', 'projektmanager')
  ) as s(bereich, drole)
 where public.rolle_aus_drole('dispo', s.drole) is not null
on conflict do nothing;

-- lesequittung et koordination : les quinze profils (SCHREIB_BEREICHE).
insert into public.role_permissions (rolle, permission)
select distinct public.rolle_aus_drole('dispo', p.drole), b.recht
  from public.app_state_dispo_profil p
 cross join (values ('schreiben.lesequittung'), ('schreiben.koordination')) as b(recht)
 where public.rolle_aus_drole('dispo', p.drole) is not null
on conflict do nothing;

create or replace function public.app_state_luecken_rechte(p_key text)
returns text[]
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select case public.app_state_grundschluessel(p_key)
    when 'state:notation'          then array['schreiben.notation', 'schreiben.durchfuehrung', 'schreiben.plan']
    when 'state:fuhrpark'          then array['schreiben.fuhrpark', 'schreiben.verwaltung', 'schreiben.plan']
    when 'state:material'          then array['schreiben.material', 'schreiben.verwaltung', 'schreiben.plan']
    when 'state:anschlaege'        then array['schreiben.anschlaege']
    when 'state:anschlag_lesungen' then array['schreiben.lesequittung', 'schreiben.anschlaege']
    when 'state:koordination'      then array['schreiben.koordination']
  end;
$$;
revoke all on function public.app_state_luecken_rechte(text) from public, anon;
grant execute on function public.app_state_luecken_rechte(text) to authenticated, service_role;

create or replace function public.app_state_luecken_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  with r as (select public.app_state_luecken_rechte(p_key) as rechte),
       d as (select public.app_state_drole() as drole)
  select case
           when (select rechte from r) is null then null
           when not coalesce((select scharf from public.app_state_matrix_schalter limit 1), false) then null
           -- hors session Dispo : on se tait (comme app_state_matrix_urteil).
           when (select drole from d) is null then null
           when not exists (select 1 from public.app_state_dispo_profil
                             where drole = (select drole from d)) then null
           else exists (select 1 from unnest((select rechte from r)) x(recht)
                         where public.authorize(x.recht))
         end;
$$;
revoke all on function public.app_state_luecken_urteil(text) from public, anon;
grant execute on function public.app_state_luecken_urteil(text) to authenticated, service_role;

-- La branche s'insère APRÈS la matrice et AVANT le repli lesbar.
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
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              when public.app_state_matrix_urteil(p_key) is not null
                   then public.app_state_matrix_urteil(p_key)
              when public.app_state_luecken_urteil(p_key) is not null
                   then public.app_state_luecken_urteil(p_key)
              else public.app_state_lesbar(p_key) end;
$$;
