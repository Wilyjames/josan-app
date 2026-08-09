export default {
  id: "material",
  rolle: "material",
  ic: "📦",
  titel: "Gestion du matériel",
  farbe: "#6E7B33",
  mission: "Sortie, suivi et récupération du matériel planifié par la direction des opérations, avec traçabilité par QR.",
  intro: "La direction des opérations détermine le matériel nécessaire par jour et par chantier. La gestion du matériel assure la disponibilité, la sortie, le suivi et la validation des retours. L'exactitude du stock dépend de l'enregistrement systématique des mouvements par scan.",

  darf: [
    "Reprendre le matériel planifié par la direction des opérations et lui donner ses **statuts**.",
    "Gérer les sorties, les remises à un collaborateur, et les **QR par unité**.",
    "Valider les retours — **la photo est obligatoire**, et l'app refuse le double retour.",
    "Tenir le **Stock** et le **radar** de stock bas.",
    "Consulter le **Historique** du matériel par jour, semaine ou mois.",
    "Modifier, dans le tableau de planification, **ce qui concerne le matériel** — et seulement cela.",
  ],
  darfNicht: [
    "Modifier une mission, un horaire ou une équipe : le reste du plan est accessible en lecture seule.",
    "Décider quel matériel est nécessaire — c'est la direction des opérations, dans la case de chantier.",
    "Voir les coûts salariaux, les dossiers du personnel ou la rentabilité.",
    "Sortir une pièce sans trace : chaque mouvement est un scan ou une saisie datée.",
  ],
  rolleNote: "La planification du matériel relève de la direction des opérations, son exécution de la gestion du matériel. Aucune sortie ni aucun retour n'est enregistré sans validation de ce profil.",

  cockpit: {
    bild: "material__material",
    legende: "Écran **Matériel → Semaine (modifier)** : positions de la semaine, par jour.",
    txt: "L'écran comporte cinq vues : semaine à traiter, historique, stock et seuils, suivi QR, analyse. Le traitement quotidien s'effectue depuis la première.",
    reperes: [
      { x: 20, y: 8, titre: "La semaine", txt: "tout l'écran porte sur la semaine sélectionnée." },
      { x: 30, y: 15, titre: "Les cinq faces", txt: "semaine (modifier), historique, stock & radar, suivi QR, emplacement & analyse." },
      { x: 20, y: 24, titre: "Les positions de la semaine", txt: "matériel planifié par la direction des opérations ; le compteur indique le nombre de positions." },
      { x: 30, y: 34, titre: "Bloc chantier", txt: "jours de chantier concernés, une ligne par article et par jour." },
      { x: 60, y: 48, titre: "Colonne statut", txt: "de `Dépense geplant` à `retour au dépôt`." },
    ],
    apres: [
      "Nombre de positions de la semaine et de positions en `Dépense geplant`.",
      "Retours en attente de validation.",
      "Articles sous le seuil minimum.",
      "Articles en état **en retard**.",
    ],
  },

  navigation: [
    {
      grp: "Domaine", vues: [
        { label: "matériel", txt: "la semaine à traiter, l'historique, le stock & Radar, le suivi QR et l'analyse." },
        { label: "matériel QR", txt: "le suivi temps réel : scanner, vue d'ensemble, contrôles, propositions, rapport, journal, articles." },
        { label: "messages", txt: "messages du thème **Matériel**." },
      ],
    },
    {
      grp: "Éléments communs", vues: [
        { label: "planning semaine", txt: "en lecture seule, à l'exception de la mosaïque matériel." },
        { label: "vue des semaines · bilan semaine · mois & statistique", txt: "charge, semaines et données mensuelles." },
        { label: "boîte chantiers", txt: "le dossier d'un chantier, matériel compris." },
        { label: "centre de données", txt: "pièces classées du domaine." },
        { label: "Mes tâches · Mon compte · Showroom", txt: "tâches, informations personnelles, fil de l'exploitation." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:00", titre: "Voir ce qui sort aujourd'hui", txt: "**Matériel → Semaine (modifier)**. Les positions du jour sont en tête : quel chantier, quelle pièce, quelle quantité." },
    { h: "07:30", titre: "Préparer et sortir", txt: "Scannez chaque unité à la sortie. Le statut passe de `Dépense geplant` à `chez le collaborateur` ou `sur le chantier`, et la personne devient responsable." },
    { h: "10:00", titre: "Valider les retours", txt: "**Matériel QR → ✅ Contrôle**. Chaque retour arrive avec sa photo. Validez, ou refusez avec une raison." },
    { h: "12:00", titre: "Le radar", txt: "**Stock & Radar** : les articles sous le seuil minimum. Une commande passée à temps évite un chantier arrêté." },
    { h: "14:00", titre: "Traquer ce qui traîne", txt: "**Übersicht** filtrée sur `en retard` : ce qui est dehors depuis trop longtemps. Relancez le dernier détenteur." },
    { h: "16:00", titre: "Les propositions de l'app", txt: "**🤖 Suggestions** : ce que l'app a repéré seule (une pièce restée sur un chantier terminé, un mouvement incohérent)." },
    { h: "Vendredi", titre: "Le rapport", txt: "**📋 Rapport** jour / semaine / mois, et le **🕓 Journal** pour retracer un mouvement contesté." },
  ],

  bereiche: [
    {
      id: "woche", titel: "semaine (modifier) — la mosaïque du matériel",
      bild: "material__material__voll",
      legende: "Matériel demandé par la direction des opérations, jour par jour. Les statuts se saisissent dans cette vue.",
      sehen: "Le nombre de positions de la semaine, puis un bloc par chantier avec ses jours de chantier. Chaque ligne : le jour, la date, le matériel, la quantité, le **statut** et le **standort**.",
      tun: [
        "Poser ou changer le statut d'une position.",
        "Préciser l'emplacement (`Entrepôt Regal A1`, `Chantier Gleis 1`, `LKW`…).",
        "Ajuster la quantité réellement sortie.",
        "Supprimer une position devenue sans objet (chantier annulé).",
      ],
      status: [
        ["[chip:bleu]dépense geplant[/chip]", "la direction des opérations l'a demandé, rien n'est sorti."],
        ["[chip:ambre]dépense in contrôle[/chip]", "la sortie est en cours de contrôle."],
        ["[chip:lilas]sur le chantier · chez le collaborateur[/chip]", "la piècet est dehors, quelqu'un en est responsable."],
        ["[chip:ambre]retour in contrôle[/chip]", "un retour est déclaré et attend validation."],
        ["[chip:vert]retour au dépôt[/chip]", "le retour est validé, le stock est à jour."],
        ["[chip:rouge]pas au stock · défectueux[/chip]", "la pièce n'est pas disponible, ou hors d'usage."],
        ["[chip:gris]storniert · umgebucht[/chip]", "la position est annulée ou déplacée."],
      ],
      danach: [
        "Le statut est immédiatement visible par la direction des opérations dans son écran **Matériel QR**.",
        "Une pièce `pas au stock` sur une position planifiée est un signal fort : le chantier partira sans.",
        "Une pièce consommée, perdue ou non rendue devient un **coût** chez le statisticien ; une pièce seulement déplacée ne l'est pas.",
      ],
    },
    {
      id: "qr", titel: "matériel QR — le suivi temps réel",
      bild: "material__matverfolgung__voll",
      legende: "Chaque ligne indique l'article, la quantité, la localisation, le chantier, le détenteur et la date du dernier mouvement.",
      sehen: "Sept onglets : **📷 Numériser**, **📊 Übersicht**, **✅ Contrôle**, **🤖 Suggestions**, **📋 Rapport**, **🕓 Journal**, **📦 Articles**. Les compteurs en tête : articles dehors, chantiers concernés, quantité, en retard.",
      tun: [
        "**Scanner** une unité à la sortie ou au retour.",
        "**Filtrer** la vue d'ensemble par statut.",
        "**Valider** les retours en attente, photo à l'appui.",
        "Reprendre les **propositions** de l'app.",
        "Consulter le **journal** pour retracer un mouvement précis.",
      ],
      danach: [
        "La vue d'ensemble mélange deux sources : les **mouvements QR** et la **mosaïque du plan**. Une ligne `Planning (mosaïque)` n'a pas encore été scannée.",
        "Une validation de retour met le stock à jour, et pas avant.",
      ],
      att: "Un second retour de la même unité est refusé. Lorsqu'un collaborateur signale un retour sans effet sur le compteur, la ligne est en `Retour in Contrôle` et attend validation.",
    },
    {
      id: "bestand", titel: "stock & Radar — ne jamais tomber à sec",
      bild: "material__material",
      legende: "Seuil minimum par article et signalement en cas de franchissement.",
      sehen: "L'inventaire complet avec, pour chaque article, le stock disponible et le seuil minimum. Le radar met en avant tout ce qui est sous le seuil.",
      tun: [
        "Régler le seuil minimum d'un article.",
        "Repérer ce qu'il faut commander.",
        "Voir l'écart entre le stock théorique et ce qui est dehors.",
      ],
      danach: [
        "Un article sous le seuil apparaît également dans les **Propositions du système** et devient une tâche datée après reprise.",
      ],
    },
    {
      id: "verlauf", titel: "historique — jour, semaine, mois",
      bild: "material__material",
      legende: "Mouvements agrégés par période, par chantier et par article.",
      sehen: "Les mouvements agrégés par période, par chantier et par article.",
      tun: [
        "Choisir la période.",
        "Repérer un chantier qui consomme anormalement.",
        "Préparer un point avec la direction des opérations.",
      ],
    },
  ],

  procedures: [
    {
      num: "T1", titre: "Sortir le matériel d'un chantier",
      ziel: "Que la bonne pièce parte sur le bon chantier, avec un responsable identifié.",
      voraussetzung: "Une position en [chip:bleu]dépense geplant[/chip], posée par la direction des opérations.",
      etapes: [
        { t: "Ouvrez **Matériel → Semaine (modifier)** sur la semaine concernée.", d: "Les positions sont groupées par chantier et par jour.", bild: "material__material" },
        { t: "Vérifiez la disponibilité.", d: "Si l'article n'est pas au stock, posez `pas au stock` : la direction des opérations doit le savoir **avant** le départ." },
        { t: "Scannez chaque unité à la sortie.", d: "**Matériel QR → 📷 Numériser**. Le scan attache l'unité à la personne ou au chantier." },
        { t: "Posez le statut et l'emplacement.", d: "`chez le collaborateur` avec son nom, ou `sur le chantier` avec le lieu précis." },
      ],
      systemreaktion: [
        "Le collaborateur est notifié : il en est responsable.",
        "La piècet apparaît dans son onglet **Matériel**, section « Encore chez moi ».",
        "La direction des opérations voit le statut dans son écran matériel QR.",
      ],
      betroffen: [
        ["collaborateur", "responsabilité, compteur « Pièces chez vous »"],
        ["direction des opérations", "l'état réel du matériel de son chantier"],
        ["statistique", "seulement si la piècet est consommée, pas si elle est déplacée"],
      ],
      wichtig: "Une sortie non scannée n'a pas de détenteur enregistré : aucune relance n'est possible et l'écart de stock reste inexpliqué.",
      ergebnis: "La position passe de `Dépense geplant` à `chez le collaborateur` / `sur le chantier`, et le compteur « articles à l'extérieur » monte.",
    },
    {
      num: "T2", titre: "Valider un retour",
      ziel: "Remettre le stock à jour, sur preuve.",
      voraussetzung: "Un retour déclaré par un collaborateur, en [chip:ambre]retour in contrôle[/chip].",
      etapes: [
        { t: "Ouvrez **Matériel QR → ✅ Contrôle**.", d: "Les retours en attente, chacun avec sa **photo obligatoire**.", bild: "material__matverfolgung" },
        { t: "Regardez la photo et l'état.", d: "Une pièce rendue cassée n'est pas une pièce rendue : posez `defekt`." },
        { t: "Validez — ou refusez avec une raison.", d: "Un refus renvoie la pièce chez le collaborateur, qui reste responsable." },
      ],
      systemreaktion: [
        "Le stock est mis à jour après validation.",
        "Le collaborateur voit la pièce passer en `rapporté`, et son compteur descend.",
        "L'app refuse tout second retour de la même unité.",
      ],
      betroffen: [
        ["collaborateur", "compteur, notification"],
        ["stock", "stock disponible et radar"],
        ["statistique", "une pièce jamais rendue devient un coût"],
      ],
      ergebnis: "La ligne passe en [chip:vert]retour au dépôt[/chip] et le compteur « articles à l'extérieur » descend.",
    },
    {
      num: "T3", titre: "Récupérer ce qui traîne",
      ziel: "Vider la colonne **en retard** avant qu'une pièce ne devienne une perte.",
      voraussetzung: "Des positions marquées en retard dans la vue d'ensemble.",
      etapes: [
        { t: "Ouvrez **Matériel QR → 📊 Übersicht** et filtrez sur les retards.", d: "Le dernier détenteur et la date du dernier mouvement sont affichés." },
        { t: "Relancez.", d: "L'app émet déjà « retour échu » dès qu'un chantier terminé laisse du matériel dehors. Un message direct accélère." },
        { t: "Si la piècet est perdue, posez le statut.", d: "`pas au stock` ou `defekt` selon le cas — avec une note." },
      ],
      systemreaktion: [
        "La relance « retour échu » est adressée au dernier détenteur et à la gestion du matériel.",
        "Une pièce non rendue devient un coût affecté au chantier chez le statisticien.",
      ],
      betroffen: [
        ["collaborateur", "relance, et note de fiabilité si cela se répète"],
        ["statisticien", "coût de matériel perdu"],
        ["direction des opérations", "le chantier suivant ne pourra pas compter dessus"],
      ],
      wichtig: "Un article déplacé n'est pas un article consommé. La recherche de localisation précède tout passage en perte.",
      ergebnis: "La colonne « EN RETARD » revient à zéro, ou chaque ligne restante porte une explication.",
    },
    {
      num: "T4", titre: "Éviter la rupture de stock",
      ziel: "Qu'aucun chantier ne parte sans son matériel de sécurité.",
      voraussetzung: "Le radar signale un article sous le seuil.",
      etapes: [
        { t: "Ouvrez **Stock & Radar**.", d: "Les articles sous le seuil sont en tête." },
        { t: "Comparez au planifié de la semaine.", d: "Un seuil franchi n'est grave que si des positions sont prévues." },
        { t: "Commandez, et reprenez la tâche.", d: "**＋ Übernehmen** depuis les propositions du système pour suivre la commande avec une échéance." },
      ],
      systemreaktion: [
        "L'alerte reste tant que le stock est sous le seuil.",
        "La tâche reprise apparaît au calendrier.",
      ],
      betroffen: [
        ["direction des opérations", "elle doit savoir si un chantier partira sans"],
        ["administration", "pour la PSA et les vêtements, c'est elle qui commande"],
      ],
      ergebnis: "Le radar est vide, ou chaque alerte a une commande datée en face.",
    },
  ],

  hintergrund: [
    {
      titre: "Sortie d'une pièce",
      txt: "Le scan de sortie enregistre le détenteur de l'article.",
      chaine: [
        { t: "Sortie scannée" }, { t: "collaborateur", s: "notifié, responsable" }, { t: "stock", s: "diminué" },
        { t: "direction des opérations", s: "voit l'état réel" }, { t: "retour échu", s: "armée pour la fin du chantier" },
      ],
      geprueft: ["que chaque unité a un détenteur", "qu'un chantier terminé avec du matériel dehors déclenche la relance"],
    },
    {
      titre: "Validation d'un retour",
      txt: "Le stock est mis à jour à la validation, non à la déclaration.",
      chaine: [
        { t: "Retour déclaré", s: "photo obligatoire" }, { t: "Contrôle" }, { t: "stock", s: "mis à jour" },
        { t: "Compteur MA", s: "descend" }, { t: "Radar", s: "recalculé" },
      ],
      geprueft: ["que la photo accompagne le retour", "qu'une unité ne peut pas être rendue deux fois"],
    },
    {
      titre: "Annulation d'une mission",
      txt: "Le matériel réservé pour ce jour devient sans objet.",
      chaine: [
        { t: "mission storniert" }, { t: "Positions du jour", s: "sans objet" }, { t: "Écran de la gestion du matériel", s: "les signale" },
        { t: "Décision", s: "annuler ou reporter" },
      ],
      geprueft: ["que le matériel réservé pour un jour annulé est remonté"],
    },
  ],

  zusammen: [
    ["**Direction des opérations**", "planifie le matériel par jour. La sortie, le suivi et la récupération relèvent de la gestion du matériel, qui ne modifie que la partie matériel du tableau."],
    ["**Collaborateur**", "réception, responsabilité et restitution avec photographie ; la validation relève de la gestion du matériel."],
    ["**Administration**", "la PSA et les vêtements relèvent de l'administration ; les seuils se lisent de la même manière."],
    ["**Statisticien**", "le matériel consommé, perdu ou non rendu devient un coût de chantier ; le matériel seulement déplacé, non."],
  ],

  voisins: [
    { ic: "🧭", titre: "direction des opérations", txt: "planification du matériel", href: "einsatzleiter.html" },
    { ic: "👷", titre: "collaborateur", txt: "comment il rend une pièce", href: "mitarbeiter.html" },
    { ic: "🗂️", titre: "administration", txt: "qui gère la PSA et les vêtements", href: "verwaltung.html" },
  ],

  notifs: {
    empfangen: [
      ["**Matériel geplant**", "la direction des opérations a planifié du matériel ; les positions apparaissent dans la semaine."],
      ["**Retour déclaré**", "une piècet attend validation, photographie à l'appui."],
      ["**Retour échu**", "un chantier est fini et du matériel est encore dehors."],
      ["**Stock sous le seuil**", "le radar a franchi le minimum."],
      ["**Mission annulée avec matériel réservé**", "les positions du jour n'ont plus d'objet."],
    ],
    ausgeloest: [
      ["Sortie d'une pièce", "le collaborateur — il en devient responsable"],
      ["Validation d'un retour", "le collaborateur — son compteur descend"],
      ["Refus d'un retour", "le collaborateur — il reste responsable"],
      ["Passage en `pas au stock`", "la direction des opérations — le chantier partira sans"],
    ],
  },

  fehler: [
    {
      titre: "« Le stock ne correspond pas à la réalité »",
      erkennen: "Un article est physiquement au dépôt mais compté comme dehors, ou l'inverse.",
      loesen: "Une sortie ou un retour a été effectué sans scan. Le **🕓 Journal** indique le dernier mouvement enregistré. La correction s'effectue par un mouvement daté, non par une modification directe du stock.",
      danach: "Le journal garde les deux mouvements : la correction est traçable et explicable.",
    },
    {
      titre: "« Un collaborateur dit avoir rendu, le compteur ne bouge pas »",
      erkennen: "La piècet est toujours dans « Encore chez moi » côté collaborateur.",
      loesen: "La ligne est en `Retour in Contrôle` et attend validation. Ouvrir **✅ Contrôle**.",
      danach: "Une fois validée, la pièce passe en `retour au dépôt` des deux côtés.",
    },
    {
      titre: "« Une position reste en dépense geplant après le chantier »",
      erkennen: "Le chantier est terminé, la position n'a jamais changé de statut.",
      loesen: "Soit la pièce n'est jamais sortie (posez `storniert` ou `pas au stock`), soit elle est sortie sans scan (retracez dans le journal). Une ligne laissée en l'état fausse le planifié du chantier suivant.",
      danach: "Le statut posé, la mosaïque de la direction des opérations redevient exacte.",
    },
    {
      titre: "« Le radar sonne pour un article dont je n'ai pas besoin »",
      erkennen: "Une alerte de stock bas sur un article jamais planifié.",
      loesen: "Le seuil minimum est trop haut pour cet article. Ajustez-le dans **Stock & Radar** — le radar est un outil, pas un dogme.",
      danach: "L'alerte disparaît et les vraies ruptures redeviennent visibles.",
    },
  ],

  checkliste: {
    morgens: [
      "**Semaine (modifier)** : les positions du jour, prêtes à sortir.",
      "Vérifier la disponibilité de chaque article planifié.",
      "**✅ Contrôle** : valider les retours de la veille.",
      "**Stock & Radar** : un article sous le seuil ?",
    ],
    abends: [
      "Aucune position du jour ne doit rester en `Dépense geplant`.",
      "Filtrer la vue d'ensemble sur **en retard** et relancer.",
      "Reprendre les **🤖 Suggestions** utiles.",
      "Vérifier le journal si un compte ne tombe pas juste.",
    ],
  },

  quickref: [
    ["Voir ce qui sort aujourd'hui", "matériel → semaine (modifier)", "groupé par chantier et par jour"],
    ["Sortir une pièce", "matériel QR → 📷 numériser", "sans scan, pas de responsable"],
    ["Valider un retour", "matériel QR → ✅ contrôle", "la photo fait la preuve"],
    ["Refuser un retour", "avec une raison", "la pièce reste chez le collaborateur"],
    ["Trouver une pièce", "📊 Übersicht + filtre statut", "où, chez qui, depuis quand"],
    ["Retracer un mouvement", "🕓 Journal", "la source de toute correction"],
    ["Signaler une rupture", "statut `pas au stock`", "la direction des opérations doit le savoir avant le départ"],
    ["Régler un seuil", "stock & Radar", "un radar trop sensible ne sert à rien"],
  ],

  faq: [
    ["Pourquoi le stock ne bouge-t-il pas dès que le collaborateur déclare un retour ?", "Une déclaration ne constitue pas un contrôle. La photographie permet d'apprécier l'état de la pièce ; sans validation, une piècet endommagée serait réintégrée au stock."],
    ["Une piècet est sur un chantier depuis trois semaines. C'est un problème ?", "Pas forcément : du matériel peut rester sur un chantier long. Le marqueur **en retard** se déclenche quand la mission est finie et que la piècet est encore dehors — là, oui."],
    ["Une pièce perdue, c'est un coût pour qui ?", "Pour le chantier sur lequel elle était. Le statisticien le compte comme matériel consommé. Une pièce seulement déplacée d'un chantier à l'autre n'est pas un coût."],
    ["Puis-je modifier le plan si la direction des opérations a demandé le mauvais matériel ?", "Seule la partie matériel est modifiable depuis ce profil. Le besoin réel du chantier relève de la direction des opérations."],
    ["Deux personnes ont scanné la même unité au retour.", "L'app refuse le second : une unité ne peut pas être rendue deux fois. Ce contrôle empêche une augmentation non justifiée du stock."],
  ],

  glossar: [
    ["**Stock**", "le stock disponible au dépôt."],
    ["**Radar**", "l'alerte de stock bas, réglée par un seuil minimum."],
    ["**Dépense**", "la sortie d'une pièce."],
    ["**Retour**", "le retour d'une pièce."],
    ["**en retard**", "en retard : dehors alors que le chantier est fini."],
    ["**Planning (mosaïque)**", "une ligne qui vient de la planification, pas encore d'un scan."],
  ],

  veux: [
    { q: "**sortir le matériel** d'un chantier", ou: "§ 8 · procédure T1" },
    { q: "**valider un retour**", ou: "§ 8 · procédure T2" },
    { q: "**récupérer ce qui traîne**", ou: "§ 8 · procédure T3" },
    { q: "**éviter une rupture de stock**", ou: "§ 8 · procédure T4" },
    { q: "**retrouver une pièce**", ou: "§ 7 · matériel QR" },
    { q: "**comprendre un écart de stock**", ou: "§ 12 · erreurs fréquentes" },
    { q: "**signaler qu'un article manque**", ou: "§ 7 · semaine (modifier)" },
  ],

  quickstart: {
    sous: "Trois gestes : sortir avec un scan, valider avec une photo, récupérer avant que ça ne se perde.",
    intro: "Le profil exécute la planification établie par la direction des opérations. Aucune sortie ni aucun retour n'est enregistré sans validation.",
    bereiche: [
      ["**Semaine (modifier)**", "les positions de la semaine, par chantier et par jour"],
      ["**Matériel QR → Numériser**", "sortir et rendre"],
      ["**✅ Contrôle**", "les retours à valider, photo à l'appui"],
      ["**Stock & Radar**", "les seuils et les ruptures"],
      ["**📊 Übersicht**", "où est chaque pièce, chez qui, depuis quand"],
      ["**🕓 Journal**", "retracer un mouvement contesté"],
    ],
    morgens: [
      "Regarder les positions du jour.",
      "Vérifier la disponibilité de chaque article planifié.",
      "Valider les retours de la veille.",
      "Contrôler le radar de stock bas.",
    ],
    endeTitel: "Avant de fermer le dépôt",
    ende: [
      "Aucune position du jour en `Dépense geplant`.",
      "Filtrer sur **en retard** et relancer les détenteurs.",
      "Reprendre les propositions de l'app.",
      "Vérifier le journal si un compte ne tombe pas juste.",
    ],
    regeln: [
      "**Pas de sortie sans scan.** Sans détenteur, une pièce se perd sans coupable.",
      "**Pas de retour sans photo.** La photographie permet la validation sans contact supplémentaire.",
      "**Le stock suit la validation**, pas la déclaration.",
      "**Déplacé ≠ consommé.** Ne passez pas en perte ce qui est juste ailleurs.",
      "**Corrigez par un mouvement daté**, jamais en silence.",
    ],
    wenn: [
      ["Le stock est faux", "un mouvement s'est fait sans scan — voir le Journal"],
      ["Le compteur d'un MA ne descend pas", "le retour attend validation"],
      ["Une position reste « geplant »", "posez le statut réel : sortie sans scan, ou annulée"],
      ["Le radar sonne pour rien", "le seuil est trop haut : ajustez-le"],
      ["Une pièce manque pour demain", "posez `pas au stock` et prévenez la direction des opérations"],
    ],
  },
};
