-- ---------------------------------------------------------------------------
--  LA CORRESPONDANCE DU QUINZIÈME PROFIL — 01.10.2026, mission QM1.
--
--  Suite du fichier précédent (20261001120000), qui a créé la valeur d'enum.
--  Deux fichiers et non un : Postgres refuse d'employer une valeur d'enum dans
--  la transaction qui vient de la créer, et le 09.08 l'avait déjà payé.
--
--  LE MOT N'EST PAS LE MÊME DES DEUX CÔTÉS, et c'est volontaire. Le profil
--  applicatif s'appelle `qm`, court, parce qu'il vit dans des listes de vues
--  et des libellés d'écran ; le rôle serveur s'appelle
--  `qualitaetsmanagement`, entier, comme `materialwirtschaft` pour `material`
--  et `ln_manager` pour `lnb`. Les deux précédents de cette table montrent que
--  la maison accepte les deux usages ; ce qui ne s'accepte pas, c'est qu'un
--  profil n'ait PAS de correspondance, parce qu'alors il n'a aucun droit.
--
--  CE QUE CETTE CORRESPONDANCE NE DONNE PAS. Elle donne un rôle, pas des
--  permissions. Les politiques qui nomment des rôles un par un ne connaissent
--  pas encore celui-ci : en particulier `lohnsatz.select`
--  (20260903091000_q15_lohnsatz_select.sql) est tenue aux trois rôles
--  `administrator`, `geschaeftsfuehrung` et `lohn`. Or Wilfrid a demandé le
--  01.10 que le Qualitätsmanagement LISE la paie « pour pouvoir signaler quand
--  l'info est manquante », et son concept le fonde (exemple 9 de la section 3 :
--  relever 144 € calculés au lieu de 152 € quand un taux a changé de date
--  d'effet). Cette lecture demande donc une politique de plus, qui n'est PAS
--  dans ce fichier : elle touche les taux horaires nominatifs, et elle est
--  posée à Wilfrid comme une décision à part, avec son prix.
--
--  NI APPLIQUÉE NI DÉPLOYÉE PAR LA FENÊTRE 5 : les migrations de production
--  se passent par la main de Wilfrid. Garde-fou côté app :
--  src/__tests__/agenten-rollen-serverrolle.test.js.
-- ---------------------------------------------------------------------------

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
    -- 01.10.2026 — LE QUINZIÈME. Valeur d'enum créée par le fichier
    -- précédent. Sans cette ligne, un compte portant ce profil tombait sur
    -- `else null` et n'avait AUCUN droit : le profil aurait vécu dans les
    -- menus et n'aurait rien lu.
    when p_drole = 'qm'               then 'qualitaetsmanagement'::public.rolle
    else null
  end;
$$;

-- LE RATTRAPAGE, et le banc `agenten-rollen-serverrolle` l'a réclamé avant que
-- je l'écrive, ce qui est la preuve qu'il sert. Un compte à qui Wilfrid aurait
-- déjà attribué le profil `qm` avant cette migration porte un `rolle` NUL,
-- parce que la version amputée de la fonction rendait `null` pour lui. La
-- fonction corrigée ne le rattrape pas toute seule : le déclencheur ne remplit
-- que le vide à l'écriture, et personne n'écrit ces lignes.
--
-- MÊME GARDE QU'AU n°389 ET QU'AU 03.09 : on ne touche QUE les `rolle` nulles,
-- et seulement celles pour lesquelles la fonction sait désormais répondre. Un
-- rôle déjà posé n'est jamais réécrit par un rattrapage, parce qu'un
-- rattrapage qui corrigerait un rôle existant déciderait à la place de qui
-- l'avait posé.
update public.profiles p
set rolle = public.rolle_aus_drole(p.role, p.drole)
where p.rolle is null
  and public.rolle_aus_drole(p.role, p.drole) is not null;

comment on function public.rolle_aus_drole(text, text) is
  'La correspondance rôle applicatif (role/drole) vers rôle serveur (profiles.rolle), tenue de la migration du 24.07 et de supabase/functions/konfig. Défaut n°389 : elle n''avait jamais été qu''un rattrapage ponctuel ; elle est ici nommée une fois pour que le déclencheur et le rattrapage disent exactement la même chose. 03.09.2026 : + unterkunft, fahrgemeinschaft, projektmanager. 01.10.2026 : + qm vers qualitaetsmanagement, le quinzième profil créé par Wilfrid (Wortlaut 286) ; sans lui, aucun droit RLS. Les quinze profils de DISPO_ALLOW (src/lib/roles.js) sont désormais nommés ; garde-fou : src/__tests__/agenten-rollen-serverrolle.test.js.';
