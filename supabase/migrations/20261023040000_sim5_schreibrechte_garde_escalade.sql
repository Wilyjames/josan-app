-- ============================================================
--  SIM5 ligne CORRECTION PERF/SÉCURITÉ — garde contre l'ESCALADE DE DROITS
--  par `app:stammdaten` -> `schreibrechte`, pour le train 4.
--
--  LE CONSTAT (lecture de la principale, relayée par le coordinateur). La
--  matrice des droits d'écriture vit DANS le blob `app:stammdaten`. Le
--  déclencheur `app_state_override_trg`, via `app_state_override_uebernehmen`
--  (20261016090000, l.504-543 ; révisé 20261016170000), RECOPIE
--  `value.schreibrechte` dans `app_state_bereich_override` à CHAQUE écriture
--  de ce blob, sans aucune garde sur QUI change `schreibrechte`. Or le
--  domaine « plan » PEUT écrire `app:stammdaten` (cette même migration,
--  l.396 : `('app:stammdaten', 'plan')`), et `DISPO_PLAN_SCHREIBT`
--  (`src/lib/roles.js:922`) y range `einsatzleiter` et `teamleiter` — deux
--  profils qui n'ont normalement AUCUN droit sur les autres domaines.
--
--  LE CHEMIN D'ESCALADE : un einsatzleiter ou un teamleiter, en écrivant
--  `app:stammdaten` (ce qu'il fait déjà légitimement, par ex. pour
--  `AdressenErfassen`), peut poser N'IMPORTE QUEL `schreibrechte` dans le
--  MÊME JSON — y compris s'ajouter lui-même, ou tout autre profil, à
--  n'importe quel domaine (`lohn`, `verwaltung`, `woerterbuch`, …). Le
--  déclencheur existant l'accepterait sans broncher : il recopie, il ne
--  juge pas QUI écrit.
--
--  CE QUE CETTE MIGRATION FAIT, ET RIEN DE PLUS. Un déclencheur BEFORE,
--  posé À CÔTÉ de `app_state_override_trg` (ne le remplace pas, ne le
--  retire pas) : si la valeur NOUVELLE de `schreibrechte` diffère de la
--  valeur ANCIENNE (comparaison `jsonb`, donc insensible à l'ordre des
--  clés), et que `app_state_drole()` NOMME un profil Dispo qui n'est NI
--  `master` NI `chefin`, le déclencheur REFUSE l'écriture ENTIÈRE (`raise
--  exception`, sqlstate 42501 — « insufficient_privilege », le code
--  standard de Postgres pour un refus de droit), avec un motif lisible en
--  allemand (cohérent avec le reste de la matrice, destiné à l'écran).
--
--  HORS SESSION DISPO, LA GARDE SE TAIT AUSSI — CORRECTION FAITE PAR LE
--  BANC, PAS PAR MOI D'ABORD. Une première version refusait aussi un
--  `app_state_drole()` NULL (pas de session Dispo du tout : service_role,
--  script serveur, SQL direct). Le banc complet du dépôt
--  (`src/__tests__/bugs947/l15/josan-v2-001-app-state-rechte-serverseitig.test.js`,
--  cas ④) l'a fait rougir : ce test pose `schreibrechte` par un `db.query`
--  direct, hors toute session Dispo — exactement le cas que
--  `app_state_matrix_urteil` (20261016090000, l.647-651) et `torwache.js`
--  (l.71-77) traitent déjà en SE TAISANT, jamais en refusant : « hors
--  session Dispo, la base se tait ». Le chemin d'escalade décrit plus haut
--  exige au contraire une session Dispo RÉELLE et AUTHENTIFIÉE
--  (einsatzleiter/teamleiter, passée par la policy RLS existante pour
--  atteindre ce déclencheur) — `app_state_drole()` y est alors JAMAIS null.
--  Refuser le cas null n'aurait donc rien fermé de ce chemin, et aurait
--  cassé tout script serveur légitime qui pose `app:stammdaten` hors
--  session. D'où : `v_drole is not null and v_drole is distinct from
--  'master' and v_drole is distinct from 'chefin'`.
--
--  CE QUI NE CHANGE PAS : une écriture d'`app:stammdaten` qui NE TOUCHE PAS
--  `schreibrechte` passe EXACTEMENT comme avant, quel que soit le `drole` —
--  c'est indispensable : `AdressenErfassen` écrit ce même blob pour des
--  champs qui n'ont rien à voir avec la matrice des droits, et la
--  construction de ce déclencheur ne doit RIEN lui retirer.
--
--  AUCUN GRANT SUR UNE TABLE NI AUCUNE POLICY NE CHANGE ICI — PRÉCISION
--  FAITE PAR ISTZEITEN (T2), QUI A EU RAISON : la phrase disait d'abord
--  « aucun GRANT ne change », point, alors que le fichier se CLÔT par un
--  `grant execute` sur sa propre fonction. C'était écrit, pas caché — mais
--  faux à la lettre, exactement la même faute que celle que O4 a nommée
--  sur son propre `revoke` (manifeste train 3, §4b). Vérifié : le
--  déclencheur-précédent de ce même fichier, `app_state_override_uebernehmen`
--  (20261016090000/20261016170000), N'A JAMAIS eu de `grant execute` — une
--  fonction d'un DÉCLENCHEUR n'en a pas besoin, Postgres l'invoque pour son
--  propre compte, jamais par un appel direct du rôle qui écrit la ligne. Le
--  `grant` était donc en plus SUPERFLU. **Retiré** (pas seulement reformulé) :
--  cette migration ne contient plus aucun `grant`, aucun `revoke`, aucune
--  policy — la phrase est maintenant vraie à la lettre, pas seulement dans
--  l'esprit. Le prédicat RLS existant (`app_state_schreibbar`, via la policy
--  d'`app_state`) continue seul de juger SI le domaine « plan » peut écrire
--  la clé — ce qui reste vrai, et doit rester vrai pour `AdressenErfassen`.
--  Cette migration ajoute une SECONDE garde, orthogonale, sur le CONTENU
--  d'une écriture déjà autorisée par la première : elle resserre, elle
--  n'ouvre rien.
--
--  T1 (ISTZEITEN) — RETIRER OU ANNULER schreibrechte EST UN CHANGEMENT,
--  DONC GARDÉ AUSSI. Le code le faisait déjà SANS LE DIRE (`is distinct
--  from` compare `v_recht_neu` à `v_recht_alt`, et une clef absente ou
--  posée à `null` rend `v_recht_neu` différent d'un objet non vide) ;
--  deux cas étaient simplement non prouvés par le banc. Prouvés maintenant,
--  nommément : la clef retirée du JSON (`v_recht_neu` devient SQL NULL par
--  `jsonb -> clef absente`) et `schreibrechte: null` posé explicitement
--  (un NULL JSONB, distinct du SQL NULL ET de l'ancien objet) — les deux
--  refusés en 42501 pour un einsatzleiter, les deux VÉRIFIÉS par le banc,
--  pas seulement déduits de la lecture du code.
--
--  T3 (ISTZEITEN) — LE MOTIF DEVIENT TRADUISIBLE. Le cas typique nommé :
--  une adresse enregistrée (`AdressenErfassen`) alors que la matrice
--  `schreibrechte` du blob est PÉRIMÉE (un ancien domaine disparu, par
--  exemple) peut, selon comment l'écran reconstruit le JSON avant de
--  l'envoyer, déclencher CE 42501 sur un geste qui n'a rien à voir avec les
--  droits — et le motif allemand ne parlerait alors qu'à moitié à qui ne
--  le lit pas. La clef `"Schreibrechte ändert nur Geschäftsführung oder
--  Administrator"` est donc ajoutée à `src/i18n.auto.js`, en fin de
--  CHACUN des cinq blocs de langue (fr/en/tr/pl/ro), mot pour mot le texte
--  du `raise exception` ci-dessous — pour que l'écran qui attrape ce
--  42501 puisse le traduire au lieu de l'afficher brut. Câbler l'écran qui
--  l'attrape n'est pas de cette ligne (le motif existe, prêt à être
--  consommé) ; ce que CETTE garde promet déjà tient : AdressenErfassen ne
--  déclenche ce refus QUE s'il modifie réellement `schreibrechte`, jamais
--  pour une adresse seule (cas ④ du banc).
--
--  BANC : rouge d'abord (sans cette migration, un einsatzleiter changeant
--  `schreibrechte` passe), puis vert (il est refusé en 42501 — y compris en
--  le retirant ou en le mettant à `null`, T1 — ; chefin et master passent
--  toujours ; une écriture sans `schreibrechte` passe toujours ; une
--  écriture hors session Dispo passe aussi, voir plus haut). Dix cas, dans
--  `src/__tests__/sim5-korrektur-perf/schreibrechte-garde-escalade-pglite.test.js`.
--  Rejouable (au moins) trois fois de suite (`create or replace function`,
--  `drop trigger if exists` avant `create trigger` — les deux formes
--  idempotentes déjà en usage dans ce fichier de départ).
--
--  ÉCRITE, JAMAIS APPLIQUÉE. Ni au staging, ni en production — cette
--  session ne s'y connecte pas. Elle vit sur `sim5/korrektur-perf`, en
--  attente du train 4.
-- ============================================================

