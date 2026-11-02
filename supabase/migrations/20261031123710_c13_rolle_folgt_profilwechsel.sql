-- =============================================================================
-- K3-LOS-R3 · C13 (Inhaber, QCM 30.10.2026) — BEI EINEM PROFILWECHSEL FOLGT
-- `profiles.rolle` DEM NEUEN PROFIL. DIE ALTEN RECHTE BLEIBEN NICHT LIEGEN.
-- =============================================================================
-- Réponse de l'Inhaber (a) : « Corriger la règle, puis nettoyer après un
-- comptage en lecture seule (⚠ retrait des anciens droits) ». Ce fichier est
-- LA RÈGLE. Le comptage et le nettoyage sont traités à part (voir plus bas).
--
-- LE DÉFAUT, MESURÉ DANS LE CODE. Le déclencheur de n°389
-- (20260828100000, ligne 99) dit lui-même ce qu'il fait :
--   « Il ne remplit que le vide : un `rolle` déjà posé, quel qu'il soit, sort
--     intact. »
--   if new.rolle is null then new.rolle := rolle_aus_drole(new.role, new.drole);
-- Au changement de profil, `rolle` n'est PAS nulle — elle porte l'ancien
-- profil. Elle sort donc intacte, et l'ancien rôle reste. Le chemin qui change
-- un profil ne la pose pas non plus :
--   supabase/functions/admin-accounts/index.ts:475
--     update({ role: "disposition", drole, droles: [drole] })  ← pas de `rolle`
--
-- POURQUOI CE SONT DES DROITS, ET PAS DE LA COSMÉTIQUE. `profiles.rolle` est
-- une vraie source de droits, à deux endroits :
--  · `rollen_von` (20261028030000, ligne 90 ss.) fait l'UNION de `v_rolle`
--    (= profiles.rolle) et des rôles tirés de drole/droles. L'ancien rôle reste
--    donc dans la liste des rôles du compte ;
--  · le hook du jeton (20260718991000) copie `profiles.rolle` dans le claim
--    `user_role`, que `jwt_rolle()` rend et que des policies testent
--    directement (p. ex. 20260717000002_tables_kern.sql, ligne 62 :
--    `rp.rolle::text = public.jwt_rolle()`).
-- Un compte passé de Teamleiter à Lohn gardait ainsi les droits Teamleiter au
-- serveur — c'est le constat A1–A3 de docs/W4-RECHTE-EINHEIT.md.
--
-- CE QUI CHANGE : au changement de profil (`role` ou `drole` modifiés par un
-- UPDATE), `rolle` est recalculée depuis le profil ACTIF. Le reste du
-- déclencheur ne bouge pas.
--
-- CE QUI NE CHANGE PAS, ET POURQUOI :
--  · une `rolle` nulle est toujours remplie — le comportement de n°389 reste ;
--  · un UPDATE qui ne touche PAS au profil laisse une `rolle` posée à la main
--    intacte. Cela garde `konfig` (functions/konfig/index.ts:144, qui pose
--    `rolle` seule) et le banc d'essai (scripts/db-test.mjs:264 ss.) en état ;
--  · si `rolle_aus_drole` ne sait pas répondre (null), l'ancienne valeur
--    RESTE. On ne vide jamais une `rolle` : retirer un accès par accident
--    serait pire que le défaut qu'on répare.
--
-- CE QUI N'EST PAS ICI : le comptage en lecture seule et le nettoyage de la
-- dérive DÉJÀ en base. Le compteur existe déjà et n'est pas rebâti — c'est
-- `KONTEN_ROLLE_OHNE_PROFIL_SQL` de scripts/rechte/konten-rolle-ohne-profil.mjs
-- sur `fix/rechte-schirm` @ 34a87e5a2 (FEHLER 20, mot pour mot celui de F2 ;
-- vérifié GRÜN #43 6532159935). Deux lots n'écrivent pas le même fichier :
-- le nettoyage se fait APRÈS l'arrivée de cette branche, avec aperçu,
-- sauvegarde et chemin de retour, et c'est le Deploy qui le passe.
-- Cette règle-ci suffit pour que la dérive ne se CRÉE plus.
--
-- Rejouable : `create or replace` et un déclencheur reposé à l'identique.
--
-- Banc : src/__tests__/rechte/c13-rolle-folgt-profilwechsel-pglite.test.js ①–⑦.
--
-- ROLLBACK : rejouer la fonction de 20260828100000 (lignes 101-111) :
--   create or replace function public.profiles_rolle_setzen()
--   returns trigger language plpgsql as $fn$
--   begin
--     if new.rolle is null then
--       new.rolle := public.rolle_aus_drole(new.role, new.drole);
--     end if;
--     return new;
--   end; $fn$;
-- =============================================================================

create or replace function public.profiles_rolle_setzen()
returns trigger
language plpgsql
as $$
begin
  if new.rolle is null then
    -- n°389 (28.08.2026) : remplir le vide.
    new.rolle := public.rolle_aus_drole(new.role, new.drole);
  elsif tg_op = 'UPDATE'
        and (new.role is distinct from old.role or new.drole is distinct from old.drole) then
    -- C13 (Inhaber, 30.10.2026) : changement de profil → `rolle` suit le profil
    -- actif. `coalesce` : si la correspondance ne sait pas répondre, l'ancienne
    -- valeur reste — on ne vide jamais une `rolle`.
    new.rolle := coalesce(public.rolle_aus_drole(new.role, new.drole), new.rolle);
  end if;
  return new;
end;
$$;

comment on function public.profiles_rolle_setzen() is
  'Pose profiles.rolle. n°389 (28.08.2026) : remplit une rolle nulle. '
  'C13 (Inhaber, QCM 30.10.2026) : au changement de profil (role ou drole modifiés), '
  'rolle suit le profil ACTIF — sinon l''ancien rôle restait dans rollen_von (union) '
  'et dans le claim user_role, et les anciens droits restaient au serveur (W4 A1-A3). '
  'Un UPDATE qui ne touche pas au profil laisse une rolle posée à la main intacte ; '
  'une correspondance inconnue (null) ne vide jamais la valeur existante.';

drop trigger if exists profiles_rolle_folgt_drole on public.profiles;
create trigger profiles_rolle_folgt_drole
  before insert or update on public.profiles
  for each row execute function public.profiles_rolle_setzen();
