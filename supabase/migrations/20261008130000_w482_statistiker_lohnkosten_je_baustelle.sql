-- ============================================================================
--  WORTLAUT 482 (08.10.2026), DECISION 3 DU CONCEPT LAUF 3 : LE STATISTIKER
--  RECOIT LE COUT AGREGE DE LA MAIN D OEUVRE PAR CHANTIER ET PAR MOIS, ET
--  RIEN D AUTRE.
--
--  « s il ya les decisions a prendre tu les prend selon ton vorschlag »
--  (Wilfrid, CEO, 08.10.2026, fenetre du test d entreprise)
--
--  Concept qui fait foi : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-3-2026-10-08.md
--  §11 decision 3 : « une porte serveur etroite qui ne rend que la somme par
--  Baustelle et par mois ».
--
--  ----------------------------------------------------------------------
--  LE DEFAUT DE CLASSE A, MESURE LE 13.09.2026
--  ----------------------------------------------------------------------
--  Meme ecran, meme jour, meme monde, la ligne « Summe » de « Rentabilitat je
--  Baustelle » rendait deux verites :
--      profil master        Lohn  88 131,80 EUR   Kosten  131 181,80 EUR
--      profil statistiker   Lohn       0,00 EUR   Kosten   43 050,00 EUR
--  soit 77 % de marge au lieu de 30,89 %. Cause : le cout du travail n est
--  transporte nulle part, il est RECALCULE dans le navigateur du lecteur
--  depuis les taux bruts, et rateFor (src/lib/lohn.js, sd.loehne?.[maId])
--  rend zero sans le dire quand le bareme manque.
--
--  ----------------------------------------------------------------------
--  CE QUE LE 13.09 A FAIT, ET POURQUOI CE N ETAIT PAS LA PORTE LA PLUS ETROITE
--  ----------------------------------------------------------------------
--  20260913160000_statistiker_projektmanager_lohn_select.sql a donne
--  `lohn.select` a `statistiker` et `projektmanager` pour qu ils lisent la
--  cle `state:lohnkosten`. Le chiffre est devenu juste. Mais `lohn.select`
--  n est PAS la permission d un agregat : c est celle de TOUT `state:lohn%`
--  plus six cles nommees, par `app_state_ist_lohn` (20260813120000, relue par
--  20260912130000). Mesure du 08.10.2026 sur le depot, cle par cle : ce droit
--  ouvre aussi `state:lohnabzuege` (les retenues d un homme), `state:nachweis`
--  (le Leistungsnachweis d un homme), `state:lohnkonditionen` (les versions
--  datees d un bareme, porteuses du taux lui-meme : `{ mitarbeiterId, art,
--  wert }`), `state:lohnabschluss`, `state:lohnexporte`, `state:lohnfreigabe`,
--  `state:lohnklaerung`, `state:lohnkonfig`, `state:buero`, `state:buerokonfig`,
--  `state:bueroabschluss`. Seul `state:lohnsaetze` reste ferme, par sa
--  permission a lui (`lohnsatz.select`, 20260903091000). Autrement dit : le
--  13.09 a ferme le mensonge du chiffre en ouvrant les fiches individuelles.
--  La decision 3 demande l inverse : la somme, et pas les fiches.
--
--  ----------------------------------------------------------------------
--  CE QUE CETTE MIGRATION POSE
--  ----------------------------------------------------------------------
--  ① Une permission a elle : `lohnkosten.select`. Elle ne nomme qu une chose,
--    le cout agrege par chantier et par mois ([[un-nom-qui-ne-dit-pas-ce-que-
--    la-valeur-est]] : une permission qui s appelle `lohn.select` ne peut pas
--    dire « seulement la somme »).
--  ② Une fonction `public.lohnkosten_je_baustelle(text, boolean)`, security
--    definer, qui rend EXACTEMENT cinq colonnes par chantier :
--        baustelle text, lohn_ct bigint, koepfe int, grund text, stand text
--    `stand` est la date de DEPOT de la photo, et rien de plus. L ecran doit
--    pouvoir dire qu il lit une photo et de quand elle date ; une somme sans
--    sa date se lirait comme la verite vivante.
--    Jamais un nom, jamais un taux, jamais une heure, jamais un homme, jamais
--    une ligne par personne, jamais une autre cle de `app_state`, jamais un
--    autre mois que celui demande.
--  ③ Le retrait du depannage du 13.09 : `lohn.select` quitte `statistiker` et
--    `projektmanager`. Ils gardent le chiffre par la porte etroite.
--
--  ----------------------------------------------------------------------
--  POURQUOI CETTE PORTE NE RECALCULE PAS LA PAIE
--  ----------------------------------------------------------------------
--  Elle LIT l agregat depose par celui qui a les taux, elle ne le refait pas.
--  Refaire la paie en SQL, ce serait une seconde implementation de
--  `lohnVoll` (Zuschlage, Pausenregel, VMA, Funktionszusatz, Konditionen
--  datees, arrondi par mois et par Lohnart : decision 4 du 05.09) dans un
--  autre langage : deux lois qui derivent, et la maison sait depuis le 24.09
--  qu une loi reecrite en arithmetique derive. Une seule autorite de calcul
--  reste `src/lib/lohn.js` ; cette porte est un FILTRE, pas un moteur.
--  Consequence assumee, et c est la bonne : un agregat est une PHOTO. Si
--  personne d habilite n a jamais ouvert la periode, la porte ne rend rien,
--  et l ecran doit dire « ? » : se taire vaut mieux qu afficher zero
--  ([[une-source-absente-et-un-zero-disent-deux-choses]]).
--
--  ----------------------------------------------------------------------
--  LE SEUIL : DEUX TETES PAR CELLULE, ET LA CELLULE EST (CHANTIER, MOIS)
--  ----------------------------------------------------------------------
--  Decision prise selon la recommandation (clause 482), motif inscrit ici
--  pour pouvoir se defaire en une phrase.
--   · Une cellule (chantier, mois) dont UNE SEULE personne porte la paie EST
--     un salaire individuel : la somme ne la cache pas, elle la nomme
--     autrement. Elle est donc rendue SANS montant, avec son motif
--     `einzelperson`.
--   · Le seuil est DEUX, pas trois. Ce qu il faut empecher est la lecture
--     DIRECTE d un salaire ; avec deux tetes la somme n en donne aucun, et
--     pour en deduire un il faudrait connaitre l autre : que cette porte ne
--     livre justement jamais. Un seuil de trois couterait le chiffre d un
--     chantier a deux personnes sans fermer une fuite que celui-ci laisse
--     ouverte.
--   · La cellule est (chantier, MOIS) et non (chantier, periode). Un chantier
--     a trois personnes en novembre et a une seule en decembre a une cellule
--     de decembre qui est un salaire : compter les tetes sur la periode
--     entiere l aurait laissee passer.
--   · Le nombre de tetes est celui des personnes qui PORTENT de la paie dans
--     la cellule, pas des presents : trois presents dont un seul paye font
--     une tete.
--   · Un agregat depose par un client ANCIEN ne porte pas les tetes. La
--     porte ne lit pas une absence comme « beaucoup » : elle rend la cellule
--     sans montant, motif `koepfe_unbekannt`. Elle se ferme sur le manque
--     ([[garde-fou-cache-manque]] pris a l envers : ici le manque se DIT).
--
--  ----------------------------------------------------------------------
--  LA PORTE NE LAISSE JAMAIS L APPELANT NOMMER SA CLE
--  ----------------------------------------------------------------------
--  C est le coeur de l etroitesse. Une fonction security definer qui
--  accepterait un nom de cle serait un lecteur UNIVERSEL de `app_state` : le
--  Statistiker demanderait `state:lohnsaetze` et la fonction le lui donnerait
--  en passant par-dessus la RLS ([[une-fonction-security-definer-est-un-
--  droit]]). Le jeu des cles lisibles est donc FERME et tient en deux noms,
--  ecrits ici en clair, choisis par un booleen : `state:lohnkosten` et
--  `demo:state:lohnkosten`. Le parametre `p_periode` est contraint au mois
--  AAAA-MM par une expression reguliere avant toute lecture.
--
--  ----------------------------------------------------------------------
--  UN REFUS REND SON MOTIF
--  ----------------------------------------------------------------------
--  Clause de la maison : un refus exige son motif. La fonction leve une
--  exception qui nomme le role refuse et la permission attendue. Elle ne rend
--  pas zero ligne, parce que zero ligne se lirait « ce mois n a rien coute ».
--  Le mois absent, lui, rend bien zero ligne : ce n est pas un refus, c est
--  une photo qui n a pas ete prise, et l ecran la distingue par le compte des
--  chantiers manquants qu il porte depuis le 13.09.
--
--  ----------------------------------------------------------------------
--  QUI RECOIT LA PERMISSION
--  ----------------------------------------------------------------------
--  `statistiker` et `projektmanager` parce que c est leur metier (les deux
--  seuls profils qui portent la vue `rentab` sans porter `loehne`, recensement
--  src/lib/roles.js, inchange depuis le 13.09) ; `administrator`,
--  `geschaeftsfuehrung` et `lohn` parce qu ils lisent DEJA la paie entiere et
--  qu un droit plus etroit ne leur ajoute rien : le leur refuser rendrait la
--  porte muette chez ceux qui la nourrissent. Aucun autre role. Un role non
--  nomme est refuse avec son motif, et c est la seule facon de l etre :
--  `authorize()` lit la matrice `role_permissions`, pas une liste en dur
--  ([[un-droit-venu-de-public-ne-se-retire-pas-a-un-role-nomme]] : rien n est
--  accorde ici a PUBLIC ni a anon).
--
--  ----------------------------------------------------------------------
--  L ORDRE DE POSE, ET CE QUI ARRIVE SI ON L INVERSE
--  ----------------------------------------------------------------------
--  Le paquet de l app se sert D ABORD, cette migration se pose ENSUITE : le
--  cablage qui appelle la porte et qui depose les tetes voyage dans le meme
--  lot. Si l ordre est inverse, le Statistiker lit « ? » avec son bandeau
--  pendant l intervalle : il ne relit JAMAIS un faux zero ni une marge de
--  77 %, parce que le point ③ retire le chemin d avant au lieu de le laisser
--  repondre a moitie.
--
--  REJOUABLE : oui. Tout est `create or replace`, `on conflict do nothing`,
--  `delete` de lignes nommees, `revoke`/`grant` idempotents. La seconde fois
--  elle ne change rien.
--  RETOUR : docs/AUTOPILOT/MIGRATION-477/retour/20261008130000-retour.sql
--  Elle se juge par son EFFET, c est a dire par la permission reellement
--  portee et par ce que la fonction rend, jamais par `schema_migrations`.
-- ============================================================================

