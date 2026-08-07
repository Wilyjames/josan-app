export default {
  id: "fuhrpark",
  rolle: "fuhrpark",
  ic: "🚐",
  titel: "Fuhrpark",
  claim: "Gérer. Optimiser. Garder disponible.",
  mission: "Onze écrans détaillés pour un seul objectif : qu'un véhicule sûr, en règle et affecté à quelqu'un soit disponible chaque matin.",
  intro: "Le Fuhrpark est un profil à part entière — il ne se confond jamais avec le carburant. Vous tenez les véhicules : leur état, leurs papiers, leurs échéances, leurs conducteurs, leurs pannes et leurs coûts. Deux verrous dépendent directement de vous : un TÜV expiré interdit toute affectation, et un permis manquant interdit toute reprise — même par QR.",

  darf: [
    "Tenir la **liste des véhicules** : état, consommation, notes, ajout et suppression.",
    "**Affecter** chaque voiture à un Mitarbeiter, sur une période.",
    "Faire signer les **protocoles** de remise et de reprise — dans l'app ou sur papier scanné.",
    "Tenir la **base des permis** : sans permis valide, pas de reprise de véhicule.",
    "Suivre **TÜV & Wartung** avec les alertes J-60 / J-30.",
    "Enregistrer les **Ereignisse** : pannes, accidents, entretiens, avec leur coût.",
    "Consulter les **Fahrten je Fahrzeug**, reconstituées depuis le plan et les demandes de carburant.",
    "Tenir l'**ADAC**, les **assurances** et les **Kfz-Kosten** (taxe, leasing, réparations).",
    "Mettre la liste des véhicules en **leasing** à disposition de la Verwaltung et du Statistiker.",
  ],
  darfNicht: [
    "Fixer un montant de carburant ou traiter une Anfrage — c'est le profil Kraftstoff.",
    "Planifier une Schicht : vous lisez le Wochenplan, vous n'y écrivez pas.",
    "Décider des coûts de personnel ou de la rentabilité d'un chantier.",
    "Affecter un véhicule dont le **TÜV est expiré**, ou à quelqu'un **sans permis valide** — l'app refuse.",
  ],
  rolleNote: "Kraftstoff et Fuhrpark sont **deux profils distincts**, volontairement. Le gestionnaire carburant voit tout votre parc, en lecture seule, parce qu'il en a besoin pour juger une demande. Mais l'écriture est à vous seul.",

  cockpit: {
    bild: "fuhrpark__fzliste",
    legende: "**Fahrzeugliste** — le parc, et ce qu'il coûte pour rien.",
    txt: "Votre écran d'accueil commence par une question inconfortable : *qu'est-ce que le parc coûte inutilement ?* Puis vient la liste des véhicules, avec l'essentiel de chacun sur une ligne.",
    reperes: [
      { x: 30, y: 12, titre: "Ce que le parc coûte pour rien", txt: "des propositions issues de vos propres chiffres : un véhicule à 0 % d'utilisation, un leasing sans kilomètres. Rien n'est décidé automatiquement." },
      { x: 25, y: 34, titre: "Consommation de référence", txt: "les valeurs Auto et Bus utilisées par le calcul carburant. Une valeur propre au véhicule l'emporte toujours." },
      { x: 25, y: 52, titre: "Un véhicule", txt: "plaque, modèle, état, échéance TÜV, consommation, conducteur affecté." },
      { x: 78, y: 52, titre: "Les actions", txt: "modifier ou supprimer, toujours sur la ligne du véhicule." },
    ],
    apres: [
      "Un véhicule est-il en `WERKSTATT` — donc indisponible pour la planification ?",
      "Un TÜV passe-t-il en dessous de 30 jours ?",
      "Un véhicule roule-t-il sans conducteur affecté ?",
      "Une proposition d'économie mérite-t-elle une décision cette semaine ?",
    ],
  },

  navigation: [
    {
      grp: "Le parc", vues: [
        { label: "Fahrzeugliste", txt: "les véhicules, leur état, leur TÜV, leur consommation, leur conducteur — et les propositions d'économie." },
        { label: "Auto ↔ Mitarbeiter", txt: "l'affectation d'une voiture à une personne, sur une période, avec la base des permis." },
        { label: "Übergabe-Protokolle", txt: "remise et reprise : protocole signé dans l'app, ou papier scanné. Un QR par véhicule permet la reprise sans vous." },
        { label: "Fahrzeugpostfach", txt: "tous les documents d'un véhicule au même endroit : carte grise, assurance, TÜV, factures, protocoles." },
        { label: "Führerscheine", txt: "la base des permis : numéro, catégorie, validité. Sans permis, pas de reprise." },
      ],
    },
    {
      grp: "Sécurité et incidents", vues: [
        { label: "TÜV & Wartung", txt: "les échéances, avec rappel à 60 puis 30 jours, et l'historique des entretiens." },
        { label: "Ereignisse", txt: "pannes, accidents, entretiens, contrôles — avec leur coût." },
        { label: "ADAC", txt: "quels véhicules sont couverts, jusqu'à quand, et la carte dans le Postfach." },
        { label: "Versicherung", txt: "numéros de contrat, périodes et cotisations par véhicule." },
      ],
    },
    {
      grp: "Usage et coûts", vues: [
        { label: "Fahrten je Fahrzeug", txt: "les trajets reconstitués : plan d'engagement (« mit Auto ») + demandes de carburant acceptées." },
        { label: "Kfz-Kosten", txt: "taxe, assurance, leasing, réparations — ces coûts remontent au Statistiker et sont visibles par la Verwaltung." },
      ],
    },
    {
      grp: "Socle commun", vues: [
        { label: "Wochenplan · Wochen-Übersicht · Wochenbilanz · Monat", txt: "le plan en lecture : qui roule, où, quel jour." },
        { label: "Fahrgemeinschaft", txt: "les covoiturages — ils réduisent le nombre de véhicules nécessaires." },
        { label: "Baustellen-Postfach · Datencenter", txt: "les dossiers de chantier et les pièces classées." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "vos tâches, vos informations, le fil de la Disposition." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:30", titre: "Regarder les échéances", txt: "**TÜV & Wartung** : orange à 60 jours, rouge à 30 ou dépassé. Un TÜV qui expire pendant la semaine bloque un véhicule au pire moment." },
    { h: "08:00", titre: "Vérifier la disponibilité", txt: "**Fahrzeugliste** : ce qui est en `WERKSTATT` ne roulera pas. L'Einsatzleitung planifie sur cette information." },
    { h: "09:00", titre: "Traiter les incidents", txt: "**Ereignisse** : une panne signalée hier, un dommage constaté. Enregistrez-la avec son coût dès que vous le connaissez." },
    { h: "10:30", titre: "Les affectations", txt: "**Auto ↔ Mitarbeiter** : une nouvelle affectation, un changement de conducteur. Les deux personnes sont prévenues." },
    { h: "13:00", titre: "Les protocoles", txt: "**Übergabe-Protokolle** : faire signer une remise, ou déposer un protocole papier scanné. Le QR du véhicule permet aussi la reprise sans vous." },
    { h: "15:00", titre: "Les permis", txt: "**Führerscheine** : chaque nouveau Mitarbeiter doit y figurer avant de pouvoir conduire. Une base incomplète est un risque juridique." },
    { h: "16:00", titre: "Les coûts", txt: "**Kfz-Kosten** : saisir une facture d'atelier, une cotisation d'assurance, une échéance de leasing. Ces chiffres deviennent la rentabilité de demain." },
  ],

  bereiche: [
    {
      id: "fzliste", titel: "Fahrzeugliste — le parc en une page",
      bild: "fuhrpark__fzliste__voll",
      legende: "Chaque véhicule sur une ligne : plaque, modèle, état, TÜV, consommation, conducteur.",
      sehen: "Les propositions d'économie tirées de vos propres chiffres, les réglages de consommation Auto / Bus, puis la liste des véhicules.",
      tun: [
        "**＋ Fahrzeug hinzufügen** — créer une fiche véhicule.",
        "**✎ Bearbeiten** — état, consommation propre, note (par exemple la raison d'un passage à l'atelier).",
        "**🗑 Löschen** — retirer un véhicule du parc.",
        "Régler la consommation de référence Auto et Bus.",
      ],
      status: [
        ["[chip:vert]VERFÜGBAR[/chip]", "utilisable, affectable, planifiable."],
        ["[chip:ambre]WERKSTATT[/chip]", "à l'atelier : l'Einsatzleitung ne doit pas compter dessus."],
        ["[chip:rouge]TÜV IN 21 TAGEN[/chip]", "orange sous 60 jours, rouge sous 30 ou dépassé."],
        ["**⛽ 7,5 l/100 km**", "une valeur propre au véhicule ; sinon, la valeur globale « (Einstellung) »."],
      ],
      danach: [
        "La disponibilité et le TÜV sont lus par l'Einsatzleitung et par le gestionnaire carburant.",
        "La consommation change le montant proposé de toutes les demandes de carburant suivantes.",
        "Un véhicule non utilisé mais payé apparaît en proposition d'économie, et remonte au Statistiker.",
      ],
    },
    {
      id: "fzzuord", titel: "Auto ↔ Mitarbeiter — qui conduit quoi",
      bild: "fuhrpark__fzzuord__voll",
      legende: "La base des permis est en tête : c'est elle qui autorise ou interdit.",
      sehen: "La **Führerschein-Datenbank** avec chaque Mitarbeiter, son numéro, sa catégorie, sa validité, son statut et le véhicule affecté. En dessous, les affectations en cours.",
      tun: [
        "Saisir ou mettre à jour un permis (**✎**).",
        "Affecter un véhicule à un Mitarbeiter sur une période.",
        "Retirer une affectation.",
      ],
      status: [
        ["[chip:rouge]FÜHRERSCHEIN FEHLT[/chip]", "aucune reprise de véhicule possible, **même par QR**."],
        ["[chip:vert]gültig bis …[/chip]", "permis en règle."],
      ],
      danach: [
        "Le **nouveau** conducteur est notifié : il devient responsable de l'état, du carburant et du protocole.",
        "L'**ancien** conducteur est prévenu qu'il ne l'est plus — c'est aussi important que la première notification.",
        "L'affectation apparaît dans le Wochenplan et dans « Fahrten je Fahrzeug ».",
      ],
      att: "L'app refuse l'affectation si le TÜV est expiré ou si le permis manque. Ce ne sont pas des avertissements : ce sont des blocages. Ils protègent l'entreprise autant que le conducteur.",
    },
    {
      id: "fzwartung", titel: "TÜV & Wartung — les échéances",
      bild: "fuhrpark__fzwartung__voll",
      legende: "Rappels à 60 puis 30 jours. Un TÜV dépassé immobilise le véhicule.",
      sehen: "Les échéances proches en tête, puis tous les TÜV avec leur statut et le nombre de jours restants, et enfin l'historique des entretiens et contrôles.",
      tun: [
        "Consulter et planifier les rendez-vous.",
        "Enregistrer un entretien réalisé, avec son coût.",
      ],
      status: [
        ["[chip:vert]✓ IN ORDNUNG[/chip]", "plus de 60 jours."],
        ["[chip:ambre]≤ 60 Tage[/chip]", "prenez le rendez-vous maintenant."],
        ["[chip:rouge]≤ 30 Tage ou abgelaufen[/chip]", "le véhicule ne doit plus être affecté."],
      ],
      danach: [
        "Les alertes partent chez vous **et** chez la direction, à 2 mois, 1 mois et 1 semaine.",
        "Un TÜV expiré verrouille l'affectation : l'Einsatzleitung le verra au moment de planifier.",
      ],
    },
    {
      id: "fzereignis", titel: "Ereignisse — pannes, accidents, entretiens",
      bild: "fuhrpark__fzereignis__voll",
      legende: "Chaque événement porte son coût — et les réparations deviennent des Kfz-Kosten.",
      sehen: "Le coût total des événements, un filtre par véhicule, puis chaque événement : type, véhicule, date, montant, description.",
      tun: [
        "**＋ Ereignis** — enregistrer une panne, un accident, un entretien, un contrôle.",
        "Modifier ou supprimer un événement.",
        "Filtrer par véhicule pour voir son historique complet.",
      ],
      status: [
        ["🛠 **Panne**", "immobilisation : passez aussi le véhicule en `WERKSTATT`."],
        ["💥 **Unfall**", "dommage — pensez à l'assurance."],
        ["🔧 **Wartung**", "entretien programmé."],
        ["📋 **TÜV / HU**", "contrôle technique."],
      ],
      danach: [
        "Les réparations remontent **en plus** comme Kfz-Kosten dans la statistique.",
        "Un véhicule qui accumule les événements finit par apparaître dans les propositions d'économie.",
      ],
    },
    {
      id: "fzfahrten", titel: "Fahrten je Fahrzeug — l'usage réel",
      bild: "fuhrpark__fzfahrten__voll",
      legende: "Reconstitué depuis le plan et les demandes de carburant acceptées — vous ne saisissez rien.",
      sehen: "Par période (jour, semaine, mois, tout) : le nombre de trajets, les kilomètres, le coût carburant. Puis, par véhicule, chaque trajet avec sa date, son conducteur, son itinéraire ou son objet, ses kilomètres, son montant et sa **source**.",
      tun: [
        "Changer la période.",
        "Comparer l'usage réel entre véhicules.",
        "Repérer un véhicule qui ne roule pas.",
      ],
      status: [
        ["🗓 **EINSATZPLAN**", "le trajet vient du plan : un Einsatz « mit Auto »."],
        ["⛽ **ANFRAGE**", "le trajet vient d'une demande de carburant acceptée, avec ses kilomètres et son montant."],
      ],
      danach: [
        "Ces chiffres alimentent les propositions d'économie et la répartition des coûts de véhicule par chantier chez le Statistiker.",
      ],
    },
    {
      id: "fzprotokoll", titel: "Übergabe-Protokolle — la remise signée",
      bild: "fuhrpark__fzprotokoll",
      legende: "Signature sur le téléphone, ou papier scanné. Le QR permet la reprise sans vous.",
      sehen: "Un bloc par véhicule, avec son détenteur actuel et trois actions.",
      tun: [
        "**📝 Protokoll unterschreiben** — kilomètres, état, signature.",
        "**📥 Papier-Protokoll hochladen** — le scan du document papier.",
        "**🖨 Fahrzeug-QR** — imprimer le QR à coller dans le véhicule.",
      ],
      danach: [
        "Le protocole rejoint le **Fahrzeugpostfach** du véhicule.",
        "Le QR permet à un Mitarbeiter de faire la reprise lui-même, y compris hors de vos heures — mais **jamais sans permis valide**.",
      ],
    },
    {
      id: "fzkosten", titel: "Kfz-Kosten — ce que le parc coûte vraiment",
      bild: "fuhrpark__fzkosten__voll",
      legende: "Taxe, assurance, leasing, réparations — la matière première du Statistiker.",
      sehen: "Le total et sa répartition par nature, puis chaque ligne : nature, véhicule, description, date, montant.",
      tun: [
        "**＋ Kfz-Kosten** — saisir une dépense.",
        "Modifier ou supprimer une ligne.",
      ],
      danach: [
        "Ces coûts remontent au **Statistiker** — qui décide s'ils sont directs ou répartis sur tous les chantiers — et sont visibles par la **Verwaltung**.",
        "La liste des véhicules en leasing est partagée avec la Verwaltung et le Statistiker.",
      ],
      att: "Une réparation saisie ici **et** comme Ereignis serait comptée deux fois. L'événement porte le coût ; la ligne Kfz-Kosten sert aux dépenses qui n'ont pas d'événement (taxe, leasing, assurance).",
    },
    {
      id: "fzpostfach", titel: "Fahrzeugpostfach — les papiers du véhicule",
      bild: "fuhrpark__fzpostfach",
      legende: "Un dossier par véhicule : tout ce qui le concerne, au même endroit.",
      sehen: "Un bloc par véhicule avec le nombre de documents et un bouton pour ouvrir la boîte.",
      tun: ["Déposer un document, consulter, classer."],
      danach: ["Les documents sont classés dans le domaine **fahrzeug** du Datencenter : visibles ici, pas ailleurs."],
    },
  ],

  procedures: [
    {
      num: "F1", titre: "Affecter un véhicule à un Mitarbeiter",
      ziel: "Qu'une personne identifiée soit responsable d'un véhicule en règle.",
      voraussetzung: "Un véhicule [chip:vert]VERFÜGBAR[/chip] avec un TÜV valide, et un permis saisi pour la personne.",
      etapes: [
        { t: "Vérifiez le permis.", d: "**Führerscheine** : sans permis valide, l'app refusera — et le QR aussi.", bild: "fuhrpark__fzfuehrerschein" },
        { t: "Vérifiez le TÜV.", d: "**TÜV & Wartung** : un TÜV expiré interdit l'affectation." },
        { t: "Ouvrez **Auto ↔ Mitarbeiter** et affectez.", d: "Choisissez la période.", bild: "fuhrpark__fzzuord" },
        { t: "Faites signer le protocole.", d: "**Übergabe-Protokolle → 📝 Protokoll unterschreiben** : kilomètres, état, signature. Ou laissez la personne le faire par QR." },
      ],
      systemreaktion: [
        "Le nouveau conducteur est notifié : état, carburant, protocole sont sous sa responsabilité.",
        "L'ancien conducteur est prévenu qu'il ne l'est plus.",
        "L'affectation apparaît dans le Wochenplan et dans Fahrten je Fahrzeug.",
      ],
      betroffen: [
        ["Mitarbeiter", "responsabilité, notification, protocole"],
        ["Einsatzleitung", "elle peut désigner ce véhicule dans le plan"],
        ["Kraftstoff", "les demandes sur ce véhicule utilisent sa consommation"],
      ],
      wichtig: "Ne contournez jamais un permis manquant « pour dépanner ». Le blocage est aussi une protection juridique — et le QR ne le contourne pas non plus.",
      ergebnis: "Le véhicule porte le nom de son conducteur dans la Fahrzeugliste, et le protocole est dans le Fahrzeugpostfach.",
    },
    {
      num: "F2", titre: "Traiter une panne",
      ziel: "Retirer le véhicule de la circulation, chiffrer, et prévenir ceux qui comptaient dessus.",
      voraussetzung: "Un signalement — par un Mitarbeiter, l'atelier, ou vous-même.",
      etapes: [
        { t: "Passez le véhicule en `WERKSTATT`.", d: "**Fahrzeugliste → ✎ Bearbeiten**, avec une note explicite (« Getriebeschaden — Werkstatt Rodgau, Teil bestellt »).", bild: "fuhrpark__fzliste" },
        { t: "Enregistrez l'**Ereignis**.", d: "Type Panne, date, description, et le coût dès que vous le connaissez.", bild: "fuhrpark__fzereignis" },
        { t: "Prévenez l'Einsatzleitung.", d: "Elle lit l'état du véhicule, mais un message évite qu'elle ne le découvre le matin du chantier." },
        { t: "Réaffectez si nécessaire.", d: "Le conducteur doit savoir quel véhicule prendre — ou qu'il n'y en a pas." },
      ],
      systemreaktion: [
        "Le véhicule n'est plus proposé comme disponible.",
        "Le coût de réparation remonte comme Kfz-Kosten dans la statistique.",
      ],
      betroffen: [
        ["Einsatzleitung", "planification de la semaine"],
        ["Kraftstoff", "les trajets prévus sur ce véhicule"],
        ["Statistiker", "coût de réparation"],
        ["Fahrgemeinschaft", "un véhicule en moins peut rendre un covoiturage nécessaire"],
      ],
      ergebnis: "Le véhicule est en `WERKSTATT` avec sa note, l'événement porte son coût, et personne ne compte plus dessus.",
    },
    {
      num: "F3", titre: "Anticiper un TÜV",
      ziel: "Qu'aucun véhicule ne se retrouve immobilisé pour une échéance connue depuis des mois.",
      voraussetzung: "Une alerte à 60 ou 30 jours.",
      etapes: [
        { t: "Ouvrez **TÜV & Wartung**.", d: "Les véhicules concernés sont en tête, avec le nombre de jours restants.", bild: "fuhrpark__fzwartung" },
        { t: "Prenez le rendez-vous.", d: "Enregistrez-le comme **Ereignis** de type TÜV / HU pour garder la trace." },
        { t: "Prévenez si le véhicule sera indisponible.", d: "Une journée d'atelier au milieu d'une semaine chargée doit être connue de l'Einsatzleitung." },
        { t: "Après le contrôle, mettez la date à jour.", d: "**Fahrzeugliste → ✎ Bearbeiten** : la nouvelle échéance éteint l'alerte." },
      ],
      systemreaktion: [
        "Les rappels partent à 2 mois, 1 mois et 1 semaine, chez vous et chez la direction.",
        "Un TÜV dépassé verrouille l'affectation.",
      ],
      betroffen: [
        ["Einsatzleitung", "disponibilité du véhicule"],
        ["Mitarbeiter", "il ne peut pas reprendre un véhicule non conforme"],
      ],
      ergebnis: "Le véhicule repasse en [chip:vert]✓ IN ORDNUNG[/chip] et sort de la liste des échéances.",
    },
    {
      num: "F4", titre: "Décider d'un véhicule qui coûte pour rien",
      ziel: "Transformer une proposition automatique en décision assumée.",
      voraussetzung: "Une ligne dans « Was der Fuhrpark unnötig kostet ».",
      etapes: [
        { t: "Lisez la proposition.", d: "Par exemple : « 0 % genutzt, 4 900 €/Monat → abziehen oder einer anderen Baustelle zuordnen ».", bild: "fuhrpark__fzliste" },
        { t: "Vérifiez dans **Fahrten je Fahrzeug**.", d: "Le véhicule a-t-il vraiment zéro kilomètre sur la période ? Une immobilisation à l'atelier explique parfois tout." },
        { t: "Regardez les **Kfz-Kosten** du véhicule.", d: "Leasing, assurance, taxe, réparations : le coût complet, pas seulement le loyer." },
        { t: "Décidez, et documentez.", d: "Rendre, réaffecter, ou garder avec une raison. Écrivez-la : le Statistiker et la direction la liront." },
      ],
      systemreaktion: [
        "Rien n'est décidé automatiquement — la proposition attend un humain.",
        "La décision et ses effets se suivent ensuite chez le Statistiker (Entscheidungscenter).",
      ],
      betroffen: [
        ["Statistiker", "coûts véhicule par chantier, rentabilité"],
        ["Verwaltung", "contrats de leasing"],
        ["Geschäftsführung", "arbitrage final"],
      ],
      ergebnis: "La proposition disparaît, ou porte une décision datée avec son auteur.",
    },
  ],

  hintergrund: [
    {
      titre: "Quand vous affectez un véhicule",
      txt: "Deux personnes changent de statut en même temps — et l'app le dit aux deux.",
      chaine: [
        { t: "Zuordnung" }, { t: "Nouveau conducteur", s: "notifié, responsable" }, { t: "Ancien conducteur", s: "déchargé" },
        { t: "Protocole", s: "km, état, signature" }, { t: "Wochenplan", s: "véhicule visible" }, { t: "Fahrten", s: "reconstitués" },
      ],
      geprueft: ["que le permis existe et est valide", "que le TÜV n'est pas expiré", "que l'ancien conducteur est prévenu"],
    },
    {
      titre: "Quand un TÜV expire",
      txt: "Ce n'est pas une alerte de plus : c'est un verrou qui se ferme.",
      chaine: [
        { t: "J-60 / J-30", s: "alerte" }, { t: "Jour J", s: "TÜV dépassé" }, { t: "Affectation", s: "refusée" },
        { t: "Einsatzleitung", s: "ne peut plus planifier ce véhicule" }, { t: "Fahrgemeinschaft", s: "à revoir" },
      ],
      geprueft: ["que l'alerte part avant, pas après", "que le refus s'applique aussi à la reprise par QR"],
    },
    {
      titre: "Quand vous saisissez un coût de véhicule",
      txt: "Il ne reste pas dans le Fuhrpark : il devient une part du résultat de chaque chantier.",
      chaine: [
        { t: "Kfz-Kosten saisis" }, { t: "Statistiker", s: "propose une règle" }, { t: "Répartition", s: "km, jours, Schichten…" },
        { t: "Rentabilité", s: "par chantier" }, { t: "Décision", s: "si le poids est excessif" },
      ],
      geprueft: ["qu'une réparation n'est pas comptée deux fois (Ereignis + Kfz-Kosten)"],
    },
  ],

  zusammen: [
    ["**Einsatzleitung**", "elle lit votre parc pour planifier et désigne le véhicule dans le plan. Prévenez-la de toute indisponibilité."],
    ["**Kraftstoff**", "il voit tout votre parc en lecture et règle la consommation de référence. Il ne modifie rien d'autre."],
    ["**Mitarbeiter**", "il devient responsable d'un véhicule, signe le protocole, et signale les pannes depuis son téléphone."],
    ["**Verwaltung**", "elle utilise votre liste de véhicules en leasing et suit les coûts."],
    ["**Statistiker**", "vos Kfz-Kosten et vos kilomètres deviennent la part « véhicule » de chaque chantier."],
  ],

  voisins: [
    { ic: "⛽", titre: "Kraftstoff", txt: "qui lit votre parc sans y écrire", href: "kraftstoff.html" },
    { ic: "🧭", titre: "Einsatzleitung", txt: "qui planifie avec vos véhicules", href: "einsatzleiter.html" },
    { ic: "📊", titre: "Statistiker", txt: "ce qu'il fait de vos coûts", href: "statistiker.html" },
    { ic: "👷", titre: "Mitarbeiter", txt: "le conducteur et son protocole", href: "mitarbeiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**TÜV à 2 mois / 1 mois / 1 semaine**", "prenez le rendez-vous."],
      ["**Panne signalée**", "un Mitarbeiter a déclaré un problème depuis son téléphone."],
      ["**Protocole signé par QR**", "une reprise a eu lieu sans vous."],
      ["**Véhicule sans conducteur affecté**", "il roule, mais personne n'en est responsable."],
    ],
    ausgeloest: [
      ["Vous affectez un véhicule", "le nouveau **et** l'ancien conducteur"],
      ["Vous passez un véhicule en WERKSTATT", "l'Einsatzleitung, via la disponibilité"],
      ["Vous enregistrez une réparation", "le Statistiker (Kfz-Kosten)"],
      ["Vous mettez à jour un TÜV", "l'alerte s'éteint chez tous"],
    ],
  },

  fehler: [
    {
      titre: "« L'app refuse d'affecter ce véhicule »",
      erkennen: "L'affectation ne se valide pas, un message parle du TÜV ou du permis.",
      loesen: "Deux causes, une seule à la fois : le **TÜV est expiré** (mettez-le à jour après contrôle) ou le **permis manque** (saisissez-le dans Führerscheine). Le QR ne contourne ni l'un ni l'autre.",
      danach: "Une fois le verrou levé, l'affectation passe sans autre manipulation.",
    },
    {
      titre: "« Une réparation apparaît deux fois dans les coûts »",
      erkennen: "Le Statistiker signale un doublon sur un véhicule.",
      loesen: "La dépense a été saisie comme **Ereignis** (avec son montant) **et** comme ligne **Kfz-Kosten**. Gardez l'Ereignis pour ce qui est un incident, la ligne Kfz-Kosten pour ce qui n'en est pas un (taxe, leasing, assurance).",
      danach: "Le coût redevient unique et la répartition par chantier se corrige.",
    },
    {
      titre: "« Un véhicule affiche zéro kilomètre alors qu'il roule »",
      erkennen: "« Fahrten je Fahrzeug » est vide pour un véhicule utilisé.",
      loesen: "Les trajets sont **reconstitués** : ils viennent du plan (Einsätze « mit Auto » avec le véhicule désigné) et des demandes de carburant acceptées. Si l'Einsatzleitung ne désigne pas le véhicule, ou si le Mitarbeiter ne le mentionne pas dans sa demande, rien n'apparaît.",
      danach: "Une fois le véhicule désigné dans le plan, les trajets remontent d'eux-mêmes.",
    },
    {
      titre: "« Le conducteur ne savait pas qu'il avait ce véhicule »",
      erkennen: "Un véhicule reste au parking, ou revient sale et sans carburant.",
      loesen: "Vérifiez que l'affectation a bien été faite dans l'app — la notification part automatiquement. Si elle a été faite oralement, personne n'a été prévenu, et aucun protocole n'existe.",
      danach: "L'affectation dans l'app prévient les deux conducteurs et ouvre le protocole.",
    },
  ],

  checkliste: {
    morgens: [
      "**TÜV & Wartung** : une échéance passe-t-elle sous 30 jours ?",
      "**Fahrzeugliste** : qu'est-ce qui est en `WERKSTATT` ?",
      "Un véhicule roule-t-il sans conducteur affecté ?",
      "Une panne a-t-elle été signalée depuis hier ?",
    ],
    abends: [
      "Enregistrer les **Ereignisse** du jour avec leur coût.",
      "Saisir les **Kfz-Kosten** reçues (factures, cotisations).",
      "Vérifier les protocoles signés par QR.",
      "Compléter les permis manquants dans la base.",
    ],
  },

  quickref: [
    ["Ajouter un véhicule", "Fahrzeugliste → ＋ Fahrzeug", "plaque, modèle, TÜV, consommation"],
    ["Affecter un conducteur", "Auto ↔ Mitarbeiter", "permis + TÜV obligatoires"],
    ["Faire signer une remise", "Übergabe-Protokolle", "ou laisser le QR faire le travail"],
    ["Imprimer le QR", "🖨 Fahrzeug-QR", "à coller dans le véhicule"],
    ["Signaler une panne", "Ereignisse → ＋ Ereignis", "+ passer le véhicule en WERKSTATT"],
    ["Suivre les échéances", "TÜV & Wartung", "orange 60 j, rouge 30 j"],
    ["Voir l'usage réel", "Fahrten je Fahrzeug", "plan + demandes de carburant"],
    ["Saisir un coût", "Kfz-Kosten → ＋", "pas de doublon avec les Ereignisse"],
    ["Déposer un document", "Fahrzeugpostfach", "un dossier par véhicule"],
  ],

  faq: [
    ["Pourquoi le gestionnaire carburant voit-il tout mon parc ?", "Parce qu'il ne peut pas juger une demande sans savoir quel véhicule est concerné, sa consommation et sa disponibilité. Il voit tout, il n'écrit rien — sauf la consommation de référence, qui sert à son calcul."],
    ["Un Mitarbeiter peut-il prendre un véhicule sans moi ?", "Oui, par le QR collé dans le véhicule : il signe le protocole sur son téléphone. Mais **jamais sans permis valide dans la base** — le QR applique le même verrou que vous."],
    ["Où saisir une réparation : Ereignis ou Kfz-Kosten ?", "**Ereignis**, avec son montant. La ligne Kfz-Kosten est faite pour ce qui n'est pas un incident : taxe, assurance, leasing. Saisir les deux crée un doublon."],
    ["Les trajets sont-ils exacts au kilomètre ?", "Ils sont **reconstitués**, pas relevés : ils viennent du plan et des demandes de carburant. C'est suffisant pour comparer des véhicules entre eux, pas pour un décompte fiscal au kilomètre près."],
    ["Que faire d'une proposition « véhicule inutile » ?", "La vérifier, puis décider — et écrire la raison. L'app ne rend jamais un véhicule toute seule. Le suivi de la décision se fait ensuite chez le Statistiker."],
  ],

  glossar: [
    ["**TÜV / HU**", "le contrôle technique périodique obligatoire."],
    ["**Zuordnung**", "l'affectation d'un véhicule à un Mitarbeiter, sur une période."],
    ["**Übergabeprotokoll**", "le procès-verbal de remise ou de reprise : kilomètres, état, signature."],
    ["**Fahrzeugpostfach**", "le dossier documentaire d'un véhicule."],
    ["**Ereignis**", "un événement : panne, accident, entretien, contrôle."],
    ["**Kfz-Kosten**", "les coûts du véhicule hors carburant : taxe, assurance, leasing, réparations."],
  ],

  veux: [
    { q: "**affecter un véhicule** à quelqu'un", ou: "§ 7 · procédure F1" },
    { q: "**traiter une panne**", ou: "§ 7 · procédure F2" },
    { q: "**anticiper un TÜV**", ou: "§ 7 · procédure F3" },
    { q: "**décider d'un véhicule qui coûte pour rien**", ou: "§ 7 · procédure F4" },
    { q: "**saisir un permis**", ou: "§ 6 · Auto ↔ Mitarbeiter" },
    { q: "**imprimer le QR** d'un véhicule", ou: "§ 6 · Übergabe-Protokolle" },
    { q: "**voir combien roule** un véhicule", ou: "§ 6 · Fahrten je Fahrzeug" },
    { q: "**comprendre un refus d'affectation**", ou: "§ 11 · erreurs fréquentes" },
  ],

  quickstart: {
    sous: "Onze écrans, deux verrous, un objectif : un véhicule sûr et disponible chaque matin.",
    intro: "Vous tenez les véhicules et les papiers. Deux règles bloquent réellement : **TÜV expiré = pas d'affectation**, **permis manquant = pas de reprise**.",
    bereiche: [
      ["**Fahrzeugliste**", "le parc, son état, ses coûts inutiles"],
      ["**Auto ↔ Mitarbeiter**", "affectations et base des permis"],
      ["**TÜV & Wartung**", "les échéances, 60 et 30 jours"],
      ["**Ereignisse**", "pannes, accidents, entretiens et leurs coûts"],
      ["**Fahrten je Fahrzeug**", "l'usage réel, reconstitué"],
      ["**Kfz-Kosten · Fahrzeugpostfach**", "les dépenses et les papiers"],
    ],
    morgens: [
      "Regarder les échéances TÜV.",
      "Vérifier ce qui est à l'atelier.",
      "Traiter les pannes signalées.",
      "Contrôler qu'aucun véhicule ne roule sans conducteur affecté.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Enregistrer les événements du jour avec leur coût.",
      "Saisir les factures et cotisations reçues.",
      "Vérifier les protocoles signés par QR.",
      "Compléter les permis manquants.",
    ],
    regeln: [
      "**TÜV expiré = affectation impossible.** Ce n'est pas contournable.",
      "**Permis manquant = reprise impossible**, y compris par QR.",
      "**Prévenez toujours les deux conducteurs** — l'app le fait, mais seulement si vous passez par elle.",
      "**Une réparation se saisit une fois** : en Ereignis, pas aussi en Kfz-Kosten.",
      "**Une proposition d'économie n'est pas une décision.** Vérifiez, décidez, écrivez pourquoi.",
    ],
    wenn: [
      ["L'app refuse une affectation", "TÜV expiré ou permis manquant"],
      ["Un coût apparaît deux fois", "Ereignis + Kfz-Kosten sur la même dépense"],
      ["Un véhicule affiche 0 km", "il n'est pas désigné dans le plan ni dans les demandes"],
      ["Un conducteur ignore son véhicule", "l'affectation n'est pas passée par l'app"],
      ["Un TÜV expire cette semaine", "prévenez l'Einsatzleitung avant qu'elle ne planifie"],
    ],
  },
};