create or replace function public.app_state_schreibrechte_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_neu       jsonb;
  v_alt       jsonb;
  v_recht_neu jsonb;
  v_recht_alt jsonb;
  v_drole     text;
begin
  if public.app_state_grundschluessel(new.key) <> 'app:stammdaten' then
    return new;
  end if;
  begin
    v_neu := new.value::jsonb;
  exception when others then
    -- un JSON casse n'est pas l'affaire de CETTE garde (comme
    -- app_state_override_uebernehmen, l.33-37 de 20261016170000) : elle ne
    -- bloque que le changement de schreibrechte qu'elle sait LIRE.
    return new;
  end;
  v_recht_neu := v_neu -> 'schreibrechte';
  v_recht_alt := null;
  if TG_OP = 'UPDATE' then
    begin
      v_alt := old.value::jsonb;
      v_recht_alt := v_alt -> 'schreibrechte';
    exception when others then
      v_recht_alt := null;
    end;
  end if;
  -- comparaison JSONB (pas texte) : un meme schreibrechte reordonne ne
  -- compte pas comme un changement.
  if v_recht_neu is distinct from v_recht_alt then
    v_drole := public.app_state_drole();
    -- hors session Dispo (v_drole null), la garde se tait, comme
    -- app_state_matrix_urteil et torwache.js (voir en-tête) : seule une
    -- session Dispo NOMMEE qui n'est ni master ni chefin est refusee.
    if v_drole is not null
       and v_drole is distinct from 'master'
       and v_drole is distinct from 'chefin' then
      raise exception 'Schreibrechte ändert nur Geschäftsführung oder Administrator'
        using errcode = '42501';
    end if;
  end if;
  return new;
