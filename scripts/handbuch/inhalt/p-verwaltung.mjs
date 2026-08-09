export default {
  id: "verwaltung",
  rolle: "verwaltung",
  ic: "🗂️",
  titel: "Administration",
  farbe: "#9A4E6B",
  mission: "Dossiers du personnel, qualifications et échéances, congés, équipements de protection et coûts associés.",
  intro: "L'administration tient les éléments qui conditionnent le caractère planifiable d'un collaborateur : certificats, formations, examens médicaux, congés. Un document expiré bloque l'affectation par la direction des opérations et la libération du salaire par la comptabilité paie. Les dossiers médicaux ne sont accessibles qu'à ce profil, et chaque consultation est enregistrée.",

  darf: [
    "Tenir le dossier administratif de chaque collaborateur : Scheine, examens, contrats.",
    "Suivre les **dates d'expiration** et lever ou poser le blocage de planification.",
    "Organiser les **Formations** et leurs coûts — pendant une formation, la personne n'est pas planifiable.",
    "Gérer les **congés** : droits, décisions, compteurs, report au 30.03.",
    "Saisir les **coûts** : formations, PSA, restauration par chantier, leasing, Kfz-Steuer, assurances, catégories libres.",
    "Tenir le **stock de PSA & vêtements** et passer les commandes.",
    "Consulter les **documents médicaux** — accès **tracé**, article 9 RGPD.",
    "Traiter les demandes de congés et d'absence.",
  ],
  darfNicht: [
    "Planifier une mission ou modifier le plan.",
    "Décider d'un montant de salaire ou valider une paie : l'administration fournit les données, la comptabilité paie effectue le calcul.",
    "Modifier le parc auto : la liste des véhicules en leasing est utilisée, non modifiée.",
    "Consolider la rentabilité : les coûts sont transmis au statisticien, qui les affecte.",
    "Diffuser un contenu médical : il n'apparaît nulle part ailleurs dans l'application.",
  ],
  rolleNote: "Un document exigence expiré rend le collaborateur non planifiable. Une alerte est émise 30 puis 7 jours avant l'échéance. À la date d'expiration, l'affectation est refusée et la libération du salaire est bloquée jusqu'à mise à jour du dossier.",

  cockpit: {
    bild: "verwaltung__dokumente",
    legende: "Écran **Documents & attestations** : blocages en cours et échéances à venir.",
    txt: "L'écran présente en premier les personnes bloquées, puis les échéances proches, puis la matrice complète des documents.",
    reperes: [
      { x: 25, y: 10, titre: "qui n'est pas planifiable", txt: "les personnes bloquées, avec le document en cause. Tant que c'est là, la direction des opérations ne peut pas les affecter." },
      { x: 25, y: 26, titre: "en cours prochainement ab", txt: "échéances proches : expiré, 15 jours, 25 jours." },
      { x: 25, y: 60, titre: "La matrice", txt: "une ligne par collaborateur, une colonne par type de document. Un clic ouvre son dossier complet." },
    ],
    apres: [
      "Combien de personnes sont bloquées, et depuis quand ?",
      "source échéance tombe dans les 30 jours ?",
      "Un demande de congés attend-il une décision ?",
      "Un article de PSA est-il sous le seuil ?",
    ],
  },

  navigation: [
    {
      grp: "Personnel", vues: [
        { label: "Documents & attestations", txt: "les qualifications de chacun, leurs échéances, et le blocage de planification." },
        { label: "formations", txt: "les formations : thème, personnes, période, statut, coût, paiement. Pendant la formation, la personne n'est pas planifiable." },
        { label: "congés", txt: "le dossier congés de chaque collaborateur : droit, demande, formulaire, décision, report au 30.03." },
        { label: "Documents médicaux", txt: "les documents médicaux, article 9 RGPD. Chaque ouverture est enregistrée dans un protocole d'accès." },
        { label: "données de base", txt: "les données de référence des collaborateurs." },
      ],
    },
    {
      grp: "Coûts et équipement", vues: [
        { label: "coûts", txt: "postes saisis par l'administration : restauration par chantier, PSA, formations, leasing, taxes, assurances." },
        { label: "EPI & vêtements", txt: "le stock d'équipement de protection, les seuils, et les commandes." },
      ],
    },
    {
      grp: "Demandes et absences", vues: [
        { label: "demandes", txt: "congés et absences à décider." },
        { label: "absences", txt: "qui manque, quand, et pour quelle raison." },
        { label: "messages", txt: "messages échangés avec les collaborateurs." },
      ],
    },
    {
      grp: "Éléments communs", vues: [
        { label: "planning semaine · vue des semaines · bilan semaine · mois", txt: "le plan en lecture — utile pour comprendre l'impact d'un blocage." },
        { label: "logement", txt: "les logements : occupation, loyers, contrats." },
        { label: "boîte chantiers · centre de données", txt: "dossiers de chantier et pièces classées." },
        { label: "Mes tâches · Mon compte · Showroom", txt: "tâches, informations personnelles, fil de l'exploitation." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Les blocages", txt: "**Documents & attestations** : qui est bloqué, et depuis combien de jours ? Un blocage ancien est un chantier qu'on n'a pas pu servir." },
    { h: "08:30", titre: "Les échéances à 30 jours", txt: "Relance de la personne, planification de la formation de renouvellement ou prise de rendez-vous médical. Le traitement intervient à ce stade, non à la date d'expiration." },
    { h: "10:00", titre: "Les demandes de congés", txt: "**Demandes** : décidez, en vérifiant le solde dans le dossier de la personne. Un congé accordé la rend indisponible immédiatement." },
    { h: "11:00", titre: "Les formations", txt: "**Formations** : inscrire, suivre le statut, enregistrer le coût, marquer le paiement. Les jours de formation comptent comme UP dans le justificatif." },
    { h: "14:00", titre: "Les coûts", txt: "**Coûts** : restauration par chantier, PSA livrée, leasing, assurance. Ces saisies deviennent la rentabilité chez le statisticien." },
    { h: "15:00", titre: "L'équipement", txt: "**EPI & vêtements** : les articles sous le seuil, et les commandes en cours. Une commande livrée entre en statistique." },
    { h: "16:00", titre: "Les dossiers sensibles", txt: "**Documents médicaux** : consultation limitée aux besoins d'une décision. Chaque ouverture est inscrite au protocole d'accès avec le nom de l'utilisateur." },
  ],

  bereiche: [
    {
      id: "dokumente", titel: "Documents & attestations — le cœur de la fonction",
      bild: "verwaltung__dokumente__voll",
      legende: "Matrice complète : collaborateur en lignes, types de documents en colonnes.",
      sehen: "Trois blocs : **Qui n'est pas planifiable** (les blocages en cours et leur cause), **En cours prochainement ab** (les échéances, du plus urgent au plus lointain), et la matrice **tous les Collaborateur × tous les types de documents**.",
      tun: [
        "Ouvrir le dossier d'une personne en cliquant sur sa ligne.",
        "Déposer un document et saisir sa date d'expiration.",
        "Renouveler un document expiré — le blocage se lève tout seul.",
        "Voir d'un coup d'œil quel type de document manque à qui.",
      ],
      status: [
        ["[chip:rouge]GESPERRT[/chip]", "la personne n'est pas planifiable : un document exigence est expiré."],
        ["[chip:rouge]ABGELAUFEN · X TAGE EN RETARD[/chip]", "le document est périmé depuis X jours."],
        ["[chip:ambre]EN COURS AB · 15 TAGE[/chip]", "l'échéance approche — agissez maintenant."],
        ["🔒", "un document médical : son contenu n'est visible que dans l'écran dédié, avec traçage."],
      ],
      danach: [
        "Un document expiré rend la personne **non planifiable** : la direction des opérations reçoit la notification et ne peut plus l'affecter.",
        "La **Lohn-Freigabe est bloquée** tant que le dossier n'est pas refermé : le salaire attend.",
        "L'alerte part à J-30 puis J-7 — c'est là qu'il faut agir, pas le jour J.",
      ],
      att: "Le blocage répond à une exigence de sécurité et de conformité : un Sicherungsposten ne peut intervenir sans certificat valide.",
    },
    {
      id: "schulungen", titel: "formations — les formations",
      bild: "verwaltung__schulungen__voll",
      legende: "Pendant la période de formation, l'affectation est refusée, avec indication du motif et des dates.",
      sehen: "Le coût total des formations, puis chaque ligne : thème, personnes concernées, période, statut, coût, et l'état du paiement.",
      tun: [
        "**＋ Formation** — inscrire une formation, individuelle ou de groupe (« alle »).",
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
        "Les jours de formation comptent comme **UP** dans le justificatif.",
        "Le coût remonte au statisticien — directement si la formation sert un chantier précis, réparti sinon.",
      ],
    },
    {
      id: "urlaub", titel: "congés — droits, décisions, report",
      bild: "verwaltung__urlaubverw__voll",
      legende: "Un dossier de congés par collaborateur : demande, formulaire, décision.",
      sehen: "Le modèle de demande à mettre à disposition, les droits standard par type de contrat, et la liste des collaborateurs avec leur dossier.",
      tun: [
        "**📤 Vorlage hochladen** — déposer le formulaire que les collaborateurs téléchargeront.",
        "Ouvrir le dossier d'une personne : droit, jours pris, reliquat, historique.",
        "Ajuster un droit à la main quand le contrat le justifie.",
        "Décider une demande.",
      ],
      status: [
        ["**Droit**", "le droit annuel : temps plein 24 jours, temps partiel 12 par défaut — issus du contrat, modifiables."],
        ["**Übertrag**", "le reliquat de l'année précédente. Il **expire le 30.03**, automatiquement, une seule fois, et l'opération est documentée."],
      ],
      danach: [
        "Un congé accordé met à jour le compteur du collaborateur et le rend indisponible à la planification.",
        "La direction des opérations voit l'absence dans son écran **Absences**.",
        "La comptabilité paie applique les règles de rémunération de l'absence.",
      ],
      att: "L'expiration du report au 30 mars est automatique. L'opération est enregistrée au journal avec sa date et son motif.",
    },
    {
      id: "medizinisch", titel: "Documents médicaux — accès tracé",
      bild: "verwaltung__medizinisch",
      legende: "Article 9 RGPD : chaque consultation du contenu est enregistrée.",
      sehen: "Les documents médicaux avec leur type, la personne concernée et la date de validité. En dessous, le **protocole d'accès** : quand, quel document, par qui.",
      tun: [
        "**＋ Télécharger** — déposer un document.",
        "**🔓 Öffnen (protokolliert)** — consulter le contenu ; l'ouverture est inscrite.",
        "Supprimer un document.",
      ],
      danach: [
        "Le contenu **n'apparaît nulle part ailleurs** dans l'application.",
        "Le protocole d'accès est consultable et ne s'efface pas.",
        "La date de validité alimente les échéances de Documents & attestations, sans révéler le contenu.",
      ],
      att: "La consultation d'un document médical est enregistrée avec le nom de l'utilisateur. Elle est réservée aux besoins d'une décision administrative.",
    },
    {
      id: "kosten", titel: "coûts",
      bild: "verwaltung__kosten__voll",
      legende: "restauration par chantier, PSA, formations, leasing et taxes, transmis au statisticien.",
      sehen: "Un bloc **Restauration je Chantier** avec un bouton ＋ par chantier, puis les totaux par nature : taxes et assurances véhicules, leasing, PSA & vêtements, restauration, formations.",
      tun: [
        "**＋ Élément de coût** — saisir une dépense.",
        "Ajouter une restauration directement sur un chantier.",
        "Corriger ou supprimer une ligne.",
      ],
      danach: [
        "Les frais de restauration saisis sur un chantier lui sont affectés **directement**, sans partage.",
        "Les autres postes remontent au statisticien, qui décide de la règle de répartition.",
        "Les véhicules en leasing proviennent du parc auto et ne sont pas ressaisis.",
      ],
    },
    {
      id: "psa", titel: "EPI & vêtements — l'équipement de protection",
      bild: "verwaltung__psakleidung__voll",
      legende: "Stock, seuils minimum et commandes.",
      sehen: "Les articles sous le seuil minimum en tête, puis le stock complet (article, taille, quantité, minimum), puis les commandes avec leur statut et leur montant.",
      tun: [
        "**＋ articles EPI** — ajouter un article et son seuil.",
        "**＋ Commande** — passer une commande.",
        "Marquer une commande comme livrée.",
      ],
      status: [
        ["[chip:rouge]NACHBESTELLEN[/chip]", "sous le seuil minimum."],
        ["[chip:ambre]OFFEN / BESTELLT[/chip]", "commandé, pas encore reçu — pas encore en statistique."],
        ["[chip:vert]GELIEFERT[/chip]", "livré : le coût entre en statistique."],
      ],
      danach: [
        "Le coût d'une livraison remonte comme **EPI & vêtements** chez le statisticien.",
        "Une rupture de PSA est un arrêt de chantier : la liste de à préparer du collaborateur exige les vêtements haute visibilité et les chaussures S3.",
      ],
    },
  ],

  procedures: [
    {
      num: "V1", titre: "Lever un blocage de planification",
      ziel: "Rendre une personne à nouveau planifiable, et débloquer son salaire.",
      voraussetzung: "Une ligne dans **Qui n'est pas planifiable**.",
      etapes: [
        { t: "Ouvrez **Documents & attestations**.", d: "Le bloc du haut nomme la personne et le document en cause.", bild: "verwaltung__dokumente" },
        { t: "Contacter la personne ou engager le renouvellement.", d: "Un Schein expiré se renouvelle par une **Formation**, un examen médical par un rendez-vous." },
        { t: "Déposez le nouveau document avec sa date d'expiration.", d: "La date d'expiration conditionne le réarmement de l'alerte." },
        { t: "Vérifiez que le blocage a disparu.", d: "La personne doit sortir de la liste, et la Lohn-Freigabe se rouvrir." },
      ],
      systemreaktion: [
        "La personne redevient planifiable : la direction des opérations peut l'affecter.",
        "La **Lohn-Freigabe** se débloque : la comptabilité paie peut libérer le salaire.",
        "Une nouvelle alerte est armée pour J-30 et J-7 avant la prochaine échéance.",
      ],
      betroffen: [
        ["direction des opérations", "elle est notifiée et peut de nouveau planifier"],
        ["comptabilité paie", "le verrou de libération de salaire tombe"],
        ["collaborateur", "il redevient affectable"],
      ],
      wichtig: "Un document saisi sans date d'expiration lève le blocage mais ne réarme aucune alerte : l'échéance suivante ne sera pas signalée.",
      ergebnis: "La liste « qui n'est pas planifiable » perd une ligne, et la matrice affiche le document à jour.",
    },
    {
      num: "V2", titre: "Décider une demande de congés",
      ziel: "Répondre en connaissant le solde réel, et laisser l'app propager la décision.",
      voraussetzung: "Un demande de congés en attente.",
      etapes: [
        { t: "Ouvrez **Demandes**.", d: "La demande porte les dates et le document joint s'il y en a un." },
        { t: "Vérifiez le solde dans **Congés**.", d: "Droit annuel, jours pris, reliquat — et le report qui expire au 30.03." },
        { t: "Regardez le plan.", d: "**Planning semaine** en lecture : la personne est-elle déjà engagée sur ces jours ?" },
        { t: "Décidez.", d: "Accordez, ou refusez avec un motif — il part chez le collaborateur, dans sa langue." },
      ],
      systemreaktion: [
        "Un congé accordé met à jour le compteur et rend la personne indisponible.",
        "La direction des opérations la voit dans **Absences** et l'assistant cesse de la proposer.",
        "La comptabilité paie applique les règles de rémunération correspondantes.",
      ],
      betroffen: [
        ["collaborateur", "compteur de congés, notification"],
        ["direction des opérations", "planification, conflits éventuels"],
        ["comptabilité paie", "traitement de l'absence"],
      ],
      wichtig: "Lorsque la personne est déjà planifiée sur la période, la décision reste fondée sur le droit acquis ; la direction des opérations doit être informée afin d'organiser un remplacement. L'application signale le conflit.",
      ergebnis: "La demande passe en [chip:vert]GENEHMIGT[/chip], et le compteur du collaborateur est à jour.",
    },
    {
      num: "V3", titre: "Organiser une formation de renouvellement",
      ziel: "Renouveler une qualification avant qu'elle n'expire.",
      voraussetzung: "Une échéance dans **En cours prochainement ab**.",
      etapes: [
        { t: "Ouvrez **Formations → ＋ Formation**.", d: "Thème, personne(s), période, coût.", bild: "verwaltung__schulungen" },
        { t: "Prévenez la direction des opérations.", d: "Pendant la formation, la personne n'est pas planifiable — l'app le refusera, mais mieux vaut qu'elle le sache avant." },
        { t: "Après la formation, déposez le nouveau Schein.", d: "**Documents & attestations**, avec la nouvelle date d'expiration." },
        { t: "Enregistrez le coût et son paiement.", d: "Le coût remonte au statisticien." },
      ],
      systemreaktion: [
        "Pendant la période, la planification refuse l'affectation avec le motif et les dates.",
        "Les jours comptent comme **UP** dans le justificatif.",
        "Le nouveau document lève le futur blocage et réarme l'alerte.",
      ],
      betroffen: [
        ["direction des opérations", "indisponibilité pendant la formation"],
        ["comptabilité paie", "les jours de formation dans le justificatif"],
        ["statisticien", "coût de la formation, direct ou réparti"],
      ],
      ergebnis: "L'échéance disparaît de la liste et la personne reste planifiable sans interruption.",
    },
    {
      num: "V4", titre: "Saisir un coût qui compte pour un chantier",
      ziel: "Que chaque dépense RH atterrisse au bon endroit dans la rentabilité.",
      voraussetzung: "Une facture, une livraison, une dépense de restauration.",
      etapes: [
        { t: "Ouvrez **Coûts**.", d: "Le bloc **Restauration je Chantier** est en tête, avec un ＋ par chantier.", bild: "verwaltung__kosten" },
        { t: "Choisissez la bonne nature.", d: "restauration, EPI & vêtements, formation, Leasing, Steuern & assurance — ou une catégorie libre." },
        { t: "Rattachez au chantier si c'est direct.", d: "La restauration d'un chantier lui est affectée **directement**, sans partage." },
        { t: "Sinon, laissez global.", d: "Le statisticien décidera de la règle de répartition." },
      ],
      systemreaktion: [
        "Le coût remonte au statisticien avec une proposition d'affectation.",
        "Une dépense directe entre telle quelle dans la rentabilité du chantier.",
      ],
      betroffen: [
        ["statisticien", "coûts du chantier, marge, statut vert/orange/rouge"],
        ["direction générale", "chiffres consolidés"],
      ],
      wichtig: "Les véhicules en leasing proviennent du parc auto et ne doivent pas être ressaisis. Une double saisie fausse la rentabilité de l'ensemble des chantiers.",
      ergebnis: "La ligne apparaît dans le total par nature, et le chantier concerné la porte chez le statisticien.",
    },
  ],

  hintergrund: [
    {
      titre: "Échéance d'un document",
      txt: "L'alerte précède une condition bloquante datée.",
      chaine: [
        { t: "J-30 / J-7", s: "alerte" }, { t: "Relance", s: "ou planifiez la formation" }, { t: "Jour J", s: "planbar = false" },
        { t: "direction des opérations", s: "notifiée, ne peut plus affecter" }, { t: "Lohn-Freigabe", s: "bloquée" },
      ],
      geprueft: ["que l'alerte part avant, pas après", "que le verrou se lève dès le renouvellement"],
    },
    {
      titre: "Décision sur une demande de congés",
      txt: "La décision produit un effet immédiat sur la planification.",
      chaine: [
        { t: "congés accordé" }, { t: "Compteur MA", s: "mis à jour" }, { t: "absences", s: "la personne y apparaît" },
        { t: "Planification", s: "elle n'est plus proposée" }, { t: "salaire", s: "règles d'absence" },
      ],
      geprueft: ["que le conflit avec une affectation existante est signalé", "que le report expire au 30.03, une seule fois, avec trace"],
    },
    {
      titre: "Saisie d'un coût",
      txt: "Chaque coût saisi est transmis au statisticien pour affectation.",
      chaine: [
        { t: "Coût saisi" }, { t: "statisticien", s: "proposition de règle" }, { t: "Direct ou réparti" },
        { t: "Rentabilité", s: "recalculée" }, { t: "Statut", s: "vert / orange / rouge" },
      ],
      geprueft: ["qu'un coût n'est pas saisi deux fois (leasing = parc auto)", "qu'un coût non affecté reste visible, jamais perdu"],
    },
  ],

  zusammen: [
    ["**Direction des opérations**", "les blocages constituent des contraintes de planification. Une formation ou un congé sur une semaine chargée lui est signalé."],
    ["**Comptabilité paie**", "ne peut libérer un salaire tant qu'un dossier est incomplet. La régularisation par l'administration lève la condition."],
    ["**Collaborateur**", "dépose ses certificats depuis son profil ; l'administration les valide et suit leurs échéances."],
    ["**Parc auto**", "fournit la liste des véhicules en leasing, qui n'est pas ressaisie."],
    ["**Statisticien**", "les coûts saisis constituent la part RH de chaque chantier."],
    ["**Gestion du matériel**", "gère le matériel de chantier ; la PSA et les vêtements relèvent de l'administration."],
  ],

  voisins: [
    { ic: "🧭", titre: "direction des opérations", txt: "bénéficiaire des régularisations", href: "einsatzleiter.html" },
    { ic: "💶", titre: "comptabilité paie", txt: "libération conditionnée par les dossiers", href: "lohn.html" },
    { ic: "📊", titre: "statisticien", txt: "exploitation des coûts transmis", href: "statistiker.html" },
    { ic: "👷", titre: "collaborateur", txt: "comment il dépose ses certificats", href: "mitarbeiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Document à J-30 / J-7**", "relancez, ou organisez le renouvellement."],
      ["**demande de congés déposé**", "à décider — vérifiez d'abord le solde."],
      ["**Vorschuss-Antrag**", "à instruire avec la comptabilité paie."],
      ["**Certificat déposé par un Collaborateur**", "à valider et à dater."],
      ["**PSA sous le seuil**", "une commande s'impose."],
      ["**Problème de logement signalé**", "un logement a un souci : chauffage, clés, place."],
    ],
    ausgeloest: [
      ["Un document expire", "la direction des opérations — la personne devient non planifiable"],
      ["Renouvellement d'un document", "la direction des opérations et la comptabilité paie — les verrous tombent"],
      ["Décision favorable sur un congé", "le collaborateur, la direction des opérations, la comptabilité paie"],
      ["Inscription à une formation", "la direction des opérations — indisponibilité sur la période"],
      ["Saisie d'un coût", "le statisticien"],
    ],
  },

  fehler: [
    {
      titre: "« Une personne reste bloquée alors que j'ai déposé le document »",
      erkennen: "Elle est toujours dans « qui n'est pas planifiable ».",
      loesen: "Le document a été déposé **sans date d'expiration**, ou avec une date déjà passée. Ouvrez son dossier et corrigez la date : c'est elle qui pilote le verrou.",
      danach: "Le blocage se lève immédiatement, et une nouvelle alerte est armée pour J-30.",
    },
    {
      titre: "« Le compteur de congés d'un collaborateur a baissé tout seul »",
      erkennen: "Le reliquat a diminué sans qu'aucun congé n'ait été pris.",
      loesen: "Le report de l'année précédente **expire le 30.03**. L'opération est automatique et documentée : cherchez `urlaub uebertrag verfallen` dans le **Historique**, avec sa date.",
      danach: "La trace de l'opération peut être présentée au collaborateur.",
    },
    {
      titre: "« Un coût apparaît deux fois dans la statistique »",
      erkennen: "Le statisticien signale un doublon sur un leasing ou une assurance véhicule.",
      loesen: "Le coût a été saisi à la fois ici et dans les coûts véhicules du parc auto. Les véhicules en leasing proviennent du parc auto : la ligne saisie par l'administration est supprimée.",
      danach: "La répartition sur les chantiers se corrige d'elle-même.",
    },
    {
      titre: "« La comptabilité paie ne peut pas libérer un salaire »",
      erkennen: "Un message dans son écran nomme un collaborateur et un document.",
      loesen: "Le dossier de la personne est incomplet ou expiré. Après dépôt du document et saisie de la date d'expiration, la libération redevient possible.",
      danach: "La comptabilité paie n'a rien d'autre à faire : le verrou tombe de lui-même.",
    },
    {
      titre: "« J'ai ouvert un document médical par curiosité »",
      erkennen: "Le nom de l'utilisateur figure au protocole d'accès.",
      loesen: "Il n'y a rien à corriger : le protocole ne s'efface pas, et c'est son objet. Ouvrez ces documents uniquement pour une décision administrative précise.",
      danach: "Le protocole d'accès reste consultable.",
    },
  ],

  checkliste: {
    morgens: [
      "**Documents & attestations** : qui est bloqué, depuis quand ?",
      "Les échéances à 30 jours : relancer ou planifier.",
      "**Demandes** : décider les congés en attente.",
      "**EPI & vêtements** : un article sous le seuil ?",
    ],
    abends: [
      "Saisir les **Coûts** du jour (restauration, PSA livrée, factures).",
      "Mettre à jour les statuts de formation et leur paiement.",
      "Vérifier les certificats déposés par les collaborateurs.",
      "Contrôler que chaque document déposé porte bien sa date d'expiration.",
    ],
  },

  quickref: [
    ["Voir qui est bloqué", "Documents & attestations", "en tête de l'écran"],
    ["Lever un blocage", "déposer le document **avec sa date**", "sans date, plus aucune alerte"],
    ["Décider un congé", "demandes + solde dans congés", "vérifiez d'abord le reliquat"],
    ["Inscrire une formation", "formations → ＋", "la personne devient non planifiable"],
    ["Consulter un dossier médical", "🔓 Öffnen (protokolliert)", "l'accès est enregistré"],
    ["Saisir une dépense", "coûts → ＋ élément de coût", "direct sur un chantier si possible"],
    ["Commander de la PSA", "EPI & vêtements → ＋ commande", "le coût entre à la livraison"],
    ["Déposer le formulaire de congés", "congés → 📤 Vorlage hochladen", "les collaborateurs le téléchargent"],
  ],

  faq: [
    ["Pourquoi un document expiré bloque-t-il vraiment la planification ?", "Parce qu'un Sicherungsposten sans Schein valide sur une voie n'est pas seulement en infraction : il est en danger, et l'entreprise est responsable. Le verrou protège les deux."],
    ["Puis-je débloquer quelqu'un « pour aujourd'hui seulement » ?", "Non. Le seul moyen est de déposer un document valide. Aucune dérogation ponctuelle n'est prévue."],
    ["Le report de congés expire-t-il vraiment tout seul ?", "Oui, au 30 mars, automatiquement et une seule fois. L'opération est inscrite au journal avec sa date."],
    ["Qui peut voir les documents médicaux ?", "L'administration uniquement, l'accès étant enregistré. Le contenu n'apparaît nulle part ailleurs dans l'application, ni pour la direction, ni pour la direction des opérations."],
    ["Dois-je saisir les leasings de véhicules ?", "Non. Ils proviennent du parc auto et sont utilisés dans les coûts sans ressaisie."],
    ["Une formation de groupe compte-t-elle pour tout le monde ?", "Oui : saisissez-l'avec « alle ». Chaque participant est indisponible sur la période, et le coût se répartit selon la règle du statisticien."],
  ],

  glossar: [
    ["**Schein**", "un certificat de qualification (SiPO, BÜP, SAS…) avec une date de validité."],
    ["**Exigence**", "un document exigé pour pouvoir travailler : sans lui, pas d'affectation."],
    ["**Date d'expiration**", "la date d'expiration d'un document."],
    ["**planbar**", "affectable dans le plan. `planbar = false` = bloqué."],
    ["**Übertrag**", "le report de congés de l'année précédente, périmé au 30.03."],
    ["**UP**", "les jours de formation, comptés comme tels dans le justificatif."],
    ["**PSA**", "l'équipement de protection individuelle."],
  ],

  veux: [
    { q: "**lever un blocage** de planification", ou: "§ 8 · procédure V1" },
    { q: "**décider une demande de congés**", ou: "§ 8 · procédure V2" },
    { q: "**organiser une formation** de renouvellement", ou: "§ 8 · procédure V3" },
    { q: "**saisir un coût** qui compte pour un chantier", ou: "§ 8 · procédure V4" },
    { q: "**comprendre un compteur de congés** qui a baissé", ou: "§ 12 · erreurs fréquentes" },
    { q: "**consulter un dossier médical**", ou: "§ 7 · Documents médicaux" },
    { q: "**commander de la PSA**", ou: "§ 7 · EPI & vêtements" },
    { q: "**débloquer un salaire** en attente", ou: "§ 8 · procédure V1" },
  ],

  quickstart: {
    sous: "Un verrou, un compteur, une matrice : l'essentiel de la fonction tient en trois écrans.",
    intro: "L'écran d'accueil présente les blocages en cours et les échéances à venir.",
    bereiche: [
      ["**Documents & attestations**", "les blocages et les échéances"],
      ["**Formations**", "les formations et leurs coûts"],
      ["**Congés**", "droits, décisions, report au 30.03"],
      ["**Demandes · Absences**", "les demandes et qui manque"],
      ["**Coûts · EPI & vêtements**", "les dépenses et l'équipement"],
      ["**Documents médicaux**", "accès tracé, article 9 RGPD"],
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
      "Valider les certificats déposés par les collaborateurs.",
      "Vérifier que chaque document porte sa date d'expiration.",
    ],
    regeln: [
      "**Pas de document sans date d'expiration.** Sans elle, plus aucune alerte.",
      "**Un blocage ne se contourne pas** — il se lève par un document valide.",
      "**Vérifiez le solde avant d'accorder un congé.**",
      "**Ne ressaisissez pas les leasings** : ils viennent du parc auto.",
      "La consultation d'un dossier médical est enregistrée au protocole d'accès.",
    ],
    wenn: [
      ["Une personne reste bloquée", "le document déposé n'a pas de date valide"],
      ["Un compteur de congés a baissé", "report périmé au 30.03 — voir l'historique"],
      ["Un coût compte double", "leasing saisi ici et au parc auto"],
      ["La paie est bloquée", "un dossier est incomplet : refermez-le"],
      ["Un chantier manque de PSA", "commandez, et prévenez la direction des opérations"],
    ],
  },
};
