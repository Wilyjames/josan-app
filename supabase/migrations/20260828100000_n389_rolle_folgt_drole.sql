-- =============================================================================
-- 20260828100000_n389_rolle_folgt_drole.sql
-- DÉFAUT n°389 (28.08.2026) — LE RÔLE SERVEUR N'A ÉTÉ POSÉ QU'UNE FOIS,
-- LE 24.07, ET RIEN NE LE MAINTIENT DEPUIS.
-- =============================================================================
--
--  L'ÉTAT AVANT, MESURÉ À LA SOURCE LE 28.08 (catalogues Postgres, lecture
--  seule, scripts/v10/oeil/serrure-app-state-lesen.ps1) :
--
--    select tgname from pg_trigger … where relname='profiles'  →  AUCUN
--
--    sorte            personnes   avec rolle   avec drole
--    compte réel          14          10           11
--    compte de test        5           0            5
--
--    Les quatre comptes réels sans `rolle` : deux sans aucun rôle (ni `role`
--    exploitable ni `drole`), un `drole=lnb`, un `drole=teamleiter`.
--    Les cinq comptes de test `p-rolle-*@josan-test.invalid` portent tous
--    leur `drole` (master, chefin, lohn, einsatzleiter, verwaltung) et AUCUN
--    ne porte `rolle`.
--
--  CE QUE ÇA CASSE, ET POURQUOI PERSONNE NE L'AVAIT VU. Le hook du jeton
--  (`public.custom_access_token_hook`, allumé au projet — vérifié le 28.08 :
--  `hook_custom_access_token_enabled = true`) lit `profiles.rolle` et pose le
--  claim `user_role` SEULEMENT s'il en trouve un. Sans `rolle`, pas de claim ;
--  sans claim, `public.jwt_rolle()` rend null ; sans lui, `public.authorize()`
--  rend FAUX pour toute permission. Mesuré au navigateur en production le
--  28.08, sur les trois comptes de rôle sondés :
--
--      authorize('lohn.select')  →  false   pour lohn, einsatzleiter, verwaltung
--
--  Y COMPRIS POUR `lohn`, DONT C'EST LE MÉTIER. Personne ne s'en est aperçu
--  parce qu'une policy fantôme (défaut n°388, migration suivante) disait oui
--  à tout sur `app_state` : la serrure ne s'est jamais refermée sur personne,
--  donc son mauvais réglage n'a jamais rien bloqué. Les deux défauts se
--  cachaient l'un l'autre, et c'est pour ça que celui-ci se répare EN PREMIER :
--  fermer la porte avant de rendre leur clé aux ayants droit, ce serait
--  troquer une faille contre une panne — et la panne s'appellerait « la paie
--  d'août ».
--
--  LA CAUSE, NOMMÉE. La correspondance `drole` → `rolle` existe depuis le
--  24.07 (migration 20260724120000_p9c_profiles_rolle_v1_v2.sql), mais elle a
--  été écrite comme un RATTRAPAGE : un `update` qui a corrigé les onze comptes
--  d'alors et qui ne s'est plus jamais exécuté. Tout compte né APRÈS le 24.07
--  arrive donc sans rôle serveur, en silence. C'est la troisième forme de
--  défaut du BAUJOURNAL : la règle est juste et elle est écrite, mais rien ne
--  l'appelle quand le fait arrive.
--
-- =============================================================================
--  CE QUE CETTE MIGRATION FAIT, ET CE QU'ELLE NE DÉCIDE PAS
-- =============================================================================
--
--  Elle ne décide AUCUNE règle de fond : la correspondance est recopiée
--  VERBATIM de la migration du 24.07, qui la tient elle-même de l'app
--  (`supabase/functions/konfig/index.ts`). Aucun rôle n'est ajouté, retiré ou
--  redéfini ; on rend seulement CONTINUE une règle qui n'avait couru qu'une
--  fois.
--
--  ELLE NE REMPLIT QUE LE VIDE. Le déclencheur n'agit que si `rolle IS NULL`.
--  Un rôle posé à la main — pour distinguer un cas particulier de son `drole` —
--  n'est jamais écrasé, ni à l'insertion ni à la mise à jour. On ne reprend à
--  personne une décision qu'il a prise exprès.
--
--  Elle est réversible en deux lignes :
--      drop trigger if exists profiles_rolle_folgt_drole on public.profiles;
--      drop function if exists public.profiles_rolle_folgt_drole();
--
-- =============================================================================

-- 1) LA CORRESPONDANCE, en un seul endroit désormais. Recopiée mot pour mot
--    du rattrapage du 24.07 : `role = 'mitarbeiter'` prime (c'est le rôle
--    applicatif de base), puis le `drole` principal — le JWT ne porte qu'UN
--    rôle, donc le multi-profil se tranche sur `drole` comme le 24.07 l'a
--    tranché.
create or replace function public.rolle_aus_drole(p_role text, p_drole text)
returns public.rolle
language sql immutable
as $$
  select case
    when p_role  = 'mitarbeiter'   then 'mitarbeiter'::public.rolle
    when p_drole = 'master'        then 'administrator'::public.rolle
    when p_drole = 'chefin'        then 'geschaeftsfuehrung'::public.rolle
    when p_drole = 'teamleiter'    then 'teamleiter'::public.rolle
    when p_drole = 'einsatzleiter' then 'einsatzleiter'::public.rolle
    when p_drole = 'statistiker'   then 'statistiker'::public.rolle
    when p_drole = 'kraftstoff'    then 'kraftstoff'::public.rolle
    when p_drole = 'fuhrpark'      then 'fuhrpark'::public.rolle
    when p_drole = 'verwaltung'    then 'verwaltung'::public.rolle
    when p_drole = 'lohn'          then 'lohn'::public.rolle
    when p_drole = 'material'      then 'materialwirtschaft'::public.rolle
    when p_drole = 'lnb'           then 'ln_manager'::public.rolle
    else null
  end;
$$;

comment on function public.rolle_aus_drole(text, text) is
  'La correspondance rôle applicatif (role/drole) vers rôle serveur (profiles.rolle), tenue de la migration du 24.07 et de supabase/functions/konfig. Défaut n°389 : elle n''avait jamais été qu''un rattrapage ponctuel ; elle est ici nommée une fois pour que le déclencheur et le rattrapage disent exactement la même chose.';

-- 2) LE DÉCLENCHEUR QUI MANQUAIT. Il ne remplit que le vide : un `rolle` déjà
--    posé, quel qu'il soit, sort intact.
create or replace function public.profiles_rolle_setzen()
returns trigger
language plpgsql
as $$
begin
  if new.rolle is null then
    new.rolle := public.rolle_aus_drole(new.role, new.drole);
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_rolle_folgt_drole on public.profiles;
create trigger profiles_rolle_folgt_drole
  before insert or update on public.profiles
  for each row execute function public.profiles_rolle_setzen();

-- 3) LE RATTRAPAGE, rejoué pour tous ceux qui sont nés depuis le 24.07 — les
--    deux comptes réels (`lnb`, `teamleiter`) et les cinq comptes de test.
--    Même garde que le déclencheur : on ne touche QUE les `rolle` nulles.
update public.profiles p
set rolle = public.rolle_aus_drole(p.role, p.drole)
where p.rolle is null
  and public.rolle_aus_drole(p.role, p.drole) is not null;
