// ============================================================
//  Notice de module — Gestion des logements (Unterkunft).
//  Module transversal : l'administration tient les maisons, les contrats
//  et les paiements ; la direction des opérations lit les places libres
//  avant d'engager une équipe éloignée. Les loyers remontent au
//  statisticien et pèsent sur la rentabilité du chantier.
// ============================================================

export default {
  id: "unterkunft",
  rolle: "verwaltung",              // profil dont proviennent les captures
  ic: "🏠",
  titel: "Gestion des logements",
  farbe: "#7A6A2E",
  fenster: false,
  mission: "Maisons, places, contrats et paiements : loger les équipes éloignées de leur domicile, et voir ce qui est payé sans être occupé.",
  intro: "Le module ne gère pas des réservations d'hôtel : il répond à trois questions. Combien de places sont disponibles ce soir, et où. Combien coûte chaque tête logée. Et ce qui est payé pour rien — une maison vide, une maison sous-occupée, un contrat qui court après la fin du chantier. Cette notice est commune aux cinq profils qui accèdent à l'écran ; chacun n'y voit que ce que ses droits autorisent.",

  darf: [
    "Enregistrer une maison : nom, type, adresse, chantier de rattachement, distance, nombre de places, loyer.",
    "Affecter des personnes à une maison pour une période donnée, et suivre l'occupation jour par jour.",
    "Tenir les contrats : durée, cycle de facturation, échéance, préavis.",
    "Suivre les paiements mois par mois et repérer les loyers restés ouverts.",
    "Lire les alertes : sous-occupation, maison vide, échéance de contrat proche.",
    "Régler les seuils du module : à partir de quel éloignement un besoin est probable, sous quel taux une maison est dite sous-occupée, combien de jours avant l'échéance l'alerte se déclenche.",
  ],
  darfNicht: [
    "Décider seul d'un regroupement ou d'une résiliation : l'écran propose, l'administration tranche.",
    "Planifier une mission depuis ce module : le logement suit le planning, il ne le commande pas.",
    "Consulter les données médicales ou salariales des personnes logées.",
    "Modifier une adresse personnelle : elle appartient au collaborateur, qui la tient dans son profil.",
  ],
  rolleNote: "Le module est alimenté par le planning, jamais l'inverse. Une équipe planifiée loin de son domicile fait apparaître un besoin ; c'est l'administration qui y répond en affectant une place. Si le planning change, le besoin change avec lui — et une maison peut devenir inutile du jour au lendemain.",

  cockpit: {
    bild: "verwaltung__unterkunft",
    txt: "L'écran s'ouvre sur quatre compteurs, puis sur ce qui coûte sans servir. Les propositions d'optimisation viennent ensuite, et elles ne s'appliquent jamais toutes seules.",
    legende: "Écran **Logement** : capacité, loyers, vacance payée et échéances.",
    reperes: [
      { x: 12, y: 15, titre: "Capacité totale", txt: "places occupées sur places totales, avec le taux d'occupation du jour." },
      { x: 37, y: 15, titre: "Loyer total du mois", txt: "somme des loyers de toutes les maisons actives." },
      { x: 62, y: 15, titre: "Vacance payée", txt: "la part du loyer qui ne loge personne. C'est le chiffre à faire baisser." },
      { x: 87, y: 15, titre: "Échéances en vue", txt: "contrats arrivant à terme dans la fenêtre d'alerte." },
      { x: 50, y: 33, titre: "Optimisation", txt: "propositions de regroupement ou de résiliation — des suggestions, pas des décisions." },
      { x: 50, y: 60, titre: "Coûte pour rien", txt: "maisons vides, sous-occupées, loyers ouverts et échéances, en une seule liste." },
    ],
    apres: [
      "La vacance payée du mois est-elle en hausse ?",
      "Une maison est-elle vide alors que son loyer court ?",
      "Un loyer est-il resté ouvert plus d'un mois ?",
      "Un contrat arrive-t-il à échéance avant la fin du chantier qu'il dessert ?",
    ],
  },

  navTxt: "Le module tient dans un seul écran, découpé en quatre onglets. On passe de l'un à l'autre sans quitter la page.",
  navigation: [
    {
      grp: "Les quatre onglets", vues: [
        { label: "📊 Aperçu", txt: "les compteurs, les propositions d'optimisation et tout ce qui coûte sans servir." },
        { label: "🏠 Logements", txt: "la liste des maisons : places, occupants du jour, loyer, état des paiements." },
        { label: "🏗 Chantiers", txt: "le besoin vu depuis le chantier : qui est planifié loin de chez lui, et qui est logé." },
        { label: "📄 Contrats & paiements", txt: "durée, cycle, échéance, échéancier des loyers et réglages du module." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Lecture des alertes", txt: "Ouvrir l'onglet **Aperçu**. Traiter d'abord la vacance payée, puis les loyers ouverts." },
    { h: "09:00", titre: "Besoins de la semaine", txt: "Onglet **Chantiers** : les personnes planifiées loin de leur domicile et sans logement apparaissent en tête." },
    { h: "11:00", titre: "Affectations", txt: "Attribuer les places pour la période concernée. Une place libérée redevient disponible le jour même." },
    { h: "14:00", titre: "Contrats", txt: "Onglet **Contrats & paiements** : vérifier les échéances proches et enregistrer les loyers réglés." },
    { h: "16:00", titre: "Arbitrages", txt: "Examiner les propositions de regroupement. Décider, ou les laisser en l'état — elles restent visibles." },
  ],

  bereiche: [
    {
      id: "uebersicht", titel: "Aperçu — ce qui coûte sans servir",
      bild: "verwaltung__unterkunft",
      legende: "Compteurs du jour, propositions d'optimisation, puis les anomalies.",
      sehen: "Quatre compteurs : capacité totale avec le taux d'occupation du jour, loyer total du mois, **vacance payée** (le loyer qui ne loge personne) et nombre de contrats arrivant à échéance. En dessous, le bloc **Optimisation** liste les regroupements et résiliations possibles ; le bloc **Coûte pour rien** réunit les maisons vides, les maisons sous-occupées, les loyers restés ouverts et les échéances.",
      tun: [
        "Ouvrir une alerte pour aller directement à la maison concernée.",
        "Lire la justification d'une proposition : elle indique toujours pourquoi elle est faite.",
        "Laisser une proposition sans suite : elle reste affichée tant que la situation dure.",
      ],
      status: [
        ["[chip:ambre]SOUS-OCCUPÉ[/chip]", "la maison est occupée sous le seuil réglé — par défaut la moitié des places."],
        ["[chip:rouge]VIDE[/chip]", "aucune personne logée, alors que le loyer court."],
        ["[chip:rouge]VIDE, CRITIQUE[/chip]", "vide, et le chantier qu'elle desservait n'est plus actif."],
        ["[chip:ambre]LOCATION OUVERTE[/chip]", "un ou plusieurs mois de loyer n'ont pas été enregistrés comme payés."],
      ],
      danach: [
        "Les loyers remontent au statisticien et entrent dans la rentabilité du chantier desservi.",
        "La vacance payée reste visible même lorsqu'elle est répartie entre plusieurs chantiers : elle n'est jamais absorbée dans un total.",
      ],
      att: "La vacance payée n'est pas une erreur en soi. Une maison peut rester vide entre deux chantiers volontairement, pour ne pas perdre le bail. Ce que l'écran signale, c'est le coût — la décision de le garder ou non appartient à l'administration.",
    },
    {
      id: "haeuser", titel: "Logements — les maisons",
      bild: "verwaltung__unterkunft__voll",
      legende: "Une ligne par maison : places, occupants, loyer, paiements.",
      sehen: "Pour chaque maison : nom, type, adresse, chantier desservi, distance, nombre de places, occupants du jour, loyer mensuel, coût par tête et état des paiements. Un pictogramme signale les places libres.",
      tun: [
        "Créer une maison et renseigner ses caractéristiques.",
        "Affecter une personne pour une période donnée — la place est réservée du premier au dernier jour.",
        "Libérer une place avant terme : la maison redevient disponible dès le lendemain.",
        "Consulter le coût par tête : loyer du mois divisé par le nombre de personnes réellement logées.",
      ],
      status: [
        ["[chip:vert]Actif[/chip]", "maison disponible, avec des places libres."],
        ["[chip:ambre]Complet[/chip]", "toutes les places sont occupées."],
        ["[chip:gris]Non disponible[/chip]", "temporairement inutilisable — travaux, litige, fermeture."],
        ["[chip:gris]Terminé[/chip]", "contrat clos ; la maison reste consultable dans l'historique."],
      ],
      danach: [
        "Une affectation fait apparaître la maison dans le profil du collaborateur, sans aucune donnée financière.",
        "Une colonne 🏠 apparaît à côté de la personne dans le tableau de planification.",
        "Le covoiturage prend le logement comme point de départ, avant l'adresse personnelle.",
      ],
      att: "Deux affectations qui se chevauchent sur la même place sont signalées. L'application ne les refuse pas — il arrive qu'une passation se fasse le même jour — mais elle les affiche pour que l'écart soit vu.",
    },
    {
      id: "baustellen", titel: "Chantiers — le besoin",
      bild: "verwaltung__unterkunft__voll",
      legende: "Le besoin vu depuis le chantier, pas depuis la maison.",
      sehen: "Chantier par chantier : les personnes planifiées, la distance entre leur domicile et le chantier, et leur logement s'il existe. Les personnes éloignées et non logées apparaissent en tête.",
      tun: [
        "Repérer les besoins non couverts de la semaine à venir.",
        "Affecter une place depuis cette vue, sans passer par la liste des maisons.",
        "Vérifier qu'une maison dessert bien le chantier auquel elle est rattachée.",
      ],
      danach: [
        "Un besoin disparaît de lui-même si la personne est retirée du planning.",
        "Une maison dont le chantier n'est plus actif bascule en vacance critique.",
      ],
    },
    {
      id: "vertraege", titel: "Contrats & paiements",
      bild: "verwaltung__unterkunft__voll",
      legende: "Durée, cycle, échéance, échéancier des loyers et réglages.",
      sehen: "Pour chaque contrat : début, fin, préavis, cycle de facturation et montant. En dessous, l'échéancier mois par mois avec l'état de chaque loyer. En bas de l'onglet, les trois réglages du module.",
      tun: [
        "Enregistrer un loyer payé, partiellement payé ou en litige.",
        "Modifier une échéance ou un préavis.",
        "Régler les seuils : éloignement à partir duquel un besoin est probable, taux sous lequel une maison est dite sous-occupée, nombre de jours d'alerte avant l'échéance.",
      ],
      status: [
        ["[chip:bleu]Prévu[/chip]", "le loyer du mois n'est pas encore exigible."],
        ["[chip:ambre]Échu[/chip]", "exigible, pas encore réglé."],
        ["[chip:vert]Payé[/chip]", "réglé en totalité."],
        ["[chip:ambre]Partiellement payé[/chip]", "un montant inférieur au loyer a été enregistré."],
        ["[chip:rouge]En retard[/chip]", "l'échéance est dépassée."],
        ["[chip:gris]En clarification[/chip]", "montant contesté ou en attente d'un justificatif."],
      ],
      danach: [
        "Un loyer enregistré comme payé disparaît des alertes de l'onglet Aperçu.",
        "Une échéance modifiée déplace l'alerte, elle ne la supprime pas.",
      ],
      att: "Les cycles de facturation ne sont pas tous mensuels : hebdomadaire, forfaitaire, par personne et par nuit existent aussi. Le coût par tête tient compte du cycle — un contrat par nuit ne se compare pas à un loyer mensuel sans conversion.",
    },
  ],

  procedures: [
    {
      num: "U1", titre: "Loger une équipe pour un chantier éloigné",
      ziel: "Attribuer une place à chaque personne planifiée loin de son domicile, pour la durée du chantier.",
      voraussetzung: "La semaine est planifiée et les personnes sont inscrites sur le chantier.",
      etapes: [
        { t: "Ouvrir l'onglet **Chantiers**.", d: "Les personnes éloignées et sans logement figurent en tête de liste." },
        { t: "Vérifier les places libres.", d: "L'onglet **Logements** indique les maisons desservant ce chantier et leurs places disponibles." },
        { t: "Affecter la place.", d: "Renseigner la période : premier et dernier jour de la mission." },
        { t: "Contrôler le résultat.", d: "La personne apparaît comme logée, et la colonne 🏠 se remplit dans le tableau de planification." },
      ],
      systemreaktion: [
        "Le taux d'occupation et la vacance payée sont recalculés immédiatement.",
        "Le collaborateur voit son logement dans son profil, sans le loyer.",
        "Le covoiturage recalcule ses propositions à partir du nouveau point de départ.",
      ],
      betroffen: [
        ["Planning", "colonne 🏠 renseignée pour la personne"],
        ["Covoiturage", "point de départ modifié, propositions recalculées"],
        ["Statistique", "loyer réparti sur le chantier desservi"],
        ["Profil collaborateur", "bloc « Mon logement » avec période et contact"],
      ],
      wichtig: "Affecter une place pour une période plus longue que la mission bloque la place pour rien. La période se corrige à tout moment.",
      ergebnis: "Plus aucune personne éloignée sans logement dans l'onglet Chantiers, pour la semaine concernée.",
    },
    {
      num: "U2", titre: "Traiter une maison vide",
      ziel: "Décider du sort d'une maison payée et inoccupée.",
      voraussetzung: "Une alerte **VIDE** ou **VIDE, CRITIQUE** figure dans l'onglet Aperçu.",
      etapes: [
        { t: "Ouvrir l'alerte.", d: "Elle indique le loyer mensuel et depuis quand la maison est inoccupée." },
        { t: "Vérifier le chantier desservi.", d: "S'il n'est plus actif, la maison ne sert plus à rien en l'état." },
        { t: "Consulter la proposition d'optimisation.", d: "Regrouper les occupants d'une autre maison, ou résilier." },
        { t: "Décider.", d: "Résilier suppose de respecter le préavis inscrit au contrat ; l'onglet Contrats l'affiche." },
      ],
      systemreaktion: [
        "Une résiliation enregistrée fait passer la maison en état Terminé à la date prévue.",
        "La vacance payée baisse à compter de la fin effective du contrat, pas à la date de décision.",
      ],
      betroffen: [
        ["Statistique", "le loyer cesse de peser sur la rentabilité à la fin du contrat"],
        ["Contrats", "échéance et préavis figés"],
      ],
      wichtig: "Une maison vide n'est pas toujours à résilier. Entre deux chantiers proches dans le temps, le préavis peut coûter plus cher que la vacance.",
      ergebnis: "L'alerte disparaît, ou reste avec une décision consignée.",
    },
    {
      num: "U3", titre: "Enregistrer les loyers du mois",
      ziel: "Mettre l'échéancier à jour et vider la file des loyers ouverts.",
      voraussetzung: "Les relevés bancaires ou les justificatifs de paiement sont disponibles.",
      etapes: [
        { t: "Ouvrir l'onglet **Contrats & paiements**.", d: "L'échéancier affiche un mois par ligne et par maison." },
        { t: "Marquer chaque loyer réglé.", d: "Payé, partiellement payé, ou en clarification si le montant est contesté." },
        { t: "Vérifier les mois antérieurs.", d: "Un loyer resté ouvert plus d'un mois remonte en alerte." },
      ],
      systemreaktion: [
        "Les alertes de loyers ouverts sont recalculées.",
        "Le coût du logement transmis au statisticien reste celui du contrat, qu'il soit réglé ou non.",
      ],
      betroffen: [
        ["Aperçu", "la ligne « Location ouverte » disparaît"],
        ["Statistique", "aucun effet : le coût est celui du contrat, pas du paiement"],
      ],
      wichtig: "Un loyer non payé ne fait pas baisser le coût du chantier. La rentabilité tient compte de l'engagement, pas de la trésorerie.",
      ergebnis: "Aucune ligne « Location ouverte » pour les mois clos.",
    },
  ],

  hintergrund: [
    {
      titre: "Ce qu'une affectation déclenche",
      txt: "Attribuer une place n'est pas un acte isolé : le point de départ de la personne change, ce qui modifie le carburant, le covoiturage et le coût du chantier.",
      chaine: [
        { t: "Place affectée", s: "administration" },
        { t: "Colonne 🏠", s: "planning" },
        { t: "Point de départ", s: "covoiturage" },
        { t: "Km recalculés", s: "carburant" },
        { t: "Coût du chantier", s: "statistique" },
      ],
      geprueft: [
        "Le chevauchement de deux affectations sur la même place est signalé.",
        "Une affectation dont la période dépasse la fin du contrat est refusée.",
      ],
    },
    {
      titre: "Ce qu'un changement de planning provoque",
      txt: "Le logement suit le planning. Une mission retirée peut rendre une maison inutile sans que personne ne l'ait décidé.",
      chaine: [
        { t: "Mission retirée", s: "direction des opérations" },
        { t: "Besoin supprimé", s: "logement" },
        { t: "Maison sous-occupée", s: "alerte" },
        { t: "Proposition de regroupement", s: "optimisation" },
      ],
    },
  ],

  zusammen: [
    ["**Direction des opérations**", "elle planifie ; le besoin de logement naît de son tableau. Elle consulte les places libres avant d'engager une équipe éloignée."],
    ["**Administration**", "elle tient les maisons, les contrats et les paiements, et décide des regroupements et des résiliations."],
    ["**Statisticien**", "il reçoit les loyers, répartis par chantier lorsque des affectations existent, avec la vacance payée toujours visible à part."],
    ["**Covoiturage**", "il prend le logement actif comme point de départ, avant l'adresse personnelle."],
    ["**Collaborateur**", "il voit son logement, sa période et le contact — jamais le loyer ni le coût par tête."],
  ],
  voisins: [
    { ic: "🚗", titre: "Gestion des covoiturages", txt: "le module qui utilise le logement comme point de départ", href: "fahrgemeinschaft.html" },
    { ic: "🗂️", titre: "Administration", txt: "dossiers du personnel, congés, équipements", href: "verwaltung.html" },
    { ic: "🧭", titre: "Direction des opérations", txt: "la planification d'où naît le besoin", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["Contrat arrivant à échéance", "vérifier le préavis et décider de la reconduction."],
      ["Maison vide alors que le loyer court", "regrouper, résilier, ou consigner la décision de garder."],
      ["Loyer resté ouvert", "enregistrer le paiement ou ouvrir une clarification."],
      ["Besoin de logement non couvert", "affecter une place pour la période planifiée."],
    ],
    ausgeloest: [
      ["Affectation d'une place", "le collaborateur concerné"],
      ["Fin d'affectation", "le collaborateur concerné"],
      ["Modification d'un loyer", "le statisticien, par recalcul du coût du chantier"],
    ],
  },
  aufgabenTxt: "Les échéances de contrat et les loyers ouverts remontent dans **Mes tâches** sous forme de propositions du système. Les reprendre crée une tâche datée, visible du chef d'équipe et de la direction générale.",
  verlaufTxt: "Chaque affectation, chaque libération de place et chaque décision de résiliation est enregistrée avec son auteur, sa date et son motif. Une affectation erronée ne s'efface pas : elle se corrige, et les deux lignes restent visibles.",

  fehler: [
    {
      titre: "La vacance payée augmente sans raison apparente",
      erkennen: "Le compteur monte alors qu'aucune maison n'a été ajoutée.",
      loesen: "Un chantier s'est terminé et ses occupants ont été libérés : la maison est restée sans affectation. Vérifier l'onglet Chantiers pour retrouver le chantier clos.",
      danach: "Regrouper les occupants d'une autre maison, ou engager la résiliation en tenant compte du préavis.",
    },
    {
      titre: "Une personne apparaît sans logement alors qu'elle en a un",
      erkennen: "Elle figure en tête de l'onglet Chantiers, dans les besoins non couverts.",
      loesen: "La période d'affectation ne couvre pas tous les jours de la mission. Ouvrir l'affectation et étendre la période.",
      danach: "La colonne 🏠 se remplit et la personne quitte la liste des besoins.",
    },
    {
      titre: "Le coût par tête paraît aberrant",
      erkennen: "Un montant très élevé sur une maison peu chère.",
      loesen: "Le loyer est divisé par le nombre de personnes réellement logées ce jour-là. Une seule personne dans une maison de trois places donne mécaniquement un coût par tête triple.",
      danach: "C'est un signal de sous-occupation, pas une erreur de calcul.",
    },
    {
      titre: "Deux personnes occupent la même place",
      erkennen: "Un chevauchement est signalé sur la maison.",
      loesen: "Vérifier les deux périodes : une passation le même jour est normale, un chevauchement de plusieurs jours ne l'est pas. Corriger la date de fin de la première affectation.",
    },
  ],

  checkliste: {
    morgens: [
      "Lire les alertes de l'onglet Aperçu.",
      "Vérifier les besoins non couverts de la semaine.",
      "Contrôler les contrats arrivant à échéance.",
    ],
    abends: [
      "Enregistrer les loyers réglés dans la journée.",
      "Libérer les places dont la mission s'est terminée.",
      "Consigner les décisions prises sur les propositions d'optimisation.",
    ],
  },

  quickref: [
    ["Voir les places libres ce soir", "Aperçu → Capacité totale", "le taux d'occupation est celui du jour"],
    ["Loger une personne", "Chantiers → besoin non couvert", "affecter la place pour la période exacte"],
    ["Repérer ce qui coûte pour rien", "Aperçu → Coûte pour rien", "vides, sous-occupés, loyers ouverts"],
    ["Enregistrer un loyer", "Contrats & paiements → échéancier", "payé, partiel, ou en clarification"],
    ["Changer un seuil d'alerte", "Contrats & paiements → réglages", "occupation, éloignement, jours d'alerte"],
    ["Voir le coût par tête", "Logements → ligne de la maison", "loyer du mois ÷ personnes logées"],
  ],

  faq: [
    ["Pourquoi une maison vide continue-t-elle de coûter ?", "Parce que le loyer est dû tant que le contrat court. C'est précisément ce que le compteur « vacance payée » rend visible : un engagement qui ne loge personne."],
    ["La vacance est-elle imputée à un chantier ?", "Non. Les loyers sont répartis par chantier lorsque des affectations existent, mais la part vacante reste affichée séparément. Elle n'est jamais absorbée dans le coût d'un chantier."],
    ["Le collaborateur voit-il le loyer ?", "Non. Il voit le nom du logement, l'adresse, la période et le contact. Aucune donnée financière."],
    ["Que se passe-t-il si le planning change après l'affectation ?", "Le besoin est recalculé. Si la personne n'est plus sur le chantier, sa place reste réservée jusqu'à ce qu'elle soit libérée à la main — l'application ne libère jamais une place toute seule."],
    ["Un loyer non payé fausse-t-il la rentabilité du chantier ?", "Non. Le coût transmis est celui du contrat, pas du paiement. Le retard de paiement est un sujet de trésorerie, pas de rentabilité."],
    ["Peut-on loger quelqu'un dans une maison rattachée à un autre chantier ?", "Oui. Le rattachement est indicatif ; il sert au calcul de la distance et à la répartition des coûts. Un écart est simplement visible."],
  ],

  glossar: [
    ["**Vacance payée**", "la part du loyer qui ne loge personne à la date consultée."],
    ["**Coût par tête**", "loyer du mois divisé par le nombre de personnes réellement logées."],
    ["**Sous-occupation**", "occupation inférieure au seuil réglé — par défaut la moitié des places."],
    ["**Affectation**", "l'attribution d'une place à une personne, sur une période bornée."],
    ["**Préavis**", "le délai à respecter pour résilier ; il figure au contrat et conditionne la date d'effet."],
  ],

  veux: [
    { q: "Loger une équipe éloignée", ou: "§ 8 · procédure U1" },
    { q: "Traiter une maison vide", ou: "§ 8 · procédure U2" },
    { q: "Enregistrer les loyers du mois", ou: "§ 8 · procédure U3" },
    { q: "Voir les places libres ce soir", ou: "§ 7 · Aperçu" },
    { q: "Comprendre le coût par tête", ou: "§ 7 · Logements" },
    { q: "Régler un seuil d'alerte", ou: "§ 7 · Contrats & paiements" },
    { q: "Savoir ce qui remonte au statisticien", ou: "§ 9" },
    { q: "Comprendre une alerte de sous-occupation", ou: "§ 12 · erreurs fréquentes" },
  ],

  quickstart: {
    intro: "Le module répond à trois questions : combien de places sont libres ce soir, combien coûte chaque tête logée, et ce qui est payé sans loger personne. Tout tient dans un écran à quatre onglets.",
    bereiche: [
      ["Aperçu", "compteurs, propositions, anomalies"],
      ["Logements", "les maisons, places et paiements"],
      ["Chantiers", "le besoin vu du chantier"],
      ["Contrats & paiements", "durées, échéances, réglages"],
    ],
    morgens: [
      "Lire les alertes de l'onglet Aperçu.",
      "Traiter les besoins non couverts de la semaine.",
      "Vérifier les contrats proches de l'échéance.",
    ],
    endeTitel: "En fin de journée",
    ende: [
      "Enregistrer les loyers réglés.",
      "Libérer les places des missions terminées.",
      "Consigner les décisions d'optimisation.",
    ],
    regeln: [
      "Le logement suit le planning : il ne le commande jamais.",
      "Une place n'est jamais libérée automatiquement.",
      "La vacance payée reste visible à part, jamais absorbée dans un chantier.",
      "Le coût transmis est celui du contrat, pas du paiement.",
      "Les propositions d'optimisation ne s'appliquent pas toutes seules.",
    ],
    wenn: [
      ["Besoin non couvert persistant", "la période d'affectation ne couvre pas toute la mission"],
      ["Vacance en hausse", "un chantier s'est terminé, la maison est restée affectée à personne"],
      ["Coût par tête très élevé", "sous-occupation : le loyer est divisé par les personnes réellement logées"],
      ["Chevauchement signalé", "deux périodes se recouvrent sur la même place"],
    ],
  },
};
