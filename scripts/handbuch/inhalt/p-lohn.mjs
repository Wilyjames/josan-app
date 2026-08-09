export default {
  id: "lohn",
  rolle: "lohn",
  ic: "💶",
  titel: "Comptabilité paie",
  farbe: "#2F6B7A",
  mission: "Calcul automatique de la paie à partir des heures confirmées et constatées, paramétrage des règles, traitement des cas ambigus et exports.",
  intro: "Le calcul de la paie est automatique. Il repose sur des règles paramétrées : taux par fonction, majorations, pauses, volumes contractuels. Le profil salaire définit ces règles, contrôle le résultat, arbitre les cas non déterminables automatiquement et produit les exports destinés au cabinet comptable.",

  darf: [
    "Régler les **Conditions** : taux par fonction, Funktionszusatz par personne, majorations nuit / dimanche / férié / samedi, pauses, volumes contractuels.",
    "Contrôler le **Paie mensuelle** calculé automatiquement, ligne par ligne, mission par mission.",
    "Saisir et **valider** les heures de bureau — seules les heures validées comptent.",
    "Gérer les **Déductions** : retenues, avances, compensations carburant débloquées.",
    "Poser des **Clarifications** à la direction des opérations sur les cas ambigus.",
    "Déposer les **fiches de paie** — le collaborateur les voit aussitôt dans son profil.",
    "Exporter : PDF, Excel, CSV, **DATEV**.",
    "Traiter les demandes d'avance et de congés relevant du profil.",
  ],
  darfNicht: [
    "Planifier ou modifier une mission : une clarification est adressée à la direction des opérations.",
    "Décider si une mission a été réalisée : c'est la **Réalisation**.",
    "Lever une condition bloquante liée à un dossier : la régularisation relève de l'administration, la libération de la comptabilité paie.",
    "Fixer un montant de carburant, ni décider d'une retenue non débloquée par le gestionnaire.",
    "Montrer un montant au collaborateur dans l'app : son écran ne parle jamais d'argent.",
  ],
  rolleNote: "Trois conditions déterminent le calcul : seules les heures confirmées sont comptées ; une mission non constatée `réalisé` n'est pas payée ; la libération du salaire est bloquée tant qu'un dossier incomplet n'a pas été régularisé par l'administration.",

  cockpit: {
    bild: "lohn__lohnauto",
    legende: "Écran **Salaire (automatisch)** : calcul du mois et conditions bloquantes.",
    txt: "L'écran comporte sept onglets : paie mensuelle, historique collaborateur, justificatif, bureau, déductions, clarification, conditions. Le premier présente le résultat, le dernier les règles qui le produisent.",
    reperes: [
      { x: 30, y: 8, titre: "Les sept onglets", txt: "du résultat (paie mensuelle) aux règles (conditions), en passant par les preuves et les cas à trancher." },
      { x: 20, y: 17, titre: "Le mois", txt: "et les quatre exports : PDF · Excel · CSV · DATEV." },
      { x: 45, y: 25, titre: "La règle du calcul", txt: "salaire de base = heures nettes × taux par fonction · majorations selon les conditions. annulé et annulation non payé ne comptent pas." },
      { x: 45, y: 34, titre: "Le verrou de libération", txt: "🔒 un dossier incomplet chez l'administration bloque la libération du salaire — la personne et le motif sont nommés." },
      { x: 30, y: 50, titre: "Le tableau", txt: "par collaborateur : missions, heures nettes, salaire de base, majorations, brut. La flèche ▾ ouvre le détail." },
    ],
    apres: [
      "Un cadenas 🔒 bloque-t-il une libération de salaire ?",
      "Le total du mois est-il cohérent avec le mois précédent ?",
      "Des heures de bureau attendent-elles validation ?",
      "Une clarification est-elle restée sans réponse ?",
    ],
  },

  navigation: [
    {
      grp: "Le calcul", vues: [
        { label: "salaire (automatisch)", txt: "l'écran maître : paie mensuelle, historique par personne, justificatif, heures de bureau, retenues, clarifications et conditions." },
        { label: "paie mensuelle", txt: "la base du mois pour tous les collaborateurs, avec majorations et jours fériés, et les exports CSV / DATEV." },
        { label: "salaires horaires", txt: "les taux : Funktionszusatz par personne, volumes contractuels par type de contrat." },
        { label: "bulletins de paie", txt: "le dépôt des fiches de paie — le collaborateur les voit dans son profil." },
      ],
    },
    {
      grp: "Demandes et absences", vues: [
        { label: "demandes", txt: "demandes relevant du profil : avances, congés." },
        { label: "absences", txt: "qui manque et pourquoi — la base du traitement des absences." },
        { label: "messages", txt: "messages du thème **Salaire**." },
      ],
    },
    {
      grp: "Éléments communs", vues: [
        { label: "planning semaine · vue des semaines · bilan semaine · mois", txt: "le plan en lecture : d'où viennent les heures." },
        { label: "boîte chantiers · centre de données", txt: "les dossiers de chantier et les pièces." },
        { label: "Mes tâches · Mon compte · Showroom", txt: "tâches, informations personnelles, fil de l'exploitation." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Les clarifications", txt: "**Salaire → Clarification** : les cas que la machine ne tranche pas. Une mission annulée payée ou non payée, un effectif qui ne colle pas. Posez la question à la direction des opérations — elle répond depuis son écran réalisation." },
    { h: "09:00", titre: "Les heures de bureau", txt: "**Bureau** : saisir et **valider**. Seules les heures validées entrent dans le calcul — c'est le seul endroit où la saisie est manuelle." },
    { h: "10:30", titre: "Les verrous", txt: "Un cadenas 🔒 indique un dossier incomplet chez l'administration. La condition ne peut être levée depuis ce profil ; elle est signalée." },
    { h: "13:00", titre: "Les retenues", txt: "**Déductions** : avances accordées, compensations carburant débloquées par le gestionnaire. Vérifiez que le collaborateur a bien été prévenu avant." },
    { h: "15:00", titre: "Le contrôle du mois", txt: "**Paie mensuelle** : parcourez les lignes, ouvrez le détail (▾) sur celles qui surprennent. Une majoration inattendue vient toujours d'une règle." },
    { h: "Fin de mois", titre: "L'export", txt: "PDF pour l'archive, Excel pour le contrôle, CSV ou **DATEV** pour le Steuerberater. Puis déposez les fiches : le collaborateur les voit immédiatement." },
  ],

  bereiche: [
    {
      id: "lohnmonat", titel: "paie mensuelle — la base du mois",
      bild: "lohn__lohnmonat__voll",
      legende: "Une ligne par collaborateur ; le détail des missions s'ouvre par la flèche.",
      sehen: "Le mois, un filtre « nur réussi / annulation bezahlt », les exports, puis le tableau : collaborateur, missions, heures nettes, salaire de base, majorations, brut, et la case « abgerechnet ».",
      tun: [
        "Ouvrir une ligne (▾) pour voir tous les missions qui la composent.",
        "Filtrer sur ce qui est payable.",
        "Exporter en CSV ou DATEV.",
        "Imprimer.",
      ],
      status: [
        ["**Salaire de base**", "heures nettes × taux horaire de la fonction (données de base)."],
        ["**Majorations**", "les majorations, selon les règles de l'onglet conditions."],
        ["[chip:gris]annulé · annulation (unbezahlt/offen)[/chip]", "ne comptent pas."],
        ["[chip:ambre]annulation (bezahlt)[/chip]", "salaire de base **sans** majoration."],
        ["**heures vertes**", "seules les heures confirmées entrent dans le calcul."],
      ],
      danach: [
        "Le total du mois alimente le tableau chiffré de la direction générale et la rentabilité du statisticien.",
        "Une mission constatée `non réalisé` disparaît du calcul, rétroactivement.",
      ],
      att: "Un total inférieur aux prévisions s'explique généralement par des heures non confirmées ou des missions sans constat de réalisation.",
    },
    {
      id: "konditionen", titel: "conditions — les règles qui font le calcul",
      bild: "lohn__lohnauto",
      legende: "Les paramètres de cet onglet déterminent les montants du mois.",
      sehen: "Les règles de majoration : nuit, dimanche, jour férié, samedi ; les plages horaires et les pourcentages ; les règles de pause ; le traitement des missions annulées.",
      tun: [
        "Régler chaque majoration : plage horaire et taux.",
        "Définir les pauses déduites.",
        "Choisir le traitement des absences et des annulations.",
      ],
      danach: [
        "Toute modification recalcule le mois en cours immédiatement.",
        "Ces mêmes réglages alimentent le **Justificatif** : les taux n'y sont pas ressaisis, ils en dérivent.",
      ],
      att: "Ces paramètres constituent la source unique des majorations. La correction s'effectue sur la règle, non sur les lignes individuelles.",
    },
    {
      id: "loehne", titel: "salaires horaires — taux et volumes",
      bild: "lohn__loehne__voll",
      legende: "Le Funktionszusatz est défini par personne, la valeur par fonction servant de valeur de départ.",
      sehen: "Deux blocs : le **Funktionszusatz (€/h)** par fonction — une valeur de départ, pas une règle générale — et les **volumes contractuels** (heures/mois) par type de contrat.",
      tun: [
        "Régler la valeur de départ d'un Funktionszusatz.",
        "Saisir un supplément propre à un collaborateur (colonne ± sur sa ligne).",
        "Ajuster le volume mensuel d'un type de contrat.",
      ],
      status: [
        ["**Valeur de départ**", "s'applique à ceux pour qui rien de personnel n'est saisi."],
        ["**Valeur personnelle**", "l'emporte toujours."],
        ["**UP · Malade · Congés · Jour férié**", "ne reçoivent **jamais** de supplément : salaire de base nu."],
      ],
      danach: [
        "Les volumes contractuels définissent le **Prévu AZK** de tous les Nachweise.",
        "Un champ vide reprend la valeur du catalogue.",
      ],
    },
    {
      id: "buero", titel: "bureau — les heures qui ne viennent pas du plan",
      bild: "lohn__lohnauto__voll",
      legende: "Les heures de chantier et de bureau sont calculées séparément ; seules les heures validées sont comptées.",
      sehen: "Les heures de bureau par date et par personne, avec la note, qui les a saisies et si elles sont validées. En dessous, la ventilation chantier / bureau / total.",
      tun: [
        "Saisir des heures de bureau.",
        "**Valider** — sans validation, elles ne comptent pas.",
        "Comparer la ventilation chantier / bureau d'une personne.",
      ],
      status: [
        ["[chip:vert]✓ validiert[/chip]", "entre dans le calcul."],
        ["[chip:ambre]OFFEN[/chip]", "saisi, pas encore validé : ne compte pas."],
      ],
      danach: [
        "Les heures de bureau suivent le salaire de base ou un salaire fixe : **pas de Funktionszusatz, pas de majoration**.",
        "La direction des opérations voit ce suivi en lecture seule, sans pouvoir saisir ni valider.",
      ],
    },
    {
      id: "abzuege", titel: "déductions — retenues et compensations",
      bild: "lohn__lohnauto",
      legende: "Les retenues appliquées résultent de décisions prises par d'autres services.",
      sehen: "Les avances accordées, les compensations carburant débloquées par le gestionnaire carburant, et les autres retenues.",
      tun: [
        "Appliquer une compensation débloquée.",
        "Enregistrer une avance et son remboursement.",
      ],
      danach: [
        "Une compensation carburant n'apparaît ici **que si** le gestionnaire l'a débloquée — et le collaborateur a déjà été prévenu.",
      ],
      att: "Une retenue est notifiée au collaborateur avant l'établissement de la fiche de paie.",
    },
    {
      id: "abrechnungen", titel: "bulletins de paie — déposer les fiches",
      bild: "lohn__lohn__voll",
      legende: "La fiche déposée est immédiatement visible dans le profil du collaborateur.",
      sehen: "La liste complète des collaborateurs et la zone de dépôt (PDF ou photo, ~2,5 Mo maximum).",
      tun: ["Choisir la personne, déposer le fichier."],
      danach: [
        "Le collaborateur la voit dans **Profil → Meine Bulletins de paie**.",
        "Il s'agit du seul document contenant un montant accessible au collaborateur.",
      ],
    },
    {
      id: "klaerung", titel: "clarification — ce que la machine ne tranche pas",
      bild: "lohn__lohnauto",
      legende: "Les questions sont adressées à la direction des opérations, qui répond depuis l'écran réalisation.",
      sehen: "Les cas ouverts, avec le collaborateur, le chantier, le jour et la question.",
      tun: [
        "Poser une question sur un cas précis.",
        "Lire la réponse et appliquer la décision.",
      ],
      danach: [
        "La réponse de la direction des opérations modifie directement le calcul (par exemple : annulation payé ou non payé).",
      ],
    },
  ],

  procedures: [
    {
      num: "P1", titre: "Clôturer un mois",
      ziel: "Livrer un calcul juste, contrôlable et exportable.",
      voraussetzung: "Le mois terminé, les réalisations constatées par la direction des opérations.",
      etapes: [
        { t: "Videz l'onglet **Clarification**.", d: "Chaque cas ambigu doit avoir une réponse avant le calcul final." },
        { t: "Validez les heures de **Bureau**.", d: "Ce qui reste en `OFFEN` ne comptera pas.", bild: "lohn__lohnauto" },
        { t: "Contrôlez **Paie mensuelle** ligne par ligne.", d: "Ouvrez le détail (▾) sur toute ligne surprenante : une mission manquant se voit immédiatement.", bild: "lohn__lohnmonat" },
        { t: "Traitez les cadenas 🔒.", d: "Un dossier incomplet bloque la libération. Signalez-l'à l'administration : elle seule peut le refermer." },
        { t: "Appliquez les **Déductions**.", d: "Avances, compensations carburant débloquées." },
        { t: "Exportez.", d: "PDF pour l'archive, Excel pour le contrôle, CSV ou **DATEV** pour le Steuerberater." },
      ],
      systemreaktion: [
        "Seules les heures confirmées et constatées entrent dans le calcul.",
        "Le total alimente le tableau chiffré et la rentabilité par chantier.",
      ],
      betroffen: [
        ["direction générale", "masse salariale du mois"],
        ["statisticien", "coûts de personnel par chantier"],
        ["collaborateur", "sa fiche, une fois déposée"],
      ],
      wichtig: "L'export ne doit pas être effectué tant qu'une libération est bloquée : le dossier correspondant n'est pas conforme.",
      ergebnis: "Le fichier DATEV est produit, aucune clarification n'est ouverte, et chaque fiche est déposée.",
    },
    {
      num: "P2", titre: "Corriger une majoration",
      ziel: "Faire correspondre le calcul à l'accord réel — sans bricoler ligne par ligne.",
      voraussetzung: "Un écart constaté entre le montant calculé et ce qui est dû.",
      etapes: [
        { t: "Ouvrez l'onglet **Conditions**.", d: "Toutes les majorations y sont : plages horaires et taux." },
        { t: "Corrigez la règle, pas la ligne.", d: "Le montant d'un collaborateur n'est jamais saisi à la main : il est calculé." },
        { t: "Vérifiez l'effet sur le mois.", d: "Le recalcul est immédiat — revenez au paie mensuelle et contrôlez plusieurs lignes." },
      ],
      systemreaktion: [
        "Tout le mois est recalculé.",
        "Le **Justificatif** dérive ses taux des mêmes réglages : il suit sans ressaisie.",
      ],
      betroffen: [
        ["statisticien", "coûts salariaux par chantier"],
        ["direction générale", "masse salariale"],
      ],
      wichtig: "Une correction appliquée à une seule ligne ne s'appliquerait pas aux autres. La règle constitue la source unique.",
      ergebnis: "Les lignes concernées portent le bon montant, et la règle explique pourquoi.",
    },
    {
      num: "P3", titre: "Trancher une mission annulée",
      ziel: "Décider si une mission qui n'a pas eu lieu se paie.",
      voraussetzung: "Une mission en annulation, sans décision.",
      etapes: [
        { t: "Ouvrez l'onglet **Clarification**.", d: "Posez la question à la direction des opérations : le client a-t-il annulé sur place, ou la veille ?" },
        { t: "Attendez la réponse.", d: "La réponse est affichée sur l'écran ; la direction des opérations la saisit depuis réalisation." },
        { t: "Appliquez la décision.", d: "`Annulation bezahlt` = salaire de base **sans** majoration. `Annulation unbezahlt` = rien." },
      ],
      systemreaktion: [
        "Le statut de la mission détermine le calcul ; aucun montant n'est saisi manuellement.",
        "Le statisticien voit le coût suivre la même décision.",
      ],
      betroffen: [
        ["direction des opérations", "elle pose le statut définitif"],
        ["collaborateur", "sa rémunération du jour"],
        ["statisticien", "coût du chantier"],
      ],
      ergebnis: "La ligne affiche le bon salaire de base, sans majoration, et la clarification est close.",
    },
    {
      num: "P4", titre: "Débloquer un salaire retenu",
      ziel: "Lever un cadenas — sans pouvoir le lever soi-même.",
      voraussetzung: "Un message 🔒 nommant un collaborateur et un document.",
      etapes: [
        { t: "Lisez le motif.", d: "Par exemple : « BÜP-Schein abgelaufen ». Le message nomme la personne et le document." },
        { t: "Écrivez à l'administration.", d: "Elle seule peut refermer le dossier — dépôt du document et date d'expiration." },
        { t: "Vérifiez la levée.", d: "Une fois le dossier refermé, le cadenas disparaît de lui-même." },
      ],
      systemreaktion: [
        "Le verrou tombe automatiquement dès que l'administration a complété le dossier.",
        "Aucune action complémentaire n'est requise.",
      ],
      betroffen: [
        ["administration", "elle referme le dossier"],
        ["collaborateur", "son salaire est libéré"],
        ["direction des opérations", "la personne redevient planifiable"],
      ],
      wichtig: "La condition bloquante correspond à des heures effectuées sans qualification valide. Elle ne doit pas être contournée.",
      ergebnis: "Le cadenas a disparu et la ligne peut être exportée.",
    },
  ],

  hintergrund: [
    {
      titre: "Origine des heures payées",
      txt: "Les heures proviennent d'une chaîne initiée par la planification.",
      chaine: [
        { t: "direction des opérations", s: "planifie" }, { t: "collaborateur", s: "confirmé (vert)" }, { t: "direction des opérations", s: "constate réalisé" },
        { t: "Heures nettes", s: "pauses déduites" }, { t: "conditions", s: "taux et majorations" }, { t: "paie mensuelle" },
      ],
      geprueft: [
        "que seules les heures confirmées comptent",
        "qu'une mission non constatée n'est pas payée",
        "que annulé et annulation non payé sont exclus",
        "qu'un arrondi ne détruit pas le calcul",
      ],
    },
    {
      titre: "Modification d'une règle de majoration",
      txt: "Une modification de règle recalcule le mois et le justificatif.",
      chaine: [
        { t: "conditions modifiées" }, { t: "Mois recalculé" }, { t: "justificatif", s: "taux dérivés" },
        { t: "statistique", s: "coûts salariaux" }, { t: "tableau chiffré", s: "masse salariale" },
      ],
      geprueft: ["que le justificatif dérive les mêmes taux, sans ressaisie"],
    },
    {
      titre: "Dossier incomplet chez l'administration",
      txt: "La condition bloquante relève de l'administration.",
      chaine: [
        { t: "Document expiré" }, { t: "administration", s: "dossier ouvert" }, { t: "Lohn-Freigabe", s: "bloquée" },
        { t: "administration referme" }, { t: "Verrou levé", s: "automatiquement" },
      ],
      geprueft: ["que le motif et la personne sont nommés", "que la levée est automatique"],
    },
  ],

  zusammen: [
    ["**Direction des opérations**", "constate la réalisation et répond aux clarifications. Aucune heure n'est payable sans ce constat."],
    ["**Collaborateur**", "ses confirmations constituent la base de calcul. Aucun montant ne lui est affiché dans l'application, hormis la fiche déposée."],
    ["**Administration**", "régularise les dossiers bloquant les libérations et transmet les congés et absences."],
    ["**Carburant**", "active les compensations, qui sont ensuite appliquées par la comptabilité paie. La décision de retenue carburant ne relève pas de ce profil."],
    ["**Statisticien**", "les coûts salariaux constituent son poste le plus important par chantier."],
    ["**Direction générale**", "consulte la masse salariale dans son tableau chiffré."],
  ],

  voisins: [
    { ic: "🧭", titre: "direction des opérations", txt: "qui rend les heures payables", href: "einsatzleiter.html" },
    { ic: "🗂️", titre: "administration", txt: "levée des conditions bloquantes", href: "verwaltung.html" },
    { ic: "⛽", titre: "carburant", txt: "qui débloque les compensations", href: "kraftstoff.html" },
    { ic: "📊", titre: "statisticien", txt: "exploitation des coûts salariaux", href: "statistiker.html" },
  ],

  notifs: {
    empfangen: [
      ["**Demande de congés / acompte**", "une demande relève du profil."],
      ["**Réponse à une Clarification**", "la direction des opérations a tranché."],
      ["**Compensation carburant débloquée**", "à appliquer sur la prochaine paie."],
      ["**Dossier refermé par la Administration**", "un verrou est tombé."],
      ["**Message d'un Collaborateur**", "thème salaire — souvent une question sur une fiche."],
    ],
    ausgeloest: [
      ["Dépôt d'une clarification", "la direction des opérations, sur son écran réalisation"],
      ["Dépôt d'une fiche de paie", "le collaborateur — elle apparaît dans son profil"],
      ["Validation d'heures de bureau", "elles entrent dans le calcul et la ventilation"],
      ["Clôture du mois", "le statisticien et la direction générale"],
    ],
  },

  fehler: [
    {
      titre: "« Il manque des heures pour un collaborateur »",
      erkennen: "Le nombre de missions ou d'heures nettes est inférieur à ce que le plan laissait attendre.",
      loesen: "Trois causes, dans cet ordre : la mission n'est **pas confirmée** (nom rouge chez la direction des opérations) ; elle n'est **pas constatée réalisé** ; elle est **Annulé** ou en annulation non payé. Ouvrez le détail (▾) de la ligne : les missions manquants s'y voient.",
      danach: "Une fois le constat posé par la direction des opérations, la ligne se recalcule d'elle-même.",
    },
    {
      titre: "« Une majoration est fausse sur toutes les lignes »",
      erkennen: "Un même écart se répète chez plusieurs personnes.",
      loesen: "C'est une règle, pas une erreur de saisie : ouvrez **Conditions** et corrigez la plage horaire ou le taux. Ne touchez jamais aux lignes une par une.",
      danach: "Le mois entier se recalcule, et le justificatif suit sans ressaisie.",
    },
    {
      titre: "« Des heures de bureau n'apparaissent pas »",
      erkennen: "La ventilation bureau reste vide alors que la saisie a été faite.",
      loesen: "Les heures sont en `OFFEN` : **seules les heures validées comptent**. Validez-les dans l'onglet bureau.",
      danach: "Elles entrent immédiatement dans le total et dans la ventilation.",
    },
    {
      titre: "« Un salaire est bloqué et je ne peux rien faire »",
      erkennen: "Un cadenas 🔒 nomme une personne et un document.",
      loesen: "La condition bloquante relève de l'administration et ne peut être levée depuis ce profil. Elle dépose le document manquant avec sa date d'expiration, et le verrou tombe tout seul.",
      danach: "La ligne redevient exportable, sans autre manipulation.",
    },
    {
      titre: "« Un collaborateur conteste une retenue »",
      erkennen: "Un message arrive après le dépôt de la fiche.",
      loesen: "Vérifiez l'origine : une compensation carburant vient du gestionnaire carburant, qui doit avoir prévenu **avant**. Renvoyez-le vers lui s'il conteste le principe ; corrigez si la retenue n'a jamais été débloquée.",
      danach: "L'échange reste tracé, et la correction éventuelle apparaît au mois suivant.",
    },
  ],

  checkliste: {
    morgens: [
      "**Clarification** : un cas attend-il une réponse ?",
      "**Bureau** : des heures à valider ?",
      "Un cadenas 🔒 bloque-t-il une libération ?",
      "Des demandes (avance, congé) sont-ils en attente ?",
    ],
    abends: [
      "Appliquer les compensations débloquées.",
      "Contrôler les lignes qui ont bougé aujourd'hui.",
      "Répondre aux messages thème salaire.",
      "Vérifier que les règles modifiées ont donné l'effet attendu.",
    ],
  },

  quickref: [
    ["Voir le mois", "paie mensuelle", "▾ ouvre le détail d'une personne"],
    ["Corriger une majoration", "onglet conditions", "jamais ligne par ligne"],
    ["Régler un taux personnel", "salaires horaires → colonne ±", "la valeur personnelle prime"],
    ["Valider des heures de bureau", "onglet bureau", "sans validation, elles ne comptent pas"],
    ["Poser une question", "onglet clarification", "la direction des opérations répond sur réalisation"],
    ["Appliquer une retenue", "onglet déductions", "seulement si elle a été débloquée"],
    ["Déposer une fiche", "bulletins de paie", "visible aussitôt par le collaborateur"],
    ["Exporter", "PDF · Excel · CSV · DATEV", "pas avant d'avoir levé les cadenas"],
  ],

  faq: [
    ["Pourquoi certaines heures ne sont-elles pas payées ?", "Deux conditions : une mission non confirmée n'est pas comptée, une mission non constatée `réalisé` n'est pas payée. Les deux relèvent de la direction des opérations."],
    ["Puis-je corriger un montant directement sur une ligne ?", "Non, et c'est une force : tout montant est calculé. Corrigez la règle (conditions) ou le taux (salaires horaires), et l'ensemble redevient cohérent."],
    ["Le Funktionszusatz dépend-il de la fonction ou de la personne ?", "De la **personne**. Ce qui est réglé par fonction n'est qu'une valeur de départ pour ceux qui n'ont rien de personnel. Et ni UP, ni maladie, ni congé, ni férié n'y donnent droit."],
    ["Que se passe-t-il si j'exporte avec un cadenas ouvert ?", "Le versement porterait sur des heures effectuées sans qualification valide. Le verrou existe pour ça."],
    ["Le collaborateur voit-il son brut dans l'app ?", "Aucun montant n'est affiché à l'écran. Le collaborateur consulte ses heures nettes ; le seul montant qui lui parvient figure sur la fiche déposée."],
    ["Pourquoi bureau et chantier sont-ils calculés séparément ?", "Parce que les règles ne sont pas les mêmes : le bureau suit le salaire de base ou un fixe, sans Funktionszusatz ni majoration. Les mélanger fausserait les deux."],
  ],

  glossar: [
    ["**Salaire de base**", "le salaire de base : heures nettes × taux de la fonction."],
    ["**Majoration**", "une majoration : nuit, dimanche, férié, samedi."],
    ["**Funktionszusatz**", "le supplément horaire lié à une fonction, réglé par personne."],
    ["**Justificatif**", "le justificatif mensuel d'heures, aux normes attendues."],
    ["**AZK**", "le compte d'heures : l'écart entre réalisé et volume contractuel."],
    ["**Mission annulée**", "une mission qui n'a pas eu lieu ; payée ou non selon la décision."],
    ["**DATEV**", "le format d'export attendu par le cabinet comptable."],
  ],

  veux: [
    { q: "**clôturer un mois**", ou: "§ 8 · procédure P1" },
    { q: "**corriger une majoration**", ou: "§ 8 · procédure P2" },
    { q: "**trancher une Mission annulée**", ou: "§ 8 · procédure P3" },
    { q: "**débloquer un salaire retenu**", ou: "§ 8 · procédure P4" },
    { q: "**comprendre des heures manquantes**", ou: "§ 12 · erreurs fréquentes" },
    { q: "**régler un taux** pour une personne", ou: "§ 7 · salaires horaires" },
    { q: "**valider des heures de bureau**", ou: "§ 7 · bureau" },
    { q: "**exporter pour le Steuerberater**", ou: "§ 7 · paie mensuelle" },
  ],

  quickstart: {
    sous: "Le calcul est automatique. Le profil traite les règles, les conditions bloquantes, les cas ambigus et les exports.",
    intro: "Trois choses conditionnent chaque euro : **heures confirmées**, **Réalisation constatée**, **dossier complet**. Le reste est du réglage.",
    bereiche: [
      ["**Paie mensuelle**", "le résultat du mois, ligne par ligne"],
      ["**Conditions**", "les règles qui produisent les montants"],
      ["**Salaires horaires**", "taux par fonction et par personne"],
      ["**Bureau**", "les heures hors chantier, à valider"],
      ["**Déductions · Clarification**", "les retenues, et les cas à trancher"],
      ["**Bulletins de paie**", "déposer les fiches"],
    ],
    morgens: [
      "Vider l'onglet **Clarification**.",
      "Valider les heures de **Bureau**.",
      "Regarder les cadenas 🔒 et signaler à l'administration.",
      "Traiter les demandes d'avance et de congé.",
    ],
    endeTitel: "À la clôture du mois",
    ende: [
      "Contrôler **Paie mensuelle** ligne par ligne (▾ pour le détail).",
      "Appliquer les **Déductions** débloquées.",
      "Lever tous les cadenas avant d'exporter.",
      "Exporter (DATEV) et déposer les fiches.",
    ],
    regeln: [
      "**Seules les heures vertes comptent.**",
      "**Pas de Réalisation, pas de paie.**",
      "**Corrigez la règle, jamais la ligne.**",
      "**Les heures de bureau non validées ne comptent pas.**",
      "**N'exportez jamais avec un cadenas 🔒 ouvert.**",
    ],
    wenn: [
      ["Des heures manquent", "non confirmées, non constatées, ou annulé — dans cet ordre"],
      ["Une majoration est fausse partout", "c'est la règle : onglet conditions"],
      ["Le bureau n'apparaît pas", "les heures sont en OFFEN : validez-les"],
      ["Un salaire est bloqué", "dossier incomplet : l'administration referme, le verrou tombe"],
      ["Une retenue est contestée", "vérifiez qu'elle a été débloquée par le carburant"],
    ],
  },
};
