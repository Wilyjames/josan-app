export default {
  id: "kraftstoff",
  rolle: "kraftstoff",
  ic: "⛽",
  titel: "Carburant",
  farbe: "#B06A22",
  mission: "Traitement des demandes de carburant, contrôle des justificatifs et affectation des coûts aux chantiers.",
  intro: "Le profil carburant traite les demandes d'avance de carburant, contrôle les justificatifs correspondants et rattache les coûts aux chantiers. L'application calcule les distances et propose un montant ; la décision et le montant accordé relèvent du gestionnaire. L'accès au parc auto est en lecture seule, à l'exception des paramètres de consommation.",

  darf: [
    "Accepter ou refuser chaque **Demande**, en fixant le montant accordé.",
    "Consulter le trajet complet : départ, détours motivés, points d'arrivée, retour, véhicule déclaré.",
    "Paramétrer la **consommation** de référence (voiture et Bus) et par véhicule.",
    "Contrôler les **Reçus de carburant** : la lecture automatique propose un montant, la validation relève du gestionnaire.",
    "Tenir le compte de chaque collaborateur et activer la compensation (compensation).",
    "Rattacher un trajet à un chantier, ou le déclarer **Trajet particulier** pour répartition.",
    "Produire le rapport par jour, semaine ou mois.",
    "Échanger avec le collaborateur sur chaque transaction.",
    "Consulter l'ensemble du parc auto et le planning semaine (colonne « en voiture »).",
  ],
  darfNicht: [
    "Modifier le parc auto : véhicules, contrôle technique, affectations et protocoles relèvent du service parc auto.",
    "Planifier ou modifier une mission.",
    "Appliquer une retenue sur salaire : la compensation est transmise à la comptabilité paie, qui l'applique.",
    "Décider d'un budget de chantier ou d'une mesure d'économie.",
    "Bloquer un collaborateur en cas de justificatif manquant : seules des relances sont émises.",
  ],
  rolleNote: "Chaque transaction conserve deux montants : le **Proposition**, calculé à partir des distances et de la consommation, et le **Validé**, décidé par le gestionnaire. L'écart entre les deux est consultable par la direction générale, le chef d'équipe et le statisticien, accompagné du motif saisi.",

  cockpit: {
    bild: "kraftstoff__fuel",
    legende: "Écran **Poste de pilotage** : demandes et justificatifs.",
    txt: "L'écran comporte deux vues : **Poste de pilotage** (demandes et justificatifs) et **analyse** (tableau hebdomadaire). Les décisions se prennent dans la première.",
    reperes: [
      { x: 22, y: 8, titre: "Semaine", txt: "l'écran porte sur la semaine sélectionnée." },
      { x: 25, y: 15, titre: "Vues", txt: "**⛽ Poste de pilotage** pour le traitement, **📊 analyse** pour le tableau hebdomadaire." },
      { x: 40, y: 21, titre: "Justificatifs manquants", txt: "avances versées sans justificatif. Le lien conduit au compte concerné." },
      { x: 25, y: 27, titre: "Files de traitement", txt: "demandes, Reçus & comptes, affectation, remboursements, rapport. Les pastilles indiquent le nombre d'éléments en attente." },
      { x: 40, y: 45, titre: "Détail d'une demande", txt: "trajet point par point : ● départ, ○ détour motivé, ◉ arrivée, ↩ retour, avec le véhicule et la distance calculée." },
      { x: 82, y: 52, titre: "Montants et décision", txt: "montant proposé et montant accordé. **✓ Accepter** ou **✕ Refuser** ; le refus exige un motif." },
    ],
    apres: [
      "Nombre de demandes en attente de décision.",
      "Présence d'avances versées sans justificatif.",
      "Pièces jointes à consulter avant décision.",
      "Évolution du rapport hebdomadaire.",
    ],
  },

  navigation: [
    {
      grp: "Traitement", vues: [
        { label: "carburant", txt: "Poste de pilotage et analyse : demandes, justificatifs, affectations, remboursements, rapport." },
        { label: "messages", txt: "messages du thème **Carburant**." },
      ],
    },
    {
      grp: "parc auto (lecture seule)", vues: [
        { label: "véhicules", txt: "véhicules, consommation, état. Les paramètres de consommation voiture / Bus sont modifiables depuis cet écran." },
        { label: "voiture ↔ collaborateur · permis de conduire", txt: "affectations et validité des permis." },
        { label: "trajets je véhicule", txt: "trajets reconstitués à partir du plan et des demandes acceptées." },
        { label: "Contrôle & entretien · événements · ADAC · assurance", txt: "état du parc et dépenses associées." },
        { label: "coûts véhicules", txt: "taxes, assurances, leasing, réparations ; ces coûts sont transmis au statisticien." },
        { label: "Übergabe-Protokolle · boîte aux lettres du véhicule", txt: "protocoles et documents des véhicules." },
      ],
    },
    {
      grp: "Éléments communs", vues: [
        { label: "planning semaine", txt: "lecture seule, restreinte au récapitulatif des missions « en voiture »." },
        { label: "vue des semaines · bilan semaine · mois & statistique", txt: "charge, heures et données mensuelles." },
        { label: "boîte chantiers", txt: "dossier d'un chantier, pour le rattachement d'un justificatif." },
        { label: "centre de données", txt: "reçus de carburant et demandes de carburant classés." },
        { label: "Mes tâches · Mon compte · Showroom", txt: "tâches, informations personnelles, fil de l'exploitation." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Traitement des demandes", txt: "**Carburant → ⛽ Demandes**. Chaque demande présente le trajet et un montant proposé. Les pièces jointes signalées comme à consulter avant décision doivent être ouvertes." },
    { h: "08:30", titre: "Contrôle des justificatifs", txt: "**🧾 reçus & Comptes**. La lecture automatique propose un montant, à vérifier sur l'image. Une correction ne porte que sur l'écart." },
    { h: "10:00", titre: "Relance des justificatifs manquants", txt: "Le bandeau signale les avances versées sans justificatif. Des relances automatiques sont émises à 3, 7 et 14 jours ; une relance individuelle reste possible." },
    { h: "12:00", titre: "Examen des demandes atypiques", txt: "Détour important, trajet particulier sans lien avec un chantier, véhicule déclaré incohérent. La discussion sur la transaction permet d'obtenir les précisions nécessaires." },
    { h: "14:00", titre: "Affectation des coûts", txt: "**🛠 Affectation** : chaque justificatif est rattaché à un chantier ou déclaré trajet particulier. Un coût non affecté fausse la rentabilité des chantiers." },
    { h: "15:00", titre: "Comptes et compensations", txt: "**↩ Remboursements** : soldes des collaborateurs et activation des compensations. Le collaborateur est informé avant l'établissement de la fiche de paie." },
    { h: "Fin de journée", titre: "Rapport", txt: "**Σ Rapport** : jour, semaine ou mois, avec distinction entre coûts de chantier et trajets particuliers." },
  ],

  bereiche: [
    {
      id: "anfragen", titel: "demandes",
      bild: "kraftstoff__fuel__voll",
      legende: "Chaque demande présente le trajet, le véhicule et la distance calculée.",
      sehen: "Demandes classées par état. Pour chacune : demandeur, date de dépôt, motif en cas de cas particulier, trajet point par point (● départ, ○ détour avec sa raison, ◉ arrivée, ↩ retour), véhicule, distance calculée, pièces jointes, montant proposé et montant accordé.",
      tun: [
        "**✓ Accepter** : accepter en fixant le montant. Une note est demandée.",
        "**✕ Refuser** : refuser, avec motif obligatoire transmis au demandeur.",
        "Ouvrir les pièces jointes signalées comme à consulter avant décision.",
        "Corriger le montant proposé.",
        "Ouvrir la discussion avec le collaborateur sur la transaction.",
      ],
      status: [
        ["[chip:bleu]EINGEREICHT[/chip]", "en attente de décision."],
        ["[chip:ambre]BELEG ERHALTEN[/chip]", "acceptée, justificatif reçu, en attente de contrôle."],
        ["[chip:vert]CLÔTURÉ[/chip]", "acceptée, justifiée, clôturée."],
        ["[chip:rouge]ABGELEHNT[/chip]", "refusée ; le motif a été transmis."],
        ["⭐ **Cas particulier**", "trajet hors mission : transport de matériel, approvisionnement, course particulière."],
      ],
      danach: [
        "L'acceptation crée une transaction et met à jour le tableau carburant du chantier avec les points réels et les détours accordés.",
        "Les coûts et la rentabilité du chantier sont recalculés.",
        "La décision est transmise au demandeur, avec le motif en cas de refus.",
        "L'écart entre montant proposé et montant accordé reste consultable par la direction.",
      ],
      att: "Un détour sans motif ne doit pas être accepté : le motif justifie la distance retenue lors des contrôles ultérieurs.",
    },
    {
      id: "belege", titel: "Reçus & comptes",
      bild: "kraftstoff__fuel",
      legende: "La lecture automatique propose un montant ; elle ne l'applique pas.",
      sehen: "Justificatifs déposés par les collaborateurs, avec l'image, le montant lu automatiquement, le montant retenu et le solde de chaque compte.",
      tun: [
        "Valider ou corriger le montant lu.",
        "Rejeter un justificatif illisible.",
        "Consulter le solde d'un collaborateur.",
        "Activer la compensation sur la demande suivante.",
      ],
      status: [
        ["Justificatif inférieur à l'avance", "la différence est portée au compte du collaborateur."],
        ["Justificatif supérieur à l'avance", "aucune dette ni crédit n'est enregistré."],
        ["Correction du montant", "seul l'écart avec le montant précédemment enregistré est appliqué."],
      ],
      danach: [
        "Le collaborateur est informé de toute différence avant l'établissement de la fiche de paie.",
        "Le justificatif est classé au centre de données et rattaché à la transaction et au chantier.",
        "Une compensation activée réduit automatiquement la demande suivante.",
      ],
      att: "Un justificatif manquant donne lieu à des relances, non à un blocage. Les relances automatiques sont émises à 3, 7 et 14 jours.",
    },
    {
      id: "zuordnung", titel: "affectation",
      bild: "kraftstoff__fuel",
      legende: "Rattachement des coûts aux chantiers.",
      sehen: "Transactions en attente d'affectation, avec la mission d'origine lorsqu'elle existe, et les chantiers candidats.",
      tun: [
        "Rattacher automatiquement à partir de la mission du collaborateur.",
        "Rattacher manuellement ; l'affectation porte l'auteur et la date.",
        "Couvrir plusieurs chantiers par un période de prestation ou une numéro A.",
        "Détacher un coût : il quitte le dossier et les coûts du chantier.",
        "Déclarer une **Trajet particulier** pour répartition forfaitaire.",
      ],
      danach: [
        "Le coût apparaît dans le boîte chantiers et dans la rentabilité du chantier.",
        "Une réaffectation remplace la précédente ; aucun double comptage n'est possible.",
        "Les trajets particuliers sont répartis sur les chantiers selon la règle de forfaitisation.",
      ],
    },
    {
      id: "auswertung", titel: "analyse",
      bild: "kraftstoff__fuel",
      legende: "Tableau hebdomadaire, actualisé à partir des demandes acceptées.",
      sehen: "Récapitulatif hebdomadaire des trajets et des coûts, avec les points de départ et d'arrivée réels et les détours accordés.",
      tun: [
        "Comparer les semaines.",
        "Identifier un chantier dont la consommation augmente.",
        "Distinguer coûts de chantier et trajets particuliers.",
      ],
      danach: [
        "Ce tableau alimente le rapport et les données transmises au statisticien.",
      ],
    },
    {
      id: "bericht", titel: "rapport",
      bild: "kraftstoff__fuel",
      legende: "Rapport par jour, semaine ou mois.",
      sehen: "Totaux par période, répartis entre coûts liés à un chantier et trajets particuliers, avec l'écart entre montants proposés et montants accordés.",
      tun: [
        "Sélectionner la période.",
        "Exporter les données.",
        "Documenter les écarts constatés.",
      ],
      danach: [
        "Le rapport est utilisé par le statisticien pour la rentabilité par chantier et par la direction générale pour le suivi des coûts.",
      ],
    },
    {
      id: "fzliste", titel: "véhicules",
      bild: "kraftstoff__fzliste__voll",
      legende: "Accès en lecture seule, à l'exception des paramètres de consommation.",
      sehen: "Propositions d'économie du parc, bloc **réglages — Consommation (Voiture & Bus)**, puis chaque véhicule avec son état, son échéance du contrôle technique, sa consommation et son conducteur.",
      tun: [
        "Paramétrer la consommation de référence voiture et Bus (valeurs par défaut : 8 et 12 l/100 km).",
        "Vérifier la consommation propre d'un véhicule, qui prévaut sur le paramètre global.",
        "Contrôler la cohérence d'une demande avec le véhicule déclaré.",
      ],
      danach: [
        "La consommation retenue s'applique au calcul des demandes suivantes.",
        "Une valeur propre au véhicule prévaut sur la valeur globale.",
      ],
    },
    {
      id: "fzkosten", titel: "coûts véhicules",
      bild: "kraftstoff__fzkosten__voll",
      legende: "Taxes, assurances, leasing et réparations, en lecture seule.",
      sehen: "Total et répartition par nature (Kfz-Steuer, assurance, Leasing, Reparatur), puis chaque ligne avec véhicule, description, date et montant.",
      tun: [
        "Évaluer le coût complet d'un véhicule au-delà du carburant.",
        "Rapprocher une réparation d'un événement.",
      ],
      danach: [
        "Ces coûts sont transmis au statisticien et consultables par l'administration.",
      ],
    },
    {
      id: "plan", titel: "planning semaine",
      bild: "kraftstoff__plan__voll",
      legende: "Lecture seule, restreinte au récapitulatif des missions « en voiture ».",
      sehen: "Semaine planifiée. Seule la colonne « en voiture » est modifiable depuis ce profil.",
      tun: [
        "Consulter les conducteurs, les chantiers et les jours concernés.",
        "Corriger la colonne « en voiture » si l'information est erronée.",
      ],
      att: "La planification n'est pas modifiable depuis ce profil. Toute erreur de mission est signalée à la direction des opérations.",
    },
  ],

  procedures: [
    {
      num: "K1", titre: "Traiter une demande de carburant",
      ziel: "Statuer sur une demande et documenter la décision.",
      voraussetzung: "Demande en état [chip:bleu]EINGEREICHT[/chip].",
      etapes: [
        { t: "Ouvrir **Carburant → ⛽ Demandes**.", d: "Les demandes sont classées par ordre de dépôt.", bild: "kraftstoff__fuel" },
        { t: "Examiner le trajet.", d: "● départ, ○ chaque détour avec sa raison, ◉ arrivées, ↩ retour. La distance est calculée à partir de ces points." },
        { t: "Ouvrir les pièces jointes.", d: "L'application signale les pièces conditionnant la décision." },
        { t: "Vérifier le véhicule déclaré.", d: "voiture ou Bus : la consommation retenue diffère. Un bus déclaré comme voiture conduit à un montant sous-évalué." },
        { t: "Statuer.", d: "**✓ Accepter** avec le montant retenu et une note, ou **✕ Refuser** avec un motif transmis au demandeur." },
      ],
      systemreaktion: [
        "Création d'une transaction portant les deux montants.",
        "Mise à jour du tableau carburant du chantier.",
        "Recalcul des coûts et de la rentabilité du chantier.",
        "Transmission de la décision au demandeur.",
      ],
      betroffen: [
        ["collaborateur", "notification ; la transaction attend son justificatif"],
        ["statistique", "coût carburant du chantier"],
        ["parc auto", "trajet visible dans « trajets je véhicule »"],
        ["direction générale, chef d'équipe", "écart entre montant proposé et montant accordé"],
      ],
      wichtig: "Un refus non motivé n'est pas exploitable par le demandeur et donne lieu à des échanges supplémentaires. Le motif doit indiquer la raison réelle.",
      ergebnis: "La demande quitte la file et passe en attente de justificatif ; le tableau hebdomadaire intègre le trajet.",
    },
    {
      num: "K2", titre: "Contrôler un reçu de carburant",
      ziel: "Vérifier la concordance entre l'avance versée et la dépense justifiée.",
      voraussetzung: "Transaction acceptée et justificatif déposé.",
      etapes: [
        { t: "Ouvrir **🧾 reçus & Comptes**.", d: "Le justificatif est affiché avec le montant lu automatiquement." },
        { t: "Comparer l'image et le montant proposé.", d: "La lecture automatique est indicative ; elle est sujette à erreur sur les tickets froissés, les séparateurs décimaux et les paiements multiples." },
        { t: "Valider ou corriger.", d: "Le montant retenu est celui saisi par le gestionnaire." },
      ],
      systemreaktion: [
        "Un justificatif inférieur à l'avance génère une dette au compte du collaborateur, qui en est informé.",
        "Un justificatif supérieur ne génère ni dette ni crédit.",
        "Une correction ultérieure ne porte que sur l'écart.",
        "Le justificatif est classé et rattaché.",
      ],
      betroffen: [
        ["collaborateur", "solde du compte, notification"],
        ["salaire", "uniquement si la compensation est activée"],
        ["centre de données", "classement du document"],
        ["statistique", "remplacement de l'estimation par le coût réel"],
      ],
      wichtig: "La lecture automatique doit être vérifiée sur l'image avant validation.",
      ergebnis: "La transaction passe en [chip:vert]CLÔTURÉ[/chip] et le justificatif manquant est retiré du bandeau.",
    },
    {
      num: "K3", titre: "Relancer un justificatif manquant",
      ziel: "Clôturer les transactions dont l'avance a été versée sans justificatif.",
      voraussetzung: "Signalement de justificatifs manquants dans le bandeau.",
      etapes: [
        { t: "Ouvrir le compte concerné depuis le bandeau.", d: "Le lien conduit à **reçus & Comptes**." },
        { t: "Vérifier l'ancienneté de la transaction.", d: "Des relances automatiques sont émises à 3, 7 et 14 jours." },
        { t: "Contacter le collaborateur sur la transaction.", d: "La discussion permet d'obtenir le justificatif rapidement." },
        { t: "Activer la compensation si nécessaire.", d: "La retenue s'appliquera à la demande suivante ; le collaborateur en est informé avant la paie." },
      ],
      systemreaktion: [
        "Les relances sont automatiques et n'entraînent aucun blocage.",
        "La compensation n'est appliquée qu'après activation.",
      ],
      betroffen: [
        ["collaborateur", "relance, puis compensation le cas échéant"],
        ["salaire", "application de la compensation activée"],
        ["statistique", "coût sans justificatif marqué comme provisoire"],
      ],
      wichtig: "L'absence de blocage est intentionnelle : un compte bloqué empêcherait le collaborateur de se rendre sur le chantier.",
      ergebnis: "Le bandeau ne signale plus de justificatif manquant et le rapport ne comporte plus de dépense non justifiée.",
    },
    {
      num: "K4", titre: "Paramétrer la consommation d'un véhicule",
      ziel: "Aligner le calcul automatique sur la consommation réelle.",
      voraussetzung: "Écart récurrent entre montant proposé et dépense réelle sur un même véhicule.",
      etapes: [
        { t: "Ouvrir **Véhicules**.", d: "Le bloc **réglages — Consommation (Voiture & Bus)** figure en haut de l'écran.", bild: "kraftstoff__fzliste" },
        { t: "Corriger la valeur globale ou celle du véhicule.", d: "Un champ vide reprend la valeur par défaut (voiture 8, Bus 12 l/100 km). Une valeur propre au véhicule prévaut." },
        { t: "Enregistrer.", d: "Les demandes suivantes utilisent la nouvelle valeur." },
      ],
      systemreaktion: [
        "Le montant proposé des demandes suivantes est recalculé.",
        "Les demandes déjà acceptées ne sont pas modifiées.",
      ],
      betroffen: [
        ["collaborateur", "estimation affichée lors de la saisie d'une demande"],
        ["statistique", "coûts prévisionnels du chantier"],
      ],
      ergebnis: "L'écart entre montant proposé et dépense réelle diminue sur les semaines suivantes.",
    },
    {
      num: "K5", titre: "Rattacher un coût à un chantier",
      ziel: "Affecter chaque dépense au chantier concerné.",
      voraussetzung: "Justificatif validé, sans affectation ou avec une affectation erronée.",
      etapes: [
        { t: "Ouvrir **🛠 Affectation**.", d: "Les transactions non affectées figurent en tête." },
        { t: "Vérifier la mission d'origine.", d: "Lorsqu'elle existe, l'affectation est automatique." },
        { t: "Sélectionner le chantier manuellement le cas échéant.", d: "L'affectation porte l'auteur et la date." },
        { t: "Déclarer une **Trajet particulier** si aucun chantier ne peut être retenu.", d: "Le coût est alors réparti selon la règle définie." },
      ],
      systemreaktion: [
        "Le coût apparaît dans le boîte chantiers et dans la rentabilité du chantier.",
        "Une réaffectation remplace la précédente.",
        "Un détachement retire le coût des deux emplacements.",
      ],
      betroffen: [
        ["statisticien", "coûts directs du chantier, marge"],
        ["Gestion des LN", "dossier du chantier"],
        ["direction générale", "coûts carburant par jour et par chantier"],
      ],
      wichtig: "Un coût laissé sans affectation figure dans la file « non affecté » du statisticien et améliore artificiellement la rentabilité affichée des chantiers.",
      ergebnis: "La file d'affectation est vide et le coût apparaît sur le chantier dans le boîte chantiers.",
    },
  ],

  hintergrund: [
    {
      titre: "Acceptation d'une demande",
      txt: "L'acceptation produit des effets dans quatre modules.",
      chaine: [
        { t: "Demande acceptée" }, { t: "Transaction", s: "créée" }, { t: "Tableau chantier", s: "trajets réels" },
        { t: "Coûts", s: "mise à jour" }, { t: "statistique", s: "rentabilité" }, { t: "collaborateur", s: "notification" },
      ],
      geprueft: [
        "conservation du montant proposé et du montant accordé",
        "unicité de chaque reçu de carburant dans les calculs",
        "répartition des trajets non rattachables",
      ],
    },
    {
      titre: "Justificatif inférieur au montant versé",
      txt: "L'écart est enregistré, notifié, puis retenu si la compensation est activée.",
      chaine: [
        { t: "reçu < versé" }, { t: "Dette", s: "compte du MA" }, { t: "Notification", s: "avant la paie" },
        { t: "compensation", s: "si activée" }, { t: "Demande suivante", s: "montant réduit" }, { t: "salaire", s: "application" },
      ],
      geprueft: ["une correction ne porte que sur l'écart", "la notification précède l'impact sur la paie"],
    },
    {
      titre: "Annulation d'une mission après acceptation d'une demande",
      txt: "Le trajet devient sans objet. La demande est signalée, sans suppression automatique.",
      chaine: [
        { t: "mission storniert" }, { t: "Demande", s: "sans objet" }, { t: "File", s: "signalement" },
        { t: "Décision", s: "annulation ou maintien" }, { t: "Coûts", s: "mise à jour" },
      ],
      geprueft: ["signalement des demandes ouvertes sur une mission annulée", "absence de coût rattaché à un jour annulé sans décision"],
    },
  ],

  zusammen: [
    ["**Collaborateur**", "dépôt des demandes et des justificatifs, discussion sur chaque transaction."],
    ["**Direction des opérations**", "désignation des conducteurs. La planification n'est pas modifiable depuis ce profil."],
    ["**Parc auto**", "gestion des véhicules. Seuls les paramètres de consommation relèvent du profil carburant."],
    ["**Gestion des LN**", "traite également des reçus de carburant ; une coordination évite le double traitement."],
    ["**Comptabilité paie**", "applique les compensations activées."],
    ["**Statisticien**", "les affectations déterminent les coûts carburant par chantier ; les trajets particuliers sont réparties."],
    ["**Direction générale, Chef d'équipe**", "consultation des écarts entre montant proposé et montant accordé."],
  ],

  voisins: [
    { ic: "👷", titre: "collaborateur", txt: "constitution des demandes", href: "mitarbeiter.html" },
    { ic: "🚐", titre: "parc auto", txt: "gestion du parc", href: "fuhrpark.html" },
    { ic: "📊", titre: "statisticien", txt: "exploitation des affectations", href: "statistiker.html" },
    { ic: "💶", titre: "comptabilité paie", txt: "application des compensations", href: "lohn.html" },
  ],

  notifs: {
    empfangen: [
      ["Nouvelle demande", "décision attendue."],
      ["reçu de carburant déposé", "contrôle attendu."],
      ["Message sur une transaction", "réponse attendue."],
      ["Justificatif manquant depuis 3, 7 ou 14 jours", "avance versée sans justificatif."],
      ["mission annulée avec demande ouverte", "décision sur le maintien du trajet."],
      ["Tâche assignée", "par le chef d'équipe ou la direction générale."],
    ],
    ausgeloest: [
      ["Acceptation d'une demande", "le collaborateur, avec le montant accordé"],
      ["Refus d'une demande", "le collaborateur, avec le motif"],
      ["Correction d'un montant de justificatif", "le collaborateur"],
      ["Activation d'une compensation", "le collaborateur, avant la fiche de paie"],
      ["Rattachement d'un coût", "le statisticien"],
    ],
  },

  fehler: [
    {
      titre: "Montant proposé systématiquement inférieur à la dépense",
      erkennen: "Les justificatifs dépassent régulièrement le montant proposé sur un même véhicule.",
      loesen: "La consommation de référence est inexacte. La corriger dans **Véhicules** ; la valeur propre au véhicule prévaut sur le paramètre global.",
      danach: "Les demandes suivantes proposent un montant conforme et cessent de générer des dettes.",
    },
    {
      titre: "Montant apparemment comptabilisé deux fois",
      erkennen: "Le solde d'un collaborateur semble débité deux fois pour un même justificatif.",
      loesen: "Une correction ne porte que sur l'écart. Une double comptabilisation provient d'une autre cause : deux transactions distinctes pour un même plein, ou un justificatif traité également par le Gestion des LN. Comparer les entrées dans le centre de données.",
      danach: "Le détachement du doublon retire le coût du compte et du chantier.",
    },
    {
      titre: "Dépense non rattachée à un chantier",
      erkennen: "La file d'affectation ne se vide pas et la rentabilité d'un chantier paraît surévaluée.",
      loesen: "Ouvrir **🛠 Affectation** et rattacher le coût, ou le déclarer **Trajet particulier**.",
      danach: "Le coût rejoint le chantier ou la répartition forfaitaire et sort de la file « non affecté ».",
    },
    {
      titre: "Contestation d'un refus",
      erkennen: "Un message est reçu sur la transaction, avec des éléments absents de la demande initiale.",
      loesen: "Répondre sur la transaction. Une nouvelle demande motivée peut être déposée et acceptée.",
      danach: "L'échange reste rattaché à la transaction et documente la décision finale.",
    },
    {
      titre: "Demande portant sur une mission annulée",
      erkennen: "Le trajet ne correspond à aucun jour travaillé.",
      loesen: "Vérifier le statut de la mission dans le **Planning semaine** (lecture seule). Une mission annulée rend le trajet sans objet, sauf départ déjà effectué. Statuer et documenter.",
      danach: "Le coût suit la décision et le chantier annulé ne porte pas de dépense injustifiée.",
    },
  ],

  checkliste: {
    morgens: [
      "Traiter la file **⛽ Demandes**.",
      "Contrôler les **🧾 reçus** reçus.",
      "Vérifier le bandeau des justificatifs manquants.",
      "Répondre aux messages reçus sur les transactions.",
    ],
    abends: [
      "Vider la file **🛠 Affectation**.",
      "Vérifier les soldes et les compensations à activer.",
      "Consulter le **Σ Rapport** du jour.",
      "Vérifier que chaque refus porte un motif.",
    ],
  },

  quickref: [
    ["Accepter une demande", "carburant → ⛽ demandes → ✓ accepter", "le montant retenu est saisi par le gestionnaire"],
    ["Refuser une demande", "✕ refuser", "motif obligatoire"],
    ["Consulter un trajet", "détail de la demande : ● ○ ◉ ↩", "chaque détour porte sa raison"],
    ["Contrôler un justificatif", "🧾 Reçus & comptes", "vérification sur l'image"],
    ["Relancer un justificatif", "bandeau → compte concerné", "relances automatiques à 3, 7 et 14 jours"],
    ["Activer une compensation", "↩ remboursements", "notification préalable au collaborateur"],
    ["Rattacher un coût", "🛠 affectation", "auteur et date enregistrés"],
    ["Trajet sans chantier", "déclarer trajet particulier", "répartition forfaitaire"],
    ["Paramétrer la consommation", "véhicules → réglages", "la valeur du véhicule prévaut"],
    ["Produire le rapport", "Σ rapport", "distinction chantier / trajets particuliers"],
  ],

  faq: [
    ["Pourquoi deux montants sont-ils conservés ?", "Le calcul automatique ne tient compte que de la distance et de la consommation. Le montant accordé peut différer pour des raisons connues du gestionnaire. La conservation des deux valeurs permet de documenter l'écart."],
    ["Un compte peut-il être bloqué en cas de justificatifs manquants ?", "Non. Des relances sont émises à 3, 7 et 14 jours, et une compensation peut être activée sur la demande suivante. Aucun blocage opérationnel n'est appliqué."],
    ["Que devient un trajet non rattachable à un chantier ?", "Il est déclaré **Trajet particulier** et réparti selon la règle de forfaitisation. Il n'est pas supprimé."],
    ["La lecture automatique des tickets est-elle fiable ?", "Elle constitue une proposition. Sa fiabilité dépend de la qualité du ticket. La validation par le gestionnaire est obligatoire."],
    ["Le parc auto est-il modifiable depuis ce profil ?", "Non. Seuls les paramètres de consommation, utilisés pour le calcul des demandes, sont modifiables."],
    ["Le Gestion des LN traite également des reçus de carburant : comment éviter les doublons ?", "Le Gestion des LN traite les justificatifs arrivant par le dossier de chantier. Une vérification dans le centre de données précède la comptabilisation."],
    ["Un collaborateur a dépensé plus que le montant accordé.", "Aucune dette ni crédit n'est enregistré. Une avance de frais relève d'une note de frais, hors du circuit carburant."],
  ],

  glossar: [
    ["**Demande**", "demande d'avance de carburant déposée par un collaborateur."],
    ["**Proposition**", "montant calculé à partir de la distance et de la consommation."],
    ["**Validé**", "montant accordé par le gestionnaire."],
    ["**Reçu de carburant**", "justificatif de la station-service."],
    ["**Compensation**", "compensation d'une dette sur la demande suivante."],
    ["**Trajet particulier**", "trajet hors mission, non rattachable à un chantier."],
    ["**Poste de pilotage**", "vue de traitement : demandes et justificatifs."],
    ["**analyse**", "tableau récapitulatif hebdomadaire."],
  ],

  veux: [
    { q: "Traiter une demande de carburant", ou: "§ 8 · procédure K1" },
    { q: "Contrôler un reçu de carburant", ou: "§ 8 · procédure K2" },
    { q: "Relancer un justificatif manquant", ou: "§ 8 · procédure K3" },
    { q: "Paramétrer une consommation", ou: "§ 8 · procédure K4" },
    { q: "Rattacher un coût à un chantier", ou: "§ 8 · procédure K5" },
    { q: "Activer une compensation", ou: "§ 7 · Reçus & comptes" },
    { q: "Produire le rapport mensuel", ou: "§ 7 · rapport" },
    { q: "Comprendre un écart de montant", ou: "§ 12 · erreurs fréquentes" },
    { q: "Consulter les conducteurs de la semaine", ou: "§ 7 · planning semaine" },
  ],

  quickstart: {
    intro: "Trois files structurent la fonction : **demandes**, **justificatifs**, **affectations**.",
    bereiche: [
      ["**⛽ Demandes**", "décision et montant accordé"],
      ["**🧾 reçus & Comptes**", "contrôle des justificatifs et soldes"],
      ["**🛠 Affectation**", "rattachement des coûts aux chantiers"],
      ["**↩ Remboursements**", "compensations à activer"],
      ["**Σ Rapport**", "rapport par période"],
      ["**Véhicules**", "consommation de référence et état du parc"],
    ],
    morgens: [
      "Traiter toutes les demandes en attente.",
      "Ouvrir les pièces jointes signalées avant décision.",
      "Contrôler les justificatifs reçus.",
      "Vérifier le bandeau des justificatifs manquants.",
      "Répondre aux messages reçus sur les transactions.",
    ],
    endeTitel: "En fin de journée",
    ende: [
      "Vider la file d'affectation.",
      "Vérifier les soldes et les compensations.",
      "Consulter le rapport du jour.",
      "Vérifier la présence d'un motif sur chaque refus.",
    ],
    regeln: [
      "Le montant accordé est décidé par le gestionnaire et documenté.",
      "Un détour non motivé n'est pas accepté.",
      "La lecture automatique est vérifiée sur l'image.",
      "Une correction ne porte que sur l'écart.",
      "Un coût sans affectation est rattaché ou déclaré trajet particulier.",
    ],
    wenn: [
      ["Montant proposé trop bas", "corriger la consommation du véhicule"],
      ["Justificatif non déposé", "relances automatiques, puis compensation"],
      ["Coût absent des chantiers", "affectation non réalisée : file affectation"],
      ["Montant comptabilisé deux fois", "vérifier un doublon dans le centre de données"],
      ["Demande sur une mission annulée", "vérifier le statut, statuer et documenter"],
      ["Contestation d'un refus", "répondre sur la transaction"],
    ],
  },
};
