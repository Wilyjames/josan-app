export default {
  id: "projektmanager",
  rolle: "projektmanager",
  ic: "📁",
  titel: "Projektmanager",
  claim: "Cadrer. Suivre. Réclamer.",
  mission: "Un projet par client ou par numéro, un budget, un Soll — et le Ist qui remonte du plan semaine après semaine. Ce qui dépasse devient un Nachtrag.",
  intro: "Là où le Statistiker regarde un chantier, vous regardez une **mesure** : un projet qui rassemble plusieurs chantiers sous un même numéro. Vous fixez le budget et le prévisionnel au départ ; l'application remplit le réalisé toute seule, semaine après semaine, depuis le plan. Votre valeur ajoutée est dans l'écart : ce qui a été fait en plus doit être facturé en plus.",

  darf: [
    "Créer un **projet** par client, numéro de projet ou A-Nummer.",
    "Fixer le **budget** et le **Soll** au démarrage.",
    "Suivre le **Soll / Ist** par semaine, par mois et par année.",
    "Repérer les écarts et en faire des **candidats Nachtrag**.",
    "Saisir, soumettre, suivre et exporter les **Nachträge**.",
    "Consulter la **rentabilité** des chantiers de vos projets.",
  ],
  darfNicht: [
    "Planifier ou modifier une Schicht.",
    "Affecter des coûts à un chantier : c'est le Statistiker.",
    "Décider seul d'un avenant vis-à-vis du client — vous le préparez et le soumettez.",
    "Modifier les données sources du plan ou de la paie.",
  ],
  rolleNote: "Rien ne se crée automatiquement. L'app repère les numéros du plan qui n'ont pas encore de projet et vous les propose : **c'est vous qui les reprenez**, un par un. Ce choix évite qu'un registre de projets se remplisse tout seul de coquilles.",

  cockpit: {
    bild: "projektmanager__projekte",
    legende: "**Projekte & Nachträge** — votre écran d'atterrissage.",
    txt: "Vous arrivez directement sur vos projets. S'il n'y en a pas encore, l'app vous montre les numéros présents dans le plan et vous propose de les reprendre.",
    reperes: [
      { x: 25, y: 12, titre: "Vos projets", txt: "chaque projet rassemble ses chantiers par numéro : numéro de projet d'abord, sinon A-Nummer." },
      { x: 25, y: 26, titre: "La règle du rattachement", txt: "budget et Soll se règlent au début ; le Ist vient du plan, KW par KW." },
      { x: 30, y: 52, titre: "Les numéros sans projet", txt: "l'app les repère dans le plan. **Übernehmen** crée le projet — rien ne se fait tout seul." },
      { x: 30, y: 70, titre: "Le registre des chantiers", txt: "par client, par numéro de projet, par A-Nummer." },
    ],
    apres: [
      "Un numéro du plan attend-il d'être repris en projet ?",
      "Un projet dépasse-t-il son Soll cette semaine ?",
      "Un candidat Nachtrag attend-il d'être formalisé ?",
      "Un Nachtrag soumis attend-il une décision du client ?",
    ],
  },

  navigation: [
    {
      grp: "Vos projets", vues: [
        { label: "Projekte & Nachträge", txt: "le registre des projets, leur budget, leur Soll/Ist par période, et le cycle complet des avenants." },
        { label: "Rentabilität je Baustelle", txt: "la vue du Statistiker sur les chantiers de vos projets : coûts, recettes, marge, prévision." },
      ],
    },
    {
      grp: "Socle commun", vues: [
        { label: "Wochenplan · Wochen-Übersicht · Wochenbilanz · Monat", txt: "d'où vient le Ist : les Einsätze réellement planifiés et réalisés." },
        { label: "Baustellen-Postfach", txt: "le dossier d'un chantier : LN, factures, pièces — la matière d'un Nachtrag." },
        { label: "Datencenter · Mitteilungen", txt: "les pièces classées et vos échanges." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "vos tâches, vos informations, le fil de la Disposition." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:30", titre: "Les nouveaux numéros", txt: "Le plan a-t-il fait apparaître une A-Nummer sans projet ? Reprenez-la si elle correspond à une mesure que vous suivez." },
    { h: "09:30", titre: "Le Soll/Ist de la semaine", txt: "Projet par projet : les heures et les Einsätze réalisés contre le prévisionnel. Un dépassement isolé n'est rien ; un dépassement qui se répète est un Nachtrag." },
    { h: "11:00", titre: "Formaliser les candidats", txt: "Un écart repéré devient un candidat Nachtrag. Rassemblez la preuve : les Schichten concernées, les LN, les pièces du Baustellen-Postfach." },
    { h: "14:00", titre: "Soumettre", txt: "Un Nachtrag préparé se soumet — avec son montant, ses justificatifs et sa référence de chantier." },
    { h: "15:30", titre: "Suivre les décisions", txt: "Un avenant accepté devient une recette : le Statistiker le voit, et un chantier rouge peut repasser au vert." },
    { h: "Fin de mois", titre: "L'export", txt: "Le récapitulatif Soll/Ist et les Nachträge du mois, pour la direction et le client." },
  ],

  bereiche: [
    {
      id: "projekte", titel: "Projekte & Nachträge — le registre",
      bild: "projektmanager__projekte__voll",
      legende: "Un projet rassemble ses chantiers par numéro. Le Ist vient du plan, KW par KW.",
      sehen: "La liste de vos projets, le bloc **numéros du plan sans projet** avec un bouton ＋ pour chacun, et le **registre des chantiers** classé par client, numéro de projet et A-Nummer.",
      tun: [
        "**➕ Neues Projekt** — créer un projet et fixer son budget et son Soll.",
        "**➕ A-Nr …** — reprendre un numéro repéré dans le plan.",
        "Ouvrir un projet : Soll/Ist par KW, mois, année.",
        "Consulter le registre par client ou par numéro.",
      ],
      status: [
        ["**Budget**", "l'enveloppe fixée au départ."],
        ["**Soll**", "le prévisionnel : ce qui devait être consommé."],
        ["**Ist**", "le réalisé, remonté du plan sans saisie."],
        ["**Abweichung**", "l'écart — la matière première d'un Nachtrag."],
      ],
      danach: [
        "Le Ist se remplit tout seul depuis le plan : vous ne saisissez ni heures ni Einsätze.",
        "Un écart persistant devient un **candidat Nachtrag**.",
        "Rien n'est repris automatiquement : un numéro du plan ne devient un projet que si vous le décidez.",
      ],
      att: "Un projet mal cadré au départ produit des écarts qui ne veulent rien dire. Prenez le temps du budget et du Soll : c'est là que se joue toute l'utilité du suivi.",
    },
    {
      id: "nachtraege", titel: "Nachträge — de l'écart à la recette",
      bild: "projektmanager__projekte",
      legende: "Détecté, saisi, soumis, décidé, facturé — le cycle complet.",
      sehen: "Les candidats détectés à partir des écarts, puis les avenants à chaque étape de leur cycle.",
      tun: [
        "Transformer un candidat en Nachtrag formalisé.",
        "Y attacher la preuve : Schichten, LN, pièces du dossier de chantier.",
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
        "Un Nachtrag accepté devient une **recette** chez le Statistiker : c'est souvent le seul levier qui ramène un chantier au vert.",
        "Un Nachtrag jamais préparé est une alarme récurrente : « travail supplémentaire sans avenant ».",
      ],
    },
    {
      id: "rentab", titel: "Rentabilität — la vue économique de vos chantiers",
      bild: "projektmanager__rentab__voll",
      legende: "La même vue que le Statistiker, restreinte à ce qui vous concerne.",
      sehen: "Les chantiers avec leurs recettes, leurs coûts, leur marge, leur prévision et leur statut.",
      tun: [
        "Repérer un chantier de votre projet qui vire à l'orange.",
        "Vérifier si un Nachtrag suffirait à le ramener au vert.",
      ],
      danach: [
        "L'app signale explicitement les cas « travail en plus sans avenant » : ce sont vos meilleurs candidats.",
      ],
    },
  ],

  procedures: [
    {
      num: "N1", titre: "Créer un projet à partir du plan",
      ziel: "Rattacher des chantiers dispersés à une mesure suivie.",
      voraussetzung: "Une A-Nummer ou un numéro de projet présent dans le plan.",
      etapes: [
        { t: "Ouvrez **Projekte & Nachträge**.", d: "Le bloc « Nummern im Plan OHNE Projekt » liste les numéros non rattachés.", bild: "projektmanager__projekte" },
        { t: "Reprenez le numéro (**➕**).", d: "Le projet est créé, avec le client et le numéro." },
        { t: "Fixez le budget et le Soll.", d: "C'est le moment où le suivi prend sa valeur — un Soll approximatif produit des écarts inexploitables." },
        { t: "Vérifiez le rattachement.", d: "Le registre montre quels chantiers portent ce numéro." },
      ],
      systemreaktion: [
        "Le Ist se remplit depuis le plan, KW par KW, sans saisie.",
        "Les écarts deviennent visibles dès la première semaine.",
      ],
      betroffen: [
        ["Statistiker", "les chantiers du projet dans sa vue de rentabilité"],
        ["Geschäftsführung", "le suivi budgétaire par mesure"],
      ],
      ergebnis: "Le projet apparaît dans le registre, avec son budget, son Soll et un Ist qui commence à monter.",
    },
    {
      num: "N2", titre: "Préparer un Nachtrag",
      ziel: "Transformer du travail supplémentaire en recette facturable.",
      voraussetzung: "Un écart Soll/Ist répété, ou une prestation hors périmètre.",
      etapes: [
        { t: "Repérez le candidat.", d: "Un écart isolé n'en est pas un ; un écart qui se répète, ou une prestation clairement hors périmètre, oui." },
        { t: "Rassemblez la preuve.", d: "Les Schichten concernées (Wochenplan), les LN acceptés, les pièces du **Baustellen-Postfach**. Un avenant sans preuve ne passe pas." },
        { t: "Saisissez le Nachtrag.", d: "Montant, période, chantier, justification." },
        { t: "Soumettez.", d: "Le suivi passe en `eingereicht`, et attend la décision." },
      ],
      systemreaktion: [
        "Un Nachtrag accepté devient une recette chez le Statistiker.",
        "Le statut du chantier est recalculé — parfois du rouge au vert.",
      ],
      betroffen: [
        ["Statistiker", "recettes, marge, statut du chantier"],
        ["LN-Management", "la facturation qui suivra"],
        ["Geschäftsführung", "elle valide les avenants importants"],
      ],
      wichtig: "Le meilleur moment pour préparer un avenant est la semaine où le travail supplémentaire a lieu — pas trois mois plus tard, quand plus personne ne se souvient du contexte.",
      ergebnis: "Le Nachtrag est en `eingereicht`, avec ses justificatifs attachés.",
    },
    {
      num: "N3", titre: "Suivre le Soll/Ist d'un projet",
      ziel: "Voir un dérapage assez tôt pour agir.",
      voraussetzung: "Un projet créé avec un Soll.",
      etapes: [
        { t: "Ouvrez le projet.", d: "Le Soll/Ist s'affiche par KW, par mois et par année." },
        { t: "Regardez la tendance, pas la semaine.", d: "Une semaine chargée n'est pas un dérapage ; trois semaines au-dessus du Soll, si." },
        { t: "Croisez avec la rentabilité.", d: "Un dépassement d'heures qui reste rentable n'appelle pas la même réaction qu'un dépassement qui creuse la marge." },
        { t: "Décidez : ajuster, ou réclamer.", d: "Ajuster le Soll si le périmètre a changé officiellement ; préparer un Nachtrag si c'est du travail en plus." },
      ],
      systemreaktion: [
        "Le Ist suit le plan en continu.",
        "L'écart alimente les candidats Nachtrag.",
      ],
      betroffen: [
        ["Einsatzleitung", "si le dérapage vient de l'organisation"],
        ["Statistiker", "si le dérapage devient un déficit"],
      ],
      ergebnis: "Chaque écart significatif a soit un Soll ajusté et justifié, soit un candidat Nachtrag.",
    },
  ],

  hintergrund: [
    {
      titre: "D'où vient le Ist",
      txt: "Vous ne saisissez rien : le réalisé est le plan lui-même.",
      chaine: [
        { t: "Einsatzleitung", s: "planifie" }, { t: "Mitarbeiter", s: "bestätigt" }, { t: "Durchführung", s: "constatée" },
        { t: "Ist du projet", s: "KW par KW" }, { t: "Abweichung", s: "contre le Soll" }, { t: "Candidat Nachtrag" },
      ],
      geprueft: ["que le rattachement se fait par numéro de projet, sinon par A-Nummer", "que rien n'est repris automatiquement"],
    },
    {
      titre: "Quand un Nachtrag est accepté",
      txt: "C'est le seul levier qui augmente une recette sans toucher aux coûts.",
      chaine: [
        { t: "Nachtrag genehmigt" }, { t: "Erlöse", s: "augmentées" }, { t: "Marge", s: "recalculée" },
        { t: "Statut", s: "peut passer au vert" }, { t: "Facturation", s: "LN-Management" },
      ],
      geprueft: ["qu'un avenant en préparation n'est pas compté comme recette acquise"],
    },
  ],

  zusammen: [
    ["**Einsatzleitung**", "son plan est votre Ist. Un dérapage d'organisation se règle chez elle."],
    ["**Statistiker**", "il affecte les coûts ; vous apportez les recettes qui manquent."],
    ["**LN-Management**", "il facture. Un Nachtrag accepté finit chez lui."],
    ["**Geschäftsführung**", "elle valide les avenants importants et suit le budget par mesure."],
  ],

  voisins: [
    { ic: "📊", titre: "Statistiker", txt: "qui consomme vos recettes", href: "statistiker.html" },
    { ic: "✅", titre: "LN-Management", txt: "qui facture vos avenants", href: "lnb.html" },
    { ic: "🧭", titre: "Einsatzleitung", txt: "dont le plan est votre Ist", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Écart Soll/Ist significatif**", "un projet dérape : vérifiez la tendance."],
      ["**Candidat Nachtrag détecté**", "du travail en plus sans avenant."],
      ["**Décision sur un Nachtrag**", "accepté ou refusé."],
      ["**Tâche assignée**", "par la direction ou le Teamleiter."],
    ],
    ausgeloest: [
      ["Vous soumettez un Nachtrag", "la Geschäftsführung, pour validation"],
      ["Un Nachtrag est accepté", "le Statistiker (recettes) et le LN-Management (facturation)"],
    ],
  },

  fehler: [
    {
      titre: "« Le Ist reste à zéro »",
      erkennen: "Un projet créé, mais aucune heure ne remonte.",
      loesen: "Le rattachement se fait par **numéro** : numéro de projet d'abord, sinon A-Nummer. Vérifiez que les Kästen du plan portent bien ce numéro. S'ils ne le portent pas, c'est à l'Einsatzleitung de le renseigner.",
      danach: "Dès que le numéro figure dans le plan, le Ist se remplit rétroactivement.",
    },
    {
      titre: "« Les écarts ne veulent rien dire »",
      erkennen: "Toutes les semaines sont au-dessus ou au-dessous du Soll.",
      loesen: "Le Soll initial est faux. Reprenez-le : un prévisionnel approximatif produit un suivi inexploitable. Documentez la raison de l'ajustement.",
      danach: "Les écarts redeviennent des signaux, et non du bruit permanent.",
    },
    {
      titre: "« Un Nachtrag a été refusé faute de preuve »",
      erkennen: "Le client conteste la prestation supplémentaire.",
      loesen: "Un avenant se prépare **au moment où le travail a lieu**. Rassemblez les Schichten, les LN acceptés et les pièces du Baustellen-Postfach avant de soumettre, pas après le refus.",
      danach: "Un dossier complet transforme une discussion en constat.",
    },
  ],

  checkliste: {
    morgens: [
      "Un numéro du plan attend-il d'être repris en projet ?",
      "Un projet dérape-t-il par rapport à son Soll ?",
      "Un candidat Nachtrag est-il apparu ?",
      "Un avenant soumis attend-il une décision ?",
    ],
    abends: [
      "Formaliser les candidats repérés aujourd'hui.",
      "Rassembler les preuves des avenants en préparation.",
      "Vérifier la rentabilité des chantiers de vos projets.",
      "Mettre à jour les statuts des Nachträge.",
    ],
  },

  quickref: [
    ["Créer un projet", "Projekte → ➕ Neues Projekt", "ou reprendre un numéro du plan"],
    ["Reprendre un numéro", "➕ A-Nr …", "rien n'est automatique"],
    ["Fixer le prévisionnel", "budget + Soll à la création", "un Soll faux = un suivi inutile"],
    ["Suivre l'écart", "Soll/Ist par KW / mois / année", "regardez la tendance"],
    ["Préparer un avenant", "candidat → Nachtrag", "avec ses justificatifs"],
    ["Voir la rentabilité", "Rentabilität je Baustelle", "un avenant peut ramener au vert"],
  ],

  faq: [
    ["Pourquoi les projets ne se créent-ils pas tout seuls ?", "Parce qu'un registre qui se remplit automatiquement se remplit aussi de coquilles : numéros mal saisis, chantiers ponctuels, doublons. L'app **propose**, vous reprenez."],
    ["Sur quoi se fait le rattachement ?", "Sur le **numéro de projet** en priorité, sinon sur l'**A-Nummer** du Kasten. Sans numéro dans le plan, rien ne remonte."],
    ["Un avenant en préparation compte-t-il comme recette ?", "Non. L'application distingue le potentiel ouvert de la recette acquise — c'est ce qui évite de croire un chantier sauvé avant qu'il ne le soit."],
    ["Puis-je modifier le Soll en cours de projet ?", "Oui, si le périmètre a réellement changé — et documentez-le. Ajuster le Soll pour faire disparaître un écart, en revanche, revient à effacer l'information qui justifie l'avenant."],
  ],

  glossar: [
    ["**Nachtrag**", "un avenant : une prestation supplémentaire à facturer."],
    ["**Soll**", "le prévisionnel fixé au départ."],
    ["**Ist**", "le réalisé, remonté du plan."],
    ["**Abweichung**", "l'écart entre les deux."],
    ["**A-Nummer**", "le numéro de commande du client, clé de rattachement."],
    ["**Maßnahme**", "la mesure : l'ensemble d'un projet, au-delà d'un seul chantier."],
  ],

  veux: [
    { q: "**créer un projet** depuis le plan", ou: "§ 7 · procédure N1" },
    { q: "**préparer un Nachtrag**", ou: "§ 7 · procédure N2" },
    { q: "**suivre le Soll/Ist**", ou: "§ 7 · procédure N3" },
    { q: "**comprendre un Ist qui reste à zéro**", ou: "§ 11 · erreurs fréquentes" },
    { q: "**voir la rentabilité** de mes chantiers", ou: "§ 6 · Rentabilität" },
  ],

  quickstart: {
    sous: "Cadrer au départ, laisser le Ist se remplir, réclamer ce qui a été fait en plus.",
    intro: "Vous fixez le budget et le Soll ; l'app remplit le Ist depuis le plan. Votre travail est dans l'écart.",
    bereiche: [
      ["**Projekte & Nachträge**", "le registre, le Soll/Ist, les avenants"],
      ["**Rentabilität je Baustelle**", "la vue économique de vos chantiers"],
      ["**Wochenplan**", "d'où vient le Ist"],
      ["**Baustellen-Postfach**", "la preuve d'un avenant"],
    ],
    morgens: [
      "Un numéro du plan à reprendre ?",
      "Un projet au-dessus de son Soll ?",
      "Un candidat Nachtrag détecté ?",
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
      "**Rien n'est repris automatiquement.** L'app propose, vous décidez.",
      "**Le rattachement se fait par numéro** — sans numéro dans le plan, pas de Ist.",
      "**Un Soll approximatif rend le suivi inutile.**",
      "**Un avenant se prépare la semaine même**, pas trois mois plus tard.",
      "**Un avenant en préparation n'est pas une recette.**",
    ],
    wenn: [
      ["Le Ist reste à zéro", "le numéro n'est pas dans les Kästen du plan"],
      ["Tous les écarts sont énormes", "le Soll initial est faux : reprenez-le"],
      ["Un avenant est refusé", "il manquait la preuve : Schichten, LN, pièces"],
      ["Un chantier vire à l'orange", "vérifiez si un Nachtrag suffirait"],
    ],
  },
};
