# Ce que « droits-fuites » masque, profil par profil (à valider avant la mise en prod, train 24)

Règle de fond : chacun voit ce dont il a besoin pour son travail, rien de plus. Le médical ne se lit que par
la Geschäftsführung, l'Administrator et la Verwaltung (et par la personne elle-même). Les montants de paie
ne se lisent que par la Geschäftsführung, l'Administrator et Lohn. (*) = vient d'un lot qui part au même train.

| Profil | Ce qu'il voyait | Ce qu'il verra | Ce qu'il garde |
|---|---|---|---|
| Geschäftsführung, Administrator, Verwaltung | tout | tout, sans changement | tout |
| Lohn | la Verwaltung entière, **pièces médicales comprises** (personne, type de visite, échéance) | la Verwaltung **sans aucune pièce médicale**. Pour « planifiable / payable ? », le serveur répond **oui ou non**, avec un motif court (manque, expiré, non contrôlé), sans type ni date | congés, EPI, coûts, formations, montants de paie, verrous de paie par chantier |
| Einsatzleiter | comme Lohn pour le médical ; la cloche « *tel type* expire dans 30 jours » ; dans la photo du mois Büro, les **euros par personne** (*) ; les anciens livres de paie archivés avec le brut (*) | plus de médical ; la cloche devient « Ein Nachweis läuft in N Tagen ab », sans type ; la photo Büro **sans euros par personne** ; les anciens livres avec montants fermés | la planification avec le oui/non ; les heures, le forfait et le total du mois ; toutes ses cloches ; les rappels des pièces **non** médicales |
| Teamleiter, QM | la Verwaltung entière, pièces médicales comprises ; les rappels de pièces médicales ; les anciens livres avec montants (*) | plus de médical ni de rappel médical ; les livres avec montants fermés | tout le reste de la Verwaltung, la liste « nicht planbar » (Teamleiter, par le oui/non), les rappels non médicaux |
| Fuhrpark, Kraftstoff, Fahrgemeinschaft, LN-Management, Material, Projektmanager, Statistik, Unterkunft | une Verwaltung allégée qui ne cachait que le **fichier** d'une pièce médicale : la personne, le type et l'échéance restaient visibles | **plus aucune pièce médicale** | tout le reste, sans changement |
| Mitarbeiter (salarié) | en lisant directement : les heures, confirmations, absences de semaine, disponibilités et qualifications de **tous** les collègues ; tous les logements, leurs coûts et les séjours de tous (*) ; les consignes de **tous** les chantiers (*) ; les contacts de tout collègue croisé un jour | **seulement ses propres lignes** ; les logements où il a un séjour, et ses séjours (*) ; les consignes des chantiers où il travaille (*) ; les contacts des collègues planifiés avec lui, semaine passée à semaine prochaine | tous ses écrans (plan, heures, confirmation, logement, consignes, cloches) ; il écrit comme avant |
| Sakra (salarié chef de Schicht) | comme le salarié | en plus de ses lignes : les heures et confirmations **de sa Schicht** seulement | son écran de Schicht entier |

Gestes resserrés (rien n'est masqué à l'écran) :
- un salarié ne retire plus les cloches du bureau, seulement les siennes ; il n'écrit à un collègue que pour
  un échange de Schicht ou un covoiturage, et c'est le serveur qui rédige le texte (*) ;
- quand deux personnes du bureau reçoivent la même cloche, l'ouvrir ne l'efface plus chez l'autre (*) ;
- l'historique d'une pièce médicale ne se montre qu'aux profils médicaux et à la personne ;
- un second compte posé sur la fiche d'un salarié déjà prise ne reçoit plus son identité. La sortie d'un
  salarié ne désactive plus que les comptes salariés, jamais un compte du bureau (*).

**Aucun écran ni aucune fonction ne disparaît.** Chaque écran lit sa part, et les parcours (salarié, confirmation,
planification, paie, Verwaltung) sont joués par les bancs b1 à b4 : ils sont verts sur l'ensemble fusionné.
Deux nuances : hors ligne, un profil non médical voit « Prüfung nicht möglich » pour la planification et ne
déclare personne planifiable tant que le serveur n'a pas répondu ; deux homonymes sans identifiant partagent
encore une même ligne de confirmation (limite connue, lot à part).
