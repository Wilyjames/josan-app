export default {
  id: "lnb",
  rolle: "lnb",
  ic: "✅",
  titel: "Gestion des LN",
  farbe: "#3E7A4C",
  mission: "Contrôle des justificatifs de prestation, rattachement des factures et suivi des chantiers sans justificatif.",
  intro: "Le Gestion des LN conditionne la facturation des chantiers. Une mission planifiée, confirmée, réalisée et payée au salarié n'est facturable qu'après acceptation de son justificatif de prestation. L'écran principal présente en premier les chantiers dépourvus de justificatif.",

  darf: [
    "Contrôler chaque LN déposé : **accepter** ou **refuser avec un motif**.",
    "Travailler à 100 % sur tous les chantiers **sans LN** : tous les outils sont là.",
    "**Réaffecter** un LN juste mais mal rattaché, au bon chantier.",
    "Appliquer un **Période de prestation** : un LN sur toutes les missions d'une période.",
    "Approuver le rapprochement automatique des **Factures** issues du Rechnungsausgang.",
    "Contacter l'**Personne à contacter** du chantier — nom, téléphone, e-mail.",
    "Réclamer un LN au Sakra, ou à toute l'équipe s'il n'y en a pas.",
    "Recevoir et traiter les **Reçus de carburant** : classer, rattacher, supprimer.",
    "Animer le **canal Sakra** avec la direction.",
  ],
  darfNicht: [
    "Planifier ou modifier une mission : le plan est accessible en lecture ; les questions sont adressées à la direction des opérations sous forme de clarifications.",
    "Décider si une mission a été réalisée : c'est la **Réalisation** de la direction des opérations.",
    "Fixer un montant de facture ou décider d'un prix.",
    "Toucher aux salaires ou aux coûts de personnel.",
    "Escalader manuellement au-delà du deuxième refus : la saisie du chef d'équipe est automatique.",
  ],
  rolleNote: "La coche LN est posée à l'acceptation, non au dépôt. Un document déposé mais non contrôlé laisse le chantier en état « sans LN » et maintient l'avertissement affiché au collaborateur.",

  cockpit: {
    bild: "lnb__ln",
    legende: "Écran **Justificatifs de prestation** : chantiers sans justificatif en premier.",
    txt: "L'écran présente deux signalements : les missions sans LN de la semaine sélectionnée, puis celles des autres semaines. Un chantier non traité maintient l'avertissement affiché au collaborateur concerné.",
    reperes: [
      { x: 45, y: 12, titre: "Ce qui manque cette semaine", txt: "les missions sans justificatif de prestation. Tant que ce n'est pas traité, le collaborateur (Sakra / BÜP) voit l'avertissement." },
      { x: 45, y: 22, titre: "Ce qui manque ailleurs", txt: "les autres semaines : une semaine complète ne veut pas dire que le passé est en ordre." },
      { x: 25, y: 34, titre: "Les quatre compteurs", txt: "sans LN, sans RE, à vérifier, complet (LN & RE)." },
      { x: 40, y: 42, titre: "Les onglets", txt: "Ohne LN (période) · Nach jour · présence · factures · reçus de carburant · canal Sakra · qualité Sakra · fichiers · historique · classique." },
      { x: 88, y: 42, titre: "Fehlende anmahnen", txt: "réclamer d'un coup tous les LN manquants — la relance est traçable et ne crée pas de doublon." },
      { x: 45, y: 78, titre: "Une Baustellenbox", txt: "un LN par boîte de chantier, couvrant son période de prestation. La période est proposée par l'application, puis acceptée ou ajustée." },
    ],
    apres: [
      "Combien de missions sont sans LN, cette semaine et ailleurs ?",
      "Nombre de LN en attente de contrôle (« zu vérifier »).",
      "Factures détectées en attente d'approbation.",
      "Un LN a-t-il été refusé deux fois — donc escaladé ?",
    ],
  },

  navigation: [
    {
      grp: "Domaine", vues: [
        { label: "justificatifs de prestation", txt: "écran principal du profil, en dix onglets : chantiers sans justificatif, contrôles, factures, reçus, canal Sakra, journal." },
        { label: "stockage", txt: "la gestion des fichiers reçus. Libérer les fichiers ne supprime jamais les statuts ni les preuves de contrôle." },
        { label: "messages", txt: "messages du thème **LN**." },
      ],
    },
    {
      grp: "Éléments communs", vues: [
        { label: "planning semaine · vue des semaines · bilan semaine", txt: "le plan en lecture : quelle mission, quel jour, quelle équipe, quel Sakra." },
        { label: "boîte chantiers", txt: "dossier complet d'un chantier." },
        { label: "mois & statistique", txt: "données mensuelles." },
        { label: "centre de données", txt: "pièces classées : justificatifs de prestation, factures, reçus de carburant." },
        { label: "Mes tâches · Mon compte · Showroom", txt: "tâches, informations personnelles, fil de l'exploitation." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Contrôler ce qui est arrivé", txt: "Onglet **Zu vérifier** : les LN déposés depuis hier. Acceptez, ou refusez avec un motif précis — il partira dans la langue du Sakra." },
    { h: "09:00", titre: "Attaquer les manques de la semaine", txt: "Onglet **Ohne LN (Période)**. Chaque Baustellenbox propose son période de prestation : acceptez la proposition, ajustez-la, ou rattachez à la main." },
    { h: "10:30", titre: "Réclamer", txt: "**⏰ Fehlende anmahnen** pour les missions sans LN. Pour les cas anciens, contactez directement le Sakra, ou la personne à contacter du client si le document est de son côté." },
    { h: "13:00", titre: "Les factures", txt: "Onglet **Factures** : les factures détectées dans le Rechnungsausgang attendent approbation. Les rapprochements simples sont immédiats ; les factures groupées et les annulation requièrent une décision." },
    { h: "15:00", titre: "Les reçus de carburant", txt: "Onglet **Reçus de carburant** : justificatifs parvenus par un dossier de chantier. Vérifier qu'ils n'ont pas déjà été traités par le gestionnaire carburant." },
    { h: "16:00", titre: "Questions à la direction des opérations", txt: "Une clarification à la direction des opérations quand un LN ne colle pas au plan — un effectif différent, une date qui ne correspond pas. Elle répond sur son écran réalisation." },
    { h: "Vendredi", titre: "Le compte à zéro", txt: "L'objectif de la semaine : **0 sans LN**, **0 sans RE**. Ce qui reste doit avoir un nom, une raison et une date de relance." },
  ],

  bereiche: [
    {
      id: "ohne-ln", titel: "Ohne LN (période) — les chantiers sans preuve",
      bild: "lnb__ln__voll",
      legende: "Un LN par boîte de chantier, couvrant sa période de prestation.",
      sehen: "Chaque **Baustellenbox** sans LN : la période, le chantier, le statut de la demande, la source, l'horaire, le client, le numéro A, le Sakra avec son téléphone, l'**Personne à contacter** du client, et les jours de la période avec leur état.",
      tun: [
        "**✓ Accepter la proposition** — accepter la période proposée par l'app.",
        "**Manuell zuordnen** — choisir la période à la main.",
        "**Période sur tous les chantiers** — appliquer un période de prestation à tous les chantiers de la période.",
        "**Nach numéro A** — rattacher par numéro de commande.",
        "**LN selbst hochladen** : dépôt du document lorsqu'il parvient par un autre canal.",
        "**LN anfordern** — le réclamer au Sakra.",
        "**Aus Centre de données zuordnen** — retrouver une pièce déjà déposée et la rattacher.",
      ],
      status: [
        ["[chip:ambre]EINGEREICHT[/chip]", "un LN est en attente de contrôle."],
        ["[chip:bleu]ANGEFORDERT[/chip]", "document réclamé, non encore reçu."],
        ["[chip:rouge]OHNE LN[/chip]", "rien n'est arrivé et rien n'a été réclamé."],
        ["[chip:rouge]OHNE RE[/chip]", "aucune facture rattachée à ce chantier."],
        ["**QUELLE: 👷 Collaborateur**", "document transmis par le Sakra ; la mention **Gestion des LN** indique un dépôt par le service."],
      ],
      danach: [
        "**À l'acceptation**, la coche LN se pose sur **toutes les Missions de la période** d'un coup.",
        "L'avertissement disparaît de l'écran du collaborateur concerné.",
        "Le chantier devient facturable : ses heures rejoignent les recettes chez le statisticien.",
        "La piècet est classée au centre de données avec le nom de celui qui l'a rattachée et la date.",
      ],
      att: "En l'absence de Sakra désigné, la demande est adressée à l'ensemble de l'équipe. Lorsque deux sakra sont désignés, elle est adressée aux deux.",
    },
    {
      id: "pruefen", titel: "Zu vérifier — accepter ou refuser",
      bild: "lnb__ln",
      legende: "L'acceptation est l'opération qui pose la coche.",
      sehen: "Les LN déposés, avec leur image, la mission correspondante, le déposant et la date.",
      tun: [
        "Ouvrir le document et le comparer au plan (effectif, date, horaire, chantier).",
        "**Accepter** — la coche se pose.",
        "**Refuser avec un motif** — choisissez un motif type (illisible, incomplet, mauvais chantier) et ajoutez une note.",
        "Poser une **Clarification** à la direction des opérations quand le doute porte sur le plan, pas sur le document.",
      ],
      status: [
        ["[chip:vert]geprueft[/chip]", "accepté : le chantier est facturable."],
        ["[chip:rouge]abgelehnt[/chip]", "refusé — le motif part chez le déposant, dans **sa langue**."],
        ["[chip:ambre]hochgeladen / digital[/chip]", "déposé, en attente de contrôle."],
        ["**anzahlAblehnungen ≥ 2**", "deuxième refus : le chef d'équipe est saisi automatiquement."],
      ],
      danach: [
        "Un refus renvoie le Sakra au travail : il corrige et redépose.",
        "Au deuxième refus du même document, l'escalade est transmise automatiquement au chef d'équipe.",
        "Chaque décision est inscrite au historique avec son motif.",
      ],
      att: "Le motif de refus doit indiquer l'action attendue. Une mention générique ne permet pas au Sakra de corriger la pièce.",
    },
    {
      id: "rechnungen", titel: "factures — le rapprochement",
      bild: "lnb__ln",
      legende: "Les rapprochements simples sont automatiques ; les cas ambigus sont traités manuellement.",
      sehen: "Les factures détectées, classées par type : rapprochement **1 pour 1** proposé automatiquement, **factures groupées** multi-chantiers, **Annulation** et avoirs, et les factures portant un **Période de prestation**.",
      tun: [
        "Approuver un rapprochement 1 pour 1.",
        "Répartir une facture groupée entre plusieurs chantiers.",
        "Traiter un annulation sans que le montant annulé continue de compter comme recette.",
        "Appliquer un période de prestation à tous les chantiers d'une période.",
      ],
      danach: [
        "La coche **RE** se pose sur le chantier et le boîte chantiers porte la facture.",
        "Les recettes du chantier deviennent réels chez le statisticien : une facture non payée reste distinguée d'une facture encaissée.",
        "Toute affectation porte **nom et date**.",
      ],
    },
    {
      id: "tankbelege", titel: "reçus de carburant",
      bild: "lnb__ln",
      legende: "Des justificatifs de carburant parviennent également au Gestion des LN.",
      sehen: "Les justificatifs arrivés par le dossier de chantier, avec leur statut (neu → … → supprimé).",
      tun: ["Classer, rattacher au chantier, supprimer un doublon."],
      att: "Un justificatif traité à la fois par le Gestion des LN et par le gestionnaire carburant est comptabilisé deux fois. Une vérification dans le centre de données précède la comptabilisation.",
    },
    {
      id: "sakra", titel: "canal Sakra & qualité Sakra",
      bild: "lnb__ln",
      legende: "Canal commun avec les sakra, la direction et le chef d'équipe.",
      sehen: "Le canal de groupe avec les sakra, la direction générale, l'administrateur et le chef d'équipe. À côté, l'onglet **Qualité Sakra** montre qui rend ses LN à temps, et qui les fait refuser.",
      tun: [
        "Écrire une consigne générale (par exemple : LN au plus tard le vendredi 12 h).",
        "Repérer les sakra dont les LN reviennent systématiquement.",
      ],
      danach: [
        "Le respect des délais LN entre dans la **note objective** du collaborateur — sans qu'il la voie.",
      ],
    },
    {
      id: "speicher", titel: "stockage — les fichiers reçus",
      bild: "lnb__speicher",
      legende: "La libération d'espace ne supprime ni les statuts ni les preuves de contrôle.",
      sehen: "Les justificatifs de prestation par semaine avec le nombre de fichiers, et les outils d'entretien du cache.",
      tun: [
        "**Fichiers freigeben** semaine par semaine.",
        "Supprimer tous les uploads reçus, ou vider le cache local.",
      ],
      att: "La fonction « valider » supprime les fichiers. Les statuts, les noms et les preuves de contrôle sont conservés, mais le document original n'est plus disponible. Elle ne s'applique qu'aux périodes archivées par ailleurs.",
    },
  ],

  procedures: [
    {
      num: "L1", titre: "Contrôler un LN qui vient d'arriver",
      ziel: "Poser la coche — ou renvoyer le document avec une consigne exécutable.",
      voraussetzung: "Un LN en [chip:ambre]EINGEREICHT[/chip].",
      etapes: [
        { t: "Ouvrez **Justificatifs de prestation → Zu vérifier**.", d: "Documents reçus depuis la dernière consultation.", bild: "lnb__ln" },
        { t: "Ouvrez le document et comparez-l'au plan.", d: "Chantier, date, horaire, effectif. Le **Boîte chantiers** montre l'équipe réellement planifiée." },
        { t: "Acceptez — ou refusez avec un motif utilisable.", d: "Dites ce qui manque et ce qu'il faut refaire. Le message part dans la langue du Sakra." },
      ],
      systemreaktion: [
        "L'acceptation pose la coche LN sur toutes les missions du période de prestation.",
        "Le chantier sort de la file « sans LN » et l'avertissement s'éteint chez le collaborateur.",
        "Un refus renvoie le document à son auteur ; au deuxième, le chef d'équipe est saisi.",
      ],
      betroffen: [
        ["collaborateur / Sakra", "avertissement éteint, ou consigne de correction"],
        ["statisticien", "les heures deviennent facturables"],
        ["centre de données", "la pièce passe en `bearbeitet`"],
        ["chef d'équipe", "au 2ᵉ refus"],
      ],
      wichtig: "Un LN déposé sans décision laisse le chantier en état « sans LN » et maintient l'avertissement affiché au collaborateur.",
      ergebnis: "Le compteur « ZU VÉRIFIER » descend, et « KOMPLETT (LN & RE) » monte.",
    },
    {
      num: "L2", titre: "Traiter un chantier sans LN",
      ziel: "Obtenir la preuve, par le chemin le plus court.",
      voraussetzung: "Une Baustellenbox en [chip:rouge]OHNE LN[/chip].",
      etapes: [
        { t: "Ouvrez l'onglet **Ohne LN (Période)**.", d: "Les boîtes de chantier sont classées par période.", bild: "lnb__ln" },
        { t: "Regardez la proposition de période de prestation.", d: "L'app propose une période (par exemple 03.08 – 05.08, 3 jours). Acceptez-la si elle correspond." },
        { t: "Choisissez le bon outil.", d: "**LN anfordern** en l'absence de dépôt · **Aus Centre de données zuordnen** si la piècet est déjà enregistrée · **LN selbst hochladen** si elle est parvenue par un autre canal." },
        { t: "Si le Sakra ne répond pas, passez par le client.", d: "L'**Personne à contacter** est affiché : nom, téléphone, e-mail. C'est souvent lui qui détient le document signé." },
      ],
      systemreaktion: [
        "Une réclamation est traçable et reliée aux demandes du collaborateur.",
        "Deux réclamations ne créent pas deux demandes : la seconde est une relance.",
        "L'arrivée du LN ferme la réclamation automatiquement.",
      ],
      betroffen: [
        ["Sakra", "réclamation en cloche, dans sa langue"],
        ["direction des opérations", "si le doute porte sur le plan, posez une clarification"],
        ["statisticien", "un chantier sans LN a des heures non facturables"],
      ],
      ergebnis: "La boîte quitte la liste « sans LN » et la case passe au vert dans le boîte chantiers.",
    },
    {
      num: "L3", titre: "Réaffecter un LN mal rattaché",
      ziel: "Un document juste, mais posé au mauvais endroit, doit rejoindre son chantier — sans être compté deux fois.",
      voraussetzung: "Un LN accepté sur un chantier qui n'est pas le bon.",
      etapes: [
        { t: "Ouvrez le chantier concerné, ou l'onglet **Fichiers**.", d: "Repérez le document et son rattachement actuel." },
        { t: "Choisissez **neu zuordnen**.", d: "Sélectionner le chantier concerné ; l'affectation porte l'auteur et la date." },
        { t: "Vérifiez les deux chantiers.", d: "L'ancien doit repasser « sans LN », le nouveau doit être complet." },
      ],
      systemreaktion: [
        "La réaffectation **remplace** l'ancienne : jamais de double comptage.",
        "Les deux chantiers voient leur statut recalculé.",
        "L'historique porte l'opération : `LN réaffecté`.",
      ],
      betroffen: [
        ["statisticien", "les recettes changent de chantier"],
        ["boîte chantiers", "les deux dossiers"],
      ],
      wichtig: "La suppression d'un LN en vue d'un nouveau dépôt fait perdre l'auteur, la date et la trace du contrôle. La réaffectation est la procédure prévue.",
      ergebnis: "Le bon chantier porte la coche LN, l'autre est revenu dans la file — proprement.",
    },
    {
      num: "L4", titre: "Approuver une facture détectée",
      ziel: "Faire tomber la recette sur le bon chantier.",
      voraussetzung: "Un import du Rechnungsausgang effectué.",
      etapes: [
        { t: "Ouvrez l'onglet **Factures**.", d: "Les rapprochements proposés sont en tête." },
        { t: "Approuvez les cas 1 pour 1.", d: "Une facture, un chantier, une numéro A : rien à décider." },
        { t: "Traitez les cas ambigus.", d: "**facture groupée** (plusieurs chantiers) : répartissez. **Annulation** : le montant annulé ne doit pas rester en recette. **Période de prestation** : appliquez-l'à tous les chantiers de la période." },
      ],
      systemreaktion: [
        "La coche RE se pose, le boîte chantiers porte la facture.",
        "Les recettes deviennent réels chez le statisticien, en distinguant facturé et encaissé.",
      ],
      betroffen: [
        ["statisticien", "recettes du chantier, marge, statut vert/orange/rouge"],
        ["direction générale", "chiffre d'affaires, créances ouvertes"],
      ],
      wichtig: "L'application distingue les factures émises des factures encaissées. Une facture non réglée ne constitue pas une recette encaissée.",
      ergebnis: "Le compteur « OHNE RE » descend, et le chantier passe en « KOMPLETT (LN & RE) ».",
    },
  ],

  hintergrund: [
    {
      titre: "Acceptation d'un justificatif de prestation",
      txt: "L'acceptation rend le travail réalisé facturable.",
      chaine: [
        { t: "LN accepté" }, { t: "Coche LN", s: "sur toute la période" }, { t: "Avertissement MA", s: "éteint" },
        { t: "boîte chantiers", s: "dossier complet" }, { t: "facture", s: "possible" }, { t: "statistique", s: "recettes" },
      ],
      geprueft: [
        "que la coche se pose sur toutes les missions du période de prestation",
        "qu'un jour `Annulé` n'exige aucun justificatif",
        "que la piècet est classée et rattachée au centre de données",
      ],
    },
    {
      titre: "Deuxième refus d'un document",
      txt: "L'escalade transfère le traitement au chef d'équipe.",
      chaine: [
        { t: "2ᵉ refus" }, { t: "Sakra", s: "notifié, sa langue" }, { t: "chef d'équipe", s: "saisi automatiquement" },
        { t: "Suivi", s: "jusqu'à résolution" },
      ],
      geprueft: ["que l'escalade ne part qu'une fois", "que le motif accompagne toujours le refus"],
    },
    {
      titre: "Chantier sans justificatif de prestation",
      txt: "L'absence de LN maintient les avertissements et bloque la facturation.",
      chaine: [
        { t: "Ohne LN" }, { t: "Avertissement MA", s: "permanent" }, { t: "facture", s: "impossible" },
        { t: "Heures", s: "non facturables" }, { t: "chantier", s: "vers le rouge" },
      ],
      geprueft: ["que les missions sans LN des **autres semaines** restent visibles", "que la relance ne crée pas de doublon"],
    },
  ],

  zusammen: [
    ["**Sakra / Collaborateur**", "dépôt par le Sakra, contrôle par le Gestion des LN. Le motif de refus est transmis dans la langue du collaborateur."],
    ["**Direction des opérations**", "les **Clarifications** lui sont adressées : effectif non concordant, date incohérente. Les réponses sont saisies depuis l'écran réalisation."],
    ["**Carburant**", "les deux profils traitent des reçus de carburant ; une coordination évite le double traitement."],
    ["**Statisticien**", "les acceptations constituent ses recettes ; les chantiers sans LN, des heures non facturables."],
    ["**Chef d'équipe**", "il reçoit l'escalade au 2ᵉ refus, et fait avancer le cas."],
    ["**Direction générale**", "elle est présente sur le canal Sakra et suit les chantiers sans facture."],
  ],

  voisins: [
    { ic: "👷", titre: "collaborateur", txt: "comment le Sakra dépose son LN", href: "mitarbeiter.html" },
    { ic: "⭐", titre: "Sakra", txt: "fourniture des justificatifs", href: "sakra.html" },
    { ic: "🧭", titre: "direction des opérations", txt: "destinataire des clarifications", href: "einsatzleiter.html" },
    { ic: "📊", titre: "statisticien", txt: "effets des acceptations", href: "statistiker.html" },
  ],

  notifs: {
    empfangen: [
      ["**LN déposé**", "un document est en attente de contrôle."],
      ["**Facture détectée**", "un rapprochement est en attente d'approbation."],
      ["**Reçu de carburant reçu**", "un justificatif est arrivé par le dossier de chantier."],
      ["**Réponse à une Clarification**", "réponse de la direction des opérations à une clarification."],
      ["**Message sur le canal Sakra**", "un Sakra ou la direction s'adresse au groupe."],
    ],
    ausgeloest: [
      ["Acceptation d'un LN", "le Sakra — son avertissement s'éteint"],
      ["Refus d'un LN", "le Sakra, **avec le motif, dans sa langue**"],
      ["Deuxième refus", "le chef d'équipe (escalade automatique)"],
      ["Relance d'un LN manquant", "le Sakra, ou toute l'équipe s'il n'y en a pas"],
      ["Dépôt d'une clarification", "la direction des opérations, sur son écran réalisation"],
    ],
  },

  fehler: [
    {
      titre: "« Le chantier reste sans LN alors que le document est là »",
      erkennen: "Le Sakra affirme avoir déposé, et l'avertissement persiste chez lui.",
      loesen: "Le document est déposé mais **non accepté**. La coche ne se pose qu'à l'acceptation. Ouvrez **Zu vérifier** et décidez.",
      danach: "L'acceptation pose la coche sur toute la période et éteint l'avertissement immédiatement.",
    },
    {
      titre: "« Un LN couvre plusieurs jours mais un seul est coché »",
      erkennen: "La Baustellenbox reste incomplète alors que le document couvre toute la période.",
      loesen: "Le LN a été rattaché à un jour au lieu du **Période de prestation**. Utilisez **Accepter la proposition** ou **Période sur tous les chantiers** : la coche se pose alors sur toutes les missions de la période.",
      danach: "La boîte passe complète, et les jours restants sortent de la file.",
    },
    {
      titre: "« Le même reçu de carburant apparaît deux fois »",
      erkennen: "Un montant de carburant semble compté deux fois sur un chantier.",
      loesen: "Le justificatif a été traité ici **et** par le gestionnaire carburant. Cherchez le doublon dans le **Centre de données** et supprimez celui qui n'a pas de transaction attachée.",
      danach: "Le coût redevient unique sur le chantier, et la rentabilité se corrige.",
    },
    {
      titre: "« Un chantier annulé apparaît dans sans LN »",
      erkennen: "Une mission `Annulé` réclame un justificatif.",
      loesen: "Cela ne doit pas arriver : un jour annulé n'exige aucun LN. Vérifiez le statut réel dans le planning semaine — il est peut-être passé en annulé **après** la demande. Posez une clarification à la direction des opérations.",
      danach: "Une fois le statut correct, la mission sort d'elle-même du décompte.",
    },
    {
      titre: "« J'ai libéré les fichiers et le client réclame un document »",
      erkennen: "Une semaine affiche 0 fichier alors que les statuts sont verts.",
      loesen: "« fichiers freigeben » supprime les **fichiers**, pas les preuves. Les statuts et les noms restent, le document non. Il faut le redemander au Sakra ou au client.",
      danach: "À l'avenir : n'utilisez stockage que sur des semaines déjà facturées et archivées ailleurs.",
    },
  ],

  checkliste: {
    morgens: [
      "Onglet **Zu vérifier** : contrôler tous les LN arrivés.",
      "Bandeaux rouges : combien de missions sans LN, cette semaine et ailleurs ?",
      "Onglet **Factures** : approuver les rapprochements en attente.",
      "Vérifier les LN refusés une fois : la correction est-elle revenue ?",
    ],
    abends: [
      "**⏰ Fehlende anmahnen** pour tout ce qui reste sans LN.",
      "Poser les **Clarifications** à la direction des opérations pour les cas douteux.",
      "Traiter les **Reçus de carburant** reçus, sans créer de doublon.",
      "Regarder l'onglet **Qualité Sakra** : qui décroche ?",
    ],
  },

  quickref: [
    ["Contrôler un LN", "LN → Zu vérifier", "la coche se pose à l'**acceptation**"],
    ["Refuser un LN", "motif + note", "dites ce qu'il faut refaire"],
    ["Couvrir une période", "✓ Accepter la proposition", "un LN sur toutes les missions"],
    ["Rattacher par numéro", "Nach numéro A", "utile pour les factures groupées"],
    ["Réclamer", "⏰ Fehlende anmahnen", "pas de doublon, la 2ᵉ est une relance"],
    ["Contacter le client", "personne à contacter du chantier", "nom, téléphone, e-mail"],
    ["Corriger un rattachement", "neu zuordnen", "ne supprimez jamais pour redéposer"],
    ["Approuver une facture", "onglet factures", "1:1 auto, le reste à décider"],
    ["Poser une question au plan", "clarification → direction des opérations", "elle répond sur réalisation"],
    ["Libérer de la place", "stockage → fichiers freigeben", "les fichiers partent, pas les preuves"],
  ],

  faq: [
    ["Pourquoi la coche ne se pose-t-elle pas au dépôt ?", "Un document déposé n'est pas un document contrôlé. La coche atteste que le chantier est justifié et facturable ; seul le contrôle permet cette attestation."],
    ["Un chantier n'a pas de Sakra. À qui demander ?", "À toute l'équipe. En l'absence de Sakra désigné, la responsabilité est collective. S'il y en a deux, la demande part aux deux."],
    ["Que se passe-t-il au troisième refus ?", "L'escalade au chef d'équipe part au **deuxième**. Au-delà, le cas est entre ses mains : il décide s'il faut changer de Sakra, passer par le client, ou accepter un document imparfait."],
    ["Puis-je facturer sans LN ?", "L'application ne l'interdit pas, mais le chantier est marqué comme incomplet et signalé au statisticien. Une facture émise sans LN est contestable."],
    ["Une facture est arrivée avant le LN. C'est un problème ?", "Non. Les deux indicateurs sont indépendants. Un chantier facturé sans LN signale toutefois une facturation sans preuve de prestation."],
    ["Un LN est juste mais concerne un autre chantier. Je le supprime ?", "Non — **neu zuordnen**. Supprimer ferait perdre l'auteur, la date et la preuve du contrôle."],
  ],

  glossar: [
    ["**Justificatif de prestation (LN)**", "l'attestation de prestation, signée côté client."],
    ["**Baustellenbox**", "la boîte d'un chantier : ses jours groupés en une période de prestation."],
    ["**Période de prestation**", "la période couverte par un LN ou une facture."],
    ["**Sakra**", "le collaborateur désigné (fonction 150 SA) pour rapporter le LN."],
    ["**Rechnungsausgang**", "le registre des factures émises, importé dans l'app."],
    ["**facture groupée**", "une facture couvrant plusieurs chantiers."],
    ["**Clarification**", "une question posée à un autre service sur un cas précis."],
  ],

  veux: [
    { q: "**contrôler un LN qui vient d'arriver**", ou: "§ 8 · procédure L1" },
    { q: "**traiter un chantier sans LN**", ou: "§ 8 · procédure L2" },
    { q: "**réaffecter un LN mal rattaché**", ou: "§ 8 · procédure L3" },
    { q: "**approuver une facture détectée**", ou: "§ 8 · procédure L4" },
    { q: "**couvrir plusieurs jours** avec un seul LN", ou: "§ 7 · Ohne LN (période)" },
    { q: "**contacter le client** d'un chantier", ou: "§ 7 · Ohne LN (période)" },
    { q: "**réclamer tous les LN manquants** d'un coup", ou: "§ 7 · Fehlende anmahnen" },
    { q: "**comprendre un double comptage** de reçu de carburant", ou: "§ 12 · erreurs fréquentes" },
    { q: "**libérer de la place** sans perdre les preuves", ou: "§ 7 · stockage" },
  ],

  quickstart: {
    sous: "Un objectif : zéro chantier sans LN, zéro chantier sans facture.",
    intro: "Deux gestes seulement : **contrôler** ce qui arrive, **réclamer** ce qui manque. Tout le reste en découle.",
    bereiche: [
      ["**Ohne LN (Période)**", "les chantiers sans preuve, avec tous les outils"],
      ["**Zu vérifier**", "les documents arrivés, à accepter ou refuser"],
      ["**Factures**", "les factures détectées, à approuver"],
      ["**Reçus de carburant**", "justificatifs reçus"],
      ["**Canal Sakra**", "le canal avec tous les sakra"],
      ["**Boîte chantiers**", "le dossier complet d'un chantier"],
    ],
    morgens: [
      "Contrôler tous les LN arrivés (accepter / refuser avec motif).",
      "Lire les deux bandeaux rouges : cette semaine, et les autres.",
      "Approuver les rapprochements de factures en attente.",
      "Vérifier si les LN refusés hier sont revenus corrigés.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Réclamer tout ce qui reste sans LN.",
      "Poser les clarifications à la direction des opérations.",
      "Traiter les reçus de carburant sans créer de doublon.",
      "Vérifier le compteur « KOMPLETT (LN & RE) ».",
    ],
    regeln: [
      "**La coche se pose à l'acceptation**, jamais au dépôt.",
      "**Un refus dit quoi refaire** — sinon il revient identique.",
      "**Un LN couvre une période**, pas un jour : utilisez le période de prestation.",
      "**Ne supprimez jamais pour redéposer** : réaffectez.",
      "**Le 2ᵉ refus escalade tout seul.** N'attendez pas le troisième.",
    ],
    wenn: [
      ["Le chantier reste « sans LN »", "le document est déposé mais pas accepté"],
      ["Un seul jour est coché", "rattachez le période de prestation, pas le jour"],
      ["Un reçu de carburant compte double", "traité aussi côté carburant — cherchez dans le centre de données"],
      ["Un jour storniert réclame un LN", "vérifiez le statut réel, posez une clarification"],
      ["Le Sakra ne répond pas", "passez par la personne à contacter du client"],
    ],
  },
};
