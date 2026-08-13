-- =============================================================================
--  PROPOSITION — NON APPLIQUÉE. Elle attend une décision de Wilfrid.
--  TEST 2 (13.08.2026) — cloisonner le KV `app_state` PAR RÔLE.
-- =============================================================================
--
--  CE QUI A ÉTÉ MESURÉ (scripts/db-test.mjs, section X, sous vrais JWT) :
--
--      anon                          lit 0 clé          ✓ le plancher tient
--      materialwirtschaft connecté   lit state:lohn     ✗
--      kraftstoff         connecté   lit state:lohn     ✗
--      fuhrpark           connecté   lit state:lohn     ✗
--      mitarbeiter        connecté   lit state:lohn     ✗
--
--  La policy actuelle est `for select to authenticated using (true)` : toute
--  session connectée lit TOUTES les clés. La paie, les Anträge (Krank) et les
--  dossiers Verwaltung vivent dans ce KV. Le cloisonnement entre profils
--  n'existe qu'à l'écran — et l'écran, lui, fait correctement son travail
--  (mesuré : Materialwirtschaft ne voit que `Material`, 33 entrées de menu).
--
--  La migration 20260807000000 l'annonçait honnêtement : « CE QU'ELLE NE
--  PRÉTEND PAS FAIRE. Séparer les rôles PAR LIGNE… ce cloisonnement-là reste
--  celui de l'écran. » Ce fichier propose de le faire.
--
-- =============================================================================
--  POURQUOI JE NE L'APPLIQUE PAS MOI-MÊME — DEUX RAISONS PRÉCISES
-- =============================================================================
--
--  ① IL N'EXISTE AUCUNE PERMISSION DE PAIE. `role_permissions` porte 51
--     permissions distinctes ; AUCUNE ne parle de Lohn, Nachweis ou Stunden.
--     Il n'y a donc rien à consulter : il faut la CRÉER, et décider qui la
--     reçoit. Décider qui peut voir les salaires n'est pas une décision
--     technique.
--
--  ② L'ADMINISTRATEUR N'A PAS `lohn.select`. Vérifié : ses 50 permissions ne
--     l'incluent pas. Une policy naïve « lire state:lohn exige lohn.select »
--     verrouillerait donc le SEUL compte existant hors de ses propres écrans
--     de paie. C'est exactement le genre de correction qui casse en silence.
--
--  RISQUE ACTUEL, dit franchement : il n'existe aujourd'hui qu'UN compte, et
--  c'est l'administrateur. Le trou n'est donc exploitable par personne — il le
--  devient à la minute où un second compte, limité, est créé.
--
-- =============================================================================
--  À DÉCIDER AVANT D'APPLIQUER
-- =============================================================================
--  Qui peut lire les salaires ? Ma proposition, à confirmer ou corriger :
--      lohn.select  →  lohn, geschaeftsfuehrung, administrator, teamleiter ?
--  Et les dossiers du personnel (Aufenthaltstitel, Arbeitserlaubnis) ?
--      dokumente.select existe déjà et l'administrateur l'a.
-- =============================================================================

-- 1) La permission qui manque, et son attribution (À AJUSTER).
insert into public.role_permissions (rolle, permission) values
  ('lohn',               'lohn.select'),
  ('geschaeftsfuehrung', 'lohn.select'),
  ('administrator',      'lohn.select')
  -- ('teamleiter',      'lohn.select')   -- ← à décider
on conflict do nothing;

-- 2) Les préfixes sensibles du KV, et la permission qu'ils exigent.
--    Tout ce qui n'est PAS listé ici reste lisible par toute session
--    connectée — on ne ferme que ce qu'on sait nommer, plutôt que de fermer
--    par défaut et de découvrir les dégâts en production.
create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select case
    when p_key like 'state:lohn%'
      or p_key in ('state:nachweis', 'state:buero', 'state:buerokonfig',
                   'state:bueroabschluss', 'state:lohnklaerung',
                   'state:lohnkonfig', 'state:lohnabschluss')
      then public.authorize('lohn.select')
    when p_key in ('state:verwaltung', 'state:qualis', 'state:psaq')
      then public.authorize('dokumente.select')
    else true
  end;
$$;
grant execute on function public.app_state_lesbar(text) to authenticated;

-- 3) La policy de lecture consulte le préfixe.
drop policy if exists app_state_lesen on public.app_state;
create policy app_state_lesen
  on public.app_state for select
  to authenticated
  using (public.app_state_lesbar(key));

-- 4) L'écriture suit la même règle (sinon on protège la lecture et on laisse
--    écrire — ce serait pire que de ne rien faire).
drop policy if exists app_state_aendern on public.app_state;
create policy app_state_aendern
  on public.app_state for update
  to authenticated
  using (public.app_state_lesbar(key))
  with check (public.app_state_lesbar(key));

-- Rappel : après application, la section X de scripts/db-test.mjs DOIT virer
-- au rouge — elle épingle le comportement actuel. C'est le signal que la
-- correction a mordu ; il faudra alors y inverser les attentes.

-- =============================================================================
--  PREUVE QUE CE CORRECTIF MORD — obtenue par accident, le 13.08.
-- =============================================================================
--  Ce fichier a d'abord été écrit dans `supabase/migrations/`. Le harnais l'a
--  donc APPLIQUÉ, et la section X a viré au rouge exactement comme annoncé :
--
--      ✗ materialwirtschaft connecté LIT state:lohn — attendu 1, obtenu 0
--      ✗ kraftstoff         connecté LIT state:lohn — attendu 1, obtenu 0
--      ✗ fuhrpark           connecté LIT state:lohn — attendu 1, obtenu 0
--      ✗ mitarbeiter        connecté LIT state:lohn — attendu 1, obtenu 0
--
--  « obtenu 0 » = la porte s'est fermée. Le correctif n'est donc pas une
--  intention : il est mesuré.
--
--  Le fichier a ensuite été déplacé ICI — hors de `supabase/migrations/` —
--  parce qu'un `supabase db push` l'aurait poussé en production sans que la
--  décision du haut de ce fichier ait été prise. Un correctif juste, appliqué
--  sans décision, reste un correctif appliqué dans le dos de quelqu'un.
-- =============================================================================
