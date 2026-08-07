export default {
  id: "verwaltung",
  rolle: "verwaltung",
  ic: "🗂️",
  titel: "Verwaltung",
  claim: "Documenter. Qualifier. Protéger.",
  mission: "Les dossiers du personnel, les qualifications et leurs échéances, les congés et les coûts RH — et le verrou qui empêche de planifier quelqu'un qui n'a plus le droit d'y aller.",
  intro: "Vous tenez ce qui rend une personne **planifiable** : ses Scheine, ses formations, ses examens médicaux, ses congés. Ce n'est pas un travail d'archivage. Un document expiré chez vous bloque immédiatement une affectation chez l'Einsatzleitung — et un salaire chez la Lohnbuchhaltung. Vous êtes le seul profil à voir les dossiers médicaux, et chaque consultation y est tracée.",

  darf: [
    "Tenir le dossier administratif de chaque Mitarbeiter : Scheine, examens, contrats.",
    "Suivre les **Ablaufdaten** et lever ou poser le blocage de planification.",
    "Organiser les **Schulungen** et leurs coûts — pendant une formation, la personne n'est pas planifiable.",
    "Gérer les **congés** : droits, décisions, compteurs, report au 30.03.",
    "Saisir les **coûts** : formations, PSA, Verpflegung par chantier, leasing, Kfz-Steuer, assurances, catégories libres.",
    "Tenir le **stock de PSA & vêtements** et passer les commandes.",
    "Consulter les **documents médicaux** — accès **tracé**, article 9 RGPD.",
    "Traiter les Anträge de congés et d'absence.",
  ],
  darfNicht: [
    "Planifier une Schicht ou modifier le plan.",
    "Décider d'un montant de salaire ou valider une paie — vous fournissez les données, la Lohnbuchhaltung calcule.",
    "Modifier le Fuhrpark : vous utilisez sa liste de leasing, vous ne la changez pas.",
    "Consolider la rentabilité — vos coûts remontent, le Statistiker les affecte.",
    "Diffuser un contenu médical : il n'apparaît nulle part ailleurs dans l'application.",
  ],
  rolleNote: "Le mécanisme central de votre fonction : **un document Voraussetzung expiré rend le Mitarbeiter non planifiable**. L'alerte part 30 puis 7 jours avant. Le jour où elle bascule, l'Einsatzleitung ne peut plus l'affecter, et la Lohnbuchhaltung ne peut plus libérer son salaire tant que vous n'avez pas refermé le dossier.",

  cockpit: {
    bild: "verwaltung__dokumente",
    legende: "**Dokumente & Scheine** — l'écran commence par ceux qui ne peuvent plus travailler.",
    txt: "Votre écran d'accueil est une liste de blocages et d'échéances. C'est volontaire : ce qui compte, ce n'est pas ce qui est en ordre, c'est ce qui ne l'est plus.",
    reperes: [
      { x: 25, y: 10, titre: "Wer ist nicht planbar", txt: "les personnes bloquées, avec le document en cause. Tant que c'est là, l'Einsatzleitung ne peut pas les affecter." },
      { x: 25, y: 26, titre: "Läuft demnächst ab", txt: "les échéances proches : expiré, 15 jours, 25 jours. C'est votre file de travail." },
      { x: 25, y: 60, titre: "La matrice", txt: "une ligne par Mitarbeiter, une colonne par type de document. Un clic ouvre son dossier complet." },
    ],
    apres: [
      "Combien de personnes sont bloquées, et depuis quand ?",
      "Quelle échéance tombe dans les 30 jours ?",
      "Un Urlaubsantrag attend-il une décision ?",
      "Un article de PSA est-il sous le seuil ?",
    ],
  },

  navigation: [
    {
      grp: "Personnel", vues: [
        { label: "Dokumente & Scheine", txt: "les qualifications de chacun, leurs échéances, et le blocage de planification." },
        { label: "Schulungen", txt: "les formations : thème, personnes, période, statut, coût, paiement. Pendant la formation, la personne n'est pas planifiable." },
        { label: "Urlaub", txt: "le dossier congés de chaque Mitarbeiter : droit, demande, formulaire, décision, report au 30.03." },
        { label: "Medizin. Unterlagen", txt: "les documents médicaux, article 9 RGPD. Chaque ouverture est enregistrée dans un protocole d'accès." },
        { label: "Stammdaten", txt: "les données de référence des Mitarbeiter." },
      ],
    },
    {
      grp: "Coûts et équipement", vues: [
        { label: "Kosten", txt: "les postes que vous saisissez : Verpflegung par chantier, PSA, formations, leasing, taxes, assurances." },
        { label: "PSA & Kleidung", txt: "le stock d'équipement de protection, les seuils, et les commandes." },
      ],
    },
    {
      grp: "Demandes et absences", vues: [
        { label: "Anträge", txt: "congés et absences à décider." },
        { label: "Abwesenheiten", txt: "qui manque, quand, et pour quelle raison." },
        { label: "Mitteilungen", txt: "vos échanges avec les Mitarbeiter." },
      ],
    },
    {
      grp: "Socle commun", vues: [
        { label: "Wochenplan · Wochen-Übersicht · Wochenbilanz · Monat", txt: "le plan en lecture — utile pour comprendre l'impact d'un blocage." },
        { label: "Unterkunft", txt: "les logements : occupation, loyers, contrats." },
        { label: "Baustellen-Postfach · Datencenter", txt: "les dossiers de chantier et vos pièces classées." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "vos tâches, vos informations, le fil de la Disposition." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Les blocages", txt: "**Dokumente & Scheine** : qui est bloqué, et depuis combien de jours ? Un blocage ancien est un chantier qu'on n'a pas pu servir." },
    { h: "08:30", titre: "Les échéances à 30 jours", txt: "Relancez la personne, planifiez la formation de renouvellement, ou fixez le rendez-vous médical. C'est là que le travail se fait — pas le jour où ça expire." },
    { h: "10:00", titre: "Les demandes de congés", txt: "**Anträge** : décidez, en vérifiant le solde dans le dossier de la personne. Un congé accordé la rend indisponible immédiatement." },
    { h: "11:00", titre: "Les formations", txt: "**Schulungen** : inscrire, suivre le statut, enregistrer le coût, marquer le paiement. Les jours de formation comptent comme UP dans le Nachweis." },
    { h: "14:00", titre: "Les coûts", txt: "**Kosten** : Verpflegung par chantier, PSA livrée, leasing, assurance. Ces saisies deviennent la rentabilité chez le Statistiker." },
    { h: "15:00", titre: "L'équipement", txt: "**PSA & Kleidung** : les articles sous le seuil, et les commandes en cours. Une commande livrée entre en statistique." },
    { h: "16:00", titre: "Les dossiers sensibles", txt: "**Medizin. Unterlagen** seulement quand c'est nécessaire — chaque ouverture est inscrite au protocole d'accès, avec votre nom." },
  ],

  bereiche: [
    {
      id: "dokumente", titel: "Dokumente & Scheine — le cœur de la fonction",
      bild: "verwaltung__dokumente__voll",
      legende: "Une matrice complète : chaque Mitarbeiter, chaque type de document.",
      sehen: "Trois blocs : **Wer ist nicht planbar** (les blocages en cours et leur cause), **Läuft demnächst ab** (les échéances, du plus urgent au plus lointain), et la matrice **tous les Mitarbeiter × tous les types de documents**.",
      tun: [
        "Ouvrir le dossier d'une personne en cliquant sur sa ligne.",
        "Déposer un document et saisir sa date d'expiration.",
        "Renouveler un document expiré — le blocage se lève tout seul.",
        "Voir d'un coup d'œil quel type de document manque à qui.",
      ],
      status: [
        ["[chip:rouge]GESPERRT[/chip]", "la personne n'est pas planifiable : un document Voraussetzung est expiré."],
        ["[chip:rouge]ABGELAUFEN · X TAGE ÜBERFÄLLIG[/chip]", "le document est périmé depuis X jours."],
        ["[chip:ambre]LÄUFT AB · 15 TAGE[/chip]", "l'échéance approche — agissez maintenant."],
        ["🔒", "un document médical : son contenu n'est visible que dans l'écran dédié, avec traçage."],
      ],
      danach: [
        "Un document expiré rend la personne **non planifiable** : l'Einsatzleitung reçoit la notification et ne peut plus l'affecter.",
        "La **Lohn-Freigabe est bloquée** tant que le dossier n'est pas refermé : le salaire attend.",
        "L'alerte part à J-30 puis J-7 — c'est là qu'il faut agir, pas le jour J.",
      ],
      att: "Un blocage n'est pas une punition : c'est une protection. Un Sicherungsposten sans Schein valide sur une voie n'est pas seulement en infraction — il est en danger.",
    },
    {
      id: "schulungen", titel: "Schulungen — les formations",
      bild: "verwaltung__schulungen__voll",
      legende: "Pendant la formation, la planification refuse l'affectation — avec le motif et les dates.",
      sehen: "Le coût total des formations, puis chaque ligne : thème, personnes concernées, période, statut, coût, et l'état du paiement.",
      tun: [
        "**＋ Schulung** — inscrire une formation, individuelle ou de groupe (« alle »).",
        "Saisir le coût et suivre le paiement.",
        "Modifier ou supprimer une entrée.",
      ],
      status: [
        ["[chip:bleu]GEPLANT[/chip]", "à venir : la personne sera indisponible sur la période."],
        ["[chip:gris]VORBEI[/chip]", "terminée."],
        ["[chip:ambre]⏳ offen — bezahlt?[/chip]", "le coût est engagé, le paiement n'est pas confirmé."],
      ],
      danach: [
        "Pendant la période de formation, **la planification refuse l'affectation**, avec le motif et les dates.",
        "Les jours de formation comptent comme **UP** dans le Nachweis.",
        "Le coût remonte au Statistiker — directement si la formation sert un chantier précis, réparti sinon.",
      ],
    },
    {
      id: "urlaub", titel: "Urlaub — droits, décisions, report",
      bild: "verwaltung__urlaubverw__voll",
      legende: "Un dossier congés par Mitarbeiter : demande, formulaire, décision.",
      sehen: "Le modèle de demande à mettre à disposition, les droits standard par type de contrat, et la liste des Mitarbeiter avec leur dossier.",
      tun: [
        "**📤 Vorlage hochladen** — déposer le formulaire que les Mitarbeiter téléchargeront.",
        "Ouvrir le dossier d'une personne : droit, jours pris, reliquat, historique.",
        "Ajuster un droit à la main quand le contrat le justifie.",
        "Décider une demande.",
      ],
      status: [
        ["**Anspruch**", "le droit annuel : temps plein 24 jours, temps partiel 12 par défaut — issus du contrat, modifiables."],
        ["**Übertrag**", "le reliquat de l'année précédente. Il **expire le 30.03**, automatiquement, une seule fois, et l'opération est documentée."],
      ],
      danach: [
        "Un congé accordé met à jour le compteur du Mitarbeiter et le rend indisponible à la planification.",
        "L'Einsatzleitung voit l'absence dans son écran **Abwesenheiten**.",
        "La Lohnbuchhaltung applique les règles de rémunération de l'absence.",
      ],
      att: "Le report périmé au 30.03 est automatique. Si un Mitarbeiter s'étonne d'un compteur qui a baissé, le **Verlauf** porte l'opération exacte, avec sa date et son motif.",
    },
    {
      id: "medizinisch", titel: "Medizin. Unterlagen — accès tracé",
      bild: "verwaltung__medizinisch",
      legende: "Article 9 RGPD : chaque ouverture du contenu est enregistrée.",
      sehen: "Les documents médicaux avec leur type, la personne concernée et la date de validité. En dessous, le **protocole d'accès** : quand, quel document, par qui.",
      tun: [
        "**＋ Hochladen** — déposer un document.",
        "**🔓 Öffnen (protokolliert)** — consulter le contenu ; l'ouverture est inscrite.",
        "Supprimer un document.",
      ],
      danach: [
        "Le contenu **n'apparaît nulle part ailleurs** dans l'application.",
        "Le protocole d'accès est consultable et ne s'efface pas.",
        "La date de validité alimente les échéances de Dokumente & Scheine, sans révéler le contenu.",
      ],
      att: "N'ouvrez un document médical que si vous en avez besoin pour une décision administrative. Votre nom restera dans le protocole, et c'est exactement le but.",
    },
    {
      id: "kosten", titel: "Kosten — ce que vous saisissez devient la rentabilité",
      bild: "verwaltung__kosten__voll",
      legende: "Verpflegung par chantier, PSA, formations, leasing, taxes — tout remonte au Statistiker.",
      sehen: "Un bloc **Verpflegung je Baustelle** avec un bouton ＋ par chantier, puis les totaux par nature : taxes et assurances véhicules, leasing, PSA & vêtements, Verpflegung, formations.",
      tun: [
        "**＋ Kostenposition** — saisir une dépense.",
        "Ajouter une Verpflegung directement sur un chantier.",
        "Corriger ou supprimer une ligne.",
      ],
      danach: [
        "Les frais de Verpflegung saisis sur un chantier lui sont affectés **directement**, sans partage.",
        "Les autres postes remontent au Statistiker, qui décide de la règle de répartition.",
        "Les véhicules en leasing viennent du Fuhrpark : vous ne les ressaisissez pas.",
      ],
    },
    {
      id: "psa", titel: "PSA & Kleidung — l'équipement de protection",
      bild: "verwaltung__psakleidung__voll",
      legende: "Le stock, les seuils, et les commandes qui deviennent des coûts.",
      sehen: "Les articles sous le seuil minimum en tête, puis le stock complet (article, taille, quantité, minimum), puis les commandes avec leur statut et leur montant.",
      tun: [
        "**＋ PSA-Artikel** — ajouter un article et son seuil.",
        "**＋ Bestellung** — passer une commande.",
        "Marquer une commande comme livrée.",
      ],
      status: [
        ["[chip:rouge]NACHBESTELLEN[/chip]", "sous le seuil minimum."],
        ["[chip:ambre]OFFEN / BESTELLT[/chip]", "commandé, pas encore reçu — pas encore en statistique."],
        ["[chip:vert]GELIEFERT[/chip]", "livré : le coût entre en statistique."],
      ],
      danach: [
        "Le coût d'une livraison remonte comme **PSA & Kleidung** chez le Statistiker.",
        "Une rupture de PSA est un arrêt de chantier : la liste de Bereitlegen du Mitarbeiter exige les vêtements haute visibilité et les chaussures S3.",
      ],
    },
  ],

  procedures: [
    {
      num: "V1", titre: "Lever un blocage de planification",
      ziel: "Rendre une personne à nouveau planifiable, et débloquer son salaire.",
      voraussetzung: "Une ligne dans **Wer ist nicht planbar**.",
      etapes: [
        { t: "Ouvrez **Dokumente & Scheine**.", d: "Le bloc du haut nomme la personne et le document en cause.", bild: "verwaltung__dokumente" },
        { t: "Contactez la personne, ou organisez le renouvellement.", d: "Un Schein expiré se renouvelle par une **Schulung** ; un examen médical par un rendez-vous." },
        { t: "Déposez le nouveau document avec sa date d'expiration.", d: "C'est la date qui compte : sans elle, l'alerte ne se réarmera pas." },
        { t: "Vérifiez que le blocage a disparu.", d: "La personne doit sortir de la liste, et la Lohn-Freigabe se rouvrir." },
      ],
      systemreaktion: [
        "La personne redevient planifiable : l'Einsatzleitung peut l'affecter.",
        "La **Lohn-Freigabe** se débloque : la Lohnbuchhaltung peut libérer le salaire.",
        "Une nouvelle alerte est armée pour J-30 et J-7 avant la prochaine échéance.",
      ],
      betroffen: [
        ["Einsatzleitung", "elle est notifiée et peut de nouveau planifier"],
        ["Lohnbuchhaltung", "le verrou de libération de salaire tombe"],
        ["Mitarbeiter", "il redevient affectable"],
      ],
      wichtig: "Ne saisissez jamais un document sans sa date d'expiration. Sans elle, le blocage se lève mais **plus aucune alerte ne partira** : vous découvrirez la prochaine échéance le jour où elle bloquera de nouveau.",
      ergebnis: "La liste « Wer ist nicht planbar » perd une ligne, et la matrice affiche le document à jour.",
    },
    {
      num: "V2", titre: "Décider une demande de congés",
      ziel: "Répondre en connaissant le solde réel, et laisser l'app propager la décision.",
      voraussetzung: "Un Urlaubsantrag en attente.",
      etapes: [
        { t: "Ouvrez **Anträge**.", d: "La demande porte les dates et le document joint s'il y en a un." },
        { t: "Vérifiez le solde dans **Urlaub**.", d: "Droit annuel, jours pris, reliquat — et le report qui expire au 30.03." },
        { t: "Regardez le plan.", d: "**Wochenplan** en lecture : la personne est-elle déjà engagée sur ces jours ?" },
        { t: "Décidez.", d: "Accordez, ou refusez avec un motif — il part chez le Mitarbeiter, dans sa langue." },
      ],
      systemreaktion: [
        "Un congé accordé met à jour le compteur et rend la personne indisponible.",
        "L'Einsatzleitung la voit dans **Abwesenheiten** et l'assistant cesse de la proposer.",
        "La Lohnbuchhaltung applique les règles de rémunération correspondantes.",
      ],
      betroffen: [
        ["Mitarbeiter", "compteur de congés, notification"],
        ["Einsatzleitung", "planification, conflits éventuels"],
        ["Lohnbuchhaltung", "traitement de l'absence"],
      ],
      wichtig: "Si la personne est déjà planifiée sur ces jours, accordez quand même si le droit est là — mais **prévenez l'Einsatzleitung** : elle doit remplacer, et l'app signalera le conflit.",
      ergebnis: "La demande passe en [chip:vert]GENEHMIGT[/chip], et le compteur du Mitarbeiter est à jour.",
    },
    {
      num: "V3", titre: "Organiser une formation de renouvellement",
      ziel: "Renouveler une qualification avant qu'elle n'expire.",
      voraussetzung: "Une échéance dans **Läuft demnächst ab**.",
      etapes: [
        { t: "Ouvrez **Schulungen → ＋ Schulung**.", d: "Thème, personne(s), période, coût.", bild: "verwaltung__schulungen" },
        { t: "Prévenez l'Einsatzleitung.", d: "Pendant la formation, la personne n'est pas planifiable — l'app le refusera, mais mieux vaut qu'elle le sache avant." },
        { t: "Après la formation, déposez le nouveau Schein.", d: "**Dokumente & Scheine**, avec la nouvelle date d'expiration." },
        { t: "Enregistrez le coût et son paiement.", d: "Le coût remonte au Statistiker." },
      ],
      systemreaktion: [
        "Pendant la période, la planification refuse l'affectation avec le motif et les dates.",
        "Les jours comptent comme **UP** dans le Nachweis.",
        "Le nouveau document lève le futur blocage et réarme l'alerte.",
      ],
      betroffen: [
        ["Einsatzleitung", "indisponibilité pendant la formation"],
        ["Lohnbuchhaltung", "les jours de formation dans le Nachweis"],
        ["Statistiker", "coût de la formation, direct ou réparti"],
      ],
      ergebnis: "L'échéance disparaît de la liste et la personne reste planifiable sans interruption.",
    },
    {
      num: "V4", titre: "Saisir un coût qui compte pour un chantier",
      ziel: "Que chaque dépense RH atterrisse au bon endroit dans la rentabilité.",
      voraussetzung: "Une facture, une livraison, une dépense de Verpflegung.",
      etapes: [
        { t: "Ouvrez **Kosten**.", d: "Le bloc **Verpflegung je Baustelle** est en tête, avec un ＋ par chantier.", bild: "verwaltung__kosten" },
        { t: "Choisissez la bonne nature.", d: "Verpflegung, PSA & Kleidung, Ausbildung, Leasing, Steuern & Versicherung — ou une catégorie libre." },
        { t: "Rattachez au chantier si c'est direct.", d: "La Verpflegung d'un chantier lui est affectée **directement**, sans partage." },
        { t: "Sinon, laissez global.", d: "Le Statistiker décidera de la règle de répartition." },
      ],
      systemreaktion: [
        "Le coût remonte au Statistiker avec une proposition d'affectation.",
        "Une dépense directe entre telle quelle dans la rentabilité du chantier.",
      ],
      betroffen: [
        ["Statistiker", "coûts du chantier, marge, statut vert/orange/rouge"],
        ["Geschäftsführung", "chiffres consolidés"],
      ],
      wichtig: "Ne saisissez pas les véhicules en leasing : ils viennent du Fuhrpark. Une double saisie fausse la rentabilité de tous les chantiers à la fois.",
      ergebnis: "La ligne apparaît dans le total par nature, et le chantier concerné la porte chez le Statistiker.",
    },
  ],

  hintergrund: [
    {
      titre: "Quand un document arrive à échéance",
      txt: "L'alerte n'est pas un rappel poli : elle annonce un verrou daté.",
      chaine: [
        { t: "J-30 / J-7", s: "alerte" }, { t: "Vous relancez", s: "ou planifiez la formation" }, { t: "Jour J", s: "planbar = false" },
        { t: "Einsatzleitung", s: "notifiée, ne peut plus affecter" }, { t: "Lohn-Freigabe", s: "bloquée" },
      ],
      geprueft: ["que l'alerte part avant, pas après", "que le verrou se lève dès le renouvellement"],
    },
    {
      titre: "Quand vous accordez un congé",
      txt: "Une décision administrative devient immédiatement une contrainte de planification.",
      chaine: [
        { t: "Urlaub accordé" }, { t: "Compteur MA", s: "mis à jour" }, { t: "Abwesenheiten", s: "la personne y apparaît" },
        { t: "Planification", s: "elle n'est plus proposée" }, { t: "Lohn", s: "règles d'absence" },
      ],
      geprueft: ["que le conflit avec une affectation existante est signalé", "que le report expire au 30.03, une seule fois, avec trace"],
    },
    {
      titre: "Quand vous saisissez un coût",
      txt: "Rien ne s'arrête à votre écran : chaque euro cherche un chantier.",
      chaine: [
        { t: "Coût saisi" }, { t: "Statistiker", s: "proposition de règle" }, { t: "Direct ou réparti" },
        { t: "Rentabilité", s: "recalculée" }, { t: "Statut", s: "vert / orange / rouge" },
      ],
      geprueft: ["qu'un coût n'est pas saisi deux fois (leasing = Fuhrpark)", "qu'un coût non affecté reste visible, jamais perdu"],
    },
  ],

  zusammen: [
    ["**Einsatzleitung**", "vos blocages sont ses contraintes. Prévenez-la d'une formation ou d'un congé qui tombe sur une semaine chargée."],
    ["**Lohnbuchhaltung**", "elle ne peut pas libérer un salaire tant qu'un dossier est incomplet. Vous refermez, elle paie."],
    ["**Mitarbeiter**", "il dépose ses certificats depuis son profil ; vous les validez et suivez leurs échéances."],
    ["**Fuhrpark**", "il vous fournit la liste des véhicules en leasing — ne la ressaisissez pas."],
    ["**Statistiker**", "vos coûts deviennent la part RH de chaque chantier."],
    ["**Materialwirtschaft**", "elle gère le matériel de chantier ; la PSA et les vêtements sont à vous."],
  ],

  voisins: [
    { ic: "🧭", titre: "Einsatzleitung", txt: "à qui profitent vos déblocages", href: "einsatzleiter.html" },
    { ic: "💶", titre: "Lohnbuchhaltung", txt: "que vos dossiers débloquent", href: "lohn.html" },
    { ic: "📊", titre: "Statistiker", txt: "ce qu'il fait de vos coûts", href: "statistiker.html" },
    { ic: "👷", titre: "Mitarbeiter", txt: "comment il dépose ses certificats", href: "mitarbeiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Document à J-30 / J-7**", "relancez, ou organisez le renouvellement."],
      ["**Urlaubsantrag déposé**", "à décider — vérifiez d'abord le solde."],
      ["**Vorschuss-Antrag**", "à instruire avec la Lohnbuchhaltung."],
      ["**Certificat déposé par un Mitarbeiter**", "à valider et à dater."],
      ["**PSA sous le seuil**", "une commande s'impose."],
      ["**Problème d'Unterkunft signalé**", "un logement a un souci : chauffage, clés, place."],
    ],
    ausgeloest: [
      ["Un document expire", "l'Einsatzleitung — la personne devient non planifiable"],
      ["Vous renouvelez un document", "l'Einsatzleitung et la Lohnbuchhaltung — les verrous tombent"],
      ["Vous accordez un congé", "le Mitarbeiter, l'Einsatzleitung, la Lohnbuchhaltung"],
      ["Vous inscrivez une formation", "l'Einsatzleitung — indisponibilité sur la période"],
      ["Vous saisissez un coût", "le Statistiker"],
    ],
  },

  fehler: [
    {
      titre: "« Une personne reste bloquée alors que j'ai déposé le document »",
      erkennen: "Elle est toujours dans « Wer ist nicht planbar ».",
      loesen: "Le document a été déposé **sans date d'expiration**, ou avec une date déjà passée. Ouvrez son dossier et corrigez la date : c'est elle qui pilote le verrou.",
      danach: "Le blocage se lève immédiatement, et une nouvelle alerte est armée pour J-30.",
    },
    {
      titre: "« Le compteur de congés d'un Mitarbeiter a baissé tout seul »",
      erkennen: "Le reliquat a diminué sans qu'aucun congé n'ait été pris.",
      loesen: "Le report de l'année précédente **expire le 30.03**. L'opération est automatique et documentée : cherchez `urlaub uebertrag verfallen` dans le **Verlauf**, avec sa date.",
      danach: "Vous pouvez montrer la trace exacte au Mitarbeiter — c'est à cela qu'elle sert.",
    },
    {
      titre: "« Un coût apparaît deux fois dans la statistique »",
      erkennen: "Le Statistiker signale un doublon sur un leasing ou une assurance véhicule.",
      loesen: "Le coût a été saisi ici **et** dans les Kfz-Kosten du Fuhrpark. Les véhicules en leasing viennent du Fuhrpark : supprimez votre ligne, gardez la sienne.",
      danach: "La répartition sur les chantiers se corrige d'elle-même.",
    },
    {
      titre: "« La Lohnbuchhaltung ne peut pas libérer un salaire »",
      erkennen: "Un message dans son écran nomme un Mitarbeiter et un document.",
      loesen: "C'est votre verrou : le dossier de la personne est incomplet ou expiré. Refermez-le — dépôt du document et date d'expiration — et la libération redevient possible.",
      danach: "La Lohnbuchhaltung n'a rien d'autre à faire : le verrou tombe de lui-même.",
    },
    {
      titre: "« J'ai ouvert un document médical par curiosité »",
      erkennen: "Votre nom apparaît dans le protocole d'accès.",
      loesen: "Il n'y a rien à corriger : le protocole ne s'efface pas, et c'est son objet. Ouvrez ces documents uniquement pour une décision administrative précise.",
      danach: "Le protocole reste consultable ; il protège autant le Mitarbeiter que vous.",
    },
  ],

  checkliste: {
    morgens: [
      "**Dokumente & Scheine** : qui est bloqué, depuis quand ?",
      "Les échéances à 30 jours : relancer ou planifier.",
      "**Anträge** : décider les congés en attente.",
      "**PSA & Kleidung** : un article sous le seuil ?",
    ],
    abends: [
      "Saisir les **Kosten** du jour (Verpflegung, PSA livrée, factures).",
      "Mettre à jour les statuts de formation et leur paiement.",
      "Vérifier les certificats déposés par les Mitarbeiter.",
      "Contrôler que chaque document déposé porte bien sa date d'expiration.",
    ],
  },

  quickref: [
    ["Voir qui est bloqué", "Dokumente & Scheine", "en tête de l'écran"],
    ["Lever un blocage", "déposer le document **avec sa date**", "sans date, plus aucune alerte"],
    ["Décider un congé", "Anträge + solde dans Urlaub", "vérifiez d'abord le reliquat"],
    ["Inscrire une formation", "Schulungen → ＋", "la personne devient non planifiable"],
    ["Consulter un dossier médical", "🔓 Öffnen (protokolliert)", "votre nom sera inscrit"],
    ["Saisir une dépense", "Kosten → ＋ Kostenposition", "direct sur un chantier si possible"],
    ["Commander de la PSA", "PSA & Kleidung → ＋ Bestellung", "le coût entre à la livraison"],
    ["Déposer le formulaire de congés", "Urlaub → 📤 Vorlage hochladen", "les Mitarbeiter le téléchargent"],
  ],

  faq: [
    ["Pourquoi un document expiré bloque-t-il vraiment la planification ?", "Parce qu'un Sicherungsposten sans Schein valide sur une voie n'est pas seulement en infraction : il est en danger, et l'entreprise est responsable. Le verrou protège les deux."],
    ["Puis-je débloquer quelqu'un « pour aujourd'hui seulement » ?", "Non. Le seul moyen est de déposer un document valide. C'est volontaire : une exception ponctuelle deviendrait vite la règle."],
    ["Le report de congés expire-t-il vraiment tout seul ?", "Oui, au 30.03, automatiquement et une seule fois. L'opération est inscrite au Verlauf avec sa date — vous pouvez toujours la montrer."],
    ["Qui peut voir les documents médicaux ?", "Vous seule, et l'accès est enregistré. Le contenu n'apparaît nulle part ailleurs dans l'application : ni pour la direction, ni pour l'Einsatzleitung."],
    ["Dois-je saisir les leasings de véhicules ?", "Non — ils viennent du Fuhrpark. Vous les **utilisez** dans vos coûts, vous ne les ressaisissez pas."],
    ["Une formation de groupe compte-t-elle pour tout le monde ?", "Oui : saisissez-la avec « alle ». Chaque participant est indisponible sur la période, et le coût se répartit selon la règle du Statistiker."],
  ],

  glossar: [
    ["**Schein**", "un certificat de qualification (SiPO, BÜP, SAS…) avec une date de validité."],
    ["**Voraussetzung**", "un document exigé pour pouvoir travailler : sans lui, pas d'affectation."],
    ["**Ablaufdatum**", "la date d'expiration d'un document."],
    ["**planbar**", "affectable dans le plan. `planbar = false` = bloqué."],
    ["**Übertrag**", "le report de congés de l'année précédente, périmé au 30.03."],
    ["**UP**", "les jours de formation, comptés comme tels dans le Nachweis."],
    ["**PSA**", "l'équipement de protection individuelle."],
  ],

  veux: [
    { q: "**lever un blocage** de planification", ou: "§ 7 · procédure V1" },
    { q: "**décider une demande de congés**", ou: "§ 7 · procédure V2" },
    { q: "**organiser une formation** de renouvellement", ou: "§ 7 · procédure V3" },
    { q: "**saisir un coût** qui compte pour un chantier", ou: "§ 7 · procédure V4" },
    { q: "**comprendre un compteur de congés** qui a baissé", ou: "§ 11 · erreurs fréquentes" },
    { q: "**consulter un dossier médical**", ou: "§ 6 · Medizin. Unterlagen" },
    { q: "**commander de la PSA**", ou: "§ 6 · PSA & Kleidung" },
    { q: "**débloquer un salaire** en attente", ou: "§ 7 · procédure V1" },
  ],

  quickstart: {
    sous: "Un verrou, un compteur, une matrice : l'essentiel de la fonction tient en trois écrans.",
    intro: "Votre écran d'accueil montre ce qui ne va pas : qui est bloqué, quelle échéance tombe. Le reste du travail en découle.",
    bereiche: [
      ["**Dokumente & Scheine**", "les blocages et les échéances"],
      ["**Schulungen**", "les formations et leurs coûts"],
      ["**Urlaub**", "droits, décisions, report au 30.03"],
      ["**Anträge · Abwesenheiten**", "les demandes et qui manque"],
      ["**Kosten · PSA & Kleidung**", "les dépenses et l'équipement"],
      ["**Medizin. Unterlagen**", "accès tracé, article 9 RGPD"],
    ],
    morgens: [
      "Qui est bloqué, et depuis combien de jours ?",
      "Quelles échéances tombent dans les 30 jours ?",
      "Décider les demandes de congés en attente.",
      "Vérifier le stock de PSA.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Saisir les coûts du jour.",
      "Mettre à jour les formations et leurs paiements.",
      "Valider les certificats déposés par les Mitarbeiter.",
      "Vérifier que chaque document porte sa date d'expiration.",
    ],
    regeln: [
      "**Pas de document sans date d'expiration.** Sans elle, plus aucune alerte.",
      "**Un blocage ne se contourne pas** — il se lève par un document valide.",
      "**Vérifiez le solde avant d'accorder un congé.**",
      "**Ne ressaisissez pas les leasings** : ils viennent du Fuhrpark.",
      "**N'ouvrez un dossier médical que si nécessaire** : votre nom reste dans le protocole.",
    ],
    wenn: [
      ["Une personne reste bloquée", "le document déposé n'a pas de date valide"],
      ["Un compteur de congés a baissé", "report périmé au 30.03 — voir le Verlauf"],
      ["Un coût compte double", "leasing saisi ici et au Fuhrpark"],
      ["La paie est bloquée", "un dossier est incomplet : refermez-le"],
      ["Un chantier manque de PSA", "commandez, et prévenez l'Einsatzleitung"],
    ],
  },
};
