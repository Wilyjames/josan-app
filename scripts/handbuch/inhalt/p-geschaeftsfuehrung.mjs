export default {
  id: "geschaeftsfuehrung",
  rolle: "chefin",
  ic: "💼",
  titel: "Direction générale",
  farbe: "#7A2F3E",
  mission: "Consolidation des données de tous les services, synthèse quotidienne des points bloquants, assignation de tâches et arbitrages.",
  intro: "Le profil donne accès à l'ensemble des écrans. Le suivi quotidien repose sur trois d'entre eux : tableau chiffré, Morgen-Digest et rapports. Les autres écrans servent à la vérification ponctuelle.",

  darf: [
    "Voir **tous les chiffres de tous les services** dans le tableau chiffré.",
    "Lire le **Morgen-Digest** : ce qui bloque aujourd'hui, classé par urgence.",
    "Recevoir les **Rapports** que chaque service fait remonter.",
    "**Assigner une tâche** à n'importe quel profil, et suivre son avancement.",
    "Statuer sur les **Acomptes** et les **Entretiens**, réservés à ce profil.",
    "Voir l'écart entre montant carburant proposé et accordé, les notes de fiabilité et les cas.",
    "Accéder au **Historique global** et à tous les écrans opérationnels.",
    "Modifier la matrice des **droits d'écriture** du tableau de planification.",
  ],
  darfNicht: [
    "Accéder au **État du système / Diagnose** : il est exclusif à l'administrateur.",
    "Ouvrir un dossier médical : il n'existe que chez l'administration, et chaque accès y est tracé.",
    "Retirer l'administrateur de la matrice des droits.",
  ],
  rolleNote: "L'assignation de tâches et le suivi de leur avancement constituent le principal moyen d'action du profil.",

  cockpit: {
    bild: "chefin__gfcockpit",
    legende: "Écran **Tableau chiffré** : données consolidées de tous les services.",
    txt: "L'écran repose sur la formule *bénéfice = recettes − salaire − carburant − Kfz − administration*. Il présente ensuite la synthèse quotidienne, puis un tableau de bord par service.",
    reperes: [
      { x: 30, y: 10, titre: "La formule", txt: "recettes diminuées des salaires, du carburant, des coûts de véhicules et des frais administratifs." },
      { x: 25, y: 20, titre: "Les grands totaux", txt: "recettes · coûts gesamt · bénéfice, puis le détail par nature." },
      { x: 30, y: 42, titre: "Morgen-Digest", txt: "classement des points bloquants, avec accès direct à l'écran de traitement." },
      { x: 30, y: 72, titre: "Dashboards je département", txt: "un bloc par service, avec ses indicateurs principaux et ses alertes." },
    ],
    apres: [
      "Résultat et poste à l'origine d'un éventuel déficit.",
      "Priorités indiquées par la synthèse quotidienne.",
      "Nombre de chantiers en état rouge.",
      "Services présentant des demandes non traitées.",
    ],
  },

  navigation: [
    {
      grp: "Direction", vues: [
        { label: "tableau chiffré", txt: "tous les chiffres de tous les services, le digest du matin et un tableau de bord par service." },
        { label: "rapports", txt: "les rapports que chaque service fait remonter, avec leurs chiffres clés." },
        { label: "coordination · Toutes les tâches · objectifs · Suivi", txt: "outils du chef d'équipe également accessibles : assignation, définition d'objectifs, surveillance des écarts." },
      ],
    },
    {
      grp: "Économie", vues: [
        { label: "rentabilité · affectation des coûts · modèle de coûts · analyse des déficits", txt: "la vue complète du statisticien." },
        { label: "coûts & recettes · mois & statistique", txt: "les finances et le mois." },
        { label: "Projekte & compléments", txt: "les projets, leur budget et leurs avenants." },
        { label: "salaire (automatisch) · paie mensuelle · salaires horaires · bulletins de paie", txt: "toute la paie." },
      ],
    },
    {
      grp: "Opérations", vues: [
        { label: "Tableau de bord · planning semaine · vue des semaines · bilan semaine", txt: "la planification, en lecture et en écriture." },
        { label: "carburant · parc auto (11 écrans) · matériel · justificatifs de prestation", txt: "les files de chaque service." },
        { label: "logement · covoiturage", txt: "logements et covoiturages." },
        { label: "WhatsApp · confirmations · réalisation · messages · demandes · absences", txt: "communication et demandes, dont les acomptes et entretiens, réservés à la direction." },
      ],
    },
    {
      grp: "Personnel et traçabilité", vues: [
        { label: "documents · formations · congés · coûts · PSA · Documents médicaux", txt: "la vue de l'administration." },
        { label: "Notation & Stellungnahme", txt: "les incidents et les notes de fiabilité." },
        { label: "historique", txt: "le journal global de toutes les décisions." },
        { label: "données de base · stockage · centre de données", txt: "les données de référence et les pièces." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:30", titre: "Le digest", txt: "**Tableau chiffré → Morgen-Digest**. Sept lignes au plus : missions non confirmées, reçus manquants, documents qui expirent, chantiers sans LN, chantiers dans le rouge, matériel en retard. Chaque ligne s'ouvre." },
    { h: "08:00", titre: "Les chiffres", txt: "recettes, coûts, bénéfice. Puis les dashboards par service : chacun a deux ou trois chiffres et ses alertes. Un service dont les alertes montent trois jours de suite mérite une conversation." },
    { h: "09:00", titre: "Assigner", txt: "Ce que le digest a montré devient une tâche datée chez quelqu'un. L'assignation transforme le constat en tâche datée." },
    { h: "11:00", titre: "Demandes réservées à la direction", txt: "**Demandes** : les acomptes et les entretiens. Personne d'autre ne les voit." },
    { h: "14:00", titre: "Les chantiers rouges", txt: "**Rentabilité** : les alarmes économiques. Un chantier rouge sans décision ouverte est un problème de pilotage, pas de chantier." },
    { h: "16:00", titre: "Les rapports", txt: "**Rapports** : ce que chaque service fait remonter, avec ses chiffres. Ces rapports constituent le reporting des services." },
    { h: "Vendredi", titre: "L'avancement", txt: "**Suivi** et **Toutes les tâches** : état d'aboutissement des demandes de la semaine et des objectifs du chef d'équipe." },
  ],

  bereiche: [
    {
      id: "gfcockpit", titel: "tableau chiffré — la maison en un écran",
      bild: "chefin__gfcockpit__voll",
      legende: "Données consolidées, synthèse quotidienne et tableaux de bord par service.",
      sehen: "Les grands totaux (recettes, coûts, bénéfice) puis leur décomposition (salaire, carburant, Kfz, administration). En dessous, le **Morgen-Digest** et les **dashboards par service**.",
      tun: [
        "Ouvrir chaque ligne du digest (**Öffnen**) — elle mène à l'écran où l'on agit.",
        "Comparer les services entre eux.",
        "Repérer le poste qui creuse le résultat.",
      ],
      status: [
        ["**Bénéfice négatif**", "les coûts dépassent les recettes rattachées — vérifiez d'abord si des recettes manquent."],
        ["**⚠ dans un dashboard**", "une alerte propre au service : demandes ouvertes, reçus manquants, non confirmés."],
      ],
      danach: [
        "Les chiffres sont calculés en direct : ils suivent chaque décision prise dans les services.",
        "Un bénéfice très négatif au début d'un mois est normal — les recettes arrivent après les coûts.",
      ],
      att: "Le résultat s'interprète au regard des recettes non rattachées. Une facture non affectée à un chantier fait apparaître une perte inexistante.",
    },
    {
      id: "digest", titel: "Morgen-Digest — quoi faire en premier",
      bild: "chefin__gfcockpit",
      legende: "Synthèse quotidienne des points bloquants.",
      sehen: "Une salutation, puis **Aujourd'hui zuerst** suivi des blocages classés : missions non confirmées, reçus de carburant manquants, documents qui expirent, personnes non planifiables, chantiers sans LN, chantiers en perte, matériel en retard.",
      tun: [
        "Ouvrir chaque ligne.",
        "Transformer les lignes qui reviennent en tâches assignées.",
      ],
      danach: [
        "Le digest est recalculé chaque matin : il ne garde pas les lignes réglées.",
        "Une ligne qui revient jour après jour est un problème structurel, pas un oubli.",
      ],
    },
    {
      id: "berichte", titel: "rapports — le reporting sans réunion",
      bild: "chefin__berichte__voll",
      legende: "Rapports transmis par les services, avec leurs indicateurs.",
      sehen: "Les rapports récents en tête, puis tous les rapports filtrables par service. Chacun porte un texte court et des chiffres clés (demandes traitées, montant, reçus manquants, chantiers ouverts, escalades).",
      tun: [
        "Filtrer par service.",
        "Lire les chiffres clés sans ouvrir le service.",
        "Supprimer un rapport obsolète.",
      ],
      danach: [
        "Un service qui ne remonte plus de rapport est un signal en soi.",
      ],
    },
    {
      id: "rentab", titel: "rentabilité — les chantiers qui coûtent",
      bild: "chefin__rentab__voll",
      legende: "Vue de rentabilité et alertes économiques.",
      sehen: "Les alarmes, puis chaque chantier avec ses recettes, ses coûts, son résultat, sa marge, sa prévision, son statut et sa décision en cours.",
      tun: [
        "Repérer les chantiers rouges **sans décision ouverte**.",
        "Ouvrir un chantier pour voir causes, décisions et simulations.",
        "Arbitrer les mesures lourdes : rendre un véhicule, regrouper des logements, préparer un avenant.",
      ],
      danach: [
        "Un chantier rentable aujourd'hui peut être rouge si sa **prévision** est négative.",
        "Un chantier vert dont la qualité de données est faible reste provisoire.",
      ],
      att: "Le statisticien chiffre et propose ; la décision relève de la direction. Un chantier rouge sans décision en cours signale un arbitrage non rendu.",
    },
    {
      id: "todosall", titel: "Toutes les tâches",
      bild: "chefin__todosall__voll",
      legende: "Ensemble des tâches, tous services, avec filtres.",
      sehen: "Les compteurs, les filtres par service, statut, priorité et échéance, et les tâches groupées par service.",
      tun: [
        "**＋ Tâche zuweisen** — à n'importe quel profil.",
        "Suivre l'avancement, lire les réponses et les dates proposées.",
        "Filtrer sur ce qui est en retard.",
      ],
      danach: [
        "Le profil assigné reçoit la tâche dans son écran, avec la priorité et l'échéance.",
        "La boucle est bidirectionnelle : il peut proposer une date, poser une question, tenir au courant.",
      ],
    },
    {
      id: "antr", titel: "demandes — acomptes et entretiens",
      bild: "chefin__antr__voll",
      legende: "Deux types de demandes relèvent exclusivement de la direction.",
      sehen: "Toutes les demandes, dont les **Acomptes** (avances) et les **Entretiens** (entretiens) que la direction des opérations ne voit pas.",
      tun: [
        "Décider une avance, avec son montant.",
        "Traiter une demande d'entretien.",
        "Consulter les congés et maladies traités par les autres.",
      ],
      danach: [
        "Une avance accordée descend chez la comptabilité paie, qui l'applique.",
        "La décision revient au demandeur avec son motif, dans sa langue.",
      ],
    },
    {
      id: "ueberwachung", titel: "Suivi — le droit de regard",
      bild: "chefin__ueberwachung__voll",
      legende: "Consultation directe, sans transmission préalable.",
      sehen: "Les écarts entre montant carburant proposé et accordé, avec la note du gestionnaire, et la somme des écarts.",
      tun: [
        "Contrôler la justification de chaque écart.",
        "Repérer une pratique qui dérive.",
      ],
      danach: [
        "Le montant qui entre dans les coûts est toujours celui qui a été **accordé**.",
        "Cet écran est partagé avec le chef d'équipe et l'administrateur.",
      ],
    },
    {
      id: "verlauf", titel: "historique — qui a fait quoi",
      bild: "chefin__verlauf",
      legende: "Journal complet, filtrable et exportable.",
      sehen: "Chaque décision : domaine, action, date, auteur et rôle, état avant et après, motif, pièces.",
      tun: ["Filtrer, exporter, retrouver l'origine d'un changement."],
      danach: ["L'historique ne se corrige jamais. Une erreur se répare par une action qui laisse sa propre trace."],
    },
  ],

  procedures: [
    {
      num: "G1", titre: "La revue du matin en dix minutes",
      ziel: "Identifier les points bloquants et les assigner.",
      voraussetzung: "Rien — c'est le premier geste de la journée.",
      etapes: [
        { t: "Ouvrez **Tableau chiffré**.", d: "Lisez le bénéfice et sa décomposition. Un chiffre inattendu s'explique presque toujours par un poste, pas par une dérive générale.", bild: "chefin__gfcockpit" },
        { t: "Lisez le **Morgen-Digest**.", d: "« aujourd'hui zuerst » donne la priorité. Ouvrez les deux ou trois lignes qui comptent." },
        { t: "Regardez les dashboards par service.", d: "Chacun a ses alertes. Une alerte isolée n'est rien ; la même trois jours de suite est un sujet." },
        { t: "Assignez.", d: "Conversion des constats en tâches datées. Les éléments non enregistrés dans l'application ne font l'objet d'aucun suivi." },
      ],
      systemreaktion: [
        "Le digest est recalculé chaque matin et ne conserve pas les lignes réglées.",
        "Les tâches assignées apparaissent chez les personnes concernées.",
      ],
      betroffen: [
        ["Chaque profil assigné", "sa charge du jour"],
        ["chef d'équipe", "il voit les mêmes tâches et les fait aboutir"],
      ],
      ergebnis: "Le digest est traité, et chaque ligne qui restait ouverte porte un nom et une date.",
    },
    {
      num: "G2", titre: "Arbitrer un chantier rouge",
      ziel: "Statuer sur une décision préparée par le statisticien.",
      voraussetzung: "Une alarme « rouge sans décision ouverte ».",
      etapes: [
        { t: "Ouvrez **Rentabilité** et le chantier concerné.", d: "Lisez l'analyse des causes : elle est chiffrée, poste par poste.", bild: "chefin__rentab" },
        { t: "Vérifiez d'abord les recettes.", d: "« Aucune recette affectée » veut souvent dire qu'une facture n'est pas rattachée — pas que le chantier perd." },
        { t: "Lisez les décisions proposées.", d: "Chacune porte une économie attendue, un responsable, un délai et un niveau de confiance." },
        { t: "Tranchez, et laissez la trace.", d: "Accepter, refuser, ou demander une simulation complémentaire. Une décision non tranchée reste une alarme." },
      ],
      systemreaktion: [
        "La décision passe en statut « décidée », puis « en cours », puis « réalisée ».",
        "Son effet est mesuré ensuite : prévu contre obtenu.",
      ],
      betroffen: [
        ["statisticien", "il suit l'effet"],
        ["Le service concerné", "parc auto, logement, carburant, direction des opérations…"],
        ["chef de projet", "si la solution passe par un avenant"],
      ],
      wichtig: "Un refus constitue une décision et doit être enregistré. L'absence d'arbitrage prolonge la situation déficitaire.",
      ergebnis: "L'alarme « rouge sans décision ouverte » a disparu, et la décision porte un responsable et un délai.",
    },
    {
      num: "G3", titre: "Assurer l'aboutissement des tâches assignées",
      ziel: "Assurer l'aboutissement des tâches assignées.",
      voraussetzung: "Des tâches assignées les jours précédents.",
      etapes: [
        { t: "Ouvrir **Toutes les tâches** et filtrer sur les tâches assignées depuis ce profil.", d: "Regardez d'abord les tâches en retard.", bild: "chefin__todosall" },
        { t: "Lisez les réponses.", d: "Une date proposée, une question, un blocage : la boucle est faite pour ça." },
        { t: "Décidez pour les tâches bloquées.", d: "Une tâche `blockiert` attend une décision de quelqu'un — souvent la vôtre." },
        { t: "Contrôlez avant de clore.", d: "Passage en `contrôlé` après vérification effective, non sur simple déclaration." },
      ],
      systemreaktion: [
        "Le compteur « en retard » se déclenche à l'échéance.",
        "Le chef d'équipe voit le même tableau et peut prendre le relais.",
      ],
      betroffen: [
        ["chef d'équipe", "il fait aboutir au quotidien"],
        ["Les profils assignés", "leur charge et leurs priorités"],
      ],
      ergebnis: "Aucune tâche assignée n'est en retard sans explication.",
    },
    {
      num: "G4", titre: "Décider un acompte",
      ziel: "Traiter une demande relevant exclusivement de la direction.",
      voraussetzung: "Une demande d'avance déposée par un collaborateur.",
      etapes: [
        { t: "Ouvrez **Demandes**.", d: "Les acomptes et les entretiens ne sont visibles que depuis ce profil.", bild: "chefin__antr" },
        { t: "Regardez le contexte.", d: "Le compteur d'heures de la personne, ses avances précédentes, son solde carburant." },
        { t: "Décidez.", d: "Accordez avec un montant, ou refusez avec un motif — il partira dans sa langue." },
      ],
      systemreaktion: [
        "Une avance accordée descend chez la comptabilité paie, qui l'applique et suit son remboursement.",
        "Le demandeur reçoit la décision avec le motif.",
      ],
      betroffen: [
        ["comptabilité paie", "application et suivi"],
        ["collaborateur", "notification"],
      ],
      ergebnis: "La demande porte un statut définitif, et la comptabilité paie a ce qu'il lui faut.",
    },
  ],

  hintergrund: [
    {
      titre: "Origine des données du tableau chiffré",
      txt: "Les données proviennent des services concernés.",
      chaine: [
        { t: "direction des opérations", s: "heures planifiées et constatées" }, { t: "salaire", s: "masse salariale" },
        { t: "carburant", s: "montants accordés" }, { t: "parc auto", s: "coûts véhicules" },
        { t: "administration", s: "coûts RH" }, { t: "Gestion des LN", s: "recettes" }, { t: "tableau chiffré" },
      ],
      geprueft: ["que chaque euro n'est compté qu'une fois", "que les recettes non rattachées restent visibles"],
    },
    {
      titre: "Assignation d'une tâche",
      txt: "Le suivi est établi par l'application.",
      chaine: [
        { t: "Tâche assignée" }, { t: "Profil notifié" }, { t: "Réponse / date proposée" },
        { t: "Avancement" }, { t: "Contrôle", s: "contrôlé" }, { t: "Digest", s: "la ligne disparaît" },
      ],
      geprueft: ["que l'échéance déclenche le compteur de retard", "que le chef d'équipe voit la même chose"],
    },
    {
      titre: "Arbitrage d'un chantier en état rouge",
      txt: "La décision est transmise au service responsable ; son effet est mesuré.",
      chaine: [
        { t: "Décision" }, { t: "Service responsable", s: "tâche" }, { t: "Mise en œuvre" },
        { t: "Coûts", s: "recalculés" }, { t: "Effet", s: "mesuré" }, { t: "Statut", s: "vert ?" },
      ],
      geprueft: ["que l'économie obtenue est comparée à l'économie prévue"],
    },
  ],

  zusammen: [
    ["**Chef d'équipe**", "relais opérationnel : assure l'aboutissement des demandes et transmet les escalades."],
    ["**Statisticien**", "chiffre et propose ; la décision relève de la direction. Un chantier rouge sans décision correspond à un arbitrage en attente."],
    ["**Direction des opérations**", "elle tient la production. Son taux de confirmation est l'indicateur de santé le plus rapide."],
    ["**Comptabilité paie**", "fournit la masse salariale et applique les décisions relatives aux avances."],
    ["**Gestion des LN**", "il sécurise les recettes. Un chantier sans LN est du travail non facturable."],
    ["**Administration**", "elle tient la conformité. Un blocage chez elle immobilise une personne et un salaire."],
    ["**Administrateur**", "assure le suivi technique de l'application ; son écran de diagnostic n'est pas accessible depuis ce profil."],
  ],

  voisins: [
    { ic: "🎯", titre: "chef d'équipe", txt: "relais opérationnel", href: "teamleiter.html" },
    { ic: "📊", titre: "statisticien", txt: "préparation des arbitrages", href: "statistiker.html" },
    { ic: "👑", titre: "administrateur", txt: "la santé technique et les comptes", href: "administrator.html" },
    { ic: "🧭", titre: "direction des opérations", txt: "le cœur de la production", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Morgen-Digest**", "chaque matin : ce qui bloque, classé."],
      ["**Acompte / Entretien**", "une demande réservée à la direction."],
      ["**Chantier passé au rouge**", "un arbitrage se prépare."],
      ["**Escalade**", "un blocage que les services n'ont pas résolu."],
      ["**Rapport d'un service**", "un rapport est arrivé."],
      ["**Tâche assignée en retard**", "elle a dépassé son échéance."],
    ],
    ausgeloest: [
      ["Assignation d'une tâche", "le profil concerné, et le chef d'équipe voit le tableau"],
      ["Décision favorable sur une avance", "la comptabilité paie et le demandeur"],
      ["Arbitrage d'une décision économique", "le statisticien et le service responsable"],
      ["Modification de la matrice des droits", "les profils concernés"],
    ],
  },

  fehler: [
    {
      titre: "« Le bénéfice est catastrophique »",
      erkennen: "Un bénéfice très négatif au tableau chiffré.",
      loesen: "Vérifiez d'abord les **recettes**. Un chiffre d'affaires à zéro alors que des chantiers ont été livrés signifie que les factures ne sont pas rattachées : c'est un sujet pour le Gestion des LN, pas une perte réelle. Ensuite seulement, regardez les postes de coût.",
      danach: "Une fois les factures rattachées, le résultat se corrige souvent d'un coup.",
    },
    {
      titre: "« Je vois tout, je ne sais pas par où commencer »",
      erkennen: "La consultation de nombreux écrans ne débouche sur aucune conclusion.",
      loesen: "Trois écrans suffisent : **Tableau chiffré**, **Morgen-Digest**, **Rapports**. Le reste est là pour vérifier une hypothèse, pas pour explorer. Descendez dans le détail seulement quand une ligne du digest revient plusieurs jours.",
      danach: "La revue du matin tient en dix minutes, et se termine par des tâches assignées.",
    },
    {
      titre: "« Les mêmes lignes reviennent chaque jour dans le digest »",
      erkennen: "Chantiers sans LN, reçus manquants, documents expirés : identiques depuis une semaine.",
      loesen: "Ce ne sont plus des incidents, ce sont des processus qui ne tournent pas. Assignez une tâche au service concerné **avec une échéance**, et confiez le suivi au chef d'équipe.",
      danach: "Une ligne structurelle traitée disparaît définitivement, au lieu de revenir chaque matin.",
    },
    {
      titre: "« Une décision économique n'aboutit jamais »",
      erkennen: "Un chantier reste rouge, avec une décision en statut « proposée » depuis des semaines.",
      loesen: "Une décision proposée attend un arbitrage — le vôtre. Tranchez : acceptez, refusez, ou demandez une simulation. Le refus documenté vaut mieux que l'attente.",
      danach: "Le statut avance, et l'effet devient mesurable.",
    },
  ],

  checkliste: {
    morgens: [
      "**Tableau chiffré** : bénéfice et décomposition.",
      "**Morgen-Digest** : « aujourd'hui zuerst » et les lignes ouvertes.",
      "Les dashboards par service : quelles alertes montent ?",
      "**Demandes** : un acompte ou un entretien en attente ?",
    ],
    abends: [
      "Assigner ce qui a été vu et non traité.",
      "Lire les **Rapports** arrivés.",
      "Vérifier l'avancement des tâches en retard.",
      "Regarder les chantiers rouges sans décision.",
    ],
  },

  quickref: [
    ["La vue d'ensemble", "tableau chiffré", "bénéfice = recettes − salaire − carburant − Kfz − administration"],
    ["Quoi faire en premier", "Morgen-Digest", "chaque ligne s'ouvre sur l'écran d'action"],
    ["Le reporting", "rapports", "chaque service remonte sa situation"],
    ["Assigner", "Toutes les tâches → ＋", "échéance et priorité"],
    ["Arbitrer un chantier", "rentabilité → le chantier", "causes, décisions, simulation"],
    ["Décider une avance", "demandes", "visibles depuis ce profil uniquement"],
    ["Contrôler les écarts", "Suivi", "la note du gestionnaire fait foi"],
    ["Retrouver une décision", "historique", "filtrable, exportable"],
  ],

  faq: [
    ["Pourquoi n'ai-je pas accès à l'état du système ?", "Cet écran est réservé à l'administrateur : il expose des informations techniques et des opérations de réparation de données. L'ensemble des écrans métier reste accessible."],
    ["Puis-je voir les dossiers médicaux ?", "Non. Ils n'existent que chez l'administration, et chaque accès y est enregistré. C'est une exigence du RGPD, pas un défaut de droits."],
    ["Le tableau chiffré est-il fiable en début de mois ?", "Les coûts arrivent avant les recettes : un début de mois affiche presque toujours un résultat négatif. Ce qui compte est la tendance et la prévision, pas l'instantané."],
    ["Dois-je passer par le chef d'équipe pour assigner une tâche ?", "Non : l'assignation directe à tout profil est possible. Le suivi quotidien relève toutefois du chef d'équipe."],
    ["À quoi sert un rapport si je peux voir les écrans ?", "À obtenir le regard du service sur sa propre situation, pas seulement ses chiffres. Un rapport qui ne vient plus est déjà une information."],
  ],

  glossar: [
    ["**Tableau chiffré**", "l'écran des chiffres consolidés de tous les services."],
    ["**Morgen-Digest**", "le résumé quotidien de ce qui bloque, classé par priorité."],
    ["**Rapport**", "un rapport remonté par un service."],
    ["**Acompte**", "une avance sur salaire, décidée par la direction."],
    ["**Entretien**", "une demande d'entretien, réservée à la direction."],
    ["**Marge sur coûts directs**", "la marge sur coûts directs d'un chantier."],
  ],

  veux: [
    { q: "**faire ma revue du matin**", ou: "§ 8 · procédure G1" },
    { q: "**arbitrer un chantier rouge**", ou: "§ 8 · procédure G2" },
    { q: "**faire aboutir** ce que j'ai demandé", ou: "§ 8 · procédure G3" },
    { q: "**décider une avance**", ou: "§ 8 · procédure G4" },
    { q: "**comprendre un bénéfice négatif**", ou: "§ 12 · erreurs fréquentes" },
    { q: "**lire les rapports** des services", ou: "§ 7 · rapports" },
    { q: "**contrôler les écarts** de carburant", ou: "§ 7 · Suivi" },
    { q: "**retrouver qui a décidé quoi**", ou: "§ 7 · historique" },
  ],

  quickstart: {
    sous: "Trois écrans le matin, des tâches assignées, des arbitrages rendus.",
    intro: "L'ensemble des écrans est accessible ; le suivi quotidien repose sur trois d'entre eux.",
    bereiche: [
      ["**Tableau chiffré**", "les chiffres de tous les services"],
      ["**Morgen-Digest**", "ce qui bloque aujourd'hui"],
      ["**Rapports**", "ce que chaque service remonte"],
      ["**Toutes les tâches**", "assigner et suivre"],
      ["**Rentabilité**", "les chantiers à arbitrer"],
      ["**Demandes**", "acomptes et entretiens, réservés à la direction"],
    ],
    morgens: [
      "Lire le bénéfice et sa décomposition.",
      "Traiter le « aujourd'hui zuerst » du digest.",
      "Regarder les alertes par service.",
      "Vérifier les demandes réservées à la direction.",
    ],
    endeTitel: "En fin de journée",
    ende: [
      "Assigner ce qui a été vu et non traité.",
      "Lire les rapports arrivés.",
      "Suivre les tâches en retard.",
      "Trancher les décisions économiques en attente.",
    ],
    regeln: [
      "**Vérifiez les recettes avant de conclure à une perte.**",
      "**Trois écrans suffisent le matin** ; le reste sert à vérifier.",
      "**Une ligne qui revient chaque jour est structurelle** — assignez-la.",
      "**Une décision non tranchée coûte plus cher qu'un refus.**",
      "**Ce qui n'est pas dans l'app ne sera pas suivi.**",
    ],
    wenn: [
      ["Le bénéfice est très négatif", "cherchez d'abord les factures non rattachées"],
      ["Point d'entrée du suivi quotidien", "tableau chiffré, Digest, rapports — puis assignez"],
      ["Les mêmes lignes reviennent", "ce n'est plus un incident : assignez avec une échéance"],
      ["Une décision stagne", "un arbitrage est attendu, non une analyse supplémentaire"],
    ],
  },
};