-- ---------------------------------------------------------------------------
--  ① LA PERMISSION. Elle ne nomme qu une chose.
-- ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('statistiker',       'lohnkosten.select'),
  ('projektmanager',    'lohnkosten.select'),
  ('administrator',     'lohnkosten.select'),
  ('geschaeftsfuehrung','lohnkosten.select'),
  ('lohn',              'lohnkosten.select')
on conflict do nothing;

-- ---------------------------------------------------------------------------
--  ② LA PORTE. Quatre colonnes, un mois, un jeu de cles ferme.
-- ---------------------------------------------------------------------------
create or replace function public.lohnkosten_je_baustelle(
  p_periode text,
  p_demo boolean default false
)
returns table (baustelle text, lohn_ct bigint, koepfe int, grund text, stand text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_key   text;
  v_txt   text;
  v_roh   jsonb;
  v_zelle jsonb;
  v_kopf  jsonb;
begin
  -- Le mois se verifie AVANT le droit et avant toute lecture : une porte qui
  -- ne rend que des mois doit refuser tout le reste sans rien regarder.
  if p_periode is null or p_periode !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then
    raise exception
      'lohnkosten_je_baustelle refuse la periode % : cette porte ne rend que des mois AAAA-MM (decision 3 du concept LAUF 3, cout agrege par Baustelle et par mois)',
      coalesce(quote_literal(p_periode), 'NULL');
  end if;

  -- Un refus rend son motif : le role refuse et la permission attendue.
  if not public.authorize('lohnkosten.select') then
    raise exception
      'lohnkosten_je_baustelle refuse le role % : la permission lohnkosten.select n est pas portee par ce role dans role_permissions ; cette porte ne rend que le cout agrege de la main d oeuvre par Baustelle et par mois',
      coalesce(quote_literal(public.jwt_rolle()), 'NULL');
  end if;

  -- Le jeu des cles lisibles est FERME et tient en deux noms. L appelant ne
  -- nomme jamais sa cle ; il dit seulement dans quel monde il est.
  v_key := case when coalesce(p_demo, false)
                 then 'demo:state:lohnkosten'
                 else 'state:lohnkosten' end;

  select nullif(a.value, '') into v_txt
    from public.app_state a
   where a.key = v_key;
  if v_txt is null then
    return;   -- aucune photo : zero ligne, et l ecran dira « ? »
  end if;

  -- Une photo illisible n est pas une photo vide. Sans ce bloc, le cast
  -- leverait l erreur de syntaxe de Postgres, qui ne dit ni quelle cle ni
  -- quel mois : un refus doit rendre son motif, meme quand la cause est une
  -- donnee abimee et non un droit manquant.
  begin
    v_roh := v_txt::jsonb;
  exception when others then
    raise exception
      'lohnkosten_je_baustelle : la photo % n est pas du JSON lisible ; aucune somme n est rendue pour le mois %',
      v_key, p_periode;
  end;
  if jsonb_typeof(v_roh) <> 'object' then
    return;   -- une photo qui n est pas un objet ne porte aucun mois
  end if;

  v_zelle := v_roh -> p_periode;
  if v_zelle is null or jsonb_typeof(v_zelle) <> 'object' then
    return;   -- ce mois n a pas ete photographie
  end if;

  v_kopf := v_zelle -> '_koepfe';

  return query
    select e.key::text                                                as baustelle,
           case when k.n >= 2 then round((e.value #>> '{}')::numeric)::bigint end as lohn_ct,
           k.n                                                        as koepfe,
           case when k.n is null then 'koepfe_unbekannt'
                when k.n < 2    then 'einzelperson' end               as grund,
           case when jsonb_typeof(v_zelle -> '_ts') = 'string'
                then v_zelle ->> '_ts' end                            as stand
      from jsonb_each(v_zelle) e
      cross join lateral (
        select case when jsonb_typeof(v_kopf) = 'object'
                     and jsonb_typeof(v_kopf -> e.key) = 'number'
                    then (v_kopf ->> e.key)::int
               end as n
      ) k
     -- `_ts`, `_koepfe` et tout nom de service commencent par un souligne :
     -- ce ne sont pas des chantiers.
     where left(e.key, 1) <> '_'
       and jsonb_typeof(e.value) = 'number';
end;
$fn$;

comment on function public.lohnkosten_je_baustelle(text, boolean) is
  'Decision 3 du concept LAUF 3 (08.10.2026) : rend le cout AGREGE de la main d oeuvre par Baustelle pour UN mois AAAA-MM, en centimes, et rien d autre. Une cellule portee par moins de deux personnes, ou dont les tetes ne sont pas connues, est rendue SANS montant avec son motif (einzelperson, koepfe_unbekannt). La colonne stand est la date de depot de la photo. Ne lit que state:lohnkosten ou demo:state:lohnkosten : l appelant ne nomme jamais sa cle. Ne recalcule aucune paie ; la seule autorite de calcul reste src/lib/lohn.js.';

revoke execute on function public.lohnkosten_je_baustelle(text, boolean) from public, anon;
grant  execute on function public.lohnkosten_je_baustelle(text, boolean) to authenticated, service_role;

-- ---------------------------------------------------------------------------
--  ③ LE DEPANNAGE DU 13.09 SE RETIRE. Le chiffre passe desormais par la porte
--     etroite ; `lohn.select` donnait avec lui les fiches individuelles.
--     Les trois roles de la paie (administrator, geschaeftsfuehrung, lohn) ne
--     sont PAS touches : ils lisent la paie par metier.
-- ---------------------------------------------------------------------------
delete from public.role_permissions
 where permission = 'lohn.select'
   and rolle::text in ('statistiker', 'projektmanager');

-- ---------------------------------------------------------------------------
--  ④ LA RELECTURE. Un « applique » qui ne se relit pas ne prouve rien.
-- ---------------------------------------------------------------------------
do $relire$
declare
  n_perm int;
  n_alt  int;
begin
  select count(*) into n_perm from public.role_permissions
   where permission = 'lohnkosten.select';
  select count(*) into n_alt from public.role_permissions
   where permission = 'lohn.select' and rolle::text in ('statistiker', 'projektmanager');
  if to_regprocedure('public.lohnkosten_je_baustelle(text, boolean)') is null then
    raise exception 'W482 : la porte lohnkosten_je_baustelle n existe pas apres la pose';
  end if;
  if n_perm < 5 then
    raise exception 'W482 : lohnkosten.select est portee par % role(s) sur 5 attendus', n_perm;
  end if;
  if n_alt <> 0 then
    raise exception 'W482 : le depannage du 13.09 tient encore sur % role(s)', n_alt;
  end if;
  if has_function_privilege('anon', 'public.lohnkosten_je_baustelle(text, boolean)', 'EXECUTE') then
    raise exception 'W482 : anon peut executer la porte';
  end if;
  raise notice 'W482 pose : porte lohnkosten_je_baustelle, % roles portent lohnkosten.select, depannage 13.09 retire', n_perm;
end;
$relire$;
