-- ============================================================
--  DEUX TABLES CHANGENT DE CLASSE, SUR DÉCISION DE WILFRID.
--  12.09.2026. Suite du catalogue posé par la migration 20260912270000.
--
--  LA QUESTION QUI LUI A ÉTÉ POSÉE. Le catalogue classe chaque table : ce qui
--  se paramètre reste, ce qui se saisit part. Quatre tables se défendaient des
--  deux côtés, et il fallait trancher AVANT d'écrire le vidage : une fois ce
--  vidage posé, un clic sur « sortie d'usine » aurait tranché à sa place.
--  Deux ont été laissées telles quelles, les deux autres changent ici.
--
--  ① LA GRILLE DES FORFAITS DE COÛTS passe en paramétrage.
--  Ce sont les montants qu'on pose une fois pour toutes : tant par mois et par
--  salarié pour l'équipement, tant par an pour une formation, tant par journée
--  de véhicule. Ils servent de règle de calcul pour imputer ces coûts sur les
--  chantiers au lieu de les oublier dans la marge.
--  Elle partait jusqu'ici non parce qu'on l'avait jugée, mais parce qu'elle
--  partage un tiroir du magasin avec les factures et les dépenses, qui, elles,
--  doivent partir. Le mot de Wilfrid : « les forfaits de coûts restent, les
--  factures et les dépenses partent. »
--  CE QUE SA PERTE COÛTAIT, et qui a emporté la décision : ces montants ne se
--  relisent NULLE PART ailleurs dans l'application. Perdus, il faut les
--  redemander à la comptabilité ; et tant que personne ne s'aperçoit du trou,
--  la rentabilité par chantier reste fausse EN SILENCE, puisqu'une grille vide
--  se calcule très bien et rend zéro.
--  L'autre remise à zéro de la maison, celle des tableaux de bord, gardait
--  déjà cette grille. Les deux gestes disent enfin la même phrase.
--
--  ② LE CARNET À SOUCHES DES DOCUMENTATIONS passe en paramétrage.
--  Il retient, par année et par service, le dernier numéro donné à une
--  documentation officielle, pour que la suivante en reçoive un nouveau.
--  C'est la seule des quatre décisions dont les conséquences SORTENT DES MURS.
--  Si le compteur repart de zéro, une documentation déjà remise à un client, à
--  un assureur ou à une administration se retrouve avec un second exemplaire
--  portant le même numéro, et cela ne se rattrape pas une fois le papier sorti.
--  Le conserver ne coûte rien : la ligne ne porte ni nom, ni euro, ni chantier,
--  seulement une année, un service et un dernier numéro.
--  À quoi s'ajoute un fait mesuré : ce carnet est fermé à tous les postes de
--  travail, et la sortie d'usine part précisément d'un poste de travail. Le
--  classer « à vider » se serait donc soldé par un geste qui échoue au milieu,
--  ou qui ment dans son compte rendu.
--
--  CE QUI RESTE « À VIDER », ET QUE PERSONNE NE CONTESTE : les dépenses, parce
--  qu'une dépense est un fait daté et non un réglage ; et les chantiers, parce
--  qu'un chantier n'est pas paramétré mais naît du plan de la semaine, et qu'un
--  chantier dont le plan a disparu n'est plus un chantier mais un nom orphelin.
-- ============================================================

update public.tabellen_klassen
   set klasse = 'referenz',
       begruendung = 'Decision de Wilfrid du 12.09.2026 : « les forfaits de couts restent, les factures et les depenses partent ». '
                'Ces montants sont des reglages poses une fois pour toutes ; ils ne se relisent nulle part ailleurs dans l app, '
                'et une grille vide se calcule tres bien en rendant zero, donc la perte serait silencieuse.'
 where tabelle = 'kostenmodell_saetze';

update public.tabellen_klassen
   set klasse = 'referenz',
       begruendung = 'Decision de Wilfrid du 12.09.2026. Un compteur remis a zero redistribue un numero deja parti sur du papier : '
                'une documentation remise a un client, un assureur ou une administration se retrouverait avec un sosie. '
                'Le conserver ne coute rien : ni nom, ni euro, ni chantier, seulement une annee et un dernier numero.'
 where tabelle = 'dokumentation_nummernkreise';

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION, pas dans une note d'intention : si
--  l'une des deux lignes n'existe pas, le catalogue a change de forme et la
--  decision se serait perdue en silence.
-- ---------------------------------------------------------------------------
do $$
declare n int;
begin
  select count(*) into n from public.tabellen_klassen
   where tabelle in ('kostenmodell_saetze', 'dokumentation_nummernkreise')
     and klasse = 'referenz';
  if n <> 2 then
    raise exception 'les deux tables devaient passer en reference, % l ont fait', n;
  end if;
end $$;
