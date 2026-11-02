export default {
  id: "projektmanager",
  rolle: "projektmanager",
  ic: "📁",
  titel: "Chef de projet",
  farbe: "#4A5B8C",
  mission: "Suivi des projets par client et par numéro : budget, prévisionnel, réalisé issu du plan, et préparation des avenants.",
  intro: "Un projet regroupe plusieurs chantiers sous un même numéro. Le budget et le prévisionnel sont définis au démarrage ; le réalisé est alimenté automatiquement à partir du plan, semaine après semaine. L'écart entre les deux constitue la base des avenants.",

  darf: [
    "Créer un **projet** par client, numéro de projet ou numéro A.",
    "Fixer le **budget** et le **Prévu** au démarrage.",
    "Suivre le **Prévu / Réalisé** par semaine, par mois et par année.",
    "Repérer les écarts et en faire des **candidats Complément**.",
    "Saisir, soumettre, suivre et exporter les **Compléments**.",
    "Consulter la **rentabilité** des chantiers rattachés aux projets suivis.",
  ],
  darfNicht: [
    "Planifier ou modifier une mission.",
    "Affecter des coûts à un chantier : c'est le statisticien.",
    "Décider seul d'un avenant vis-à-vis du client : le profil le prépare et le soumet.",
    "Modifier les données sources du plan ou de la paie.",
  ],
  rolleNote: "Aucun projet n'est créé automatiquement. L'application signale les numéros présents dans le plan sans projet associé ; leur reprise est effectuée manuellement.",

  cockpit: {
    bild: "projektmanager__projekte",
    legende: "Écran **Projekte & Compléments**.",
    txt: "L'écran présente les projets existants. En l'absence de projet, il liste les numéros présents dans le plan et propose leur reprise.",
    reperes: [
      { x: 25, y: 12, titre: "Projets", txt: "chaque projet rassemble ses chantiers par numéro : numéro de projet d'abord, sinon numéro A." },
      { x: 25, y: 26, titre: "La règle du rattachement", txt: "budget et prévu se règlent au début ; le réalisé vient du plan, semaine par semaine." },
      { x: 30, y: 52, titre: "Les numéros sans projet", txt: "l'app les repère dans le plan. **Übernehmen** crée le projet — rien ne se fait tout seul." },
      { x: 30, y: 70, titre: "Le registre des chantiers", txt: "par client, par numéro de projet, par numéro A." },
    ],
    apres: [
      "Un numéro du plan attend-il d'être repris en projet ?",
      "Un projet dépasse-t-il son prévu cette semaine ?",
      "Un candidat complément attend-il d'être formalisé ?",
      "Un complément soumis attend-il une décision du client ?",
    ],
  },

  navigation: [
    {
      grp: "Projets", vues: [
        { label: "Projekte & compléments", txt: "le registre des projets, leur budget, leur prévu/réalisé par période, et le cycle complet des avenants." },
        { label: "rentabilité je chantier", txt: "vue du statisticien restreinte aux chantiers rattachés : coûts, recettes, marge, prévision." },
      ],
    },
    {
      grp: "Éléments communs", vues: [
        { label: "planning semaine · vue des semaines · bilan semaine · mois", txt: "d'où vient le réalisé : les missions réellement planifiés et réalisés." },
        { label: "boîte chantiers", txt: "le dossier d'un chantier : LN, factures, pièces — la matière d'un complément." },
        { label: "centre de données · messages", txt: "pièces classées et messages." },
        { label: "Mes tâches · Mon compte · Showroom", txt: "tâches, informations personnelles, fil de l'exploitation." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:30", titre: "Les nouveaux numéros", txt: "Reprise des numéro A apparues dans le plan sans projet associé, lorsqu'elles correspondent à une mesure suivie." },
    { h: "09:30", titre: "Le prévu/réalisé de la semaine", txt: "Projet par projet : les heures et les missions réalisés contre le prévisionnel. Un dépassement isolé n'est rien ; un dépassement qui se répète est un complément." },
    { h: "11:00", titre: "Formaliser les candidats", txt: "Un écart repéré devient un candidat complément. Rassemblez la preuve : les missions concernées, les LN, les pièces du boîte chantiers." },
    { h: "14:00", titre: "Soumettre", txt: "Un complément préparé se soumet — avec son montant, ses justificatifs et sa référence de chantier." },
    { h: "15:30", titre: "Suivre les décisions", txt: "Un avenant accepté devient une recette : le statisticien le voit, et un chantier rouge peut repasser au vert." },
    { h: "Fin de mois", titre: "L'export", txt: "Le récapitulatif prévu/réalisé et les compléments du mois, pour la direction et le client." },
  ],

  bereiche: [
    {
      id: "projekte", titel: "Projekte & compléments — le registre",
      bild: "projektmanager__projekte__voll",
      legende: "Regroupement des chantiers par numéro ; le réalisé est alimenté par le plan, semaine par semaine.",
      sehen: "Liste des projets, bloc **numéros du plan sans projet** avec un bouton ＋ par numéro, et **registre des chantiers** classé par client, numéro de projet et numéro A.",
      tun: [
        "**➕ Neues projet** — créer un projet et fixer son budget et son prévu.",
        "**➕ n° A …** — reprendre un numéro repéré dans le plan.",
        "Ouvrir un projet : prévu/réalisé par semaine, mois, année.",
        "Consulter le registre par client ou par numéro.",
      ],
      status: [
        ["**Budget**", "l'enveloppe fixée au départ."],
        ["**Prévu**", "le prévisionnel : ce qui devait être consommé."],
        ["**Réalisé**", "le réalisé, remonté du plan sans saisie."],
        ["**Écart**", "l'écart — la matière première d'un complément."],
      ],
      danach: [
        "Le réalisé est alimenté automatiquement par le plan : ni heures ni missions ne sont saisis.",
        "Un écart persistant devient un **candidat Complément**.",
        "Aucune reprise automatique : un numéro du plan ne devient un projet qu'après reprise manuelle.",
      ],
      att: "Un prévisionnel imprécis produit des écarts non exploitables. La définition du budget et du prévu conditionne la pertinence du suivi.",
    },
    {
      id: "nachtraege", titel: "compléments — de l'écart à la recette",
      bild: "projektmanager__projekte",
      legende: "Cycle complet : détection, saisie, soumission, décision, facturation.",
      sehen: "Les candidats détectés à partir des écarts, puis les avenants à chaque étape de leur cycle.",
      tun: [
        "Transformer un candidat en complément formalisé.",
        "Y attacher la preuve : missions, LN, pièces du dossier de chantier.",
        "Soumettre, suivre la décision, marquer la facturation.",
        "Exporter pour le client.",
      ],
      status: [
        ["[chip:bleu]erfasst[/chip]", "saisi, pas encore soumis."],
        ["[chip:ambre]eingereicht[/chip]", "soumis, en attente de décision."],
        ["[chip:vert]genehmigt[/chip]", "accepté : la recette devient réelle."],
        ["[chip:rouge]abgelehnt[/chip]", "refusé — l'écart reste une perte."],
        ["[chip:gris]abgerechnet[/chip]", "facturé."],
      ],
      danach: [
        "Un complément accepté devient une **recette** chez le statisticien : c'est souvent le seul levier qui ramène un chantier au vert.",
        "Un complément jamais préparé est une alarme récurrente : « travail supplémentaire sans avenant ».",
      ],
    },
    {
      id: "rentab", titel: "rentabilité",
      bild: "projektmanager__rentab__voll",
      legende: "Vue de rentabilité restreinte aux chantiers des projets suivis.",
      sehen: "Les chantiers avec leurs recettes, leurs coûts, leur marge, leur prévision et leur statut.",
      tun: [
        "Identifier un chantier passant en état orange.",
        "Vérifier si un complément suffirait à le ramener au vert.",
      ],
      danach: [
        "L'application signale les cas « travail supplémentaire sans avenant ».",
      ],
    },
  ],

  procedures: [
    {
      num: "N1", titre: "Créer un projet à partir du plan",
      ziel: "Rattacher des chantiers dispersés à une mesure suivie.",
      voraussetzung: "Une numéro A ou un numéro de projet présent dans le plan.",
      etapes: [
        { t: "Ouvrez **Projekte & Compléments**.", d: "Le bloc « Numéros du planning SANS projet » liste les numéros non rattachés.", bild: "projektmanager__projekte" },
        { t: "Reprenez le numéro (**➕**).", d: "Le projet est créé, avec le client et le numéro." },
        { t: "Fixez le budget et le prévu.", d: "Un prévisionnel approximatif produit des écarts inexploitables." },
        { t: "Vérifiez le rattachement.", d: "Le registre montre quels chantiers portent ce numéro." },
      ],
      systemreaktion: [
        "Le réalisé se remplit depuis le plan, semaine par semaine, sans saisie.",
        "Les écarts deviennent visibles dès la première semaine.",
      ],
      betroffen: [
        ["statisticien", "les chantiers du projet dans sa vue de rentabilité"],
        ["direction générale", "le suivi budgétaire par mesure"],
      ],
      ergebnis: "Le projet apparaît dans le registre, avec son budget, son prévu et un réalisé qui commence à monter.",
    },
    {
      num: "N2", titre: "Préparer un complément",
      ziel: "Transformer du travail supplémentaire en recette facturable.",
      voraussetzung: "Un écart prévu/réalisé répété, ou une prestation hors périmètre.",
      etapes: [
        { t: "Repérez le candidat.", d: "Un écart isolé n'en est pas un ; un écart qui se répète, ou une prestation clairement hors périmètre, oui." },
        { t: "Rassemblez la preuve.", d: "Les missions concernées (planning semaine), les LN acceptés, les pièces du **Boîte chantiers**. Un avenant sans preuve ne passe pas." },
        { t: "Saisissez le complément.", d: "Montant, période, chantier, justification." },
        { t: "Soumettez.", d: "Le suivi passe en `eingereicht`, et attend la décision." },
      ],
      systemreaktion: [
        "Un complément accepté devient une recette chez le statisticien.",
        "Le statut du chantier est recalculé — parfois du rouge au vert.",
      ],
      betroffen: [
        ["statisticien", "recettes, marge, statut du chantier"],
        ["Gestion des LN", "la facturation qui suivra"],
        ["direction générale", "elle valide les avenants importants"],
      ],
      wichtig: "La préparation d'un avenant intervient au moment de la prestation supplémentaire, lorsque les éléments justificatifs sont disponibles.",
      ergebnis: "Le complément est en `eingereicht`, avec ses justificatifs attachés.",
    },
    {
      num: "N3", titre: "Suivre le prévu/réalisé d'un projet",
      ziel: "Voir un dérapage assez tôt pour agir.",
      voraussetzung: "Un projet créé avec un prévu.",
      etapes: [
        { t: "Ouvrez le projet.", d: "Le prévu/réalisé s'affiche par semaine, par mois et par année." },
        { t: "Regardez la tendance, pas la semaine.", d: "Une semaine chargée n'est pas un dérapage ; trois semaines au-dessus du prévu, si." },
        { t: "Croisez avec la rentabilité.", d: "Un dépassement d'heures qui reste rentable n'appelle pas la même réaction qu'un dépassement qui creuse la marge." },
        { t: "Décidez : ajuster, ou réclamer.", d: "Ajuster le prévu si le périmètre a changé officiellement ; préparer un complément si c'est du travail en plus." },
      ],
      systemreaktion: [
        "Le réalisé suit le plan en continu.",
        "L'écart alimente les candidats complément.",
      ],
      betroffen: [
        ["direction des opérations", "si le dérapage vient de l'organisation"],
        ["statisticien", "si le dérapage devient un déficit"],
      ],
      ergebnis: "Chaque écart significatif a soit un prévu ajusté et justifié, soit un candidat complément.",
    },
  ],

  hintergrund: [
    {
      titre: "Origine du réalisé",
      txt: "Le réalisé provient directement du plan.",
      chaine: [
        { t: "direction des opérations", s: "planifie" }, { t: "collaborateur", s: "confirmé" }, { t: "réalisation", s: "constatée" },
        { t: "réalisé du projet", s: "semaine par semaine" }, { t: "écart", s: "contre le prévu" }, { t: "Candidat complément" },
      ],
      geprueft: ["que le rattachement se fait par numéro de projet, sinon par numéro A", "que rien n'est repris automatiquement"],
    },
    {
      titre: "Acceptation d'un avenant",
      txt: "L'avenant accepté augmente les recettes sans modification des coûts.",
      chaine: [
        { t: "complément genehmigt" }, { t: "recettes", s: "augmentées" }, { t: "Marge", s: "recalculée" },
        { t: "Statut", s: "peut passer au vert" }, { t: "Facturation", s: "Gestion des LN" },
      ],
      geprueft: ["qu'un avenant en préparation n'est pas compté comme recette acquise"],
    },
  ],

  zusammen: [
    ["**Direction des opérations**", "son plan constitue le réalisé. Un écart d'organisation se traite auprès de la direction des opérations."],
    ["**Statisticien**", "affecte les coûts ; le gestion de projet apporte les recettes manquantes."],
    ["**Gestion des LN**", "il facture. Un complément accepté finit chez lui."],
    ["**Direction générale**", "elle valide les avenants importants et suit le budget par mesure."],
  ],

  voisins: [
    { ic: "📊", titre: "statisticien", txt: "exploitation des recettes", href: "statistiker.html" },
    { ic: "✅", titre: "Gestion des LN", txt: "facturation des avenants", href: "lnb.html" },
    { ic: "🧭", titre: "direction des opérations", txt: "plan à l'origine du réalisé", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Écart Prévu/Réalisé significatif**", "un projet dérape : vérifiez la tendance."],
      ["**Candidat Complément détecté**", "du travail en plus sans avenant."],
      ["**Décision sur un Complément**", "accepté ou refusé."],
      ["**Tâche assignée**", "par la direction ou le chef d'équipe."],
    ],
    ausgeloest: [
      ["Soumission d'un avenant", "la direction générale, pour validation"],
      ["Un complément est accepté", "le statisticien (recettes) et le Gestion des LN (facturation)"],
    ],
  },

  fehler: [
    {
      titre: "« Le réalisé reste à zéro »",
      erkennen: "Un projet créé, mais aucune heure ne remonte.",
      loesen: "Le rattachement se fait par **numéro** : numéro de projet d'abord, sinon numéro A. Vérifiez que les cases du plan portent bien ce numéro. S'ils ne le portent pas, c'est à la direction des opérations du renseigner.",
      danach: "Dès que le numéro figure dans le plan, le réalisé se remplit rétroactivement.",
    },
    {
      titre: "« Les écarts ne veulent rien dire »",
      erkennen: "Toutes les semaines sont au-dessus ou au-dessous du prévu.",
      loesen: "Le prévu initial est faux. Reprenez-le : un prévisionnel approximatif produit un suivi inexploitable. Documentez la raison de l'ajustement.",
      danach: "Les écarts redeviennent des signaux, et non du bruit permanent.",
    },
    {
      titre: "« Un complément a été refusé faute de preuve »",
      erkennen: "Le client conteste la prestation supplémentaire.",
      loesen: "Un avenant se prépare **au moment où le travail a lieu**. Rassemblez les missions, les LN acceptés et les pièces du boîte chantiers avant de soumettre, pas après le refus.",
      danach: "Un dossier complet transforme une discussion en constat.",
    },
  ],

  checkliste: {
    morgens: [
      "Un numéro du plan attend-il d'être repris en projet ?",
      "Un projet dérape-t-il par rapport à son prévu ?",
      "Un candidat complément est-il apparu ?",
      "Un avenant soumis attend-il une décision ?",
    ],
    abends: [
      "Formaliser les candidats repérés aujourd'hui.",
      "Rassembler les preuves des avenants en préparation.",
      "Vérifier la rentabilité des chantiers rattachés.",
      "Mettre à jour les statuts des compléments.",
    ],
  },

  quickref: [
    ["Créer un projet", "Projekte → ➕ Neues projet", "ou reprendre un numéro du plan"],
    ["Reprendre un numéro", "➕ n° A …", "rien n'est automatique"],
    ["Fixer le prévisionnel", "budget + prévu à la création", "un prévu faux = un suivi inutile"],
    ["Suivre l'écart", "prévu/réalisé par semaine / mois / année", "regardez la tendance"],
    ["Préparer un avenant", "candidat → complément", "avec ses justificatifs"],
    ["Voir la rentabilité", "rentabilité je chantier", "un avenant peut ramener au vert"],
  ],

  faq: [
    ["Pourquoi les projets ne se créent-ils pas tout seuls ?", "Une création automatique intégrerait les numéros erronés, les chantiers ponctuels et les doublons. L'application propose ; la reprise est manuelle."],
    ["Sur quoi se fait le rattachement ?", "Sur le **numéro de projet** en priorité, sinon sur l'**numéro A** de la case. Sans numéro dans le plan, rien ne remonte."],
    ["Un avenant en préparation compte-t-il comme recette ?", "Non. L'application distingue le potentiel ouvert de la recette acquise — c'est ce qui évite de croire un chantier sauvé avant qu'il ne le soit."],
    ["Puis-je modifier le prévu en cours de projet ?", "Oui, si le périmètre a réellement changé — et documentez-le. Ajuster le prévu pour faire disparaître un écart, en revanche, revient à effacer l'information qui justifie l'avenant."],
  ],

  glossar: [
    ["**Complément**", "un avenant : une prestation supplémentaire à facturer."],
    ["**Prévu**", "le prévisionnel fixé au départ."],
    ["**Réalisé**", "le réalisé, remonté du plan."],
    ["**Écart**", "l'écart entre les deux."],
    ["**numéro A**", "le numéro de commande du client, clé de rattachement."],
    ["**Mesure**", "la mesure : l'ensemble d'un projet, au-delà d'un seul chantier."],
  ],

  veux: [
    { q: "**créer un projet** depuis le plan", ou: "§ 8 · procédure N1" },
    { q: "**préparer un Complément**", ou: "§ 8 · procédure N2" },
    { q: "**suivre le Prévu/Réalisé**", ou: "§ 8 · procédure N3" },
    { q: "**comprendre un Réalisé qui reste à zéro**", ou: "§ 12 · erreurs fréquentes" },
    { q: "**voir la rentabilité** de mes chantiers", ou: "§ 7 · rentabilité" },
  ],

  quickstart: {
    sous: "Cadrer au départ, laisser le réalisé se remplir, réclamer ce qui a été fait en plus.",
    intro: "Le budget et le prévisionnel sont définis manuellement ; le réalisé provient du plan. L'analyse porte sur l'écart entre les deux.",
    bereiche: [
      ["**Projekte & Compléments**", "le registre, le prévu/réalisé, les avenants"],
      ["**Rentabilité je Chantier**", "vue économique des chantiers rattachés"],
      ["**Planning semaine**", "d'où vient le réalisé"],
      ["**Boîte chantiers**", "la preuve d'un avenant"],
    ],
    morgens: [
      "Un numéro du plan à reprendre ?",
      "Un projet au-dessus de son prévu ?",
      "Un candidat complément détecté ?",
      "Une décision attendue sur un avenant soumis ?",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Formaliser les candidats du jour.",
      "Attacher les preuves aux avenants en préparation.",
      "Mettre à jour les statuts.",
      "Vérifier les chantiers passés à l'orange.",
    ],
    regeln: [
      "Aucune reprise automatique : l'application propose, la reprise est manuelle.",
      "**Le rattachement se fait par numéro** — sans numéro dans le plan, pas de réalisé.",
      "**Un Prévu approximatif rend le suivi inutile.**",
      "**Un avenant se prépare la semaine même**, pas trois mois plus tard.",
      "**Un avenant en préparation n'est pas une recette.**",
    ],
    wenn: [
      ["Le réalisé reste à zéro", "le numéro n'est pas dans les cases du plan"],
      ["Tous les écarts sont énormes", "le prévu initial est faux : reprenez-le"],
      ["Un avenant est refusé", "il manquait la preuve : missions, LN, pièces"],
      ["Un chantier vire à l'orange", "vérifiez si un complément suffirait"],
    ],
  },
};
