export default {
  id: "teamleiter",
  rolle: "teamleiter",
  ic: "🎯",
  titel: "Teamleiter",
  claim: "Coordonner. Assigner. Faire aboutir.",
  mission: "Vous ne faites le travail de personne — vous vous assurez qu'il est fait. Objectifs, tâches assignées, escalades, et le regard sur tout ce qui bloque.",
  intro: "Votre fonction est la seule qui ne produit rien directement : elle fait aboutir. Chaque matin, une seule question compte — *est-ce que tout tourne ?* L'application y répond en une page : objectifs du jour et de la semaine, tâches ouvertes et en retard, demandes sans réponse, escalades. Le reste de votre journée consiste à transformer ces signaux en engagements datés chez quelqu'un.",

  darf: [
    "Fixer et suivre les **objectifs** du jour et de la semaine, service par service.",
    "**Assigner une tâche** à n'importe quel profil, et suivre son avancement.",
    "Recevoir les **escalades** : LN refusé deux fois, confirmations en retard.",
    "Voir l'**écart** entre montant carburant proposé et montant accordé, avec les motifs.",
    "Accéder au **Verlauf global** : qui a fait quoi, partout.",
    "Modifier la **matrice des droits d'écriture** du tableau de planification.",
    "Participer au canal Sakra avec le LN-Management et la direction.",
    "Consulter les notes de fiabilité et les Stellungnahmen.",
  ],
  darfNicht: [
    "Faire le travail à la place d'un service — assigner n'est pas exécuter.",
    "Voir les documents médicaux : ils n'existent que chez la Verwaltung.",
    "Accéder au System-Health : il est exclusif à l'Administrator.",
    "Retirer l'Administrator de la matrice des droits — c'est le seul verrou non négociable.",
  ],
  rolleNote: "Vous partagez avec l'Administrator et la Geschäftsführung le droit de modifier **qui peut écrire dans le tableau de planification**. Ce pouvoir a un garde-fou : l'Administrator n'est jamais retirable, et une surcharge vide retombe sur la règle standard — jamais sur « personne ne peut écrire ».",

  cockpit: {
    bild: "teamleiter__koord",
    legende: "**Koordination — Lage heute** : une page qui répond à une seule question.",
    txt: "L'écran ne montre pas ce qui va bien : il montre ce qui n'aboutit pas. Objectifs atteints ou non, tâches ouvertes et en retard, demandes restées sans réponse, escalades ouvertes.",
    reperes: [
      { x: 30, y: 12, titre: "La question du jour", txt: "« Läuft alles reibungslos? » — objectifs atteints, toutes les demandes répondues, aucune escalade ouverte." },
      { x: 25, y: 26, titre: "Les quatre compteurs", txt: "objectifs du jour, objectifs de la semaine, tâches ouvertes, tâches en retard." },
      { x: 30, y: 38, titre: "Les demandes sans réponse", txt: "l'app compte pour vous : 3 demandes de carburant, 12 LN ouverts. C'est le vrai indicateur de fluidité." },
      { x: 30, y: 58, titre: "Escalations & Radar", txt: "chaque ligne porte un bouton **Öffnen** qui vous emmène là où l'on agit." },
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
        { label: "Koordination", txt: "l'état du jour : objectifs, tâches, demandes sans réponse, escalades et radar." },
        { label: "Alle Aufgaben", txt: "toutes les tâches de tous les services, filtrables par service, statut, priorité et échéance — et le bouton pour en assigner." },
        { label: "Ziele", txt: "les objectifs du jour et de la semaine, avec leur service responsable et leur critère de réussite." },
        { label: "Überwachung", txt: "la surveillance : notamment l'écart entre montant carburant proposé et accordé, avec les motifs." },
      ],
    },
    {
      grp: "Vue d'ensemble", vues: [
        { label: "Cockpit", txt: "l'état opérationnel de la semaine, comme l'Einsatzleitung le voit." },
        { label: "Wochenplan · Wochen-Übersicht · Wochenbilanz · Monat", txt: "la planification, en lecture et en écriture (vous êtes autorisé)." },
        { label: "Kosten & Erlöse", txt: "le contexte financier." },
        { label: "Kraftstoff · Material · Material-QR · Leistungsnachweise", txt: "les files des services, pour voir où ça coince." },
        { label: "Verlauf", txt: "le journal global : qui a fait quoi, partout." },
      ],
    },
    {
      grp: "Communication", vues: [
        { label: "WhatsApp · Bestätigungen · Durchführung", txt: "l'état des confirmations et des constats." },
        { label: "Mitteilungen · Anträge · Abwesenheiten", txt: "les échanges, les demandes et les absences." },
        { label: "Notation & Stellungnahme", txt: "les incidents et les notes de fiabilité." },
        { label: "Unterkunft · Fahrgemeinschaft · Projekte", txt: "logements, covoiturages et projets." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:30", titre: "L'état du jour", txt: "**Koordination**. Trois minutes : objectifs, tâches en retard, demandes sans réponse, escalades. Si tout est vert, votre journée est libre pour le fond." },
    { h: "08:00", titre: "Les escalades", txt: "Un LN refusé deux fois, une confirmation qui n'arrive pas malgré trois relances. Ce sont des blocages que le service concerné n'a pas pu débloquer seul — c'est exactement pour ça qu'ils vous arrivent." },
    { h: "09:00", titre: "Fixer les objectifs", txt: "**Ziele** : un objectif du jour par service prioritaire, un objectif de semaine. Un objectif sans critère de réussite mesurable n'en est pas un." },
    { h: "10:30", titre: "Assigner", txt: "**Alle Aufgaben → ＋ Aufgabe zuweisen** : un service, une priorité, une échéance. La personne répond, propose une date, tient au courant." },
    { h: "13:00", titre: "Surveiller les écarts", txt: "**Überwachung** : les montants carburant accordés qui s'écartent de la proposition, avec leur motif. Une justification manquante est une question à poser." },
    { h: "15:00", titre: "Suivre l'avancement", txt: "Les tâches que vous avez assignées : où en sont-elles ? Une tâche assignée et jamais relue n'a servi à rien." },
    { h: "Fin de semaine", titre: "Le bilan", txt: "Objectifs de la semaine atteints ou manqués — et pourquoi. C'est ce que la Geschäftsführung attend de vous." },
  ],

  bereiche: [
    {
      id: "koord", titel: "Koordination — l'état du jour",
      bild: "teamleiter__koord__voll",
      legende: "Une page : ce qui n'aboutit pas, et le bouton pour y aller.",
      sehen: "Les quatre compteurs (objectifs jour, objectifs semaine, tâches ouvertes, en retard), la ligne des demandes sans réponse par service, et le bloc **Eskalationen & Radar**.",
      tun: [
        "Ouvrir directement l'écran concerné par chaque ligne (**Öffnen**).",
        "Repérer le service qui accumule du retard.",
      ],
      status: [
        ["**Ziele heute 0/1**", "aucun objectif du jour atteint pour l'instant."],
        ["[chip:rouge]ÜBERFÄLLIG[/chip]", "une tâche a dépassé son échéance."],
        ["✅ **LN abgelehnt — Eskalation**", "un Leistungsnachweis a été refusé deux fois."],
        ["📄 **Dokument abgelaufen → nicht planbar**", "quelqu'un ne peut plus être planifié."],
        ["⛽ **Kraftstoff-Anfragen offen**", "des demandes attendent une décision."],
      ],
      danach: [
        "Chaque ligne d'escalade mène à l'écran où l'on peut agir — jamais à une liste générique.",
        "Les compteurs sont calculés, pas déclarés : ils ne peuvent pas être embellis.",
      ],
    },
    {
      id: "todosall", titel: "Alle Aufgaben — toutes les tâches, tous les services",
      bild: "teamleiter__todosall__voll",
      legende: "Le seul écran de l'app qui montre le travail de tout le monde.",
      sehen: "Les compteurs (total, ouvertes, terminées, en retard), les filtres (service, statut, priorité, échéance, date de création), puis les tâches groupées par service.",
      tun: [
        "**＋ Aufgabe zuweisen** — assigner à n'importe quel profil.",
        "Filtrer par service, statut, priorité ou échéance.",
        "Basculer entre calendrier et liste.",
        "Suivre une tâche jusqu'à son terme.",
      ],
      status: [
        ["[chip:bleu]offen · zugewiesen[/chip]", "assignée, pas encore prise en main."],
        ["[chip:ambre]in Bearbeitung · blockiert[/chip]", "en cours, ou bloquée — un blocage appelle votre intervention."],
        ["[chip:vert]erledigt · geprüft[/chip]", "faite, et contrôlée."],
        ["[chip:gris]storniert · verworfen[/chip]", "annulée ou écartée."],
        ["Priorités", "Info · Wichtig · Kritisch."],
      ],
      danach: [
        "La personne assignée reçoit la tâche dans **son** écran Meine Aufgaben.",
        "Elle peut proposer une date, poser une question, tenir au courant : la boucle est bidirectionnelle.",
        "La Geschäftsführung voit le même tableau — vos assignations sont publiques au sein de la Disposition.",
      ],
      att: "Une tâche assignée sans échéance ni priorité ne sera pas traitée en priorité. Le champ existe : servez-vous-en, sinon tout se vaut et rien n'avance.",
    },
    {
      id: "ziele", titel: "Ziele — objectifs du jour et de la semaine",
      bild: "teamleiter__ziele",
      legende: "Un objectif, un service, un critère de réussite.",
      sehen: "Les objectifs du jour et ceux de la semaine, chacun avec le service responsable, son statut et son critère de réussite.",
      tun: [
        "**＋ Ziel anlegen** — créer un objectif.",
        "Le marquer **✓ erreicht** ou **✗ verfehlt**.",
        "Le supprimer s'il n'a plus lieu d'être.",
      ],
      danach: [
        "Les objectifs alimentent le compteur du Koordinations-Cockpit.",
        "La Geschäftsführung les voit : c'est votre reporting, sans rapport à écrire.",
      ],
      att: "Écrivez le critère de réussite, pas seulement l'intitulé. « Toutes les confirmations avant 12 h » est vérifiable ; « améliorer les confirmations » ne l'est pas.",
    },
    {
      id: "ueberwachung", titel: "Überwachung — les écarts sous surveillance",
      bild: "teamleiter__ueberwachung__voll",
      legende: "Le montant qui entre dans les coûts est toujours celui qui a été **accordé**, jamais la proposition.",
      sehen: "Chaque transaction carburant où le montant accordé diffère de la proposition, avec le demandeur, l'objet, la date, les deux montants, la différence et la **note du gestionnaire**.",
      tun: [
        "Contrôler la somme des écarts.",
        "Ouvrir une transaction et lire la justification.",
        "Poser une question au gestionnaire si la note manque ou n'explique rien.",
      ],
      danach: [
        "Cet écran est partagé avec la Geschäftsführung et l'Administrator : la justification n'est pas facultative.",
      ],
    },
    {
      id: "verlauf", titel: "Verlauf — qui a fait quoi",
      bild: "teamleiter__verlauf",
      legende: "Le journal global, en lecture seule et pour toujours.",
      sehen: "Chaque décision de l'app : domaine, action, date et heure, auteur et rôle, état avant et après, motif, pièces jointes. Filtrable par domaine et par période, exportable en CSV.",
      tun: [
        "Filtrer par domaine ou par période.",
        "Exporter pour une réunion.",
        "Retrouver l'origine d'un changement contesté.",
      ],
      danach: [
        "Le Verlauf ne se corrige jamais : une erreur se répare par une nouvelle action, qui laisse sa propre trace.",
      ],
    },
  ],

  procedures: [
    {
      num: "C1", titre: "Traiter une escalade",
      ziel: "Débloquer ce qu'un service n'a pas pu débloquer seul.",
      voraussetzung: "Une ligne dans **Eskalationen & Radar**.",
      etapes: [
        { t: "Ouvrez **Koordination**.", d: "Chaque escalade porte un bouton **Öffnen**.", bild: "teamleiter__koord" },
        { t: "Comprenez le blocage.", d: "Un LN refusé deux fois n'est pas un problème de document : c'est un désaccord entre le Sakra et le LN-Management, ou un document que le client détient." },
        { t: "Décidez la voie de sortie.", d: "Changer de Sakra, passer par l'Ansprechpartner du client, accepter un document imparfait — c'est un arbitrage, pas un rappel." },
        { t: "Assignez et datez.", d: "**Alle Aufgaben → ＋ Aufgabe zuweisen**, avec une échéance." },
      ],
      systemreaktion: [
        "L'escalade sort du radar dès que le blocage est levé.",
        "La tâche apparaît chez la personne assignée.",
      ],
      betroffen: [
        ["Le service concerné", "il reçoit une décision, pas une relance de plus"],
        ["Geschäftsführung", "elle voit l'escalade et son traitement"],
      ],
      wichtig: "Une escalade qui vous revient une deuxième fois signifie que votre premier arbitrage n'en était pas un. Tranchez.",
      ergebnis: "La ligne quitte le radar et la tâche assignée porte une échéance.",
    },
    {
      num: "C2", titre: "Fixer les objectifs de la semaine",
      ziel: "Donner à chaque service un but vérifiable.",
      voraussetzung: "Le lundi matin, ou la veille.",
      etapes: [
        { t: "Regardez ce qui a manqué la semaine précédente.", d: "**Koordination** et le bilan des objectifs manqués." },
        { t: "Ouvrez **Ziele → ＋ Ziel anlegen**.", d: "Un objectif par service prioritaire — pas un par service, sinon plus rien n'est prioritaire.", bild: "teamleiter__ziele" },
        { t: "Écrivez le critère de réussite.", d: "« Keine roten Namen mehr im Wochenplan » se vérifie. « Mieux confirmer » ne se vérifie pas." },
        { t: "Marquez le résultat en fin de semaine.", d: "**✓ erreicht** ou **✗ verfehlt** — les deux sont utiles." },
      ],
      systemreaktion: [
        "Les objectifs alimentent le cockpit de coordination et sont visibles par la direction.",
      ],
      betroffen: [
        ["Chaque service concerné", "il sait ce qu'on attend de lui cette semaine"],
        ["Geschäftsführung", "elle lit votre pilotage sans rapport écrit"],
      ],
      ergebnis: "Chaque service prioritaire a un objectif écrit avec un critère mesurable.",
    },
    {
      num: "C3", titre: "Assigner une tâche et la faire aboutir",
      ziel: "Qu'un signal devienne un engagement daté — puis un résultat.",
      voraussetzung: "Un problème identifié : radar, escalade, ou votre propre constat.",
      etapes: [
        { t: "**Alle Aufgaben → ＋ Aufgabe zuweisen**.", d: "Service, intitulé, description, priorité, échéance.", bild: "teamleiter__todosall" },
        { t: "Attendez la réponse.", d: "La personne peut accepter, proposer une autre date, ou poser une question. La boucle est bidirectionnelle." },
        { t: "Relisez avant l'échéance.", d: "Une tâche assignée et jamais relue n'a servi à rien." },
        { t: "Contrôlez le résultat.", d: "Passez-la en **geprüft** quand vous avez vérifié, pas quand on vous dit que c'est fait." },
      ],
      systemreaktion: [
        "La tâche apparaît dans le calendrier de la personne assignée.",
        "Le compteur « überfällig » se déclenche à l'échéance.",
        "La Geschäftsführung voit le même tableau.",
      ],
      betroffen: [
        ["Le profil assigné", "sa charge de travail et son calendrier"],
        ["Geschäftsführung", "l'avancement des demandes"],
      ],
      wichtig: "Une tâche sans échéance ni priorité se noie. Ces deux champs ne sont pas administratifs : ils sont ce qui fait la différence entre une demande et un souhait.",
      ergebnis: "La tâche est en **geprüft**, et le problème d'origine a disparu du radar.",
    },
    {
      num: "C4", titre: "Contrôler un écart carburant",
      ziel: "S'assurer que chaque euro accordé au-delà de la proposition est justifié.",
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
        ["Kraftstoff", "il doit motiver ses écarts"],
        ["Statistiker · Geschäftsführung", "ils lisent le même écran"],
      ],
      ergebnis: "Chaque écart porte une justification lisible, et la somme des écarts reste explicable.",
    },
  ],

  hintergrund: [
    {
      titre: "Quand vous assignez une tâche",
      txt: "Ce n'est pas un message : c'est un objet suivi, avec un cycle et une échéance.",
      chaine: [
        { t: "Tâche assignée" }, { t: "Profil concerné", s: "notifié" }, { t: "Réponse", s: "date proposée" },
        { t: "Avancement", s: "in Bearbeitung" }, { t: "Contrôle", s: "geprüft" }, { t: "Radar", s: "la ligne disparaît" },
      ],
      geprueft: ["que la tâche arrive bien chez le profil visé", "que l'échéance déclenche le compteur de retard"],
    },
    {
      titre: "Quand un LN est refusé deux fois",
      txt: "L'escalade est automatique — vous n'avez pas à la surveiller, seulement à la traiter.",
      chaine: [
        { t: "2ᵉ refus" }, { t: "Escalade", s: "automatique" }, { t: "Votre radar" },
        { t: "Arbitrage", s: "Sakra, client, ou acceptation" }, { t: "Blocage levé" },
      ],
      geprueft: ["que l'escalade ne part qu'une fois", "que la ligne quitte le radar dès résolution"],
    },
    {
      titre: "Quand vous modifiez les droits d'écriture",
      txt: "Un pouvoir réel, avec deux garde-fous qui ne se négocient pas.",
      chaine: [
        { t: "Surcharge enregistrée" }, { t: "Domaine concerné", s: "plan, matériel, fuhrpark" },
        { t: "Administrator", s: "toujours conservé" }, { t: "Surcharge vide", s: "retour à la règle standard" },
      ],
      geprueft: ["que l'Administrator n'est jamais retirable", "qu'une surcharge illisible retombe sur le standard, jamais sur « personne »"],
    },
  ],

  zusammen: [
    ["**Geschäftsführung**", "elle vous assigne des tâches et lit vos objectifs. Vous êtes son relais opérationnel."],
    ["**Einsatzleitung**", "vous recevez ses escalades de confirmation et voyez son plan."],
    ["**LN-Management**", "il vous escalade les LN refusés deux fois ; vous partagez le canal Sakra."],
    ["**Kraftstoff**", "vous contrôlez ses écarts de montant, pas ses décisions."],
    ["**Verwaltung**", "ses blocages de documents apparaissent sur votre radar."],
    ["**Statistiker**", "vous lui assignez l'analyse d'un chantier déficitaire."],
    ["**Administrator**", "vous partagez avec lui le droit de modifier la matrice d'écriture."],
  ],

  voisins: [
    { ic: "💼", titre: "Geschäftsführung", txt: "qui vous assigne et vous lit", href: "geschaeftsfuehrung.html" },
    { ic: "🧭", titre: "Einsatzleitung", txt: "dont vous recevez les escalades", href: "einsatzleiter.html" },
    { ic: "✅", titre: "LN-Management", txt: "qui vous escalade les 2ᵉ refus", href: "lnb.html" },
    { ic: "👑", titre: "Administrator", txt: "avec qui vous partagez la matrice des droits", href: "administrator.html" },
  ],

  notifs: {
    empfangen: [
      ["**LN refusé 2 fois**", "[chip:rouge]kritisch[/chip] — un arbitrage est attendu, pas une relance."],
      ["**Confirmations en retard (niveau 3)**", "l'Einsatzleitung a épuisé ses relances."],
      ["**Tâche en retard**", "une échéance que vous avez posée est dépassée."],
      ["**Document expiré → non planifiable**", "quelqu'un ne peut plus travailler."],
      ["**Tâche assignée par la Geschäftsführung**", "elle attend un résultat de vous."],
      ["**Message sur le canal Sakra**", "le LN-Management ou un Sakra s'adresse au groupe."],
    ],
    ausgeloest: [
      ["Vous assignez une tâche", "le profil concerné"],
      ["Vous fixez un objectif", "le service responsable"],
      ["Vous modifiez la matrice des droits", "les profils concernés, au prochain chargement"],
    ],
  },

  fehler: [
    {
      titre: "« J'assigne des tâches et rien n'avance »",
      erkennen: "Beaucoup de tâches ouvertes, peu de tâches en `geprüft`.",
      loesen: "Vérifiez deux choses : ont-elles une **échéance** et une **priorité** ? Et les relisez-vous avant l'échéance ? Une tâche sans date se noie, une tâche jamais relue n'existe pas.",
      danach: "Le compteur « überfällig » devient un vrai signal, et les services savent ce qui compte.",
    },
    {
      titre: "« Une escalade revient toutes les semaines »",
      erkennen: "Le même LN, le même Mitarbeiter, le même blocage.",
      loesen: "Votre premier passage a été un rappel, pas un arbitrage. Tranchez : changer de Sakra, passer par le client, ou accepter un document imparfait. Une escalade attend une décision.",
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
      "**Koordination** : objectifs, tâches en retard, demandes sans réponse.",
      "Traiter chaque **escalade** — arbitrer, pas relancer.",
      "Regarder les demandes ouvertes par service (carburant, LN).",
      "Vérifier qui n'est plus planifiable et pourquoi.",
    ],
    abends: [
      "Relire les tâches dont l'échéance est proche.",
      "Marquer les objectifs du jour atteints ou manqués.",
      "Contrôler les écarts carburant du jour.",
      "Passer en `geprüft` ce que vous avez réellement vérifié.",
    ],
  },

  quickref: [
    ["Voir l'état du jour", "Koordination", "ce qui n'aboutit pas, avec le bouton pour y aller"],
    ["Assigner une tâche", "Alle Aufgaben → ＋", "échéance + priorité obligatoires en pratique"],
    ["Fixer un objectif", "Ziele → ＋ Ziel anlegen", "écrivez le critère de réussite"],
    ["Traiter une escalade", "Koordination → Öffnen", "arbitrez, ne relancez pas"],
    ["Contrôler un écart carburant", "Überwachung", "la note du gestionnaire fait foi"],
    ["Retrouver qui a fait quoi", "Verlauf", "filtrable, exportable, jamais corrigé"],
    ["Changer les droits d'écriture", "Stammdaten → Schreibrechte", "l'Administrator reste toujours"],
  ],

  faq: [
    ["Quelle différence entre une escalade et une notification ordinaire ?", "Une notification vous informe. Une escalade signifie que le service concerné a **déjà essayé** et n'y arrive pas. Elle attend un arbitrage, pas un rappel."],
    ["Puis-je faire le travail moi-même quand ça bloque ?", "Vous en avez souvent les droits, et c'est parfois plus rapide. Mais un blocage résolu par vous se reproduira : mieux vaut trancher, assigner, et vérifier."],
    ["Combien d'objectifs par semaine ?", "Deux ou trois. Un objectif par service, chaque semaine, revient à n'en avoir aucun."],
    ["Puis-je retirer l'Administrator de la matrice des droits ?", "Non. C'est le seul verrou non négociable : sans lui, un réglage malheureux verrouillerait l'application sans personne pour la rouvrir."],
    ["Je vois les notes de fiabilité. Puis-je en parler au Mitarbeiter ?", "La note n'est jamais visible de lui dans l'app. Ce qui se discute, ce sont les faits (une Stellungnahme, un retard répété), pas le chiffre."],
  ],

  glossar: [
    ["**Eskalation**", "un blocage remonté automatiquement après plusieurs tentatives infructueuses."],
    ["**Ziel**", "un objectif daté, avec un service responsable et un critère de réussite."],
    ["**Überwachung**", "la surveillance des écarts, notamment carburant."],
    ["**Schreibrechte**", "la matrice qui décide qui peut écrire dans quel domaine."],
    ["**Verlauf global**", "le journal de toutes les décisions de l'application."],
  ],

  veux: [
    { q: "**traiter une escalade**", ou: "§ 7 · procédure C1" },
    { q: "**fixer les objectifs** de la semaine", ou: "§ 7 · procédure C2" },
    { q: "**assigner une tâche** et la faire aboutir", ou: "§ 7 · procédure C3" },
    { q: "**contrôler un écart carburant**", ou: "§ 7 · procédure C4" },
    { q: "**savoir qui a fait quoi**", ou: "§ 6 · Verlauf" },
    { q: "**changer les droits d'écriture** du plan", ou: "§ 13 · Quick Reference" },
    { q: "**comprendre pourquoi rien n'avance**", ou: "§ 11 · erreurs fréquentes" },
  ],

  quickstart: {
    sous: "Une question chaque matin : est-ce que tout tourne ? Et si non, chez qui.",
    intro: "Vous ne produisez rien : vous faites aboutir. Objectifs, tâches datées, escalades tranchées.",
    bereiche: [
      ["**Koordination**", "l'état du jour et les escalades"],
      ["**Alle Aufgaben**", "toutes les tâches, tous les services"],
      ["**Ziele**", "les objectifs jour et semaine"],
      ["**Überwachung**", "les écarts à justifier"],
      ["**Verlauf**", "qui a fait quoi"],
    ],
    morgens: [
      "Ouvrir **Koordination** : objectifs, retards, demandes sans réponse.",
      "Traiter chaque escalade — arbitrer, pas relancer.",
      "Regarder les files ouvertes par service.",
      "Vérifier qui n'est plus planifiable.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Relire les tâches proches de leur échéance.",
      "Marquer les objectifs du jour.",
      "Contrôler les écarts carburant.",
      "Passer en `geprüft` ce que vous avez vraiment vérifié.",
    ],
    regeln: [
      "**Une escalade attend un arbitrage**, pas une relance.",
      "**Une tâche sans échéance ni priorité se noie.**",
      "**Un objectif sans critère vérifiable n'en est pas un.**",
      "**Relisez avant l'échéance** — sinon assigner ne sert à rien.",
      "**L'Administrator n'est jamais retirable** de la matrice des droits.",
    ],
    wenn: [
      ["Rien n'avance", "vos tâches manquent d'échéance, ou ne sont jamais relues"],
      ["La même escalade revient", "votre premier passage était un rappel, pas une décision"],
      ["Les objectifs sont tous manqués", "trop nombreux, ou critères non vérifiables"],
      ["Un écart carburant sans note", "demandez la justification : la direction lira la même ligne"],
    ],
  },
};
