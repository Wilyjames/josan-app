export default {
  id: "statistiker",
  rolle: "statistiker",
  ic: "📊",
  titel: "statisticien",
  farbe: "#7A4E2E",
  mission: "Contrôl'économique des chantiers : collecte et affectation des coûts, comparaison aux recettes, analyse des écarts, préparation et suivi des décisions.",
  intro: "Le module répond à quatre questions : quels coûts un chantier génère réellement, lesquels sont affectables directement ou doivent être répartis, quelle est sa rentabilité actuelle, et quelles décisions permettent de la rétablir. La présente notice décrit la méthode appliquée dans l'application.",

  darf: [
    "Contrôler **tous les coûts** qui remontent des autres services, et valider ou refuser leur affectation.",
    "Définir **comment chaque nature de coût agit** sur les chantiers : direct, ou réparti selon une règle.",
    "Saisir des coûts propres et créer des catégories libres.",
    "Calculer la **rentabilité** de chaque chantier, avec la répartition forfaitaire du carburant.",
    "Lire la **qualité des données** : un chantier vert avec 50 % de données est un chantier provisoire.",
    "Analyser les causes d'un déficit, poste par poste.",
    "Préparer des **décisions** avec un responsable, un délai et une économie attendue — puis mesurer leur effet.",
  ],
  darfNicht: [
    "Modifier les données sources : un salaire, un reçu de carburant, un loyer appartiennent à leur service.",
    "Planifier, affecter, ou décider à la place de l'direction des opérations.",
    "Supprimer un coût : un coût réel n'est pas supprimé, il est reclassé.",
    "Considérer une simulation comme une décision — le simulateur ne touche jamais les données réelles.",
  ],
  rolleNote: "Le module ne constitue pas une seconde saisie. Toutes les données proviennent des services qui les ont enregistrées. Le rôle du statisticien consiste à déterminer leur affectation et à en tirer une analyse.",

  cockpit: {
    bild: "statistiker__rentab",
    legende: "Écran **Rentabilité je Chantier** : alertes économiques puis données par chantier.",
    txt: "L'écran présente d'abord les alertes économiques : chantiers en état rouge sans décision en cours, recettes non sécurisées, chantiers dont les données sont insuffisamment complètes.",
    reperes: [
      { x: 30, y: 10, titre: "Les alarmes économiques", txt: "chaque alerte appelle une décision ou un contrôle." },
      { x: 30, y: 22, titre: "« rouge et sans décision ouverte »", txt: "règle 13 : chaque chantier en état rouge doit faire l'objet d'une décision en cours." },
      { x: 30, y: 40, titre: "Recettes non sécurisées", txt: "un LN ou une facture manquants rendent des heures réalisées non facturables." },
      { x: 30, y: 55, titre: "Qualité des données", txt: "taux de complétude et éléments manquants. Un chantier dont une part importante des coûts est absente n'est pas considéré comme définitivement rentable." },
    ],
    apres: [
      "Combien de chantiers sont rouges — et combien sans décision ouverte ?",
      "source est la somme des coûts **non affectés** ?",
      "Un chantier vert repose-t-il sur une qualité de données faible ?",
      "Une recette non sécurisée dépasse-t-elle le déficit d'un chantier ?",
    ],
  },

  navigation: [
    {
      grp: "L'analyse économique", vues: [
        { label: "rentabilité je chantier", txt: "le tableau de pilotage : recettes, coûts, résultat, marge, prévision, statut, potentiel, décision — avec les alarmes en tête." },
        { label: "affectation des coûts", txt: "l'inventaire des coûts : pour chaque nature, **comment elle agit** sur les chantiers. Ce paramétrage précèdes propositions d'affectation." },
        { label: "modèle de coûts", txt: "coûts propres et catégories libres, avec leur mode de répartition et leur périodicité." },
        { label: "analyse des déficits", txt: "les chantiers en perte, du plus lourd au plus léger, avec le poste principal et une piste concrète." },
      ],
    },
    {
      grp: "Contexte", vues: [
        { label: "coûts & recettes", txt: "les factures, les dépenses, le modèle de coûts et l'objectif de marge." },
        { label: "Projekte & compléments", txt: "les projets, leur budget, leur prévu/réalisé — et les avenants qui peuvent sauver un chantier." },
        { label: "planning semaine · vue des semaines · bilan semaine · mois", txt: "d'où viennent les heures et les missions." },
        { label: "boîte chantiers · centre de données", txt: "le dossier d'un chantier, et les pièces justificatives." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "tâches, informations personnelles, fil de l'exploitation." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Lire les alarmes", txt: "**Rentabilité** : les alarmes économiques en tête. Commencez par « rouge sans décision ouverte » — elle porte sur le traitement des chantiers en état rouge." },
    { h: "09:00", titre: "Vider la file des non affectés", txt: "**Affectation des coûts** : chaque coût sans chantier fausse une rentabilité. Validez les propositions, corrigez les mauvaises, réglez les règles générales." },
    { h: "10:30", titre: "Contrôler la qualité", txt: "Un chantier vert à 50 % de données est **provisoire**. Identifiez ce qui manque : un LN, deux reçus de carburant, trois missions non clôturées." },
    { h: "13:00", titre: "Analyser un rouge", txt: "**Analyse des déficits** : chantiers déficitaires par ordre décroissant, avec le poste principal et une piste d'analyse à vérifier." },
    { h: "15:00", titre: "Préparer une décision", txt: "Une cause identifiée doit produire une décision : un responsable, un délai, une économie attendue, les modules concernés." },
    { h: "16:00", titre: "Mesurer l'effet", txt: "Les décisions prises il y a un mois ont-elles produit l'économie prévue ? Cette étape établit l'effet réel des décisions prises." },
  ],

  bereiche: [
    {
      id: "rentab", titel: "rentabilité je chantier — le tableau de pilotage",
      bild: "statistiker__rentab__voll",
      legende: "Classement : chantiers rouges, orange, données incomplètes, puis verts.",
      sehen: "Les **alarmes économiques**, puis par chantier : recettes, coûts, résultat, marge, prévision, statut, potentiel et décision en cours. Chaque chantier s'ouvre sur six volets : structure des coûts, structure des recettes, analyse des causes, centre de décision, simulation, historique.",
      tun: [
        "Ouvrir un chantier et parcourir ses six volets.",
        "Comparer marge actuelle et **Prévision** : c'est la prévision qui décide de la couleur, pas seulement le présent.",
        "Lancer une **simulation** — elle ne modifie jamais les données réelles.",
        "Créer une décision et lui donner un responsable et un délai.",
      ],
      status: [
        ["[chip:vert]vert[/chip]", "rentable et sans risque majeur : marge au-dessus du seuil, budget tenu, LN et factures complets."],
        ["[chip:ambre]Orange[/chip]", "positif mais fragile : marge faible, carburant en hausse, logement sous-occupé, heures non facturées, avenant nécessaire."],
        ["[chip:rouge]rouge[/chip]", "déficitaire ou fortement à risque : coûts supérieurs aux recettes, prévision négative, LN manquants."],
        ["**Qualité des données**", "le pourcentage de complétude, avec la liste de ce qui manque."],
      ],
      danach: [
        "Les seuils sont **réglables** (par exemple : vert ≥ 12 %, orange 5–12 %, rouge < 5 % ou prévision négative).",
        "Un chantier rentable aujourd'hui peut être **rouge** si sa prévision montre une perte certaine.",
        "Un chantier vert dont la qualité des données est faible reste **provisoire** — ne le présentez pas comme acquis.",
      ],
      att: "La marge actuelle et la prévision de fin sont deux indicateurs distincts. Un chantier présentant une marge positive et une prévision négative est classé en rouge.",
    },
    {
      id: "statzuord", titel: "affectation des coûts — comment chaque coût agit",
      bild: "statistiker__statzuord__voll",
      legende: "Ce paramétrage détermine les propositions d'affectation.",
      sehen: "L'inventaire des coûts par nature, avec le nombre de positions, le montant total, le mode d'action choisi, le statut et le résultat.",
      tun: [
        "Choisir le mode d'action de chaque nature de coût.",
        "Donner à une position une règle propre — elle l'emporte sur le réglage général.",
        "Valider ou refuser une proposition d'affectation.",
      ],
      status: [
        ["🎯 **Direkt auf EINE Chantier**", "le coût appartient clairement à un chantier (reçu de carburant d'une mission, matériel acheté pour un seul chantier)."],
        ["⚖ **Pauschal nach Einsatztagen**", "réparti au prorata des jours de chantier."],
        ["📊 **Pauschal nach Umsatz**", "réparti au prorata du chiffre d'affaires."],
        ["🔢 **Pauschal nach Missions**", "réparti au prorata du nombre de missions."],
        ["🟰 **Pauschal uniformément**", "réparti à parts égales."],
        ["[chip:bleu]automatique vorgeschlagen[/chip]", "proposition automatique ; aucun élément n'entre dans le résultat définitif avant validation."],
        ["[chip:rouge]Nicht zugeordnet[/chip]", "sans affectation fiable : reste visible en permanence, ne disparaît jamais."],
      ],
      danach: [
        "Les coûts de véhicules et leurs assurances vont sur **tous** les chantiers : le parc roule pour tout le monde.",
        "Le matériel va sur le chantier où il part.",
        "Chaque coût porte un **identifiant économique stable** (nature + module source + objet + période + chantier) : c'est ce qui empêche un double comptage.",
        "Un coût refusé n'est pas perdu : il est réparti.",
      ],
      att: "Un coût laissé sans affectation améliore artificiellement la rentabilité affichée de l'ensemble des chantiers.",
    },
    {
      id: "statkosten", titel: "modèle de coûts",
      bild: "statistiker__statkosten__voll",
      legende: "Saisie des coûts non enregistrés par les autres services.",
      sehen: "Un formulaire de saisie : catégorie (ou catégorie libre), désignation, nature, montant fixe ou taux calculé, date, chantier, mode de répartition, rythme.",
      tun: [
        "Saisir un coût que personne d'autre ne porte (frais externes, sous-traitance, prestation ponctuelle).",
        "Créer une **catégorie libre**.",
        "Choisir la répartition : direct, forfait par tête et par jour, au prorata du chiffre d'affaires, ou réparti sur plusieurs chantiers.",
        "Définir un rythme pour les coûts récurrents.",
      ],
      danach: [
        "Un coût saisi ici entre dans la rentabilité comme n'importe quel autre.",
        "La saisie porte l'auteur et la date.",
      ],
    },
    {
      id: "defizit", titel: "analyse des déficits — pourquoi ce chantier perd",
      bild: "statistiker__defizit__voll",
      legende: "Chantiers déficitaires par ordre décroissant, avec le poste principal et une piste d'analyse.",
      sehen: "Le résultat net global, le déficit total, le nombre de chantiers déficitaires et rentables, la marge moyenne. Puis chaque chantier en perte, avec le montant, le plus gros poste de coût, la marge, et une piste (💡).",
      tun: [
        "Ouvrir un chantier pour voir la décomposition complète.",
        "Vérifier la piste proposée avant de l'adopter.",
        "Transformer une cause en décision.",
      ],
      status: [
        ["💡 **Kein Recette zugeordnet**", "le chantier n'a aucune recette : souvent une facture non rattachée, pas une vraie perte."],
        ["💡 **Supplément forfaitaire macht X % der Coûts aus**", "la répartition forfaitaire pèse trop : des Besondere trajets devraient être affectées directement."],
        ["**Le plus élevé Éléments de coût**", "le poste qui explique le plus gros du déficit."],
      ],
      danach: [
        "Séparez toujours quatre choses : la cause **principale**, la cause **secondaire**, le problème **ponctuel** et le problème **structurel**.",
        "Une donnée incertaine n'est pas une cause : elle est une tâche de contrôle.",
      ],
      att: "L'analyse d'un déficit commence par la vérification des recettes rattachées. Une facture non affectée fait apparaître une perte inexistante.",
    },
    {
      id: "finanzen", titel: "coûts & recettes — la vue financière",
      bild: "statistiker__finanzen__voll",
      legende: "Factures, dépenses, modèle de coûts, objectif de marge.",
      sehen: "Les factures avec leur état, les dépenses récurrentes et ponctuelles, le modèle de coûts (par exemple : PSA 35 €/mois/personne, formation 300 €/an pour une fonction), et l'objectif de marge.",
      tun: [
        "Régler l'objectif de marge de l'entreprise.",
        "Entretenir le modèle de coûts standard.",
        "Suivre les factures payées et ouvertes.",
      ],
      danach: [
        "Distinguez toujours : recette **prévue**, **prouvée**, **facturable**, **facturée**, **encaissée**, et **potentiel ouvert**. Une facture non payée n'est pas une liquidité.",
      ],
    },
  ],

  procedures: [
    {
      num: "S1", titre: "Vider la file des coûts non affectés",
      ziel: "Qu'aucun euro ne reste sans chantier — ni sans règle de répartition.",
      voraussetzung: "Des positions en `nicht zugeordnet` dans affectation des coûts.",
      etapes: [
        { t: "Ouvrez **Affectation des coûts**.", d: "L'inventaire montre, par nature, le nombre de positions et le montant total.", bild: "statistiker__statzuord" },
        { t: "Réglez d'abord la **règle générale** de chaque nature.", d: "Les coûts de véhicules vont sur tous les chantiers ; le matériel va sur le chantier où il part. Une bonne règle générale supprime des dizaines de décisions individuelles." },
        { t: "Traitez ensuite les propositions.", d: "Validez celles qui sont justes. Une proposition **n'entre pas** dans le résultat définitif tant qu'elle n'est pas validée." },
        { t: "Donnez une règle propre aux exceptions.", d: "Une position peut porter sa propre règle — elle l'emporte sur le réglage de sa nature." },
      ],
      systemreaktion: [
        "Chaque coût validé entre dans la rentabilité du chantier concerné.",
        "Un coût refusé est **réparti**, pas supprimé.",
        "L'identifiant économique stable empêche qu'il soit compté deux fois.",
      ],
      betroffen: [
        ["rentabilité", "marge et statut de chaque chantier"],
        ["direction générale", "chiffres consolidés"],
        ["Le service source", "il voit son coût atterrir quelque part"],
      ],
      wichtig: "Une proposition d'affectation erronée est plus difficile à détecter qu'une absence d'affectation. La validation suppose une vérification.",
      ergebnis: "Le montant « nicht zugeordnet » est proche de zéro, et chaque nature de coût porte une règle explicite.",
    },
    {
      num: "S2", titre: "Analyser un chantier rouge",
      ziel: "Passer d'un chiffre négatif à une liste de causes chiffrées.",
      voraussetzung: "Un chantier en [chip:rouge]rouge[/chip].",
      etapes: [
        { t: "Vérifiez d'abord les **recettes**.", d: "« Kein recette zugeordnet » signifie souvent qu'une facture n'est pas rattachée — pas que le chantier perd. Voyez avec le LN-Management.", bild: "statistiker__defizit" },
        { t: "Regardez la **qualité des données**.", d: "Un chantier à 50 % de complétude ne peut pas être analysé sérieusement. Notez ce qui manque et réclamez-le." },
        { t: "Ouvrez la **structure des coûts**.", d: "prévu / réalisé / Pauschalisiert / Noch offen / prévision / écart, par catégorie. L'écart, pas le total, désigne le coupable." },
        { t: "Écrivez les causes, séparées.", d: "Cause principale, cause secondaire, ponctuel, structurel. Chiffrez chacune." },
      ],
      systemreaktion: [
        "Le module propose lui-même un poste principal et une piste — à vérifier, jamais à recopier.",
        "La prévision de fin de chantier est recalculée à chaque nouveau coût.",
      ],
      betroffen: [
        ["LN-Management", "les recettes non sécurisées"],
        ["direction des opérations", "les heures supplémentaires et l'organisation"],
        ["parc auto · carburant · logement", "les postes trop lourds"],
      ],
      wichtig: "Une répartition forfaitaire représentant une part importante des coûts indique que trop de dépenses ne sont pas affectées directement.",
      ergebnis: "Le chantier porte une analyse écrite : trois à cinq causes chiffrées, chacune reliée à un service.",
    },
    {
      num: "S3", titre: "Préparer une décision",
      ziel: "Transformer une cause en action, avec un responsable, un délai et une économie attendue.",
      voraussetzung: "Une analyse de causes terminée.",
      etapes: [
        { t: "Ouvrez le **Entscheidungscenter** du chantier.", d: "Il n'existe que pour les chantiers orange et rouges." },
        { t: "Créez une décision par cause.", d: "Problème, coût actuel, économie ou recette attendue, **profil responsable**, action, délai, niveau de confiance, modules touchés." },
        { t: "Simuler avant décision.", d: "Le simulateur calcule les nouveaux coûts, la nouvelle marge, le nouveau statut. **Il ne modifie jamais les données réelles.**" },
        { t: "Soumettez à la direction si l'arbitrage la dépasse.", d: "La restitution d'un véhicule ou le regroupement de logements relèvent d'une proposition chiffrée, non d'une décision du profil." },
      ],
      systemreaktion: [
        "La décision passe par les statuts : proposée → en examen → décidée → en cours → réalisée → effet confirmé, ou refusée / sans effet.",
        "L'alarme « rouge sans décision ouverte » s'éteint dès qu'une décision existe.",
      ],
      betroffen: [
        ["Le profil responsable", "il reçoit la tâche"],
        ["direction générale", "elle arbitre les décisions lourdes"],
        ["Le module concerné", "parc auto, logement, carburant, direction des opérations…"],
      ],
      wichtig: "Une décision comporte obligatoirement un responsable et un délai.",
      ergebnis: "Chaque cause importante porte une décision avec un nom, une date et un montant attendu.",
    },
    {
      num: "S4", titre: "Mesurer si la décision a marché",
      ziel: "Savoir quelles décisions produisent réellement un effet — et lesquelles n'en produisent aucun.",
      voraussetzung: "Une décision en statut « réalisée », prise il y a assez longtemps pour être mesurable.",
      etapes: [
        { t: "Ouvrez le suivi des décisions du chantier.", d: "Chaque décision porte son économie prévue et son économie obtenue." },
        { t: "Comparez.", d: "Exemple : réduire de 4 à 2 véhicules, prévu 1 150 €/mois, obtenu 820 € après 30 jours." },
        { t: "Classez le résultat.", d: "**Wirkung confirmé** ou **ohne Wirkung**. Les deux sont utiles — la seconde encore plus." },
        { t: "Recalculez le statut du chantier.", d: "Le vert obtenu est-il durable, ou la prévision replonge-t-elle ?" },
      ],
      systemreaktion: [
        "Le module conserve l'écart entre prévu et obtenu : c'est ce qui rend les futures estimations crédibles.",
        "Le statut du chantier suit le nouveau calcul.",
      ],
      betroffen: [
        ["direction générale", "elle voit ce qui marche"],
        ["Les services concernés", "leur effort a produit un résultat mesuré"],
      ],
      wichtig: "L'enregistrement d'une décision sans effet mesuré évite la reconduction de la même mesure sur d'autres chantiers.",
      ergebnis: "Chaque décision close porte un verdict chiffré, et la prévision du chantier est à jour.",
    },
  ],

  hintergrund: [
    {
      titre: "Cycle complet, du coût à la décision",
      txt: "Cycle traité par le module, sans ressaisie.",
      chaine: [
        { t: "Coût saisi", s: "par son service" }, { t: "Proposition", s: "de règle" }, { t: "Validation" },
        { t: "Rentabilité", s: "recalculée" }, { t: "Statut", s: "vert / orange / rouge" }, { t: "Causes" },
        { t: "Décision", s: "responsable + délai" }, { t: "Effet", s: "mesuré" },
      ],
      geprueft: [
        "que chaque euro n'est compté qu'une fois (identifiant économique stable)",
        "qu'un coût hors période est exclu",
        "qu'un coût refusé est réparti, pas perdu",
        "que le taux est calculé sur la base réelle, pas sur une estimation",
      ],
    },
    {
      titre: "Rattachement d'une facture par le LN-Management",
      txt: "La recette est prise en compte automatiquement et peut modifier le statut du chantier.",
      chaine: [
        { t: "LN accepté" }, { t: "facture rattachée" }, { t: "recettes", s: "facturables" },
        { t: "Marge", s: "recalculée" }, { t: "Statut", s: "peut passer au vert" },
      ],
      geprueft: ["que facturé, payé et potentiel ouvert restent distincts"],
    },
    {
      titre: "Sortie d'une mission du circuit",
      txt: "Une annulation ou un constat de non-réalisation retire les coûts correspondants.",
      chaine: [
        { t: "annulé / nicht réalisé" }, { t: "Heures", s: "retirées" }, { t: "salaire", s: "0" },
        { t: "carburant", s: "sans objet" }, { t: "Rentabilité", s: "recalculée" },
      ],
      geprueft: ["qu'une mission annulée ne porte plus de coût opérationnel actif", "que les coûts déjà engagés restent visibles, reclassés"],
    },
  ],

  zusammen: [
    ["**Comptabilité paie**", "elle sécurise le plus gros poste. Un salaire provisoire rend une rentabilité provisoire."],
    ["**Carburant**", "ses affectations et ses Besondere trajets décident de la part directe et de la part forfaitaire."],
    ["**Parc auto**", "ses coûts véhicules et ses kilomètres alimentent la répartition véhicule."],
    ["**Administration**", "formations, PSA, restauration, leasing, assurances : saisie par l'administration, affectation par le statisticien."],
    ["**Gestion du matériel**", "le matériel consommé ou perdu est un coût ; le matériel déplacé ne l'est pas."],
    ["**LN-Management**", "sécurise les recettes. Un LN manquant équivaut à une recette inexistante."],
    ["**Chef de projet**", "budget, prévu/réalisé et avenants — souvent la seule façon de ramener un chantier au vert."],
    ["**Direction générale**", "elle tranche, valide, et surveille le retour au vert."],
  ],

  voisins: [
    { ic: "✅", titre: "LN-Management", txt: "sécurisation des recettes", href: "lnb.html" },
    { ic: "💶", titre: "comptabilité paie", txt: "poste de coût le plus important", href: "lohn.html" },
    { ic: "⛽", titre: "carburant", txt: "direct ou forfaitaire, c'est lui qui décide", href: "kraftstoff.html" },
    { ic: "📁", titre: "chef de projet", txt: "les avenants qui changent la marge", href: "projektmanager.html" },
  ],

  notifs: {
    empfangen: [
      ["**Nouveau coût remonté**", "une proposition d'affectation est en attente de validation."],
      ["**Chantier passé au rouge**", "une analyse et une décision sont attendues."],
      ["**Recette non sécurisée**", "un LN ou une facture manquent."],
      ["**Qualité de données faible**", "un chantier ne peut pas être jugé en l'état."],
      ["**Décision arrivée à échéance**", "il est temps d'en mesurer l'effet."],
    ],
    ausgeloest: [
      ["Validation d'une affectation", "la rentabilité du chantier concerné"],
      ["Création d'une décision", "le profil responsable, avec sa tâche"],
      ["Confirmation d'un effet mesuré", "la direction générale"],
    ],
  },

  fehler: [
    {
      titre: "« Un chantier est rouge alors qu'il s'est bien passé »",
      erkennen: "Déficit important, et l'alerte dit « Kein recette zugeordnet ».",
      loesen: "Ce n'est pas une perte, c'est une **recette non rattachée**. Voyez avec le LN-Management : la facture existe probablement, mais elle n'est affectée à aucun chantier.",
      danach: "Une fois la facture rattachée, le chantier retrouve sa vraie couleur — parfois vert d'un coup.",
    },
    {
      titre: "« La répartition forfaitaire écrase tout »",
      erkennen: "Sur un chantier, la supplément forfaitaire représente 40 % ou plus des coûts.",
      loesen: "Trop de coûts ne sont pas affectés directement — souvent des **Besondere Trajets** côté carburant. Demandez au gestionnaire des rattacher, ou changez la règle de la nature concernée dans **Affectation des coûts**.",
      danach: "La part directe augmente, et la comparaison entre chantiers redevient honnête.",
    },
    {
      titre: "« Un coût apparaît deux fois »",
      erkennen: "Un montant identique sur deux lignes, souvent un leasing ou une réparation.",
      loesen: "La dépense a été saisie dans deux modules (administration **et** parc auto, ou événement **et** coûts véhicules). L'identifiant économique stable permet des rapprocher : supprimez la saisie en trop **dans le module d'origine**, pas ici.",
      danach: "Le coût redevient unique et la marge se corrige sur tous les chantiers concernés.",
    },
    {
      titre: "« Un chantier vert que je n'ose pas présenter »",
      erkennen: "Statut vert, mais qualité de données à 55 %.",
      loesen: "Il est **provisoire**, et le module le dit. Listez ce qui manque (LN, reçus de carburant, missions non clôturées), réclamez, et ne le présentez comme acquis qu'ensuite.",
      danach: "Une fois les données complètes, le vert est défendable — ou il ne l'était pas.",
    },
    {
      titre: "« Mes simulations ne changent rien »",
      erkennen: "Après une simulation, les chiffres réels sont inchangés.",
      loesen: "Le simulateur ne modifie pas les données réelles. Pour agir, créez une décision dans l'Entscheidungscenter.",
      danach: "La décision, elle, produit une tâche chez un responsable et un effet mesurable.",
    },
  ],

  checkliste: {
    morgens: [
      "Lire les **alarmes économiques**, en commençant par « rouge sans décision ».",
      "Regarder le montant total des coûts **non affectés**.",
      "Vérifier les chantiers dont la qualité de données est faible.",
      "Contrôler les recettes non sécurisées (LN / facture manquants).",
    ],
    abends: [
      "Valider les propositions d'affectation examinées aujourd'hui.",
      "Écrire l'analyse des chantiers rouges traités.",
      "Créer ou mettre à jour les décisions, avec responsable et délai.",
      "Mesurer les décisions arrivées à échéance.",
    ],
  },

  quickref: [
    ["Voir tous les chantiers", "rentabilité je chantier", "rouges d'abord, verts en dernier"],
    ["Régler comment un coût agit", "affectation des coûts", "la règle générale avant les cas particuliers"],
    ["Saisir un coût propre", "modèle de coûts", "catégories libres autorisées"],
    ["Comprendre une perte", "analyse des déficits", "vérifiez d'abord les recettes non rattachées"],
    ["Tester une idée", "Simulation", "ne touche jamais les données réelles"],
    ["Créer une décision", "Entscheidungscenter", "responsable + délai obligatoires"],
    ["Mesurer un effet", "suivi des décisions", "prévu vs obtenu"],
    ["Juger la fiabilité", "qualité des données", "vert + 50 % = provisoire"],
  ],

  faq: [
    ["Pourquoi ne puis-je pas corriger un coût faux moi-même ?", "Parce que statistique n'est pas une deuxième saisie. Si un reçu de carburant est faux, c'est le gestionnaire carburant qui le corrige — sinon deux versions du même euro coexisteraient, et plus personne ne saurait laquelle est vraie."],
    ["Un chantier peut-il être rouge avec une marge positive ?", "Oui, et c'est une des forces du module : le statut tient compte de la **prévision de fin**. Un chantier à +8 % qui finira à −2 700 € est rouge, et il faut agir maintenant."],
    ["Que devient un coût que je refuse ?", "Il est **réparti**, jamais supprimé. Un coût réel ne disparaît pas parce qu'on ne sait pas où le mettre."],
    ["Comment savoir si un vert est fiable ?", "Regardez la **Qualité des données**. Un chantier vert dont il manque deux reçus de carburant, un LN et trois missions non clôturées n'est pas vert : il est provisoire."],
    ["Une simulation peut-elle casser quelque chose ?", "Non. Elle calcule une hypothèse et l'affiche. Rien n'est écrit. Les scénarios peuvent être testés sans effet sur les données."],
    ["Qui décide de retirer un véhicule ou de regrouper des logements ?", "La décision relève de la direction générale. Le rôle du statisticien consiste à chiffrer la mesure, à désigner le responsable et à documenter la proposition."],
    ["À quoi sert d'enregistrer une décision « sans effet » ?", "À ne pas la reproduire ailleurs. Un module qui n'enregistre que ses succès finit par produire des estimations que personne ne croit."],
  ],

  glossar: [
    ["**Marge sur coûts directs**", "la marge sur coûts directs."],
    ["**Prévision**", "la prévision de résultat en fin de chantier."],
    ["**Pauschalisierung**", "la répartition d'un coût commun sur plusieurs chantiers, selon une règle."],
    ["**Supplément forfaitaire**", "la part de coûts qui arrive par répartition et non en direct."],
    ["**Qualité des données**", "le pourcentage de complétude des données d'un chantier."],
    ["**Entscheidungscenter**", "le centre de décision d'un chantier orange ou rouge."],
    ["**Wirkung confirmé**", "la décision a produit l'effet attendu, mesuré."],
    ["**Leerstand**", "un logement payé mais inoccupé — un coût sans contrepartie."],
  ],

  veux: [
    { q: "**vider la file des coûts non affectés**", ou: "§ 8 · procédure S1" },
    { q: "**analyser un chantier rouge**", ou: "§ 8 · procédure S2" },
    { q: "**préparer une décision** chiffrée", ou: "§ 8 · procédure S3" },
    { q: "**mesurer si une décision a marché**", ou: "§ 8 · procédure S4" },
    { q: "**tester un scénario** sans rien casser", ou: "§ 7 · rentabilité (simulation)" },
    { q: "**comprendre une répartition forfaitaire** trop lourde", ou: "§ 12 · erreurs fréquentes" },
    { q: "**savoir si un chantier vert est fiable**", ou: "§ 7 · qualité des données" },
    { q: "**saisir un coût** que personne ne porte", ou: "§ 7 · modèle de coûts" },
  ],

  quickstart: {
    sous: "Quatre questions, dans cet ordre : que coûte ? où l'affecter ? est-ce rentable ? que décider ?",
    intro: "Le profil ne saisit pas de données d'exploitation. Il paramètre le mode d'action des coûts, valide les affectations, analyse les écarts et mesure l'effet des décisions.",
    bereiche: [
      ["**Rentabilité je Chantier**", "le tableau de pilotage et les alarmes"],
      ["**Affectation des coûts**", "comment chaque nature de coût agit"],
      ["**Modèle de coûts**", "coûts propres et catégories libres"],
      ["**Analyse des déficits**", "les pertes, du plus lourd au plus léger"],
      ["**Entscheidungscenter**", "les décisions, leur responsable, leur effet"],
      ["**Simulation**", "tester sans rien écrire"],
    ],
    morgens: [
      "Lire les alarmes économiques, « rouge sans décision » en premier.",
      "Regarder le total des coûts non affectés.",
      "Repérer les chantiers à faible qualité de données.",
      "Vérifier les recettes non sécurisées.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Valider les affectations examinées.",
      "Écrire les causes des chantiers rouges traités.",
      "Créer les décisions manquantes, avec responsable et délai.",
      "Mesurer les décisions arrivées à échéance.",
    ],
    regeln: [
      "**Statistique n'est pas une deuxième saisie.** Corrigez à la source.",
      "**Vérifiez les recettes avant d'accuser les coûts.**",
      "**Un coût refusé est réparti, jamais supprimé.**",
      "**Vert + données incomplètes = provisoire.**",
      "**Une décision sans responsable ni délai n'est pas une décision.**",
    ],
    wenn: [
      ["Un chantier est rouge sans raison", "cherchez une facture non rattachée (LN-Management)"],
      ["La supplément forfaitaire écrase tout", "trop de coûts non affectés directement — voyez le carburant"],
      ["Un coût apparaît deux fois", "double saisie dans deux modules — corrigez à la source"],
      ["Un vert semble trop beau", "regardez la qualité des données"],
      ["Une simulation ne change rien", "c'est normal : créez une décision pour agir"],
    ],
  },
};
