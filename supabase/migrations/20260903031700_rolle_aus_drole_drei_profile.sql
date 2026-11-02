-- =============================================================================
-- 20260903031700_rolle_aus_drole_drei_profile.sql
-- LA TRADUCTION drole → rolle AVAIT PERDU TROIS PROFILS EN ROUTE (03.09.2026).
-- =============================================================================
--
--  CE QUI L'A FAIT NAÎTRE. Mesuré à la source dans le banc
--  src/__tests__/agenten-rollen-serverrolle.test.js : le corps de
--  `public.rolle_aus_drole`, tel que le n°389 l'a écrit le 28.08, porte ONZE
--  branches `when p_drole = …` — master, teamleiter, einsatzleiter,
--  statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb,
--  chefin. L'app, elle, en propose QUATORZE (DISPO_ALLOW, src/lib/roles.js) et
--  en ordonne TREIZE (DROLE_ORDER). Trois manquent des deux côtés du compte :
--
--      unterkunft · fahrgemeinschaft · projektmanager
--
--  COMMENT ILS SE SONT PERDUS, et personne n'a menti en chemin. Le 09.08,
--  deux fichiers écrits l'un après l'autre les font entrer dans la base :
--  20260809000000 ajoute les trois valeurs à l'enum `public.rolle`, et
--  20260809000100 apprend au serveur à les reconnaître. Mais ce second
--  fichier est un `update` — un RATTRAPAGE, joué une fois, sur les comptes
--  d'alors. Il ne laisse derrière lui AUCUNE fonction.
--
--  Le 28.08, le n°389 corrige exactement ce défaut de forme : il nomme la
--  correspondance UNE fois, dans `public.rolle_aus_drole`, et branche dessus
--  le déclencheur `profiles_rolle_folgt_drole`. Son texte le dit : « la
--  correspondance est recopiée VERBATIM de la migration du 24.07 ». Et c'est
--  vrai — mais la migration du 24.07 est ANTÉRIEURE au 09.08 : elle ne
--  connaissait pas les trois. En recopiant fidèlement la source d'avant, le
--  n°389 a rendu continue une règle amputée de trois profils.
--
--  CE QUE ÇA CASSE, en une phrase, et c'est mot pour mot le n°389 :
--  Wilfrid crée aujourd'hui l'accès de la personne qui tient les logements
--  (`role='disposition'`, `drole='unterkunft'`). Le déclencheur appelle
--  `rolle_aus_drole('disposition','unterkunft')` → aucune branche ne répond →
--  `null`. `profiles.rolle` reste NULL, le hook du jeton ne pose pas le claim
--  `user_role`, `public.jwt_rolle()` rend null, `public.authorize()` rend FAUX
--  partout. Le profil ouvre son écran Unterkunft et la base ne le connaît pas.
--
--  L'invariant est posé par le commentaire de l'enum lui-même, écrit le 09.08 :
--  « Doit rester aligné sur DROLE_ORDER / DISPO_ALLOW (src/lib/roles.js) : un
--  profil ajouté côté app sans valeur ici ne peut PAS être enregistré (HTTP
--  400) et n'obtient aucun droit RLS. »
--
-- =============================================================================
--  CE QUE CETTE MIGRATION FAIT, ET CE QU'ELLE NE DÉCIDE PAS
-- =============================================================================
--
--  Elle ne décide AUCUNE règle de fond, exactement comme le n°389. Les trois
--  branches ajoutées sont recopiées VERBATIM du rattrapage du 09.08
--  (20260809000100_rolle_zuordnung_drei_neue.sql), qui les avait déjà
--  tranchées : trois noms identiques des deux côtés — contrairement à
--  `master → administrator` ou `lnb → ln_manager`, l'app et la base emploient
--  ici le même mot. Aucune des onze branches existantes n'est touchée, ni
--  réordonnée : elles sortent d'ici caractère pour caractère telles que le
--  n°389 les a posées.
--
--  ELLE NE REMPLIT QUE LE VIDE, même garde qu'au n°389 : le déclencheur ne
--  pose un rôle que si `rolle IS NULL`, et le rattrapage ci-dessous ne touche
--  que les lignes nulles. Un rôle posé à la main n'est jamais écrasé.
--
--  ELLE NE DONNE AUCUN DROIT. Poser `profiles.rolle = 'unterkunft'` fait
--  exister le profil pour la base et lui rend son claim `user_role` ; ce que
--  ce rôle a le droit de LIRE et d'ÉCRIRE se décide dans
--  `public.role_permissions`, où ces trois-là comptent aujourd'hui ZÉRO ligne
--  (contre 22 pour `verwaltung`, 23 pour `einsatzleiter`, 12 pour
--  `statistiker` — seed 20260718990000). Cette question est POSÉE À WILFRID,
--  elle n'est pas tranchée ici : un rôle nommé sans permission est un compte
--  qui existe et ne peut encore rien — c'est strictement mieux qu'un compte
--  que la base ne nomme pas, et ce n'est pas encore le but.
--
--  POURQUOI UN FICHIER NEUF PLUTÔT QU'UNE RETOUCHE DU n°389 : le n°389 a
--  DÉJÀ été appliqué. Corriger son texte n'aurait rien changé à la base
--  vivante — cela n'aurait réparé que la lecture du fichier. Le `create or
--  replace` ci-dessous, lui, s'exécute.
--
--  Elle est réversible : rejouer le corps du n°389 tel quel.
--
-- =============================================================================

-- 1) LA CORRESPONDANCE, complète. Les onze premières branches sortent du
--    n°389 sans une virgule de changement ; les trois dernières sortent du
--    rattrapage du 09.08. Le `role = 'mitarbeiter'` prime toujours (c'est le
--    rôle applicatif de base), puis le `drole` principal — le JWT ne porte
--    qu'UN rôle, donc le multi-profil se tranche sur `drole`.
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
    -- 03.09.2026 — LES TROIS QUE LE n°389 N'AVAIT PAS PU CONNAÎTRE. Valeurs
    -- d'enum créées le 09.08 (20260809000000), correspondance tranchée le
    -- même jour (20260809000100) : le même mot des deux côtés.
    when p_drole = 'unterkunft'       then 'unterkunft'::public.rolle
    when p_drole = 'fahrgemeinschaft' then 'fahrgemeinschaft'::public.rolle
    when p_drole = 'projektmanager'   then 'projektmanager'::public.rolle
    else null
  end;
$$;

comment on function public.rolle_aus_drole(text, text) is
  'La correspondance rôle applicatif (role/drole) vers rôle serveur (profiles.rolle), tenue de la migration du 24.07 et de supabase/functions/konfig. Défaut n°389 : elle n''avait jamais été qu''un rattrapage ponctuel ; elle est ici nommée une fois pour que le déclencheur et le rattrapage disent exactement la même chose. 03.09.2026 : + unterkunft, fahrgemeinschaft, projektmanager — le n°389 recopiait la source du 24.07, antérieure à leur création du 09.08, et les perdait donc en silence. Les quatorze profils de DISPO_ALLOW (src/lib/roles.js) sont désormais nommés ; garde-fou : src/__tests__/agenten-rollen-serverrolle.test.js.';

-- 2) LE DÉCLENCHEUR N'EST PAS TOUCHÉ. `profiles_rolle_setzen()` appelle la
--    fonction par son nom : il dit dès maintenant la version complète, sans
--    qu'on ait à le recréer. (Rappel de sa règle : il ne remplit que le vide.)

-- 3) LE RATTRAPAGE, rejoué pour les comptes que la version amputée avait
--    laissés sans rôle serveur — ceux qui portent l'un des trois profils.
--    Même garde qu'au n°389 : on ne touche QUE les `rolle` nulles.
update public.profiles p
set rolle = public.rolle_aus_drole(p.role, p.drole)
where p.rolle is null
  and public.rolle_aus_drole(p.role, p.drole) is not null;