end $function$;

comment on function public.app_state_schreibrechte_garde() is
  'SIM5 train4 : refuse (42501) un changement de app:stammdaten -> schreibrechte si app_state_drole() nomme un profil Dispo qui n''est ni master ni chefin. Hors session Dispo (drole NULL), la garde se tait, comme app_state_matrix_urteil. Une ecriture qui ne touche pas schreibrechte passe comme avant (AdressenErfassen). Orthogonale a app_state_schreibbar : resserre une ecriture deja autorisee, n''ouvre rien.';

drop trigger if exists app_state_schreibrechte_garde_trg on public.app_state;
create trigger app_state_schreibrechte_garde_trg
  before insert or update on public.app_state
  for each row execute function public.app_state_schreibrechte_garde();

-- AUCUN `grant` ICI (T2, Istzeiten) : une fonction de DÉCLENCHEUR n'en a pas
-- besoin — Postgres l'invoque pour son propre compte, pas par appel direct
-- du rôle qui écrit la ligne. `app_state_override_uebernehmen`, le
-- déclencheur-précédent de ce même fichier (20261016090000/20261016170000),
-- n'en a jamais eu non plus. Une première version de CETTE migration en
-- posait un ; il était superflu, et contredisait la phrase « aucun grant ne
-- change » plus haut dans l'en-tête. Retiré, pas reformulé.
