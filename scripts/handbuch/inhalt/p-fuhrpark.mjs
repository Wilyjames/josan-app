export default {
  id: "fuhrpark",
  rolle: "fuhrpark",
  ic: "🚐",
  titel: "Parc auto",
  farbe: "#5B3E7A",
  mission: "Gestion du parc : état des véhicules, documents, échéances de contrôle, affectations, incidents et coûts.",
  intro: "Le profil parc auto est distinct du profil carburant. Il couvre les véhicules : état, documents, échéances de contrôle technique, affectations aux collaborateur, protocoles de remise, incidents et coûts. Deux conditions bloquantes en dépendent : un contrôle technique expiré interdit toute affectation, et un permis absent interdit toute prise en charge de véhicule, y compris par QR.",

  darf: [
    "Tenir la **liste des véhicules** : état, consommation, notes, ajout et suppression.",
    "**Affecter** chaque voiture à un collaborateur, sur une période.",
    "Faire signer les **protocoles** de remise et de reprise — dans l'app ou sur papier scanné.",
    "Tenir la **base des permis** : sans permis valide, pas de reprise de véhicule.",
    "Suivre **Contrôle & entretien** avec les alertes J-60 / J-30.",
    "Enregistrer les **Événements** : pannes, accidents, entretiens, avec leur coût.",
    "Consulter les **Trajets je Véhicule**, reconstituées depuis le plan et les demandes de carburant.",
    "Tenir l'**ADAC**, les **assurances** et les **Coûts véhicules** (taxe, leasing, réparations).",
    "Mettre la liste des véhicules en **leasing** à disposition de l'administration et du statisticien.",
  ],
  darfNicht: [
    "Fixer un montant de carburant ou traiter une demande — c'est le profil carburant.",
    "Planifier une mission : le planning semaine est accessible en lecture seule.",
    "Décider des coûts de personnel ou de la rentabilité d'un chantier.",
    "Affecter un véhicule dont le **contrôle technique est expiré**, ou à quelqu'un **sans permis valide** — l'app refuse.",
  ],
  rolleNote: "Le gestionnaire carburant dispose d'un accès en lecture seule à l'ensemble du parc, nécessaire à l'appréciation des demandes de carburant. Les modifications relèvent du seul profil parc auto, à l'exception des paramètres de consommation.",

  cockpit: {
    bild: "fuhrpark__fzliste",
    legende: "Écran **Véhicules** : composition du parc et propositions d'économie.",
    txt: "L'écran présente d'abord les propositions d'économie calculées à partir des données du parc, puis la liste des véhicules avec leurs caractéristiques principales.",
    reperes: [
      { x: 30, y: 12, titre: "Ce que le parc coûte pour rien", txt: "calculées à partir des données du parc : véhicule non utilisé, contrat de leasing sans kilomètres parcourus. Aucune décision n'est prise automatiquement." },
      { x: 25, y: 34, titre: "Consommation de référence", txt: "valeurs voiture et Bus utilisées par le calcul des demandes de carburant. Une valeur propre au véhicule prévaut." },
      { x: 25, y: 52, titre: "Ligne véhicule", txt: "immatriculation, modèle, état, échéance du contrôle technique, consommation, conducteur affecté et date de début d'affectation." },
      { x: 78, y: 52, titre: "Actions", txt: "modification et suppression, sur la ligne du véhicule." },
    ],
    apres: [
      "Véhicules en état `WERKSTATT`, indisponibles pour la planification.",
      "Échéances contrôle technique inférieures à 30 jours.",
      "Véhicules utilisés sans conducteur affecté.",
      "Propositions d'économie en attente de décision.",
    ],
  },

  navigation: [
    {
      grp: "Le parc", vues: [
        { label: "véhicules", txt: "les véhicules, leur état, leur contrôle technique, leur consommation, leur conducteur — et les propositions d'économie." },
        { label: "voiture ↔ collaborateur", txt: "l'affectation d'une voiture à une personne, sur une période, avec la base des permis." },
        { label: "Übergabe-Protokolle", txt: "remise et reprise : protocole signé dans l'application ou document papier numérisé. Un QR par véhicule permet la prise en charge sans intervention du gestionnaire." },
        { label: "boîte aux lettres du véhicule", txt: "tous les documents d'un véhicule au même endroit : carte grise, assurance, contrôle technique, factures, protocoles." },
        { label: "permis de conduire", txt: "la base des permis : numéro, catégorie, validité. Sans permis, pas de reprise." },
      ],
    },
    {
      grp: "Sécurité et incidents", vues: [
        { label: "Contrôle & entretien", txt: "les échéances, avec rappel à 60 puis 30 jours, et l'historique des entretiens." },
        { label: "événements", txt: "pannes, accidents, entretiens, contrôles — avec leur coût." },
        { label: "ADAC", txt: "quels véhicules sont couverts, jusqu'à quand, et la carte dans le Boîte." },
        { label: "assurance", txt: "numéros de contrat, périodes et cotisations par véhicule." },
      ],
    },
    {
      grp: "Usage et coûts", vues: [
        { label: "trajets je véhicule", txt: "les trajets reconstitués : plan d'engagement (« en voiture ») + demandes de carburant acceptées." },
        { label: "coûts véhicules", txt: "taxe, assurance, leasing, réparations — ces coûts remontent au statisticien et sont visibles par l'administration." },
      ],
    },
    {
      grp: "Éléments communs", vues: [
        { label: "planning semaine · vue des semaines · bilan semaine · mois", txt: "le plan en lecture : qui roule, où, quel jour." },
        { label: "covoiturage", txt: "les covoiturages — ils réduisent le nombre de véhicules nécessaires." },
        { label: "boîte chantiers · centre de données", txt: "les dossiers de chantier et les pièces classées." },
        { label: "Mes tâches · Mon compte · Showroom", txt: "tâches, informations personnelles, fil de l'exploitation." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:30", titre: "Regarder les échéances", txt: "**Contrôle & entretien** : orange à 60 jours, rouge à 30 ou dépassé. Un contrôle technique qui expire pendant la semaine bloque un véhicule au pire moment." },
    { h: "08:00", titre: "Vérifier la disponibilité", txt: "**Véhicules** : ce qui est en `WERKSTATT` ne roulera pas. La direction des opérations planifie sur cette information." },
    { h: "09:00", titre: "Traiter les incidents", txt: "**Événements** : enregistrement d'une panne signalée ou d'un dommage constaté, avec son coût dès qu'il est connu." },
    { h: "10:30", titre: "Les affectations", txt: "**Voiture ↔ Collaborateur** : une nouvelle affectation, un changement de conducteur. Les deux personnes sont prévenues." },
    { h: "13:00", titre: "Les protocoles", txt: "**Übergabe-Protokolle** : signature d'une remise ou dépôt d'un protocole papier numérisé. Le QR du véhicule permet également la prise en charge sans intervention du gestionnaire." },
    { h: "15:00", titre: "Les permis", txt: "**Permis de conduire** : chaque nouveau collaborateur doit y figurer avant de pouvoir conduire. Une base incomplète est un risque juridique." },
    { h: "16:00", titre: "Les coûts", txt: "**Coûts véhicules** : saisir une facture d'atelier, une cotisation d'assurance, une échéance de leasing. Ces chiffres deviennent la rentabilité de demain." },
  ],

  bereiche: [
    {
      id: "fzliste", titel: "véhicules — le parc en une page",
      bild: "fuhrpark__fzliste__voll",
      legende: "Une ligne par véhicule : immatriculation, modèle, état, échéance du contrôle technique, consommation, conducteur.",
      sehen: "Propositions d'économie issues des données du parc, paramètres de consommation voiture / Bus, puis liste des véhicules.",
      tun: [
        "**＋ Véhicule ajouter** — créer une fiche véhicule.",
        "**✎ Modifier** — état, consommation propre, note (par exemple la raison d'un passage à l'atelier).",
        "**🗑 Supprimer** — retirer un véhicule du parc.",
        "Régler la consommation de référence voiture et Bus.",
      ],
      status: [
        ["[chip:vert]DISPONIBLE[/chip]", "utilisable, affectable, planifiable."],
        ["[chip:ambre]WERKSTATT[/chip]", "à l'atelier : la direction des opérations ne doit pas compter dessus."],
        ["[chip:rouge]contrôle technique DANS 21 JOURS[/chip]", "orange sous 60 jours, rouge sous 30 ou dépassé."],
        ["**⛽ 7,5 l/100 km**", "une valeur propre au véhicule ; sinon, la valeur globale « (réglage) »."],
      ],
      danach: [
        "La disponibilité et le contrôle technique sont lus par la direction des opérations et par le gestionnaire carburant.",
        "La consommation change le montant proposé de toutes les demandes de carburant suivantes.",
        "Un véhicule non utilisé mais payé apparaît en proposition d'économie, et remonte au statisticien.",
      ],
    },
    {
      id: "fzzuord", titel: "voiture ↔ collaborateur — qui conduit quoi",
      bild: "fuhrpark__fzzuord__voll",
      legende: "La base des permis conditionne les affectations.",
      sehen: "La **Base des permis** avec chaque collaborateur, son numéro, sa catégorie, sa validité, son statut et le véhicule affecté. En dessous, les affectations en cours.",
      tun: [
        "Saisir ou mettre à jour un permis (**✎**).",
        "Affecter un véhicule à un collaborateur sur une période.",
        "Retirer une affectation.",
      ],
      status: [
        ["[chip:rouge]PERMIS DE CONDUIRE FEHLT[/chip]", "aucune reprise de véhicule possible, **même par QR**."],
        ["[chip:vert]valide bis …[/chip]", "permis en règle."],
      ],
      danach: [
        "Le **nouveau** conducteur est notifié : il devient responsable de l'état, du carburant et du protocole.",
        "L'**ancien** conducteur est prévenu qu'il ne l'est plus — c'est aussi important que la première notification.",
        "L'affectation apparaît dans le planning semaine et dans « trajets je véhicule ».",
      ],
      att: "L'affectation est refusée lorsque le contrôle technique est expiré ou que le permis est absent. Ces conditions sont bloquantes.",
    },
    {
      id: "fzwartung", titel: "Contrôle & entretien — les échéances",
      bild: "fuhrpark__fzwartung__voll",
      legende: "Rappels à 60 et 30 jours. Un contrôle expiré interdit l'affectation.",
      sehen: "Les échéances proches en tête, puis tous les contrôle technique avec leur statut et le nombre de jours restants, et enfin l'historique des entretiens et contrôles.",
      tun: [
        "Consulter les échéances et planifier les rendez-vous.",
        "Enregistrer un entretien réalisé, avec son coût.",
      ],
      status: [
        ["[chip:vert]✓ IN ORDNUNG[/chip]", "plus de 60 jours."],
        ["[chip:ambre]≤ 60 jours[/chip]", "prise de rendez-vous à engager."],
        ["[chip:rouge]≤ 30 jours ou abgelaufen[/chip]", "le véhicule ne doit plus être affecté."],
      ],
      danach: [
        "Les alertes sont adressées au parc auto et à la direction, à 2 mois, 1 mois et 1 semaine de l'échéance.",
        "Un contrôle technique expiré verrouille l'affectation : la direction des opérations le verra au moment de planifier.",
      ],
    },
    {
      id: "fzereignis", titel: "événements — pannes, accidents, entretiens",
      bild: "fuhrpark__fzereignis__voll",
      legende: "Chaque événement porte son coût ; les réparations sont reprises dans les coûts véhicules.",
      sehen: "Le coût total des événements, un filtre par véhicule, puis chaque événement : type, véhicule, date, montant, description.",
      tun: [
        "**＋ Événement** — enregistrer une panne, un accident, un entretien, un contrôle.",
        "Modifier ou supprimer un événement.",
        "Filtrer par véhicule pour voir son historique complet.",
      ],
      status: [
        ["🛠 **Panne**", "immobilisation : passez aussi le véhicule en `WERKSTATT`."],
        ["💥 **Unfall**", "dommage — pensez à l'assurance."],
        ["🔧 **entretien**", "entretien programmé."],
        ["📋 **contrôle technique / HU**", "contrôle technique."],
      ],
      danach: [
        "Les réparations remontent **en plus** comme coûts véhicules dans la statistique.",
        "Un véhicule qui accumule les événements finit par apparaître dans les propositions d'économie.",
      ],
    },
    {
      id: "fzfahrten", titel: "trajets je véhicule — l'usage réel",
      bild: "fuhrpark__fzfahrten__voll",
      legende: "Reconstitution automatique à partir du plan et des demandes de carburant acceptées.",
      sehen: "Par période (jour, semaine, mois, tout) : le nombre de trajets, les kilomètres, le coût carburant. Puis, par véhicule, chaque trajet avec sa date, son conducteur, son itinéraire ou son objet, ses kilomètres, son montant et sa **source**.",
      tun: [
        "Changer la période.",
        "Comparer l'usage réel entre véhicules.",
        "Repérer un véhicule qui ne roule pas.",
      ],
      status: [
        ["🗓 **EINSATZPLAN**", "le trajet vient du plan : une mission « en voiture »."],
        ["⛽ **ANFRAGE**", "le trajet vient d'une demande de carburant acceptée, avec ses kilomètres et son montant."],
      ],
      danach: [
        "Ces chiffres alimentent les propositions d'économie et la répartition des coûts de véhicule par chantier chez le statisticien.",
      ],
    },
    {
      id: "fzprotokoll", titel: "Übergabe-Protokolle — la remise signée",
      bild: "fuhrpark__fzprotokoll",
      legende: "Signature sur téléphone ou dépôt du protocole papier numérisé. Le QR permet la prise en charge sans intervention du gestionnaire.",
      sehen: "Un bloc par véhicule, avec son détenteur actuel et trois actions.",
      tun: [
        "**📝 Protokoll unterschreiben** — kilomètres, état, signature.",
        "**📥 Papier-Protokoll hochladen** — le scan du document papier.",
        "**🖨 QR du véhicule** — imprimer le QR à coller dans le véhicule.",
      ],
      danach: [
        "Le protocole rejoint le **Boîte aux lettres du véhicule** du véhicule.",
        "Le QR permet au collaborateur d'effectuer la prise en charge, y compris hors des horaires du gestionnaire, sous réserve d'un permis valide.",
      ],
    },
    {
      id: "fzkosten", titel: "coûts véhicules — ce que le parc coûte vraiment",
      bild: "fuhrpark__fzkosten__voll",
      legende: "Taxes, assurances, leasing et réparations, transmis au statisticien.",
      sehen: "Le total et sa répartition par nature, puis chaque ligne : nature, véhicule, description, date, montant.",
      tun: [
        "**＋ Coûts véhicules** — saisir une dépense.",
        "Modifier ou supprimer une ligne.",
      ],
      danach: [
        "Ces coûts remontent au **Statisticien** — qui décide s'ils sont directs ou répartis sur tous les chantiers — et sont visibles par la **Administration**.",
        "La liste des véhicules en leasing est partagée avec l'administration et le statisticien.",
      ],
      att: "Une réparation saisie à la fois comme événement et comme ligne coûts véhicules est comptabilisée deux fois. L'événement porte le coût des incidents ; les lignes coûts véhicules couvrent les dépenses sans événement associé (taxe, leasing, assurance).",
    },
    {
      id: "fzpostfach", titel: "boîte aux lettres du véhicule — les papiers du véhicule",
      bild: "fuhrpark__fzpostfach",
      legende: "Un dossier documentaire par véhicule.",
      sehen: "Un bloc par véhicule avec le nombre de documents et un bouton pour ouvrir la boîte.",
      tun: ["Déposer un document, consulter, classer."],
      danach: ["Les documents sont classés dans le domaine **fahrzeug** du centre de données : visibles ici, pas ailleurs."],
    },
  ],

  procedures: [
    {
      num: "F1", titre: "Affecter un véhicule à un collaborateur",
      ziel: "Qu'une personne identifiée soit responsable d'un véhicule en règle.",
      voraussetzung: "Un véhicule [chip:vert]DISPONIBLE[/chip] avec un contrôle technique valide, et un permis saisi pour la personne.",
      etapes: [
        { t: "Vérifiez le permis.", d: "**Permis de conduire** : sans permis valide, l'app refusera — et le QR aussi.", bild: "fuhrpark__fzfuehrerschein" },
        { t: "Vérifiez le contrôle technique.", d: "**Contrôle & entretien** : un contrôle technique expiré interdit l'affectation." },
        { t: "Ouvrez **Voiture ↔ Collaborateur** et affectez.", d: "Choisissez la période.", bild: "fuhrpark__fzzuord" },
        { t: "Faites signer le protocole.", d: "**Übergabe-Protokolle → 📝 Protokoll unterschreiben** : kilomètres, état, signature. Ou laissez la personne le faire par QR." },
      ],
      systemreaktion: [
        "Le nouveau conducteur est notifié : état, carburant, protocole sont sous sa responsabilité.",
        "L'ancien conducteur est prévenu qu'il ne l'est plus.",
        "L'affectation apparaît dans le planning semaine et dans trajets je véhicule.",
      ],
      betroffen: [
        ["collaborateur", "responsabilité, notification, protocole"],
        ["direction des opérations", "elle peut désigner ce véhicule dans le plan"],
        ["carburant", "les demandes sur ce véhicule utilisent sa consommation"],
      ],
      wichtig: "L'absence de permis est bloquante, y compris pour une prise en charge par QR.",
      ergebnis: "Le véhicule porte le nom de son conducteur dans la véhicules, et le protocole est dans le boîte aux lettres du véhicule.",
    },
    {
      num: "F2", titre: "Traiter une panne",
      ziel: "Retirer le véhicule de la circulation, chiffrer, et prévenir ceux qui comptaient dessus.",
      voraussetzung: "Signalement par un collaborateur, par l'atelier ou constat direct.",
      etapes: [
        { t: "Passez le véhicule en `WERKSTATT`.", d: "**Véhicules → ✎ Modifier**, avec une note explicite (« Getriebeschaden — atelier Rodgau, Teil bestellt »).", bild: "fuhrpark__fzliste" },
        { t: "Enregistrez l'**Événement**.", d: "Type Panne, date, description et coût dès qu'il est connu.", bild: "fuhrpark__fzereignis" },
        { t: "Prévenez la direction des opérations.", d: "Elle lit l'état du véhicule, mais un message évite qu'elle ne le découvre le matin du chantier." },
        { t: "Réaffectez si nécessaire.", d: "Le conducteur doit savoir quel véhicule prendre — ou qu'il n'y en a pas." },
      ],
      systemreaktion: [
        "Le véhicule n'est plus proposé comme disponible.",
        "Le coût de réparation remonte comme coûts véhicules dans la statistique.",
      ],
      betroffen: [
        ["direction des opérations", "planification de la semaine"],
        ["carburant", "les trajets prévus sur ce véhicule"],
        ["statisticien", "coût de réparation"],
        ["covoiturage", "un véhicule en moins peut rendre un covoiturage nécessaire"],
      ],
      ergebnis: "Le véhicule est en `WERKSTATT` avec sa note, l'événement porte son coût, et personne ne compte plus dessus.",
    },
    {
      num: "F3", titre: "Anticiper un contrôle technique",
      ziel: "Qu'aucun véhicule ne se retrouve immobilisé pour une échéance connue depuis des mois.",
      voraussetzung: "Une alerte à 60 ou 30 jours.",
      etapes: [
        { t: "Ouvrez **Contrôle & entretien**.", d: "Les véhicules concernés sont en tête, avec le nombre de jours restants.", bild: "fuhrpark__fzwartung" },
        { t: "Prise de rendez-vous.", d: "Enregistrer le rendez-vous comme **Événement** de type contrôle technique / HU afin d’en conserver la trace." },
        { t: "Prévenez si le véhicule sera indisponible.", d: "Une journée d'atelier au milieu d'une semaine chargée doit être connue de la direction des opérations." },
        { t: "Après le contrôle, mettez la date à jour.", d: "**Véhicules → ✎ Modifier** : la nouvelle échéance éteint l'alerte." },
      ],
      systemreaktion: [
        "Les rappels sont émis à 2 mois, 1 mois et 1 semaine, à destination du parc auto et de la direction.",
        "Un contrôle technique dépassé verrouille l'affectation.",
      ],
      betroffen: [
        ["direction des opérations", "disponibilité du véhicule"],
        ["collaborateur", "il ne peut pas reprendre un véhicule non conforme"],
      ],
      ergebnis: "Le véhicule repasse en [chip:vert]✓ IN ORDNUNG[/chip] et sort de la liste des échéances.",
    },
    {
      num: "F4", titre: "Décider d'un véhicule qui coûte pour rien",
      ziel: "Transformer une proposition automatique en décision assumée.",
      voraussetzung: "Une ligne dans « Ce que le parc auto coûte inutilement ».",
      etapes: [
        { t: "Lisez la proposition.", d: "Par exemple : « 0 % genutzt, 4 900 €/mois → abziehen oder einer anderen chantier zuordnen ».", bild: "fuhrpark__fzliste" },
        { t: "Vérifiez dans **Trajets je Véhicule**.", d: "Le véhicule a-t-il vraiment zéro kilomètre sur la période ? Une immobilisation à l'atelier explique parfois tout." },
        { t: "Regardez les **Coûts véhicules** du véhicule.", d: "Leasing, assurance, taxe, réparations : le coût complet, pas seulement le loyer." },
        { t: "Décidez, et documentez.", d: "Rendre, réaffecter, ou garder avec une raison. Écrivez-la : le statisticien et la direction la liront." },
      ],
      systemreaktion: [
        "Rien n'est décidé automatiquement — la proposition attend un humain.",
        "La décision et ses effets se suivent ensuite chez le statisticien (Centre de décision).",
      ],
      betroffen: [
        ["statisticien", "coûts véhicule par chantier, rentabilité"],
        ["administration", "contrats de leasing"],
        ["direction générale", "arbitrage final"],
      ],
      ergebnis: "La proposition disparaît, ou porte une décision datée avec son auteur.",
    },
  ],

  hintergrund: [
    {
      titre: "Affectation d'un véhicule",
      txt: "L'affectation modifie la responsabilité de deux personnes ; les deux sont notifiées.",
      chaine: [
        { t: "affectation" }, { t: "Nouveau conducteur", s: "notifié, responsable" }, { t: "Ancien conducteur", s: "déchargé" },
        { t: "Protocole", s: "km, état, signature" }, { t: "planning semaine", s: "véhicule visible" }, { t: "trajets", s: "reconstitués" },
      ],
      geprueft: ["que le permis existe et est valide", "que le contrôle technique n'est pas expiré", "que l'ancien conducteur est prévenu"],
    },
    {
      titre: "Expiration d'un contrôle technique",
      txt: "L'échéance atteinte rend l'affectation impossible.",
      chaine: [
        { t: "J-60 / J-30", s: "alerte" }, { t: "Jour J", s: "contrôle technique dépassé" }, { t: "Affectation", s: "refusée" },
        { t: "direction des opérations", s: "ne peut plus planifier ce véhicule" }, { t: "covoiturage", s: "à revoir" },
      ],
      geprueft: ["que l'alerte part avant, pas après", "que le refus s'applique aussi à la reprise par QR"],
    },
    {
      titre: "Saisie d'un coût de véhicule",
      txt: "Le coût est transmis au statisticien et réparti sur les chantiers.",
      chaine: [
        { t: "coûts véhicules saisis" }, { t: "statisticien", s: "propose une règle" }, { t: "Répartition", s: "km, jours, missions…" },
        { t: "Rentabilité", s: "par chantier" }, { t: "Décision", s: "si le poids est excessif" },
      ],
      geprueft: ["qu'une réparation n'est pas comptée deux fois (événement + coûts véhicules)"],
    },
  ],

  zusammen: [
    ["**Direction des opérations**", "consulte le parc pour planifier et désigne le véhicule dans le plan. Toute indisponibilité doit lui être signalée."],
    ["**Carburant**", "dispose d'un accès en lecture à l'ensemble du parc et paramètre la consommation de référence."],
    ["**Collaborateur**", "il devient responsable d'un véhicule, signe le protocole, et signale les pannes depuis son téléphone."],
    ["**Administration**", "utilise la liste des véhicules en leasing et suit les coûts associés."],
    ["**Statisticien**", "les coûts véhicules et les kilomètres constituent la part « véhicule » de chaque chantier."],
  ],

  voisins: [
    { ic: "⛽", titre: "carburant", txt: "accès en lecture au parc", href: "kraftstoff.html" },
    { ic: "🧭", titre: "direction des opérations", txt: "planification à partir du parc", href: "einsatzleiter.html" },
    { ic: "📊", titre: "statisticien", txt: "exploitation des coûts transmis", href: "statistiker.html" },
    { ic: "👷", titre: "collaborateur", txt: "le conducteur et son protocole", href: "mitarbeiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**contrôle technique à 2 mois / 1 mois / 1 semaine**", "prise de rendez-vous à engager."],
      ["**Panne signalée**", "un collaborateur a déclaré un problème depuis son téléphone."],
      ["**Protocole signé par QR**", "une prise en charge a été effectuée par QR."],
      ["**Véhicule sans conducteur affecté**", "il roule, mais personne n'en est responsable."],
    ],
    ausgeloest: [
      ["Affectation d'un véhicule", "le nouveau **et** l'ancien conducteur"],
      ["Passage d'un véhicule en WERKSTATT", "la direction des opérations, via la disponibilité"],
      ["Enregistrement d'une réparation", "le statisticien (coûts véhicules)"],
      ["Mise à jour d'un contrôle technique", "l'alerte s'éteint chez tous"],
    ],
  },

  fehler: [
    {
      titre: "« L'app refuse d'affecter ce véhicule »",
      erkennen: "L'affectation ne se valide pas, un message parle du contrôle technique ou du permis.",
      loesen: "Deux causes, une seule à la fois : le **contrôle technique est expiré** (mettez-l'à jour après contrôle) ou le **permis manque** (saisissez-le dans permis de conduire). Le QR ne contourne ni l'un ni l'autre.",
      danach: "Une fois le verrou levé, l'affectation passe sans autre manipulation.",
    },
    {
      titre: "« Une réparation apparaît deux fois dans les coûts »",
      erkennen: "Le statisticien signale un doublon sur un véhicule.",
      loesen: "La dépense a été saisie comme **Événement** (avec son montant) **et** comme ligne **Coûts véhicules**. Gardez l'événement pour ce qui est un incident, la ligne coûts véhicules pour ce qui n'en est pas un (taxe, leasing, assurance).",
      danach: "Le coût redevient unique et la répartition par chantier se corrige.",
    },
    {
      titre: "« Un véhicule affiche zéro kilomètre alors qu'il roule »",
      erkennen: "« trajets je véhicule » est vide pour un véhicule utilisé.",
      loesen: "Les trajets sont **reconstitués** : ils viennent du plan (missions « en voiture » avec le véhicule désigné) et des demandes de carburant acceptées. Si la direction des opérations ne désigne pas le véhicule, ou si le collaborateur ne le mentionne pas dans sa demande, rien n'apparaît.",
      danach: "Une fois le véhicule désigné dans le plan, les trajets remontent d'eux-mêmes.",
    },
    {
      titre: "« Le conducteur ne savait pas qu'il avait ce véhicule »",
      erkennen: "Un véhicule reste au parking, ou revient sale et sans carburant.",
      loesen: "Vérifiez que l'affectation a bien été faite dans l'app — la notification part automatiquement. Si elle a été faite oralement, personne n'a été prévenu, et aucun protocole n'existe.",
      danach: "L'affectation dans l'app prévient les deux conducteurs et ouvre le protocole.",
    },
  ],

  checkliste: {
    morgens: [
      "**Contrôle & entretien** : une échéance passe-t-elle sous 30 jours ?",
      "**Véhicules** : qu'est-ce qui est en `WERKSTATT` ?",
      "Véhicules utilisés sans conducteur affecté.",
      "Une panne a-t-elle été signalée depuis hier ?",
    ],
    abends: [
      "Enregistrer les **Événements** du jour avec leur coût.",
      "Saisir les **Coûts véhicules** reçues (factures, cotisations).",
      "Vérifier les protocoles signés par QR.",
      "Compléter les permis manquants dans la base.",
    ],
  },

  quickref: [
    ["Ajouter un véhicule", "véhicules → ＋ véhicule", "plaque, modèle, contrôle technique, consommation"],
    ["Affecter un conducteur", "voiture ↔ collaborateur", "permis + contrôle technique obligatoires"],
    ["Faire signer une remise", "Übergabe-Protokolle", "ou laisser le QR faire le travail"],
    ["Imprimer le QR", "🖨 qR du véhicule", "à coller dans le véhicule"],
    ["Signaler une panne", "événements → ＋ événement", "+ passer le véhicule en WERKSTATT"],
    ["Suivre les échéances", "Contrôle & entretien", "orange 60 j, rouge 30 j"],
    ["Voir l'usage réel", "trajets je véhicule", "plan + demandes de carburant"],
    ["Saisir un coût", "coûts véhicules → ＋", "pas de doublon avec les événements"],
    ["Déposer un document", "boîte aux lettres du véhicule", "un dossier par véhicule"],
  ],

  faq: [
    ["Pourquoi le gestionnaire carburant voit-il tout mon parc ?", "Parce qu'il ne peut pas juger une demande sans savoir quel véhicule est concerné, sa consommation et sa disponibilité. Il voit tout, il n'écrit rien — sauf la consommation de référence, qui sert à son calcul."],
    ["Un collaborateur peut-il prendre un véhicule sans moi ?", "Oui, au moyen du QR apposé dans le véhicule : le protocole est signé sur téléphone. Un permis valide enregistré reste requis ; le QR applique la même condition."],
    ["Où saisir une réparation : événement ou coûts véhicules ?", "**Événement**, avec son montant. La ligne coûts véhicules est faite pour ce qui n'est pas un incident : taxe, assurance, leasing. Saisir les deux crée un doublon."],
    ["Les trajets sont-ils exacts au kilomètre ?", "Ils sont **reconstitués**, pas relevés : ils viennent du plan et des demandes de carburant. C'est suffisant pour comparer des véhicules entre eux, pas pour un décompte fiscal au kilomètre près."],
    ["Que faire d'une proposition « véhicule inutile » ?", "La vérifier, puis décider — et écrire la raison. L'app ne rend jamais un véhicule toute seule. Le suivi de la décision se fait ensuite chez le statisticien."],
  ],

  glossar: [
    ["**contrôle technique / HU**", "le contrôle technique périodique obligatoire."],
    ["**Affectation**", "l'affectation d'un véhicule à un collaborateur, sur une période."],
    ["**Übergabeprotokoll**", "le procès-verbal de remise ou de reprise : kilomètres, état, signature."],
    ["**Boîte aux lettres du véhicule**", "le dossier documentaire d'un véhicule."],
    ["**Événement**", "un événement : panne, accident, entretien, contrôle."],
    ["**Coûts véhicules**", "les coûts du véhicule hors carburant : taxe, assurance, leasing, réparations."],
  ],

  veux: [
    { q: "**affecter un véhicule** à quelqu'un", ou: "§ 8 · procédure F1" },
    { q: "**traiter une panne**", ou: "§ 8 · procédure F2" },
    { q: "**anticiper un contrôle technique**", ou: "§ 8 · procédure F3" },
    { q: "**décider d'un véhicule qui coûte pour rien**", ou: "§ 8 · procédure F4" },
    { q: "**saisir un permis**", ou: "§ 7 · voiture ↔ collaborateur" },
    { q: "**imprimer le QR** d'un véhicule", ou: "§ 7 · Übergabe-Protokolle" },
    { q: "**voir combien roule** un véhicule", ou: "§ 7 · trajets je véhicule" },
    { q: "**comprendre un refus d'affectation**", ou: "§ 12 · erreurs fréquentes" },
  ],

  quickstart: {
    sous: "Onze écrans, deux verrous, un objectif : un véhicule sûr et disponible chaque matin.",
    intro: "Le profil couvre les véhicules et leurs documents. Deux conditions sont bloquantes : contrôle technique expiré (affectation impossible) et permis absent (prise en charge impossible).",
    bereiche: [
      ["**Véhicules**", "le parc, son état, ses coûts inutiles"],
      ["**Voiture ↔ Collaborateur**", "affectations et base des permis"],
      ["**Contrôle & entretien**", "les échéances, 60 et 30 jours"],
      ["**Événements**", "pannes, accidents, entretiens et leurs coûts"],
      ["**Trajets je Véhicule**", "l'usage réel, reconstitué"],
      ["**Coûts véhicules · Boîte aux lettres du véhicule**", "les dépenses et les papiers"],
    ],
    morgens: [
      "Regarder les échéances contrôle technique.",
      "Vérifier ce qui est à l'atelier.",
      "Traiter les pannes signalées.",
      "Contrôler qu'aucun véhicule ne roule sans conducteur affecté.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Enregistrer les événements du jour avec leur coût.",
      "Saisir les factures et cotisations reçues.",
      "Vérifier les protocoles signés par QR.",
      "Compléter les permis manquants.",
    ],
    regeln: [
      "**contrôle technique expiré = affectation impossible.** Ce n'est pas contournable.",
      "**Permis manquant = reprise impossible**, y compris par QR.",
      "L'application notifie les deux conducteurs, à condition que l'affectation soit enregistrée dans l'application.",
      "**Une réparation se saisit une fois** : en événement, pas aussi en coûts véhicules.",
      "**Une proposition d'économie n'est pas une décision.** Vérifiez, décidez, écrivez pourquoi.",
    ],
    wenn: [
      ["L'app refuse une affectation", "contrôle technique expiré ou permis manquant"],
      ["Un coût apparaît deux fois", "événement + coûts véhicules sur la même dépense"],
      ["Un véhicule affiche 0 km", "il n'est pas désigné dans le plan ni dans les demandes"],
      ["Un conducteur ignore son véhicule", "l'affectation n'est pas passée par l'app"],
      ["Un contrôle technique expire cette semaine", "prévenez la direction des opérations avant qu'elle ne planifie"],
    ],
  },
};
