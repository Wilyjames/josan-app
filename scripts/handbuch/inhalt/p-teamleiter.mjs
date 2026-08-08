export default {
  id: "teamleiter",
  rolle: "teamleiter",
  ic: "🎯",
  titel: "chef d'équipe",
  farbe: "#A2622F",
  mission: "Coordination des services : objectifs, assignation et suivi des tâches, traitement des escalades, surveillance des écarts.",
  intro: "La fonction consiste à assurer l'aboutissement des travaux des différents services. L'écran de coordination présente en une page les objectifs du jour et de la semaine, les tâches ouvertes et en retard, les demandes sans réponse et les escalades. Ces éléments sont convertis en tâches assignées et datées.",

  darf: [
    "Fixer et suivre les **objectifs** du jour et de la semaine, service par service.",
    "**Assigner une tâche** à n'importe quel profil, et suivre son avancement.",
    "Recevoir les **escalades** : LN refusé deux fois, confirmations en retard.",
    "Voir l'**écart** entre montant carburant proposé et montant accordé, avec les motifs.",
    "Accéder au **Historique global** : qui a fait quoi, partout.",
    "Modifier la **matrice des droits d'écriture** du tableau de planification.",
    "Participer au canal Sakra avec le LN-Management et la direction.",
    "Consulter les notes de fiabilité et les prises de position.",
  ],
  darfNicht: [
    "Faire le travail à la place d'un service — assigner n'est pas exécuter.",
    "Voir les documents médicaux : ils n'existent que chez l'administration.",
    "Accéder au état du système : il est exclusif à l'administrateur.",
    "Retirer l'administrateur de la matrice des droits — c'est le seul verrou non négociable.",
  ],
  rolleNote: "Le chef d'équipe, l'administrateur et la direction générale peuvent modifier la matrice des droits d'écriture du tableau de planification. Deux garanties s'appliquent : l'administrateur ne peut pas en être retiré, et un paramétrage vide ou invalide rétablit la règle standard.",

  cockpit: {
    bild: "teamleiter__koord",
    legende: "Écran **Coordination — Lage heute**.",
    txt: "L'écran présente les éléments non aboutis : état des objectifs, tâches ouvertes et en retard, demandes sans réponse, escalades en cours.",
    reperes: [
      { x: 30, y: 12, titre: "La question du jour", txt: "synthèse : objectifs atteints, demandes traitées, escalades ouvertes." },
      { x: 25, y: 26, titre: "Les quatre compteurs", txt: "objectifs du jour, objectifs de la semaine, tâches ouvertes, tâches en retard." },
      { x: 30, y: 38, titre: "Les demandes sans réponse", txt: "décompte par service des demandes non traitées." },
      { x: 30, y: 58, titre: "Escalations & Radar", txt: "chaque ligne comporte un bouton **Öffnen** conduisant à l'écran de traitement." },
    ],
    apres: [
      "Les objectifs du jour sont-ils tenus ?",
      "Combien de tâches sont en retard, et chez qui ?",
      "Quelles demandes restent sans réponse dans les services ?",
      "Une escalade est-elle ouverte depuis plus d'un jour ?",
    ],
  },

  navigation: [
    {
      grp: "Coordination", vues: [
        { label: "coordination", txt: "l'état du jour : objectifs, tâches, demandes sans réponse, escalades et radar." },
        { label: "Alle Aufgaben", txt: "toutes les tâches de tous les services, filtrables par service, statut, priorité et échéance — et le bouton pour en assigner." },
        { label: "objectifs", txt: "les objectifs du jour et de la semaine, avec leur service responsable et leur critère de réussite." },
        { label: "Überwachung", txt: "la surveillance : notamment l'écart entre montant carburant proposé et accordé, avec les motifs." },
      ],
    },
    {
      grp: "Vue d'ensemble", vues: [
        { label: "Cockpit", txt: "l'état opérationnel de la semaine, comme l'direction des opérations le voit." },
        { label: "planning semaine · vue des semaines · bilan semaine · mois", txt: "planification, en lecture et en écriture." },
        { label: "coûts & recettes", txt: "données financières." },
        { label: "carburant · matériel · matériel QR · justificatifs de prestation", txt: "les files des services, pour voir où ça coince." },
        { label: "historique", txt: "le journal global : qui a fait quoi, partout." },
      ],
    },
    {
      grp: "Communication", vues: [
        { label: "WhatsApp · confirmations · réalisation", txt: "l'état des confirmations et des constats." },
        { label: "messages · demandes · absences", txt: "les échanges, les demandes et les absences." },
        { label: "Notation & Stellungnahme", txt: "les incidents et les notes de fiabilité." },
        { label: "logement · covoiturage · Projekte", txt: "logements, covoiturages et projets." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:30", titre: "L'état du jour", txt: "**Coordination** : objectifs, tâches en retard, demandes sans réponse, escalades." },
    { h: "08:00", titre: "Les escalades", txt: "Deuxième refus d'un LN, confirmation non obtenue après trois relances : blocages non résolus par le service concerné." },
    { h: "09:00", titre: "Fixer les objectifs", txt: "**Objectifs** : un objectif du jour par service prioritaire, un objectif de semaine. Un objectif sans critère de réussite mesurable n'en est pas un." },
    { h: "10:30", titre: "Assigner", txt: "**Alle Aufgaben → ＋ Tâche zuweisen** : un service, une priorité, une échéance. La personne répond, propose une date, tient au courant." },
    { h: "13:00", titre: "Surveiller les écarts", txt: "**Überwachung** : les montants carburant accordés qui s'écartent de la proposition, avec leur motif. Une justification manquante est une question à poser." },
    { h: "15:00", titre: "Suivre l'avancement", txt: "État d'avancement des tâches assignées. Une tâche assignée sans relecture ultérieure reste sans effet." },
    { h: "Fin de semaine", titre: "Le bilan", txt: "Objectifs de la semaine atteints ou manqués, avec leur cause. Ce bilan est transmis à la direction générale." },
  ],

  bereiche: [
    {
      id: "koord", titel: "coordination — l'état du jour",
      bild: "teamleiter__koord__voll",
      legende: "Éléments non aboutis, avec accès direct à l'écran de traitement.",
      sehen: "Les quatre compteurs (objectifs jour, objectifs semaine, tâches ouvertes, en retard), la ligne des demandes sans réponse par service, et le bloc **Eskalationen & Radar**.",
      tun: [
        "Ouvrir directement l'écran concerné par chaque ligne (**Öffnen**).",
        "Repérer le service qui accumule du retard.",
      ],
      status: [
        ["**Objectifs heute 0/1**", "aucun objectif du jour atteint pour l'instant."],
        ["[chip:rouge]EN RETARD[/chip]", "une tâche a dépassé son échéance."],
        ["✅ **LN abgelehnt — Escalade**", "un justificatif de prestation a été refusé deux fois."],
        ["📄 **Document abgelaufen → nicht planbar**", "quelqu'un ne peut plus être planifié."],
        ["⛽ **Demandes de carburant offen**", "des demandes attendent une décision."],
      ],
      danach: [
        "Chaque ligne d'escalade mène à l'écran où l'on peut agir — jamais à une liste générique.",
        "Les compteurs sont calculés, pas déclarés : ils ne peuvent pas être embellis.",
      ],
    },
    {
      id: "todosall", titel: "Alle Aufgaben — toutes les tâches, tous les services",
      bild: "teamleiter__todosall__voll",
      legende: "Vue consolidée des tâches de l'ensemble des services.",
      sehen: "Les compteurs (total, ouvertes, terminées, en retard), les filtres (service, statut, priorité, échéance, date de création), puis les tâches groupées par service.",
      tun: [
        "**＋ Tâche zuweisen** — assigner à n'importe quel profil.",
        "Filtrer par service, statut, priorité ou échéance.",
        "Basculer entre calendrier et liste.",
        "Suivre une tâche jusqu'à son terme.",
      ],
      status: [
        ["[chip:bleu]offen · zugewiesen[/chip]", "assignée, pas encore prise en main."],
        ["[chip:ambre]in Bearbeitung · blockiert[/chip]", "en cours, ou bloquée ; un blocage appelle une intervention."],
        ["[chip:vert]erledigt · contrôlé[/chip]", "faite, et contrôlée."],
        ["[chip:gris]storniert · verworfen[/chip]", "annulée ou écartée."],
        ["Priorités", "Info · important · critique."],
      ],
      danach: [
        "La personne assignée reçoit la tâche dans **son** écran Meine Aufgaben.",
        "Elle peut proposer une date, poser une question, tenir au courant : la boucle est bidirectionnelle.",
        "La direction générale consulte le même tableau ; les assignations sont visibles au sein de l'exploitation.",
      ],
      att: "Une tâche sans échéance ni priorité ne peut être ordonnancée.",
    },
    {
      id: "ziele", titel: "objectifs — objectifs du jour et de la semaine",
      bild: "teamleiter__ziele",
      legende: "Un objectif comporte un service responsable et un critère de réussite.",
      sehen: "Les objectifs du jour et ceux de la semaine, chacun avec le service responsable, son statut et son critère de réussite.",
      tun: [
        "**＋ Objectif anlegen** — créer un objectif.",
        "Le marquer **✓ erreicht** ou **✗ verfehlt**.",
        "Le supprimer s'il n'a plus lieu d'être.",
      ],
      danach: [
        "Les objectifs alimentent le compteur du Koordinations-Cockpit.",
        "Les objectifs sont consultables par la direction générale et tiennent lieu de reporting.",
      ],
      att: "Le critère de réussite doit être vérifiable : « toutes les confirmations avant 12 h » est mesurable, une formulation générale ne l'est pas.",
    },
    {
      id: "ueberwachung", titel: "Überwachung — les écarts sous surveillance",
      bild: "teamleiter__ueberwachung__voll",
      legende: "Le montant retenu dans les coûts est le montant accordé.",
      sehen: "Chaque transaction carburant où le montant accordé diffère de la proposition, avec le demandeur, l'objet, la date, les deux montants, la différence et la **note du gestionnaire**.",
      tun: [
        "Contrôler la somme des écarts.",
        "Ouvrir une transaction et lire la justification.",
        "Poser une question au gestionnaire si la note manque ou n'explique rien.",
      ],
      danach: [
        "Cet écran est partagé avec la direction générale et l'administrateur : la justification n'est pas facultative.",
      ],
    },
    {
      id: "verlauf", titel: "historique — qui a fait quoi",
      bild: "teamleiter__verlauf",
      legende: "Journal global, en lecture seule.",
      sehen: "Chaque décision de l'app : domaine, action, date et heure, auteur et rôle, état avant et après, motif, pièces jointes. Filtrable par domaine et par période, exportable en CSV.",
      tun: [
        "Filtrer par domaine ou par période.",
        "Exporter pour une réunion.",
        "Retrouver l'origine d'un changement contesté.",
      ],
      danach: [
        "L'historique ne se corrige jamais : une erreur se répare par une nouvelle action, qui laisse sa propre trace.",
      ],
    },
  ],

  procedures: [
    {
      num: "C1", titre: "Traiter une escalade",
      ziel: "Traiter un blocage non résolu par le service concerné.",
      voraussetzung: "Une ligne dans **Eskalationen & Radar**.",
      etapes: [
        { t: "Ouvrez **Coordination**.", d: "Chaque escalade porte un bouton **Öffnen**.", bild: "teamleiter__koord" },
        { t: "Comprenez le blocage.", d: "Un LN refusé deux fois n'est pas un problème de document : c'est un désaccord entre le Sakra et le LN-Management, ou un document que le client détient." },
        { t: "Décidez la voie de sortie.", d: "Changer de Sakra, passer par l'personne à contacter du client, accepter un document imparfait — c'est un arbitrage, pas un rappel." },
        { t: "Assignez et datez.", d: "**Alle Aufgaben → ＋ Tâche zuweisen**, avec une échéance." },
      ],
      systemreaktion: [
        "L'escalade sort du radar dès que le blocage est levé.",
        "La tâche apparaît chez la personne assignée.",
      ],
      betroffen: [
        ["Le service concerné", "il reçoit une décision, pas une relance de plus"],
        ["direction générale", "elle voit l'escalade et son traitement"],
      ],
      wichtig: "Une escalade récurrente indique qu'aucune décision n'a été prise lors du premier traitement.",
      ergebnis: "La ligne quitte le radar et la tâche assignée porte une échéance.",
    },
    {
      num: "C2", titre: "Fixer les objectifs de la semaine",
      ziel: "Définir un objectif vérifiable par service.",
      voraussetzung: "Le lundi matin, ou la veille.",
      etapes: [
        { t: "Regardez ce qui a manqué la semaine précédente.", d: "**Coordination** et le bilan des objectifs manqués." },
        { t: "Ouvrez **Objectifs → ＋ Objectif anlegen**.", d: "Un objectif par service prioritaire — pas un par service, sinon plus rien n'est prioritaire.", bild: "teamleiter__ziele" },
        { t: "Écrivez le critère de réussite.", d: "« Keine roten Namen mehr im planning semaine » se vérifie. « Mieux confirmer » ne se vérifie pas." },
        { t: "Marquez le résultat en fin de semaine.", d: "**✓ erreicht** ou **✗ verfehlt** — les deux sont utiles." },
      ],
      systemreaktion: [
        "Les objectifs alimentent le cockpit de coordination et sont visibles par la direction.",
      ],
      betroffen: [
        ["Chaque service concerné", "il sait ce qu'on attend de lui cette semaine"],
        ["direction générale", "consultation du pilotage sans rapport écrit"],
      ],
      ergebnis: "Chaque service prioritaire a un objectif écrit avec un critère mesurable.",
    },
    {
      num: "C3", titre: "Assigner une tâche et la faire aboutir",
      ziel: "Convertir un signal en tâche datée puis en résultat contrôlé.",
      voraussetzung: "Problème identifié par le radar, une escalade ou un constat direct.",
      etapes: [
        { t: "**Alle Aufgaben → ＋ Tâche zuweisen**.", d: "Service, intitulé, description, priorité, échéance.", bild: "teamleiter__todosall" },
        { t: "Attendez la réponse.", d: "La personne peut accepter, proposer une autre date, ou poser une question. La boucle est bidirectionnelle." },
        { t: "Relisez avant l'échéance.", d: "Une tâche assignée et jamais relue n'a servi à rien." },
        { t: "Contrôlez le résultat.", d: "Passage en **contrôlé** après vérification effective, non sur simple déclaration." },
      ],
      systemreaktion: [
        "La tâche apparaît dans le calendrier de la personne assignée.",
        "Le compteur « en retard » se déclenche à l'échéance.",
        "La direction générale voit le même tableau.",
      ],
      betroffen: [
        ["Le profil assigné", "sa charge de travail et son calendrier"],
        ["direction générale", "l'avancement des demandes"],
      ],
      wichtig: "L'échéance et la priorité conditionnent le traitement effectif d'une tâche.",
      ergebnis: "La tâche est en **contrôlé**, et le problème d'origine a disparu du radar.",
    },
    {
      num: "C4", titre: "Contrôler un écart carburant",
      ziel: "Vérifier la justification des écarts entre montant proposé et montant accordé.",
      voraussetzung: "Une ligne dans **Überwachung**.",
      etapes: [
        { t: "Ouvrez **Überwachung**.", d: "La somme des écarts est en tête ; chaque ligne porte les deux montants et la note.", bild: "teamleiter__ueberwachung" },
        { t: "Lisez la note du gestionnaire.", d: "Une note comme « Materialfahrt Wörth — freigegeben » explique. Une note vide n'explique rien." },
        { t: "Posez la question si nécessaire.", d: "Par message, ou en assignant une tâche de régularisation." },
      ],
      systemreaktion: [
        "Le montant qui entre dans les coûts est toujours le montant **accordé**, jamais la proposition.",
      ],
      betroffen: [
        ["carburant", "il doit motiver ses écarts"],
        ["statisticien · direction générale", "ils lisent le même écran"],
      ],
      ergebnis: "Chaque écart porte une justification lisible, et la somme des écarts reste explicable.",
    },
  ],

  hintergrund: [
    {
      titre: "Assignation d'une tâche",
      txt: "La tâche assignée constitue un objet suivi, doté d'un cycle et d'une échéance.",
      chaine: [
        { t: "Tâche assignée" }, { t: "Profil concerné", s: "notifié" }, { t: "Réponse", s: "date proposée" },
        { t: "Avancement", s: "in Bearbeitung" }, { t: "Contrôle", s: "contrôlé" }, { t: "Radar", s: "la ligne disparaît" },
      ],
      geprueft: ["que la tâche arrive bien chez le profil visé", "que l'échéance déclenche le compteur de retard"],
    },
    {
      titre: "Deuxième refus d'un justificatif de prestation",
      txt: "L'escalade est automatique ; seul son traitement incombe au chef d'équipe.",
      chaine: [
        { t: "2ᵉ refus" }, { t: "Escalade", s: "automatique" }, { t: "Radar" },
        { t: "Arbitrage", s: "Sakra, client, ou acceptation" }, { t: "Blocage levé" },
      ],
      geprueft: ["que l'escalade ne part qu'une fois", "que la ligne quitte le radar dès résolution"],
    },
    {
      titre: "Modification des droits d'écriture",
      txt: "Paramétrage encadré par deux garanties.",
      chaine: [
        { t: "Surcharge enregistrée" }, { t: "Domaine concerné", s: "plan, matériel, fuhrpark" },
        { t: "administrateur", s: "toujours conservé" }, { t: "Surcharge vide", s: "retour à la règle standard" },
      ],
      geprueft: ["que l'administrateur n'est jamais retirable", "qu'une surcharge illisible retombe sur le standard, jamais sur « personne »"],
    },
  ],

  zusammen: [
    ["**Direction générale**", "assigne des tâches et consulte les objectifs. Le chef d'équipe en est le relais opérationnel."],
    ["**Direction des opérations**", "réception des escalades de confirmation et consultation du plan."],
    ["**LN-Management**", "transmet les LN refusés deux fois ; le canal Sakra est partagé."],
    ["**Carburant**", "les écarts de montant sont contrôlés, non les décisions."],
    ["**Administration**", "les blocages de documents apparaissent au radar."],
    ["**Statisticien**", "l'analyse d'un chantier déficitaire lui est assignée."],
    ["**Administrateur**", "le droit de modifier la matrice d'écriture est partagé."],
  ],

  voisins: [
    { ic: "💼", titre: "direction générale", txt: "assignation et consultation", href: "geschaeftsfuehrung.html" },
    { ic: "🧭", titre: "direction des opérations", txt: "origine des escalades reçues", href: "einsatzleiter.html" },
    { ic: "✅", titre: "LN-Management", txt: "transmission des deuxièmes refus", href: "lnb.html" },
    { ic: "👑", titre: "administrateur", txt: "partage de la matrice des droits", href: "administrator.html" },
  ],

  notifs: {
    empfangen: [
      ["**LN refusé 2 fois**", "[chip:rouge]kritisch[/chip] — un arbitrage est attendu, pas une relance."],
      ["**Confirmations en retard (niveau 3)**", "l'direction des opérations a épuisé ses relances."],
      ["**Tâche en retard**", "une échéance fixée est dépassée."],
      ["**Document expiré → non planifiable**", "quelqu'un ne peut plus travailler."],
      ["**Tâche assignée par la Direction générale**", "un résultat est attendu."],
      ["**Message sur le canal Sakra**", "le LN-Management ou un Sakra s'adresse au groupe."],
    ],
    ausgeloest: [
      ["Assignation d'une tâche", "le profil concerné"],
      ["Définition d'un objectif", "le service responsable"],
      ["Modification de la matrice des droits", "les profils concernés, au prochain chargement"],
    ],
  },

  fehler: [
    {
      titre: "« J'assigne des tâches et rien n'avance »",
      erkennen: "Beaucoup de tâches ouvertes, peu de tâches en `contrôlé`.",
      loesen: "Deux points à vérifier : la présence d'une échéance et d'une priorité, et la relecture avant l'échéance. Une tâche sans date ni relecture n'aboutit pas.",
      danach: "Le compteur « en retard » devient un vrai signal, et les services savent ce qui compte.",
    },
    {
      titre: "« Une escalade revient toutes les semaines »",
      erkennen: "Le même LN, le même collaborateur, le même blocage.",
      loesen: "Le premier traitement s'est limité à une relance. Une décision est attendue : changement de Sakra, contact direct du client, ou acceptation d'un document imparfait. Une escalade attend une décision.",
      danach: "Le blocage disparaît du radar, et le service concerné sait quoi faire la prochaine fois.",
    },
    {
      titre: "« Les objectifs ne sont jamais atteints »",
      erkennen: "Semaine après semaine, la plupart des objectifs sont `verfehlt`.",
      loesen: "Soit ils sont trop nombreux (un par service, tout le temps), soit leur critère n'est pas vérifiable. Réduisez à deux ou trois, et écrivez un critère qu'un tiers pourrait contrôler.",
      danach: "Des objectifs peu nombreux et vérifiables se tiennent — et se mesurent honnêtement.",
    },
    {
      titre: "« Un écart carburant sans justification »",
      erkennen: "Une ligne dans Überwachung sans note du gestionnaire.",
      loesen: "Ce n'est pas une faute grave, mais la règle est claire : l'écart se motive. Demandez la note ; la même ligne sera lue par la direction.",
      danach: "L'écart devient explicable, et la pratique se corrige d'elle-même.",
    },
  ],

  checkliste: {
    morgens: [
      "**Coordination** : objectifs, tâches en retard, demandes sans réponse.",
      "Traiter chaque **escalade** — arbitrer, pas relancer.",
      "Regarder les demandes ouvertes par service (carburant, LN).",
      "Vérifier qui n'est plus planifiable et pourquoi.",
    ],
    abends: [
      "Relire les tâches dont l'échéance est proche.",
      "Marquer les objectifs du jour atteints ou manqués.",
      "Contrôler les écarts carburant du jour.",
      "Passer en `contrôlé` les tâches effectivement vérifiées.",
    ],
  },

  quickref: [
    ["Voir l'état du jour", "coordination", "ce qui n'aboutit pas, avec le bouton pour y aller"],
    ["Assigner une tâche", "Alle Aufgaben → ＋", "échéance + priorité obligatoires en pratique"],
    ["Fixer un objectif", "objectifs → ＋ objectif anlegen", "écrivez le critère de réussite"],
    ["Traiter une escalade", "coordination → Öffnen", "arbitrez, ne relancez pas"],
    ["Contrôler un écart carburant", "Überwachung", "la note du gestionnaire fait foi"],
    ["Retrouver qui a fait quoi", "historique", "filtrable, exportable, jamais corrigé"],
    ["Changer les droits d'écriture", "données de base → Schreibrechte", "l'administrateur reste toujours"],
  ],

  faq: [
    ["source différence entre une escalade et une notification ordinaire ?", "Une notification informe. Une escalade signale que le service concerné n'est pas parvenu à résoudre le blocage : elle appelle un arbitrage, non une relance."],
    ["Puis-je faire le travail moi-même quand ça bloque ?", "Les droits le permettent souvent, mais un blocage résolu directement se reproduit. La procédure consiste à arbitrer, assigner puis vérifier."],
    ["Combien d'objectifs par semaine ?", "Deux ou trois. Un objectif par service, chaque semaine, revient à n'en avoir aucun."],
    ["Puis-je retirer l'administrateur de la matrice des droits ?", "Non. Cette garantie évite qu'un paramétrage erroné rende l'application inaccessible."],
    ["Je vois les notes de fiabilité. Puis-je en parler au collaborateur ?", "La note n'est jamais visible de lui dans l'app. Ce qui se discute, ce sont les faits (une Stellungnahme, un retard répété), pas le chiffre."],
  ],

  glossar: [
    ["**Escalade**", "un blocage remonté automatiquement après plusieurs tentatives infructueuses."],
    ["**Objectif**", "un objectif daté, avec un service responsable et un critère de réussite."],
    ["**Überwachung**", "la surveillance des écarts, notamment carburant."],
    ["**Schreibrechte**", "la matrice qui décide qui peut écrire dans quel domaine."],
    ["**Historique global**", "le journal de toutes les décisions de l'application."],
  ],

  veux: [
    { q: "**traiter une escalade**", ou: "§ 8 · procédure C1" },
    { q: "**fixer les objectifs** de la semaine", ou: "§ 8 · procédure C2" },
    { q: "**assigner une tâche** et la faire aboutir", ou: "§ 8 · procédure C3" },
    { q: "**contrôler un écart carburant**", ou: "§ 8 · procédure C4" },
    { q: "**savoir qui a fait quoi**", ou: "§ 7 · historique" },
    { q: "**changer les droits d'écriture** du plan", ou: "§ 14 · Quick Reference" },
    { q: "**comprendre pourquoi rien n'avance**", ou: "§ 12 · erreurs fréquentes" },
  ],

  quickstart: {
    sous: "Une question chaque matin : est-ce que tout tourne ? Et si non, chez qui.",
    intro: "La fonction porte sur l'aboutissement des travaux : objectifs, tâches datées, escalades arbitrées.",
    bereiche: [
      ["**Coordination**", "l'état du jour et les escalades"],
      ["**Alle Aufgaben**", "toutes les tâches, tous les services"],
      ["**Objectifs**", "les objectifs jour et semaine"],
      ["**Überwachung**", "les écarts à justifier"],
      ["**Historique**", "qui a fait quoi"],
    ],
    morgens: [
      "Ouvrir **Coordination** : objectifs, retards, demandes sans réponse.",
      "Traiter chaque escalade — arbitrer, pas relancer.",
      "Regarder les files ouvertes par service.",
      "Vérifier qui n'est plus planifiable.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Relire les tâches proches de leur échéance.",
      "Marquer les objectifs du jour.",
      "Contrôler les écarts carburant.",
      "Passer en `contrôlé` les tâches effectivement vérifiées.",
    ],
    regeln: [
      "**Une escalade attend un arbitrage**, pas une relance.",
      "**Une tâche sans échéance ni priorité se noie.**",
      "**Un objectif sans critère vérifiable n'en est pas un.**",
      "**Relisez avant l'échéance** — sinon assigner ne sert à rien.",
      "**L'Administrateur n'est jamais retirable** de la matrice des droits.",
    ],
    wenn: [
      ["Rien n'avance", "tâches sans échéance ou non relues"],
      ["La même escalade revient", "le premier traitement s'est limité à une relance"],
      ["Les objectifs sont tous manqués", "trop nombreux, ou critères non vérifiables"],
      ["Un écart carburant sans note", "demandez la justification : la direction lira la même ligne"],
    ],
  },
};
