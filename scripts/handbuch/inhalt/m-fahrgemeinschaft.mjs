// ============================================================
//  Notice de module — Gestion des covoiturages (Fahrgemeinschaft).
//  Module tenu à deux mains : la direction des opérations connaît les
//  équipes et les horaires, le parc auto connaît les véhicules et les
//  places. L'application propose et explique ; la décision est manuelle,
//  et le refus exige un motif.
// ============================================================

export default {
  id: "fahrgemeinschaft",
  rolle: "fuhrpark",                // profil dont proviennent les captures
  ic: "🚗",
  titel: "Gestion des covoiturages",
  farbe: "#5A4A8C",
  fenster: false,
  mission: "Regrouper les trajets vers un même chantier : moins de voitures, moins de carburant, sans jamais imposer un regroupement à personne.",
  intro: "Le module ne décide rien. Il regarde qui part d'où, à quelle heure et vers quelle direction, calcule le détour que représenterait un regroupement, et propose — en expliquant pourquoi. La validation et le refus se font à la main, et un refus exige un motif. Le module est tenu à deux mains : la direction des opérations connaît les équipes et les horaires, le parc auto connaît les véhicules, leurs places et leurs blocages.",

  darf: [
    "Lancer l'analyse et lire les propositions de regroupement, chantier par chantier.",
    "Confirmer une proposition : elle devient un covoiturage, avec conducteur, passagers et heure de départ.",
    "Refuser une proposition, avec motif obligatoire.",
    "Saisir un trajet à la main, lorsque l'analyse ne l'a pas vu.",
    "Consulter les trajets non optimisés : doublons, voitures vides, conflits avec le carburant.",
    "Traiter les cas qui demandent une décision humaine.",
    "Régler les seuils du module : tolérance d'horaire, détour maximal, distance entre points de départ, consommation et prix de repli, voitures privées autorisées.",
  ],
  darfNicht: [
    "Imposer un covoiturage : aucune proposition ne s'applique sans validation manuelle.",
    "Modifier le planning depuis ce module : les horaires et les affectations viennent de la direction des opérations.",
    "Affecter un véhicule bloqué : un contrôle technique expiré ou un permis manquant interdit la prise en charge.",
    "Afficher les adresses personnelles aux collaborateurs : chacun voit son covoiturage, jamais le domicile des autres.",
  ],
  rolleNote: "L'analyse regroupe par point de départ, heure de départ et direction. Le point de départ n'est pas toujours le domicile : lorsqu'une personne est logée, c'est son logement actif qui prime. Un changement de logement modifie donc les propositions du jour au lendemain.",

  cockpit: {
    bild: "fuhrpark__fahrgemeinschaft",
    txt: "L'écran s'ouvre sur les propositions du jour. Chacune indique le regroupement possible, l'économie estimée et la raison pour laquelle elle est faite.",
    legende: "Écran **Covoiturage** : propositions calculées, validation manuelle avec motif.",
    reperes: [
      { x: 15, y: 10, titre: "Cinq onglets", txt: "suggestions, trajets, non optimisé, problèmes, statistique." },
      { x: 50, y: 22, titre: "Propositions", txt: "regroupées par chantier, avec l'économie estimée en km, litres et euros." },
      { x: 80, y: 22, titre: "Actualiser l'analyse", txt: "relance la détection après un changement de planning ou de logement." },
      { x: 50, y: 40, titre: "Justification", txt: "chaque proposition explique son score : écart d'horaire, détour, places disponibles." },
      { x: 50, y: 58, titre: "Décision", txt: "confirmer, ou refuser avec un motif — le motif est obligatoire." },
    ],
    apres: [
      "Combien de propositions attendent une décision ?",
      "Y a-t-il des voitures parties vides vers un même chantier ?",
      "Un conflit est-il signalé avec une demande de carburant ?",
      "Des problèmes attendent-ils un arbitrage ?",
    ],
  },

  navTxt: "Le module tient dans un seul écran, découpé en cinq onglets.",
  navigation: [
    {
      grp: "Les cinq onglets", vues: [
        { label: "🎯 Suggestions", txt: "les propositions de l'analyse, avec leur justification et l'économie estimée." },
        { label: "🚗 Trajets", txt: "les trajets du jour, y compris ceux saisis à la main." },
        { label: "🧐 Non optimisé", txt: "doublons, voitures vides et conflits avec le carburant." },
        { label: "⚠ Problèmes", txt: "les cas qui demandent une décision humaine." },
        { label: "📊 Statistique", txt: "l'économie estimée face à l'économie confirmée, et les réglages du module." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:30", titre: "Actualisation", txt: "**🔄 Actualiser l'analyse** après les changements de planning de la veille." },
    { h: "08:00", titre: "Propositions", txt: "Traiter les suggestions du jour : confirmer ou refuser, avec motif." },
    { h: "10:00", titre: "Non optimisé", txt: "Vérifier les doublons et les voitures parties vides vers un même chantier." },
    { h: "14:00", titre: "Problèmes", txt: "Arbitrer les cas signalés : véhicule bloqué, place manquante, conducteur absent." },
    { h: "16:30", titre: "Contrôle", txt: "Onglet **Statistique** : comparer l'économie estimée à celle réellement confirmée." },
  ],

  bereiche: [
    {
      id: "vorschlaege", titel: "Suggestions — l'analyse",
      bild: "fuhrpark__fahrgemeinschaft",
      legende: "Propositions groupées par chantier, chacune justifiée.",
      sehen: "Les propositions ouvertes, regroupées par chantier. Chacune indique le point de départ commun, l'heure retenue, le conducteur pressenti, les passagers, le détour calculé et l'économie estimée en kilomètres, en litres et en euros. La justification du score est affichée : écart d'horaire, distance entre les points de départ, places disponibles dans le véhicule.",
      tun: [
        "**🔄 Actualiser l'analyse** : relancer la détection après un changement.",
        "Confirmer une proposition : elle devient un covoiturage.",
        "Refuser une proposition : le motif est obligatoire.",
        "Ouvrir une proposition pour voir le détail du calcul.",
      ],
      status: [
        ["[chip:bleu]Proposition[/chip]", "calculée par l'analyse, en attente de décision."],
        ["[chip:vert]Confirmé[/chip]", "validé à la main ; conducteur et passagers sont fixés."],
        ["[chip:gris]Refusé[/chip]", "écarté, avec le motif consigné."],
        ["[chip:ambre]Modification requise[/chip]", "le planning a bougé depuis la validation."],
        ["[chip:rouge]Problème[/chip]", "un obstacle empêche l'exécution — véhicule, permis, place."],
        ["[chip:gris]Terminé[/chip]", "le trajet a eu lieu."],
      ],
      danach: [
        "Un covoiturage confirmé réduit le nombre de demandes de carburant attendues pour le chantier.",
        "Les personnes concernées sont informées : conducteur, passagers, heure et point de rendez-vous.",
        "Une modification du planning déclenche un recalcul et repasse le covoiturage en modification requise.",
      ],
      att: "L'analyse propose, elle ne décide pas. Un regroupement peut être parfait sur le papier et impossible en pratique — un rendez-vous médical, une charge à transporter, une tension dans l'équipe. C'est pourquoi le refus demande un motif : il documente ce que le calcul ne peut pas savoir.",
    },
    {
      id: "fahrten", titel: "Trajets — ce qui roule aujourd'hui",
      bild: "fuhrpark__fahrgemeinschaft__voll",
      legende: "Les trajets du jour, calculés ou saisis à la main.",
      sehen: "Un trajet par ligne : conducteur, véhicule, passagers, point de départ, chantier, heure de départ et places restantes. Les trajets issus d'une proposition confirmée et ceux saisis à la main figurent ensemble.",
      tun: [
        "Saisir un trajet que l'analyse n'a pas proposé.",
        "Ajouter ou retirer un passager d'un trajet existant.",
        "Changer de véhicule lorsque le premier est indisponible.",
      ],
      danach: [
        "Le nombre de places restantes est recalculé à chaque ajout.",
        "Un trajet complet n'apparaît plus dans les propositions de regroupement.",
      ],
      att: "Le nombre de places vient du véhicule : quatre pour une voiture, huit pour un bus, sauf valeur renseignée dans le parc auto. Un trajet en surcharge est signalé, jamais accepté silencieusement.",
    },
    {
      id: "nichtoptimiert", titel: "Non optimisé — ce qui pourrait être groupé",
      bild: "fuhrpark__fahrgemeinschaft__voll",
      legende: "Doublons, voitures vides et conflits avec le carburant.",
      sehen: "Trois familles : les doublons — deux personnes conduisant séparément vers le même chantier au même moment ; les voitures vides — un conducteur seul alors que des places étaient disponibles à proximité ; les conflits avec le carburant — une demande de carburant déposée pour un trajet déjà couvert par un covoiturage confirmé.",
      tun: [
        "Ouvrir un doublon pour voir les deux trajets côte à côte.",
        "Regrouper depuis cette vue, sans repasser par les suggestions.",
        "Signaler un conflit au gestionnaire carburant.",
      ],
      danach: [
        "Un regroupement effectué ici produit le même effet qu'une proposition confirmée.",
        "Un conflit carburant non traité laisse un coût attribué deux fois au chantier.",
      ],
    },
    {
      id: "probleme", titel: "Problèmes — les cas à trancher",
      bild: "fuhrpark__fahrgemeinschaft__voll",
      legende: "Ce que le calcul ne peut pas résoudre seul.",
      sehen: "Les cas bloquants : véhicule immobilisé ou dont le contrôle technique est expiré, conducteur sans permis valide, place manquante après un ajout au planning, point de départ trop éloigné après un changement de logement.",
      tun: [
        "Attribuer un autre véhicule, en accord avec le parc auto.",
        "Désigner un autre conducteur.",
        "Dissoudre le covoiturage et laisser chacun se rendre au chantier séparément.",
      ],
      danach: [
        "Un covoiturage dissous rétablit les demandes de carburant individuelles.",
        "Les personnes concernées sont informées du changement.",
      ],
      att: "Un permis expiré ou un contrôle technique dépassé n'est pas un avertissement : c'est un blocage. Le véhicule ne peut pas être pris en charge, y compris par lecture du QR posé dessus.",
    },
    {
      id: "statistik", titel: "Statistique et réglages",
      bild: "fuhrpark__fahrgemeinschaft__voll",
      legende: "Économie estimée face à l'économie confirmée.",
      sehen: "Deux colonnes : ce que l'analyse avait estimé, et ce qui a réellement été confirmé — en kilomètres, en litres et en euros. L'écart entre les deux mesure l'adhésion au dispositif. En dessous, les réglages du module.",
      tun: [
        "Comparer estimé et confirmé sur la période choisie.",
        "Régler la tolérance d'horaire, le détour maximal en kilomètres et en minutes, la distance maximale entre deux points de départ.",
        "Choisir si les véhicules de société priment sur les voitures privées.",
        "Renseigner la consommation et le prix du carburant servant au calcul de repli.",
        "Autoriser ou non les voitures privées, et fixer le nombre minimal de passagers en deçà duquel un regroupement n'est pas proposé.",
      ],
      danach: [
        "Un réglage modifié ne change pas les covoiturages déjà confirmés : il agit sur les propositions suivantes.",
      ],
      att: "La consommation et le prix servent uniquement au calcul de repli, pour estimer une économie avant que le carburant réel ne soit connu. Dès qu'un reçu est déposé, c'est le montant réel qui prime.",
    },
  ],

  procedures: [
    {
      num: "F1", titre: "Traiter les propositions du jour",
      ziel: "Vider la file des suggestions, en confirmant ou en refusant chacune.",
      voraussetzung: "Le planning de la journée est stabilisé.",
      etapes: [
        { t: "Ouvrir l'onglet **Suggestions**.", d: "Les propositions sont regroupées par chantier." },
        { t: "**🔄 Actualiser l'analyse**.", d: "À faire après tout changement de planning ou de logement de la veille." },
        { t: "Ouvrir une proposition.", d: "Vérifier le détour calculé, l'écart d'horaire et les places disponibles." },
        { t: "Décider.", d: "Confirmer, ou refuser en indiquant le motif — il est obligatoire." },
      ],
      systemreaktion: [
        "Un covoiturage confirmé informe le conducteur et les passagers.",
        "Le nombre de demandes de carburant attendues pour le chantier diminue.",
        "Le motif d'un refus est consigné au journal.",
      ],
      betroffen: [
        ["Carburant", "moins de demandes attendues pour le chantier"],
        ["Parc auto", "véhicule engagé pour le créneau"],
        ["Collaborateur", "notification du covoiturage, avec heure et point de rendez-vous"],
        ["Statistique", "l'économie confirmée s'incrémente"],
      ],
      wichtig: "Une proposition laissée sans décision reste ouverte et réapparaît le lendemain. Refuser avec un motif vaut mieux que ne rien faire : le motif nourrit les propositions suivantes.",
      ergebnis: "Aucune proposition ouverte pour la journée, dans l'onglet Suggestions.",
    },
    {
      num: "F2", titre: "Résoudre un doublon",
      ziel: "Supprimer deux trajets séparés vers un même chantier au même moment.",
      voraussetzung: "Un doublon est signalé dans l'onglet Non optimisé.",
      etapes: [
        { t: "Ouvrir le doublon.", d: "Les deux trajets s'affichent côte à côte, avec leurs points de départ." },
        { t: "Vérifier la faisabilité.", d: "Distance entre les deux points de départ, écart d'horaire, places disponibles." },
        { t: "Regrouper.", d: "Désigner le conducteur et rattacher l'autre personne comme passager." },
        { t: "Informer.", d: "Les deux personnes reçoivent l'heure et le point de rendez-vous." },
      ],
      systemreaktion: [
        "Le second véhicule est libéré pour le créneau.",
        "La demande de carburant du passager devient sans objet.",
      ],
      betroffen: [
        ["Parc auto", "un véhicule libéré"],
        ["Carburant", "une demande de moins pour le chantier"],
      ],
      wichtig: "Un doublon n'est pas toujours une erreur : deux personnes peuvent devoir repartir à des heures différentes. Le motif de refus sert précisément à documenter ce cas.",
      ergebnis: "Le doublon disparaît de l'onglet Non optimisé.",
    },
    {
      num: "F3", titre: "Traiter un conflit avec le carburant",
      ziel: "Éviter qu'un même trajet soit payé deux fois.",
      voraussetzung: "Un conflit est signalé : une demande de carburant porte sur un trajet déjà couvert par un covoiturage confirmé.",
      etapes: [
        { t: "Ouvrir le conflit.", d: "Il indique la demande de carburant et le covoiturage concernés." },
        { t: "Vérifier qui a réellement conduit.", d: "Le covoiturage a-t-il eu lieu comme prévu ?" },
        { t: "Trancher.", d: "Si le covoiturage a eu lieu, la demande de carburant du passager est sans objet. Sinon, dissoudre le covoiturage." },
        { t: "Informer le gestionnaire carburant.", d: "Il refuse la demande, ou la valide selon la décision." },
      ],
      systemreaktion: [
        "Un covoiturage dissous rétablit les demandes individuelles.",
        "Le coût du chantier est corrigé en conséquence.",
      ],
      betroffen: [
        ["Carburant", "demande refusée ou validée selon la décision"],
        ["Statistique", "coût carburant du chantier corrigé"],
      ],
      wichtig: "Un conflit laissé sans suite attribue deux fois le même trajet au chantier et fausse sa rentabilité.",
      ergebnis: "Aucun conflit ouvert dans l'onglet Non optimisé.",
    },
  ],

  hintergrund: [
    {
      titre: "Comment une proposition est calculée",
      txt: "L'analyse ne compare pas des adresses : elle compare des points de départ, des heures et des directions. Le détour est calculé, et c'est lui qui décide.",
      chaine: [
        { t: "Point de départ", s: "logement actif, sinon domicile" },
        { t: "Heure de départ", s: "tolérance réglable" },
        { t: "Direction", s: "calcul du détour" },
        { t: "Places", s: "véhicule et blocages" },
        { t: "Proposition", s: "avec justification" },
      ],
      geprueft: [
        "Un véhicule dont le contrôle technique est expiré n'est jamais proposé.",
        "Un conducteur sans permis valide n'est jamais proposé.",
        "Un regroupement dépassant le détour maximal réglé n'est pas proposé.",
        "Un regroupement en deçà du nombre minimal de passagers n'est pas proposé.",
      ],
    },
    {
      titre: "Ce qu'un covoiturage confirmé déclenche",
      txt: "La confirmation n'est pas un enregistrement isolé : elle engage un véhicule, informe des personnes et modifie ce que le chantier consommera.",
      chaine: [
        { t: "Covoiturage confirmé", s: "décision manuelle" },
        { t: "Véhicule engagé", s: "parc auto" },
        { t: "Personnes informées", s: "conducteur et passagers" },
        { t: "Demandes attendues", s: "carburant" },
        { t: "Coût du chantier", s: "statistique" },
      ],
    },
  ],

  zusammen: [
    ["**Direction des opérations**", "elle planifie les équipes et les horaires ; toute modification du planning fait recalculer les propositions."],
    ["**Parc auto**", "il fournit les véhicules, leurs places et leurs blocages. Un véhicule immobilisé ne peut pas être proposé."],
    ["**Gestion des logements**", "elle fournit le point de départ : un logement actif prime sur l'adresse personnelle."],
    ["**Carburant**", "un covoiturage confirmé réduit les demandes attendues ; un conflit signale un trajet payé deux fois."],
    ["**Collaborateur**", "il voit son propre covoiturage — conducteur, heure, point de rendez-vous — jamais l'adresse des autres."],
  ],
  voisins: [
    { ic: "🏠", titre: "Gestion des logements", txt: "le module qui fournit le point de départ", href: "unterkunft.html" },
    { ic: "🚐", titre: "Parc auto", txt: "véhicules, places, contrôles et blocages", href: "fuhrpark.html" },
    { ic: "⛽", titre: "Carburant", txt: "demandes, reçus et affectation des coûts", href: "kraftstoff.html" },
  ],

  notifs: {
    empfangen: [
      ["Nouvelle proposition de regroupement", "confirmer ou refuser, avec motif en cas de refus."],
      ["Modification requise", "le planning a bougé : vérifier le covoiturage et le rétablir ou le dissoudre."],
      ["Véhicule bloqué sur un covoiturage confirmé", "attribuer un autre véhicule ou dissoudre."],
      ["Conflit avec une demande de carburant", "trancher qui a réellement conduit."],
    ],
    ausgeloest: [
      ["Covoiturage confirmé", "le conducteur et les passagers"],
      ["Covoiturage dissous", "les personnes concernées, et le gestionnaire carburant"],
      ["Refus d'une proposition", "consigné au journal, avec le motif"],
    ],
  },
  aufgabenTxt: "Les propositions restées ouvertes et les conflits avec le carburant remontent dans **Mes tâches** sous forme de propositions du système. Les reprendre crée une tâche datée.",
  verlaufTxt: "Chaque confirmation, chaque refus avec son motif et chaque dissolution est enregistré avec son auteur et sa date. Le motif d'un refus n'est pas une formalité : c'est la seule trace de ce que le calcul ne pouvait pas savoir.",

  fehler: [
    {
      titre: "L'analyse ne propose rien alors que plusieurs personnes vont au même chantier",
      erkennen: "L'onglet Suggestions affiche « aucune proposition ouverte ».",
      loesen: "Vérifier les seuils : l'écart d'horaire dépasse peut-être la tolérance réglée, ou la distance entre les points de départ dépasse le maximum. Actualiser l'analyse après un changement de planning.",
      danach: "Les propositions réapparaissent dès que les conditions sont réunies.",
    },
    {
      titre: "Une proposition disparaît sans décision",
      erkennen: "Elle figurait la veille, elle n'est plus là.",
      loesen: "Le planning a changé : la personne n'est plus sur le chantier, ou l'horaire a bougé. Le journal conserve la trace de la proposition et de sa disparition.",
    },
    {
      titre: "Un covoiturage confirmé passe en modification requise",
      erkennen: "L'état change sans intervention.",
      loesen: "Le planning a été modifié après la confirmation. Ouvrir le covoiturage, vérifier que le regroupement tient encore, puis le rétablir ou le dissoudre.",
      danach: "Les personnes concernées sont informées du rétablissement comme de la dissolution.",
    },
    {
      titre: "Le carburant du chantier ne baisse pas malgré les covoiturages",
      erkennen: "L'économie confirmée progresse, le coût carburant reste stable.",
      loesen: "Vérifier l'onglet Non optimisé : des demandes de carburant subsistent pour des passagers. Un conflit non traité attribue deux fois le même trajet.",
      danach: "Le coût du chantier se corrige dès le conflit tranché.",
    },
  ],

  checkliste: {
    morgens: [
      "Actualiser l'analyse après les changements de la veille.",
      "Traiter les propositions ouvertes.",
      "Vérifier les covoiturages passés en modification requise.",
    ],
    abends: [
      "Contrôler l'onglet Non optimisé : doublons et voitures vides.",
      "Trancher les conflits avec le carburant.",
      "Vérifier qu'aucun covoiturage confirmé ne repose sur un véhicule bloqué.",
    ],
  },

  quickref: [
    ["Relancer la détection", "Suggestions → 🔄 Actualiser l'analyse", "après tout changement de planning"],
    ["Confirmer un regroupement", "Suggestions → ouvrir la proposition", "conducteur et passagers sont fixés"],
    ["Refuser une proposition", "Suggestions → refuser", "le motif est obligatoire"],
    ["Saisir un trajet à la main", "Trajets → nouveau trajet", "lorsque l'analyse ne l'a pas vu"],
    ["Repérer deux voitures pour un même chantier", "Non optimisé → doublons", "regroupable depuis cette vue"],
    ["Régler le détour maximal", "Statistique → réglages", "en kilomètres et en minutes"],
    ["Mesurer l'adhésion", "Statistique → estimé vs confirmé", "l'écart mesure ce qui est réellement suivi"],
  ],

  faq: [
    ["Un covoiturage peut-il être imposé ?", "Non. L'application propose et explique ; la confirmation est toujours manuelle. Un refus est légitime, il demande simplement un motif."],
    ["Pourquoi le motif de refus est-il obligatoire ?", "Parce qu'il documente ce que le calcul ne peut pas savoir — une contrainte personnelle, une charge à transporter, une incompatibilité. Sans motif, la même proposition reviendrait indéfiniment."],
    ["D'où vient le point de départ ?", "Du logement actif de la personne s'il existe, sinon de son adresse personnelle. C'est pourquoi une affectation de logement modifie les propositions."],
    ["Les collaborateurs voient-ils les adresses des autres ?", "Non. Chacun voit son propre covoiturage : conducteur, heure, point de rendez-vous. Jamais le domicile d'un collègue."],
    ["Les voitures privées sont-elles utilisables ?", "Cela se règle. Par défaut elles sont autorisées, et les véhicules de société sont proposés en premier."],
    ["Que se passe-t-il si le véhicule tombe en panne ?", "Le covoiturage passe en problème. Il faut attribuer un autre véhicule ou dissoudre le regroupement ; dans ce cas les demandes de carburant individuelles sont rétablies."],
    ["L'économie affichée est-elle réelle ?", "L'estimation utilise une consommation et un prix de repli, réglables. Dès qu'un reçu de carburant est déposé, c'est le montant réel qui prime. L'onglet Statistique montre l'écart entre estimé et confirmé."],
  ],

  glossar: [
    ["**Point de départ**", "le lieu d'où part la personne : logement actif s'il existe, sinon adresse personnelle."],
    ["**Détour**", "l'allongement du trajet qu'impose un regroupement, en kilomètres et en minutes."],
    ["**Doublon**", "deux personnes conduisant séparément vers le même chantier au même moment."],
    ["**Voiture vide**", "un conducteur seul alors que des places étaient disponibles à proximité."],
    ["**Économie confirmée**", "l'économie des covoiturages réellement validés, par opposition à celle estimée par l'analyse."],
  ],

  veux: [
    { q: "Traiter les propositions du jour", ou: "§ 8 · procédure F1" },
    { q: "Résoudre un doublon", ou: "§ 8 · procédure F2" },
    { q: "Traiter un conflit avec le carburant", ou: "§ 8 · procédure F3" },
    { q: "Comprendre pourquoi une proposition est faite", ou: "§ 7 · Suggestions" },
    { q: "Saisir un trajet non détecté", ou: "§ 7 · Trajets" },
    { q: "Régler le détour maximal", ou: "§ 7 · Statistique et réglages" },
    { q: "Savoir ce qu'un covoiturage change au carburant", ou: "§ 9" },
    { q: "Comprendre pourquoi rien n'est proposé", ou: "§ 12 · erreurs fréquentes" },
  ],

  quickstart: {
    intro: "Le module regarde qui part d'où, à quelle heure et vers quelle direction, calcule le détour d'un regroupement, et propose en expliquant pourquoi. Rien ne s'applique sans validation manuelle, et un refus exige un motif.",
    bereiche: [
      ["Suggestions", "les propositions et leur justification"],
      ["Trajets", "ce qui roule aujourd'hui"],
      ["Non optimisé", "doublons, voitures vides, conflits carburant"],
      ["Problèmes", "les cas à trancher"],
      ["Statistique", "estimé contre confirmé, et les réglages"],
    ],
    morgens: [
      "Actualiser l'analyse.",
      "Traiter les propositions ouvertes.",
      "Vérifier les covoiturages passés en modification requise.",
    ],
    endeTitel: "En fin de journée",
    ende: [
      "Contrôler les doublons et les voitures vides.",
      "Trancher les conflits avec le carburant.",
      "Vérifier qu'aucun covoiturage ne repose sur un véhicule bloqué.",
    ],
    regeln: [
      "L'application propose, elle n'impose jamais.",
      "Un refus exige un motif — c'est la seule trace de ce que le calcul ignore.",
      "Le point de départ est le logement actif, sinon le domicile.",
      "Un véhicule bloqué ou un permis expiré interdit le regroupement.",
      "Un changement de planning fait recalculer les propositions.",
    ],
    wenn: [
      ["Aucune proposition", "seuils trop serrés, ou analyse non actualisée"],
      ["Proposition disparue", "le planning a changé ; le journal en garde la trace"],
      ["Passage en modification requise", "le planning a bougé après la confirmation"],
      ["Carburant inchangé", "un conflit non traité attribue deux fois le même trajet"],
    ],
  },
};
