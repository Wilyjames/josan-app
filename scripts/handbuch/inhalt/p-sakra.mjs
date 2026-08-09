export default {
  id: "sakra",
  rolle: "ma",
  ic: "⭐",
  titel: "Sakra",
  farbe: "#B0893C",
  fenster: false,
  mission: "Fonction attribuée par mission : fourniture du justificatif de prestation du chantier concerné.",
  intro: "Sakra n'est pas un profil de connexion mais une fonction attribuée sur une mission. Lorsque la direction des opérations inscrit un collaborateur avec la fonction **150 SA**, une ⭐ apparaît sur la carte du jour et le justificatif de prestation du chantier lui est demandé. Cette notice complète celle du profil collaborateur : l'application et les autres onglets restent identiques.",

  darf: [
    "Identifier la fonction Sakra sur une mission : ⭐ affichée sur la carte du jour.",
    "Déposer le **Justificatif de prestation** : photographie du document signé, ou saisie dans l'application.",
    "Consulter le motif d'un refus, transmis dans la langue de l'utilisateur, et redéposer une pièce corrigée.",
    "Suivre l'état de chaque LN, chantier par chantier.",
    "Échanger avec le Gestion des LN par le canal exploitation.",
    "Utiliser toutes les fonctions du profil collaborateur : confirmations, demandes, matériel.",
  ],
  darfNicht: [
    "Accepter son propre justificatif de prestation : le contrôle relève du Gestion des LN.",
    "Rattacher un LN à un chantier : le rattachement relève du Gestion des LN.",
    "Consulter les montants, factures ou données de rentabilité du chantier.",
    "Refuser la fonction : elle est attachée à la mission et se règle avec la direction des opérations avant celle-ci.",
  ],
  rolleNote: "En l'absence de Sakra désigné dans l'équipe, la demande de LN est adressée à l'ensemble de l'équipe. Si deux sakra sont désignés, elle est adressée aux deux.",

  cockpit: {
    bild: "ma__plan",
    legende: "La ⭐ sur la carte du jour signale le Sakra désigné pour ce chantier.",
    txt: "L'application est celle du profil collaborateur. Deux éléments s'ajoutent sur les missions concernées : une **⭐ Sakra** sur la carte du jour, et une ligne **📄 LN**. Tant que celle-ci indique `fehlt`, un avertissement reste affiché en haut de l'écran.",
    reperes: [
      { x: 25, y: 15, titre: "Avertissement", txt: "« LEISTUNGSNACHWEIS FEHLT », avec le chantier et la date. Plusieurs missions peuvent être citées, y compris d'autres semaines." },
      { x: 26, y: 67, titre: "⭐ Sakra", txt: "nom et téléphone du Sakra désigné pour ce chantier." },
      { x: 73, y: 73, titre: "Ligne 📄 LN", txt: "`fehlt`, **hochladen** (photographie du document) ou **digital erfasst** (saisie dans l'application)." },
      { x: 89, y: 7.3, titre: "Notifications", txt: "réception des refus, avec leur motif." },
    ],
    apres: [
      "Présence d'une ⭐ sur une mission de la semaine.",
      "Chantiers cités par l'avertissement.",
      "LN refusés et motifs associés.",
    ],
  },

  navTxt: "L'application est celle du profil collaborateur. Deux emplacements concernent spécifiquement la fonction Sakra.",
  navigation: [
    {
      grp: "Éléments propres à la fonction", vues: [
        { label: "Plan → ligne 📄 LN", txt: "sur chaque mission concernée : dépôt du document ou saisie dans l'application." },
        { label: "demandes → ⭐ justificatifs de prestation", txt: "liste des LN déposés, leur statut et les motifs de refus." },
        { label: "Chat → exploitation", txt: "échanges avec le Gestion des LN." },
      ],
    },
    {
      grp: "Reste de l'application", vues: [
        { label: "Plan · heures · Chat · matériel · demandes · Profil", txt: "identiques au profil collaborateur. Voir la notice correspondante." },
      ],
    },
  ],

  arbeitstag: [
    { h: "Avant la mission", titre: "Vérification de la fonction", txt: "La ⭐ sur la carte du jour indique le Sakra désigné. Le document à faire signer doit être prévu." },
    { h: "Sur le chantier", titre: "Signature", txt: "Le justificatif de prestation est signé sur place. Une signature obtenue ultérieurement retarde la facturation." },
    { h: "Fin de mission", titre: "Dépôt", txt: "Ligne **📄 LN** de la carte du jour → **hochladen** (photographie) ou **digital erfasst** (saisie). Photographier le document à plat, en pleine lumière, cadre complet." },
    { h: "Lendemain", titre: "Contrôle", txt: "Vérifier la disparition de l'avertissement. S'il persiste, le document est en cours de contrôle ou a été refusé." },
    { h: "En cas de refus", titre: "Correction", txt: "Le motif est transmis dans la langue de l'utilisateur. Le document corrigé doit être redéposé le jour même : au deuxième refus, le chef d'équipe est saisi." },
  ],

  bereiche: [
    {
      id: "ln-plan", titel: "Ligne LN de la carte du jour",
      bild: "ma__plan__voll",
      legende: "Deux modes de dépôt : photographie du document signé, ou saisie dans l'application.",
      sehen: "Sur la carte du jour : chantier, horaire, fonction, ⭐ **Sakra** avec nom et téléphone, et ligne **📄 LN** avec son état.",
      tun: [
        "**hochladen** : photographier le document signé.",
        "**digital erfasst ✓** : renseigner le nachweis dans l'application lorsqu'aucun document papier n'est disponible.",
        "Consulter l'**Personne à contacter** du client en cas de difficulté à obtenir la signature.",
      ],
      status: [
        ["[chip:rouge]fehlt[/chip]", "aucune pièce déposée ; l'avertissement reste affiché."],
        ["[chip:ambre]hochgeladen[/chip]", "pièce déposée, en attente de contrôle par le Gestion des LN."],
        ["[chip:vert]contrôlé[/chip]", "piècet acceptée ; le chantier est facturable."],
        ["[chip:rouge]abgelehnt[/chip]", "pièce refusée ; le motif est affiché dans la langue de l'utilisateur."],
      ],
      danach: [
        "La piècet est classée au centre de données et rattachée au chantier et au jour.",
        "Le Gestion des LN est notifié.",
        "La coche est posée à l'acceptation, non au dépôt : l'avertissement peut donc persister après transmission.",
      ],
      att: "L'avertissement cite parfois plusieurs missions, y compris d'autres semaines. Il ne disparaît qu'une fois toutes les pièces déposées et acceptées.",
    },
    {
      id: "ln-antr", titel: "demandes → ⭐ justificatifs de prestation",
      bild: "ma__antr",
      legende: "Bloc affiché uniquement si la fonction Sakra a été attribuée au moins une fois.",
      sehen: "Liste des justificatifs de prestation par chantier, avec leur statut et, le cas échéant, le motif de refus.",
      tun: [
        "Suivre l'état de chaque document.",
        "Consulter le motif d'un refus.",
        "Redéposer un document corrigé.",
      ],
      danach: [
        "Un LN accepté supprime l'avertissement correspondant.",
        "Le respect des délais de dépôt entre dans la note objective du collaborateur, non accessible à celui-ci.",
      ],
    },
    {
      id: "kanal", titel: "Canal exploitation",
      bild: "ma__chat__voll",
      legende: "Échanges avec le Gestion des LN et la direction.",
      sehen: "Depuis l'onglet **Chat**, le canal **Exploitation** relie au Gestion des LN. Les consignes générales (délai de dépôt, format attendu) y sont diffusées, ainsi que sur le Schwarzes Brett.",
      tun: [
        "Poser une question sur un document.",
        "Signaler un refus de signature du client.",
        "Accuser réception d'une consigne.",
      ],
      danach: [
        "Le canal ne présente à chaque Sakra que les éléments le concernant.",
      ],
    },
  ],

  procedures: [
    {
      num: "SA1", titre: "Déposer un justificatif de prestation",
      ziel: "Fournir la preuve de prestation permettant la facturation du chantier.",
      voraussetzung: "Fonction Sakra attribuée sur la mission (⭐ sur la carte du jour) et document signé disponible.",
      etapes: [
        { t: "Sur la carte du jour, ligne **📄 LN**.", d: "La ligne indique `fehlt` tant qu'aucune pièce n'est déposée.", bild: "ma__plan" },
        { t: "Choisir **hochladen** ou **digital erfasst**.", d: "Photographie du document signé, ou saisie directe lorsqu'aucun document papier n'existe." },
        { t: "Photographier le document.", d: "À plat, en pleine lumière, document entier dans le cadre, sans ombre ni obstacle. Un document illisible est refusé." },
        { t: "Transmettre.", d: "Le Gestion des LN reçoit la pièce." },
      ],
      systemreaktion: [
        "Classement au centre de données, rattaché au chantier et au jour.",
        "Sortie du chantier de la file « sans LN » du Gestion des LN.",
        "Pose de la coche LN à l'acceptation par le Gestion des LN.",
      ],
      betroffen: [
        ["Gestion des LN", "contrôle et décision"],
        ["statistique", "les heures deviennent facturables"],
        ["boîte chantiers", "dossier du chantier"],
      ],
      wichtig: "La signature est obtenue avant le départ du chantier. Un document réclamé ultérieurement allonge le délai de facturation.",
      ergebnis: "La ligne LN passe de `fehlt` à accepté et l'avertissement disparaît.",
    },
    {
      num: "SA2", titre: "Corriger un LN refusé",
      ziel: "Traiter le motif du refus et redéposer une piècet exploitable.",
      voraussetzung: "Notification de refus, avec son motif.",
      etapes: [
        { t: "Ouvrir la notification.", d: "Le motif est affiché dans la langue de l'utilisateur : document illisible, incomplet, chantier erroné, effectif non concordant.", bild: "ma__antr" },
        { t: "Traiter la cause indiquée.", d: "Un refus pour illisibilité appelle une nouvelle photographie, non le renvoi du même fichier." },
        { t: "Redéposer le jour même.", d: "Ligne **📄 LN** de la mission concernée." },
      ],
      systemreaktion: [
        "Le Gestion des LN est notifié du nouveau dépôt.",
        "Au deuxième refus du même document, le chef d'équipe est saisi automatiquement.",
      ],
      betroffen: [
        ["Gestion des LN", "nouveau contrôle"],
        ["chef d'équipe", "escalade au deuxième refus"],
        ["Note objective", "prise en compte du respect des délais"],
      ],
      wichtig: "Le renvoi du même fichier après un refus pour illisibilité entraîne un second refus et déclenche l'escalade.",
      ergebnis: "Le statut passe à accepté et l'avertissement disparaît.",
    },
    {
      num: "SA3", titre: "Traiter un refus de signature du client",
      ziel: "Transmettre le dossier au Gestion des LN lorsque la signature ne peut être obtenue.",
      voraussetzung: "Fin de mission sans signature.",
      etapes: [
        { t: "Relever le contact client.", d: "L'**Personne à contacter** figure sur la carte du jour : nom, téléphone, e-mail." },
        { t: "Signaler la situation.", d: "**⚠ Signaler un problème sur ce chantier** transmet un signalement à la direction des opérations avec le chantier et le jour renseignés." },
        { t: "Informer le Gestion des LN.", d: "Par le canal exploitation. Le Gestion des LN peut contacter le client directement." },
        { t: "Déposer les éléments disponibles.", d: "Un document non signé, ou une saisie `digital erfasst`, permet au Gestion des LN d'apprécier la suite." },
      ],
      systemreaktion: [
        "Le Gestion des LN dispose de la personne à contacter du chantier et peut effectuer la relance.",
        "Le chantier reste dans la file « sans LN » tant qu'aucune pièce n'est acceptée.",
      ],
      betroffen: [
        ["direction des opérations", "enregistrement de l'incident"],
        ["Gestion des LN", "prise en charge auprès du client"],
      ],
      wichtig: "Le signalement est effectué le jour même. Un refus de signature non signalé retarde la facturation sans qu'aucun service n'en soit informé.",
      ergebnis: "Le dossier est pris en charge par le Gestion des LN.",
    },
  ],

  hintergrund: [
    {
      titre: "Effets du dépôt d'un justificatif de prestation",
      txt: "Le LN conditionne la facturation du chantier et la comptabilisation des heures comme facturables.",
      chaine: [
        { t: "LN déposé" }, { t: "centre de données", s: "classement" }, { t: "Gestion des LN", s: "contrôle" },
        { t: "Coche LN", s: "à l'acceptation" }, { t: "facture", s: "possible" }, { t: "Recettes", s: "du chantier" },
      ],
      geprueft: ["pose de la coche sur toute la période du chantier", "aucun LN attendu sur un jour `Annulé`"],
    },
    {
      titre: "Absence de justificatif de prestation",
      txt: "Le manque persiste, déclenche des relances et bloque la facturation.",
      chaine: [
        { t: "Ohne LN" }, { t: "Avertissement", s: "profil collaborateur" }, { t: "Relance", s: "Gestion des LN" },
        { t: "Facture", s: "impossible" }, { t: "Chantier", s: "statut dégradé" },
      ],
      geprueft: ["absence de doublon en cas de relance", "prise en compte des missions sans LN des autres semaines"],
    },
  ],

  zusammen: [
    ["**Gestion des LN**", "contrôle des documents, acceptation ou refus motivé, relance des pièces manquantes."],
    ["**Direction des opérations**", "attribution de la fonction Sakra (fonction 150 SA) et enregistrement des incidents signalés."],
    ["**Équipe du chantier**", "en l'absence de Sakra désigné, la responsabilité du LN est collective."],
    ["**Chef d'équipe**", "intervention au deuxième refus du même document."],
  ],

  voisins: [
    { ic: "👷", titre: "collaborateur", txt: "notice complète de l'application", href: "mitarbeiter.html" },
    { ic: "✅", titre: "Gestion des LN", txt: "contrôle des documents", href: "lnb.html" },
    { ic: "🧭", titre: "direction des opérations", txt: "attribution de la fonction", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["justificatif de prestation demandé", "la fonction Sakra a été attribuée sur cette mission."],
      ["justificatif de prestation refusé", "corriger et redéposer ; le motif est transmis dans la langue de l'utilisateur."],
      ["Relance du Gestion des LN", "une pièce manque depuis un délai anormal."],
      ["Consigne sur le canal exploitation", "règle générale de délai ou de format."],
    ],
    ausgeloest: [
      ["Dépôt d'un LN", "Gestion des LN"],
      ["Signalement d'un refus de signature", "direction des opérations et Gestion des LN"],
    ],
  },

  aufgabenTxt: "Le profil ne dispose pas d'écran « Mes tâches ». Les pièces en attente sont signalées par le bandeau d'avertissement de l'onglet Plan.",
  verlaufTxt: "Les dépôts et les décisions les concernant sont enregistrés au journal, consultable par l'administrateur, la direction générale et le chef d'équipe.",

  fehler: [
    {
      titre: "Avertissement persistant après dépôt",
      erkennen: "Le document a été transmis, l'avertissement reste affiché.",
      loesen: "Deux causes possibles : le LN n'a pas encore été contrôlé (la coche est posée à l'acceptation), ou l'avertissement cite d'autres missions. Vérifier les dates indiquées.",
      danach: "L'avertissement disparaît une fois toutes les missions citées traitées.",
    },
    {
      titre: "Refus pour illisibilité",
      erkennen: "Notification de refus avec un motif de type « unscharf ».",
      loesen: "Reprendre la photographie : document à plat, en pleine lumière, cadre complet, sans ombre. Ne pas renvoyer le même fichier.",
      danach: "Une pièce lisible est acceptée et le chantier devient facturable.",
    },
    {
      titre: "Fonction Sakra non identifiée",
      erkennen: "Une relance est reçue pour un chantier sans que la fonction ait été remarquée.",
      loesen: "La ⭐ figure sur la carte du jour dès la planification. Sa vérification fait partie du contrôle de la mission avant départ.",
      danach: "La préparation du document est intégrée à la fin de mission.",
    },
    {
      titre: "Aucun Sakra désigné sur le chantier",
      erkennen: "Aucune ⭐ sur la carte, alors qu'un LN est demandé.",
      loesen: "En l'absence de Sakra désigné, la responsabilité incombe à l'ensemble de l'équipe. Une désignation est convenue sur place.",
      danach: "Le dépôt effectué par un membre de l'équipe clôt la demande.",
    },
  ],

  checkliste: {
    morgens: [
      "Vérifier la présence d'une **⭐ Sakra** sur la carte du jour.",
      "Vérifier l'avertissement : LN manquant sur un jour antérieur.",
      "Prévoir le document à faire signer.",
      "Relever le contact **Personne à contacter** du chantier.",
    ],
    abends: [
      "Faire signer le document avant de quitter le chantier.",
      "Déposer le LN (photographie nette ou saisie dans l'application).",
      "Vérifier le changement d'état de la ligne 📄 LN.",
      "Signaler tout refus de signature le jour même.",
    ],
  },

  quickref: [
    ["Vérifier la fonction Sakra", "⭐ sur la carte du jour", "visible dès la planification"],
    ["Déposer un LN", "Plan → ligne 📄 LN → hochladen", "photographie nette, à plat, cadre complet"],
    ["Saisir sans document papier", "digital erfasst ✓", "lorsque aucun document signé n'existe"],
    ["Suivre ses LN", "demandes → ⭐ justificatifs de prestation", "statuts et motifs de refus"],
    ["Refus de signature du client", "⚠ Signaler un problème + canal exploitation", "signalement le jour même"],
    ["Contacter le client", "personne à contacter sur la carte", "nom, téléphone, e-mail"],
  ],

  faq: [
    ["Pourquoi la fonction Sakra est-elle attribuée sur certaines missions seulement ?", "Elle correspond à la fonction **150 SA** saisie par la direction des opérations lors de la planification. Elle vaut pour la mission concernée, non de façon permanente."],
    ["La fonction peut-elle être refusée ?", "Elle est attachée à la mission. Une difficulté particulière (langue, relation avec le client) doit être signalée à la direction des opérations avant la mission."],
    ["Que faire en l'absence de Sakra désigné ?", "La demande est adressée à l'ensemble de l'équipe. Un dépôt effectué par l'un des membres suffit."],
    ["Pourquoi la coche n'apparaît-elle pas immédiatement après le dépôt ?", "La coche est posée après contrôle par le Gestion des LN, qui atteste que le chantier est facturable."],
    ["Que se passe-t-il au deuxième refus ?", "Le chef d'équipe est saisi automatiquement et prend en charge la résolution."],
    ["Le respect des délais a-t-il une incidence ?", "Il entre dans la note objective du collaborateur, qui n'est pas accessible à celui-ci."],
  ],

  glossar: [
    ["**Sakra (150 SA)**", "fonction attribuée sur une mission, portant la fourniture du justificatif de prestation."],
    ["**Justificatif de prestation (LN)**", "attestation de prestation signée par le client."],
    ["**digital erfasst**", "nachweis renseigné directement dans l'application, sans document papier."],
    ["**Personne à contacter**", "contact client sur le chantier."],
    ["**Escalade**", "transmission automatique au chef d'équipe au deuxième refus."],
  ],

  veux: [
    { q: "Vérifier si la fonction Sakra est attribuée", ou: "§ 4 · écran d'accueil" },
    { q: "Déposer un justificatif de prestation", ou: "§ 8 · procédure SA1" },
    { q: "Corriger un LN refusé", ou: "§ 8 · procédure SA2" },
    { q: "Traiter un refus de signature du client", ou: "§ 8 · procédure SA3" },
    { q: "Comprendre un avertissement persistant", ou: "§ 12 · erreurs fréquentes" },
    { q: "Suivre l'état de ses documents", ou: "§ 7 · demandes" },
  ],

  quickstart: {
    intro: "La fonction Sakra est attribuée par mission. Une ⭐ sur la carte du jour indique que le justificatif de prestation du chantier est attendu.",
    bereiche: [
      ["**Plan → ligne 📄 LN**", "dépôt ou saisie du nachweis"],
      ["**Demandes → ⭐ Justificatifs de prestation**", "état des documents déposés"],
      ["**Chat → Exploitation**", "échanges avec le Gestion des LN"],
      ["**Carte du jour**", "⭐ Sakra et contact client"],
    ],
    morgens: [
      "Vérifier la présence d'une ⭐ sur la carte du jour.",
      "Vérifier l'avertissement relatif aux jours antérieurs.",
      "Prévoir le document à faire signer.",
      "Relever le contact client.",
    ],
    endeTitel: "Avant de quitter le chantier",
    ende: [
      "Faire signer le document.",
      "Le photographier à plat, en pleine lumière, cadre complet.",
      "Le déposer depuis la ligne 📄 LN.",
      "Signaler tout refus de signature le jour même.",
    ],
    regeln: [
      "La signature est obtenue sur place.",
      "Une photographie floue entraîne un refus.",
      "La coche est posée à l'acceptation, non au dépôt.",
      "Un fichier refusé pour illisibilité ne doit pas être renvoyé à l'identique.",
      "En l'absence de Sakra désigné, la responsabilité est collective.",
    ],
    wenn: [
      ["Avertissement persistant", "document non encore contrôlé, ou autres missions citées"],
      ["Refus pour illisibilité", "reprendre la photographie"],
      ["Refus de signature du client", "signalement le jour même : Signaler un problème et canal exploitation"],
      ["Aucun Sakra désigné", "responsabilité collective : désignation convenue sur place"],
      ["Deuxième refus", "le chef d'équipe prend en charge le dossier"],
    ],
  },
};
