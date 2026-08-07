export default {
  id: "sakra",
  rolle: "ma",
  ic: "⭐",
  titel: "Sakra",
  claim: "Prouver. Corriger. Débloquer la facture.",
  fenster: false,
  mission: "Un rôle porté par Schicht, pas par compte : sur ce chantier, c'est vous qui rapportez le Leistungsnachweis — sans lui, rien n'est facturable.",
  intro: "Sakra n'est pas un profil de connexion : c'est une **responsabilité attachée à une Schicht**. Quand l'Einsatzleitung vous inscrit avec la fonction **150 SA**, une ⭐ apparaît sur la carte du jour, et le Leistungsnachweis de ce chantier vous est demandé. Ce guide complète celui du Mitarbeiter : lisez-le le jour où l'étoile apparaît sur votre plan.",

  darf: [
    "Voir que vous êtes désigné Sakra : la ⭐ sur la carte de la Schicht.",
    "Déposer le **Leistungsnachweis** — photo du document signé, ou saisie directe dans l'app.",
    "Lire le motif d'un refus, **dans votre langue**, et redéposer un document corrigé.",
    "Suivre l'état de chaque LN dans votre écran, chantier par chantier.",
    "Échanger avec le LN-Management sur le **canal Sakra**.",
    "Tout ce que fait un Mitarbeiter ordinaire : confirmer, demander du carburant, poser des congés.",
  ],
  darfNicht: [
    "Accepter votre propre Leistungsnachweis : seul le LN-Management pose la coche.",
    "Décider du rattachement d'un LN à un chantier — vous déposez, il rattache.",
    "Voir les montants, les factures ou la rentabilité du chantier.",
    "Refuser la responsabilité : elle est attachée à la Schicht, pas à un accord préalable.",
  ],
  rolleNote: "S'il n'y a **aucun** Sakra dans l'équipe, la demande de LN part à **toute l'équipe**. S'il y en a **deux**, elle part **aux deux**. Le système préfère deux réponses à aucune.",

  cockpit: {
    bild: "ma__plan",
    legende: "La ⭐ sur la carte du jour : c'est vous, sur ce chantier.",
    txt: "Rien ne change dans votre application, sauf deux choses : une **⭐ Sakra** apparaît sur la carte de la Schicht, et une ligne **📄 LN** s'y ajoute. Tant qu'elle affiche `fehlt`, un bandeau rouge reste en haut de votre écran.",
    reperes: [
      { x: 25, y: 15, titre: "Le bandeau rouge", txt: "« LEISTUNGSNACHWEIS FEHLT » avec le chantier et la date. Il cite parfois plusieurs Schichten, y compris d'autres semaines." },
      { x: 26, y: 67, titre: "La ⭐ Sakra", txt: "sur la carte du jour, avec le nom et le téléphone du Sakra désigné. Si c'est le vôtre, le LN vous est demandé." },
      { x: 73, y: 73, titre: "La ligne 📄 LN", txt: "`fehlt` · **hochladen** (photographier le document) · **digital erfasst** (le remplir dans l'app)." },
      { x: 89, y: 7.3, titre: "La cloche", txt: "c'est par là qu'arrive un refus, avec son motif — dans votre langue." },
    ],
    apres: [
      "Une ⭐ apparaît-elle sur une de mes Schichten cette semaine ?",
      "Le bandeau rouge cite-t-il un chantier dont je suis le Sakra ?",
      "Un LN a-t-il été refusé — et pourquoi ?",
    ],
  },

  navTxt: "Vous utilisez la même application que tout Mitarbeiter. Deux endroits vous concernent en propre : la ligne **📄 LN** sur la carte de la Schicht, et le bloc **⭐ Leistungsnachweise** de l'onglet Anträge.",
  navigation: [
    {
      grp: "Ce qui vous concerne en propre", vues: [
        { label: "Plan → ligne 📄 LN", txt: "sur chaque Schicht où vous portez l'étoile : déposer, ou saisir le LN dans l'app." },
        { label: "Anträge → ⭐ Leistungsnachweise", txt: "la liste de vos LN, leur statut, et les motifs de refus." },
        { label: "Chat → Disposition", txt: "l'échange avec le LN-Management quand un document pose question." },
      ],
    },
    {
      grp: "Le reste de l'application", vues: [
        { label: "Plan · Stunden · Chat · Material · Anträge · Profil", txt: "identiques à ceux de tout Mitarbeiter — voir le guide Mitarbeiter." },
      ],
    },
  ],

  arbeitstag: [
    { h: "Avant la Schicht", titre: "Repérer l'étoile", txt: "Sur la carte du jour, la ⭐ indique qui est Sakra. Si c'est vous, prévoyez le document : il faut le faire signer par le client sur place." },
    { h: "Sur le chantier", titre: "Faire signer", txt: "Le Leistungsnachweis se signe **avant de partir**. Une signature demandée le lendemain par téléphone est une facture retardée de deux semaines." },
    { h: "Fin de Schicht", titre: "Déposer", txt: "Sur la carte du jour, ligne **📄 LN** → **hochladen** (photo) ou **digital erfasst** (saisie dans l'app). Photographiez à plat, en pleine lumière, tout le document dans le cadre." },
    { h: "Le lendemain", titre: "Vérifier", txt: "Le bandeau rouge a-t-il disparu ? Non ? Le LN est déposé mais pas encore contrôlé — ou il a été refusé." },
    { h: "En cas de refus", titre: "Corriger vite", txt: "Le motif arrive dans votre langue. Corrigez et redéposez le jour même : au deuxième refus, le Teamleiter est saisi." },
  ],

  bereiche: [
    {
      id: "ln-plan", titel: "La ligne LN sur la carte de la Schicht",
      bild: "ma__plan__voll",
      legende: "Deux chemins : photographier le document signé, ou le remplir dans l'app.",
      sehen: "Sur la carte du jour : le chantier, l'horaire, la fonction, la ⭐ **Sakra** avec le nom et le téléphone, et la ligne **📄 LN** avec son état.",
      tun: [
        "**hochladen** — photographier le document signé.",
        "**digital erfasst ✓** — remplir le nachweis directement dans l'app quand il n'y a pas de papier.",
        "Consulter le contact de l'**Ansprechpartner** du client si la signature manque.",
      ],
      status: [
        ["[chip:rouge]fehlt[/chip]", "rien n'est déposé : le bandeau rouge reste."],
        ["[chip:ambre]hochgeladen[/chip]", "déposé, en attente du contrôle du LN-Management."],
        ["[chip:vert]geprüft[/chip]", "accepté : le chantier est prouvé et facturable."],
        ["[chip:rouge]abgelehnt[/chip]", "refusé — le motif est affiché, dans votre langue."],
      ],
      danach: [
        "Le document est classé automatiquement au **Datencenter**, rattaché au chantier et au jour.",
        "Le LN-Management est notifié immédiatement.",
        "**La coche ne se pose qu'à l'acceptation**, jamais au dépôt : c'est pour cela que le bandeau peut rester après que vous avez envoyé.",
      ],
      att: "Le bandeau rouge cite parfois **plusieurs** Schichten, y compris d'autres semaines. Il ne s'éteint que lorsque toutes sont traitées : lisez les dates avant de conclure qu'il est bloqué.",
    },
    {
      id: "ln-antr", titel: "⭐ Leistungsnachweise — vos documents",
      bild: "ma__antr",
      legende: "Ce bloc n'apparaît que si vous portez au moins une fois le rôle Sakra.",
      sehen: "La liste de vos Leistungsnachweise, chantier par chantier, avec leur statut et le motif du refus le cas échéant.",
      tun: [
        "Suivre l'état de chaque document.",
        "Lire le motif d'un refus.",
        "Redéposer un document corrigé.",
      ],
      danach: [
        "Un LN accepté fait disparaître l'avertissement de votre écran.",
        "Le respect des délais LN entre dans votre note de fiabilité — que vous ne voyez jamais.",
      ],
    },
    {
      id: "kanal", titel: "Le canal Sakra",
      bild: "ma__chat__voll",
      legende: "Un canal commun avec le LN-Management et la direction.",
      sehen: "Depuis l'onglet **Chat**, le canal **Disposition** vous relie au LN-Management ; les consignes générales (par exemple : LN au plus tard le vendredi 12 h) y sont annoncées, et sur le Schwarzes Brett.",
      tun: [
        "Poser une question sur un document.",
        "Signaler qu'un client refuse de signer.",
        "Accuser réception d'une consigne.",
      ],
      danach: [
        "Le LN-Management, la direction, l'Administrator et le Teamleiter sont présents sur ce canal : une difficulté signalée ici est vue par ceux qui peuvent la lever.",
      ],
    },
  ],

  procedures: [
    {
      num: "SA1", titre: "Déposer un Leistungsnachweis",
      ziel: "Prouver la prestation pour que le chantier puisse être facturé.",
      voraussetzung: "Être désigné Sakra sur la Schicht (⭐ sur la carte), et avoir le document signé.",
      etapes: [
        { t: "Sur la carte du jour, ligne **📄 LN**.", d: "Elle affiche `fehlt` tant que rien n'est déposé.", bild: "ma__plan" },
        { t: "Choisissez **hochladen** ou **digital erfasst**.", d: "Photo du document signé, ou saisie directe quand il n'y a pas de papier." },
        { t: "Soignez la photo.", d: "À plat, en pleine lumière, tout le document dans le cadre, sans doigt ni ombre. Un document illisible est un refus assuré." },
        { t: "Envoyez.", d: "Le LN-Management est notifié immédiatement." },
      ],
      systemreaktion: [
        "La pièce est classée au Datencenter et rattachée au chantier et au jour.",
        "Le chantier sort de la file « ohne LN » du LN-Management.",
        "**La coche LN ne se pose qu'à l'acceptation.**",
      ],
      betroffen: [
        ["LN-Management", "il contrôle et décide"],
        ["Statistik", "les heures deviennent facturables — sans LN, elles ne le sont pas"],
        ["Baustellen-Postfach", "le dossier du chantier"],
      ],
      wichtig: "Faites signer **avant de quitter le chantier**. Un document réclamé le lendemain se perd, se refuse, et retarde une facture de plusieurs semaines.",
      ergebnis: "La ligne LN passe de `fehlt` à déposé, puis à accepté — et le bandeau rouge disparaît.",
    },
    {
      num: "SA2", titre: "Corriger un LN refusé",
      ziel: "Répondre au motif du refus et redéposer un document utilisable.",
      voraussetzung: "Une notification de refus, avec son motif.",
      etapes: [
        { t: "Ouvrez la notification.", d: "Le motif est affiché **dans votre langue** : illisible, incomplet, mauvais chantier, effectif qui ne correspond pas.", bild: "ma__antr" },
        { t: "Traitez la cause exacte.", d: "« Unscharf » veut dire une nouvelle photo, pas le même fichier renvoyé. « Falsche Baustelle » veut dire un autre document." },
        { t: "Redéposez le jour même.", d: "Ligne **📄 LN** de la Schicht concernée." },
      ],
      systemreaktion: [
        "Le LN-Management est notifié du nouveau dépôt.",
        "**Au deuxième refus du même document, le Teamleiter est saisi automatiquement.**",
      ],
      betroffen: [
        ["LN-Management", "il recontrôle"],
        ["Teamleiter", "au 2ᵉ refus"],
        ["Votre note de fiabilité", "le respect des délais LN en fait partie"],
      ],
      wichtig: "Ne renvoyez jamais le même fichier après un refus « illisible » : il sera refusé une seconde fois, et l'escalade partira pour rien.",
      ergebnis: "Le statut passe à accepté, et l'avertissement s'éteint sur votre écran.",
    },
    {
      num: "SA3", titre: "Quand le client ne signe pas",
      ziel: "Ne pas rester bloqué avec un document que personne ne veut signer.",
      voraussetzung: "Une fin de Schicht sans signature obtenue.",
      etapes: [
        { t: "Notez le contact.", d: "L'**Ansprechpartner** du chantier est affiché sur la carte : nom, téléphone, e-mail." },
        { t: "Signalez immédiatement.", d: "**⚠ Problem auf dieser Baustelle melden** part chez l'Einsatzleitung avec le chantier et le jour déjà remplis." },
        { t: "Prévenez le LN-Management.", d: "Par le canal Disposition. Il peut contacter le client directement — c'est son métier." },
        { t: "Déposez ce que vous avez.", d: "Un document non signé, ou une saisie `digital erfasst`, vaut mieux que rien : le LN-Management décide de la suite." },
      ],
      systemreaktion: [
        "Le LN-Management a accès à l'Ansprechpartner du chantier et peut réclamer directement.",
        "Le chantier reste dans la file « ohne LN » tant que rien n'est accepté.",
      ],
      betroffen: [
        ["Einsatzleitung", "elle documente l'incident"],
        ["LN-Management", "il prend le relais auprès du client"],
      ],
      wichtig: "Un refus de signature n'est pas votre faute — mais un refus de signature **non signalé** le devient. Signalez le jour même.",
      ergebnis: "Le LN-Management a repris le dossier, et vous n'êtes plus le point de blocage.",
    },
  ],

  hintergrund: [
    {
      titre: "Ce que déclenche votre Leistungsnachweis",
      txt: "Un document que vous déposez décide si des heures réellement travaillées peuvent être facturées.",
      chaine: [
        { t: "LN déposé" }, { t: "Datencenter", s: "classé" }, { t: "LN-Management", s: "contrôle" },
        { t: "Coche LN", s: "à l'acceptation" }, { t: "Rechnung", s: "possible" }, { t: "Erlöse", s: "du chantier" },
      ],
      geprueft: ["que la coche se pose sur toute la période du chantier", "qu'un jour `Storniert` n'exige aucun Nachweis"],
    },
    {
      titre: "Quand rien n'arrive",
      txt: "Le manque ne dort pas : il avertit, il relance, et il pèse.",
      chaine: [
        { t: "Ohne LN" }, { t: "Bandeau rouge", s: "chez vous" }, { t: "Réclamation", s: "du LN-Management" },
        { t: "Facture", s: "impossible" }, { t: "Chantier", s: "vers le rouge" },
      ],
      geprueft: ["que la relance ne crée pas de doublon", "que les Schichten sans LN d'autres semaines restent visibles"],
    },
  ],

  zusammen: [
    ["**LN-Management**", "il contrôle vos documents, les accepte ou les refuse avec un motif, et vous réclame ceux qui manquent."],
    ["**Einsatzleitung**", "elle vous désigne Sakra en vous inscrivant avec la fonction 150 SA, et documente les incidents que vous signalez."],
    ["**Vos collègues**", "s'il n'y a pas de Sakra désigné, la responsabilité est collective : mettez-vous d'accord sur le chantier."],
    ["**Teamleiter**", "il intervient au deuxième refus du même document."],
  ],

  voisins: [
    { ic: "👷", titre: "Mitarbeiter", txt: "le guide complet de votre application", href: "mitarbeiter.html" },
    { ic: "✅", titre: "LN-Management", txt: "qui contrôle vos documents", href: "lnb.html" },
    { ic: "🧭", titre: "Einsatzleitung", txt: "qui vous désigne Sakra", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Leistungsnachweis demandé**", "vous êtes Sakra sur cette Schicht : le document vous est demandé."],
      ["**Leistungsnachweis refusé**", "le motif est dans votre langue — corrigez et redéposez le jour même."],
      ["**Réclamation du LN-Management**", "un document manque depuis trop longtemps."],
      ["**Consigne sur le canal Sakra**", "une règle générale (délai, format) a été annoncée."],
    ],
    ausgeloest: [
      ["Vous déposez un LN", "le LN-Management"],
      ["Vous signalez un refus de signature", "l'Einsatzleitung, et le LN-Management par le canal"],
    ],
  },

  fehler: [
    {
      titre: "« J'ai déposé le LN et le bandeau rouge reste »",
      erkennen: "Le document est envoyé, l'avertissement n'a pas bougé.",
      loesen: "Deux raisons possibles : le LN n'est **pas encore contrôlé** (la coche ne se pose qu'à l'acceptation), ou le bandeau cite **d'autres Schichten**. Lisez les dates qu'il affiche.",
      danach: "Le bandeau s'éteint dès que toutes les Schichten citées sont traitées.",
    },
    {
      titre: "« Mon LN a été refusé pour illisibilité »",
      erkennen: "Une notification de refus avec un motif comme « unscharf ».",
      loesen: "Refaites la photo : document à plat, en pleine lumière, tout le cadre, sans ombre ni doigt. Ne renvoyez pas le même fichier — il sera refusé une deuxième fois, et l'escalade partira.",
      danach: "Une photo nette est acceptée du premier coup, et le chantier devient facturable.",
    },
    {
      titre: "« Je ne savais pas que j'étais Sakra »",
      erkennen: "Une réclamation arrive pour un chantier que vous avez fait sans y penser.",
      loesen: "La ⭐ figure sur la carte du jour, avec le nom du Sakra. Prenez l'habitude de la chercher avant de partir : c'est le seul indicateur, et il est visible dès la planification.",
      danach: "Une fois repérée, la préparation du document devient un réflexe de fin de Schicht.",
    },
    {
      titre: "« Personne n'était Sakra sur ce chantier »",
      erkennen: "Aucune ⭐ sur la carte, et pourtant un LN est réclamé.",
      loesen: "C'est la règle : sans Sakra désigné, la responsabilité revient à **toute l'équipe**. Mettez-vous d'accord sur place pour désigner celui qui fera signer.",
      danach: "Le document déposé par n'importe quel membre de l'équipe éteint la demande.",
    },
  ],

  checkliste: {
    morgens: [
      "Regarder la carte du jour : une **⭐ Sakra** avec mon nom ?",
      "Vérifier le bandeau rouge : un LN manque-t-il d'un jour précédent ?",
      "Prévoir le document à faire signer.",
      "Noter le contact de l'**Ansprechpartner** du chantier.",
    ],
    abends: [
      "Faire signer **avant de quitter le chantier**.",
      "Déposer le LN — photo nette, ou saisie dans l'app.",
      "Vérifier que la ligne 📄 LN a changé d'état.",
      "Signaler tout refus de signature le jour même.",
    ],
  },

  quickref: [
    ["Savoir si je suis Sakra", "la ⭐ sur la carte du jour", "visible dès la planification"],
    ["Déposer un LN", "Plan → ligne 📄 LN → hochladen", "photo nette, à plat, plein cadre"],
    ["Saisir sans papier", "digital erfasst ✓", "quand il n'y a pas de document signé"],
    ["Suivre mes LN", "Anträge → ⭐ Leistungsnachweise", "statuts et motifs de refus"],
    ["Le client ne signe pas", "⚠ Problem melden + canal Disposition", "signalez le jour même"],
    ["Contacter le client", "Ansprechpartner sur la carte", "nom, téléphone, e-mail"],
  ],

  faq: [
    ["Pourquoi suis-je Sakra sur ce chantier et pas sur un autre ?", "Parce que l'Einsatzleitung vous y a inscrit avec la fonction **150 SA**. C'est un rôle par Schicht, pas un statut permanent."],
    ["Puis-je refuser d'être Sakra ?", "La responsabilité est attachée à la Schicht. Si elle vous pose un problème réel (langue, relation avec le client), dites-le à l'Einsatzleitung **avant** la Schicht, pas après."],
    ["Et s'il n'y a pas de Sakra dans l'équipe ?", "La demande part à toute l'équipe. Mettez-vous d'accord sur place : un document déposé par l'un d'entre vous suffit."],
    ["Pourquoi la coche ne se met-elle pas quand j'envoie ?", "Parce qu'un document déposé n'est pas un document validé. Seul le contrôle du LN-Management prouve que le chantier est facturable."],
    ["Que se passe-t-il si mon LN est refusé deux fois ?", "Le Teamleiter est saisi automatiquement. Ce n'est pas une sanction : c'est la reconnaissance qu'un blocage à deux ne se résoudra pas à deux."],
    ["Est-ce que ça compte dans ma note ?", "Le respect des délais LN fait partie de la note objective — que vous ne voyez jamais, et qui n'est pas une sanction affichée."],
  ],

  glossar: [
    ["**Sakra (150 SA)**", "la fonction qui désigne, sur une Schicht, celui qui rapporte le Leistungsnachweis."],
    ["**Leistungsnachweis (LN)**", "l'attestation de prestation, signée par le client."],
    ["**digital erfasst**", "le nachweis rempli directement dans l'app, sans papier."],
    ["**Ansprechpartner**", "la personne du client à contacter sur le chantier."],
    ["**Eskalation**", "la remontée automatique au Teamleiter au 2ᵉ refus."],
  ],

  veux: [
    { q: "**savoir si je suis Sakra** aujourd'hui", ou: "§ 3 · votre cockpit" },
    { q: "**déposer un Leistungsnachweis**", ou: "§ 7 · procédure SA1" },
    { q: "**corriger un LN refusé**", ou: "§ 7 · procédure SA2" },
    { q: "**faire face à un client qui ne signe pas**", ou: "§ 7 · procédure SA3" },
    { q: "**comprendre pourquoi le bandeau rouge reste**", ou: "§ 11 · erreurs fréquentes" },
    { q: "**suivre l'état de mes documents**", ou: "§ 6 · ⭐ Leistungsnachweise" },
  ],

  quickstart: {
    sous: "Le complément d'une page au guide Mitarbeiter — à lire le jour où l'étoile apparaît.",
    intro: "Sakra est une responsabilité **par Schicht**. Une ⭐ sur la carte du jour : le Leistungsnachweis de ce chantier vous est demandé.",
    bereiche: [
      ["**Plan → ligne 📄 LN**", "déposer ou saisir le nachweis"],
      ["**Anträge → ⭐ Leistungsnachweise**", "l'état de vos documents"],
      ["**Chat → Disposition**", "le canal avec le LN-Management"],
      ["**la carte du jour**", "la ⭐ et l'Ansprechpartner du client"],
    ],
    morgens: [
      "Chercher la **⭐** sur la carte du jour.",
      "Vérifier le bandeau rouge (LN d'un jour précédent).",
      "Prévoir le document à faire signer.",
      "Noter le contact du client sur place.",
    ],
    endeTitel: "Avant de quitter le chantier",
    ende: [
      "Faire **signer** le document — pas demain.",
      "Le photographier à plat, en pleine lumière, plein cadre.",
      "Le déposer par la ligne 📄 LN.",
      "Signaler tout refus de signature le jour même.",
    ],
    regeln: [
      "**La signature s'obtient sur place**, jamais le lendemain.",
      "**Une photo floue est un refus assuré.**",
      "**La coche se pose à l'acceptation**, pas au dépôt.",
      "**Ne renvoyez jamais le même fichier** après un refus d'illisibilité.",
      "**Pas de Sakra désigné = toute l'équipe** est responsable.",
    ],
    wenn: [
      ["Le bandeau rouge reste", "pas encore contrôlé, ou il cite d'autres Schichten"],
      ["Refusé pour illisibilité", "refaites la photo, ne renvoyez pas le même fichier"],
      ["Le client ne signe pas", "signalez le jour même : Problem melden + canal Disposition"],
      ["Personne n'est Sakra", "l'équipe entière est responsable : accordez-vous sur place"],
      ["Deux refus", "le Teamleiter prend le relais — répondez-lui"],
    ],
  },
};
