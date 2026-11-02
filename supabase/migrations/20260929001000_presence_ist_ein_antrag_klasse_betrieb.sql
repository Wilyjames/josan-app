-- ============================================================
--  LA TABLE `presence` CHANGE DE CLASSE : ELLE N'EST PAS UNE TABLE DE SESSIONS,
--  C'EST LA TABLE DES ANTRÄGE. 29.09.2026, décision 21 du concept de
--  professionnalisation (Wortlaut 219, « fait tout selon ton vorschlag »),
--  confirmée bloquante par la mesure 32 (docs/UPDATES-13/F3-messung-tabellen.md).
--
--  LE FAIT. Le catalogue de la migration 20260912270000 classe `presence`
--  en `system`, avec pour motif « Presence volatile des sessions. » Or la
--  table définie par la migration 20260717000002 (l. 217) porte `typ`, `von`,
--  `bis`, `status`, `genehmigt_von`, `kommentar`, `datei_id`, `abzug_monat`,
--  `abzug_betrag`, `archiviert_grund` : ce sont des demandes de congé, de
--  maladie, de formation et leurs absences, c'est-à-dire des SAISIES datées,
--  et la migration 20260912210000 la désigne comme destination du bloc
--  `state:antraege`. Deux lectures du même nom coexistaient ; le nom a trompé
--  le classement.
--
--  CE QUE LA MAUVAISE CLASSE AURAIT COÛTÉ, et c'est pour cela qu'elle change
--  AVANT toute bascule des Anträge vers leur table : la sauvegarde `k3` ne
--  prend que `betrieb` et `gemischt`, la sortie d'usine `k4` ne vide que
--  `betrieb`. Un Urlaubsantrag rangé sous `system` n'aurait donc jamais été
--  sauvegardé, et aurait survécu à une sortie d'usine : les deux contraires
--  de la doctrine de la maison, « ce qui se paramètre reste, ce qui se saisit
--  part » (Wortlaut 217).
--
--  POURQUOI `betrieb` ET PAS `gemischt` : la table ne porte aucun réglage,
--  seulement des demandes et des décisions datées. Rien n'y doit survivre à
--  une sortie d'usine, tout doit entrer dans la sauvegarde.
--
--  ADDITIVE ET RÉVERSIBLE : une ligne de catalogue change, aucune donnée n'est
--  touchée, aucune politique ne bouge. Retour arrière :
--  update public.tabellen_klassen set klasse = 'system' where tabelle = 'presence';
-- ============================================================

update public.tabellen_klassen
   set klasse = 'betrieb',
       begruendung = 'Decision 21 du concept du 28.09.2026 (Wortlaut 219), confirmee par la mesure 32 du 29.09 : '
                'presence est la table des Antraege (Urlaub, Krank, Schulung) et de leurs absences, des saisies datees, '
                'pas une table de sessions. Classee system, elle n aurait ete ni sauvegardee (k3) ni remise a zero (k4).'
 where tabelle = 'presence';

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : si la ligne n'existe pas, le
--  catalogue a changé de forme et la décision se serait perdue en silence.
-- ---------------------------------------------------------------------------
do $$
declare n int;
begin
  select count(*) into n from public.tabellen_klassen
   where tabelle = 'presence' and klasse = 'betrieb';
  if n <> 1 then
    raise exception 'presence devait passer en betrieb, % ligne(s) l ont fait', n;
  end if;
end $$;
