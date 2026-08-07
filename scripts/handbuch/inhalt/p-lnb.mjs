export default {
  id: "lnb",
  rolle: "lnb",
  ic: "✅",
  titel: "LN-Management",
  claim: "Vérifier. Rattacher. Sécuriser la facture.",
  mission: "Un objectif, un seul : que chaque Baustelle ait son Leistungsnachweis et sa Rechnung. Sans quoi le travail a été fait pour rien.",
  intro: "Vous tenez le point de passage entre le travail réalisé et l'argent facturé. Une Schicht peut être planifiée, confirmée, exécutée et payée au salarié : si son Leistungsnachweis n'est pas accepté, elle n'est pas facturable. Votre écran est construit autour de ce manque — il vous montre d'abord ce qui n'existe pas encore.",

  darf: [
    "Contrôler chaque LN déposé : **accepter** ou **refuser avec un motif**.",
    "Travailler à 100 % sur tous les chantiers **sans LN** : tous les outils sont là.",
    "**Réaffecter** un LN juste mais mal rattaché, au bon chantier.",
    "Appliquer un **Leistungszeitraum** : un LN sur toutes les Schichten d'une période.",
    "Approuver le rapprochement automatique des **Rechnungen** issues du Rechnungsausgang.",
    "Contacter l'**Ansprechpartner** du chantier — nom, téléphone, e-mail.",
    "Réclamer un LN au Sakra, ou à toute l'équipe s'il n'y en a pas.",
    "Recevoir et traiter les **Tankbelege** : classer, rattacher, supprimer.",
    "Animer le **canal Sakra** avec la direction.",
  ],
  darfNicht: [
    "Planifier ou modifier une Schicht — vous lisez le plan, vous posez des Klärungen à l'Einsatzleitung.",
    "Décider si une Schicht a été réalisée : c'est la **Durchführung** de l'Einsatzleitung.",
    "Fixer un montant de facture ou décider d'un prix.",
    "Toucher aux salaires ou aux coûts de personnel.",
    "Escalader vous-même au-delà du 2ᵉ refus : l'app saisit le Teamleiter automatiquement.",
  ],
  rolleNote: "Retenez la règle qui surprend le plus : **c'est à l'acceptation que la coche LN se pose**, jamais au dépôt. Un LN déposé mais non contrôlé laisse le chantier « ohne LN », et l'avertissement continue de sonner chez le Mitarbeiter.",

  cockpit: {
    bild: "lnb__ln",
    legende: "L'écran **Leistungsnachweise** — il commence par ce qui manque.",
    txt: "Votre écran s'ouvre sur les manques, pas sur les réussites. Deux bandeaux rouges d'abord : les Schichten sans LN de la semaine, puis celles des autres semaines — parce qu'un chantier oublié continue d'avertir le Mitarbeiter longtemps après.",
    reperes: [
      { x: 45, y: 12, titre: "Ce qui manque cette semaine", txt: "les Schichten sans Leistungsnachweis. Tant que ce n'est pas traité, le Mitarbeiter (Sakra / BÜP) voit l'avertissement." },
      { x: 45, y: 22, titre: "Ce qui manque ailleurs", txt: "les autres semaines : une semaine complète ne veut pas dire que le passé est en ordre." },
      { x: 25, y: 34, titre: "Les quatre compteurs", txt: "ohne LN · ohne RE · zu prüfen · komplett (LN & RE). La quatrième est votre objectif." },
      { x: 40, y: 42, titre: "Les onglets", txt: "Ohne LN (Zeitraum) · Nach Tag · Präsenz · Rechnungen · Tankbelege · Sakra-Kanal · Sakra-Qualität · Dateien · Verlauf · Klassisch." },
      { x: 88, y: 42, titre: "Fehlende anmahnen", txt: "réclamer d'un coup tous les LN manquants — la relance est traçable et ne crée pas de doublon." },
      { x: 45, y: 78, titre: "Une Baustellenbox", txt: "un LN **par boîte de chantier**, sur son Leistungszeitraum. L'app propose la période, vous l'acceptez ou l'ajustez." },
    ],
    apres: [
      "Combien de Schichten sont sans LN, cette semaine et ailleurs ?",
      "Combien de LN attendent votre contrôle (« zu prüfen ») ?",
      "Y a-t-il une Rechnung détectée qui attend votre approbation ?",
      "Un LN a-t-il été refusé deux fois — donc escaladé ?",
    ],
  },

  navigation: [
    {
      grp: "Votre métier", vues: [
        { label: "Leistungsnachweise", txt: "l'écran unique de votre fonction, avec ses dix onglets : les manques, les contrôles, les factures, les Belege, le canal Sakra et le Verlauf." },
        { label: "Speicher", txt: "la gestion des fichiers reçus. Libérer les fichiers ne supprime jamais les statuts ni les preuves de contrôle." },
        { label: "Mitteilungen", txt: "vos échanges — seul le thème **LN** vous est adressé." },
      ],
    },
    {
      grp: "Socle commun", vues: [
        { label: "Wochenplan · Wochen-Übersicht · Wochenbilanz", txt: "le plan en lecture : quelle Schicht, quel jour, quelle équipe, quel Sakra." },
        { label: "Baustellen-Postfach", txt: "le dossier complet d'un chantier — votre meilleur outil pour comprendre un cas." },
        { label: "Monat & Statistik", txt: "le contexte du mois." },
        { label: "Datencenter", txt: "vos pièces classées : Leistungsnachweise, Rechnungen, Tankbelege." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "vos tâches, vos informations, le fil de la Disposition." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Contrôler ce qui est arrivé", txt: "Onglet **Zu prüfen** : les LN déposés depuis hier. Acceptez, ou refusez avec un motif précis — il partira dans la langue du Sakra." },
    { h: "09:00", titre: "Attaquer les manques de la semaine", txt: "Onglet **Ohne LN (Zeitraum)**. Chaque Baustellenbox propose son Leistungszeitraum : acceptez la proposition, ajustez-la, ou rattachez à la main." },
    { h: "10:30", titre: "Réclamer", txt: "**⏰ Fehlende anmahnen** pour les Schichten sans LN. Pour les cas anciens, contactez directement le Sakra, ou l'Ansprechpartner du client si le document est de son côté." },
    { h: "13:00", titre: "Les factures", txt: "Onglet **Rechnungen** : les factures détectées automatiquement dans le Rechnungsausgang attendent votre approbation. Les cas 1 pour 1 passent vite ; les Sammelrechnungen et les Storno demandent une décision." },
    { h: "15:00", titre: "Les Tankbelege", txt: "Onglet **Tankbelege** : ceux qui vous arrivent avec un dossier de chantier. Vérifiez qu'ils ne sont pas déjà traités côté Kraftstoff avant de les porter." },
    { h: "16:00", titre: "Poser vos questions", txt: "Une Klärung à l'Einsatzleitung quand un LN ne colle pas au plan — un effectif différent, une date qui ne correspond pas. Elle répond sur son écran Durchführung." },
    { h: "Vendredi", titre: "Le compte à zéro", txt: "L'objectif de la semaine : **0 ohne LN**, **0 ohne RE**. Ce qui reste doit avoir un nom, une raison et une date de relance." },
  ],

  bereiche: [
    {
      id: "ohne-ln", titel: "Ohne LN (Zeitraum) — les chantiers sans preuve",
      bild: "lnb__ln__voll",
      legende: "Un LN par boîte de chantier, sur sa période de prestation — comme une facture.",
      sehen: "Chaque **Baustellenbox** sans LN : la période, le chantier, le statut de la demande, la source, l'horaire, le client, l'A-Nummer, le Sakra avec son téléphone, l'**Ansprechpartner** du client, et les jours de la période avec leur état.",
      tun: [
        "**✓ Vorschlag akzeptieren** — accepter la période proposée par l'app.",
        "**Manuell zuordnen** — choisir la période à la main.",
        "**Zeitraum auf alle Baustellen** — appliquer un Leistungszeitraum à tous les chantiers de la période.",
        "**Nach A-Nummer** — rattacher par numéro de commande.",
        "**LN selbst hochladen** — déposer le document vous-même quand il vous arrive par un autre canal.",
        "**LN anfordern** — le réclamer au Sakra.",
        "**Aus Datencenter zuordnen** — retrouver une pièce déjà déposée et la rattacher.",
      ],
      status: [
        ["[chip:ambre]EINGEREICHT[/chip]", "un LN est arrivé, il attend votre contrôle."],
        ["[chip:bleu]ANGEFORDERT[/chip]", "vous l'avez réclamé, il n'est pas encore là."],
        ["[chip:rouge]OHNE LN[/chip]", "rien n'est arrivé et rien n'a été réclamé."],
        ["[chip:rouge]OHNE RE[/chip]", "aucune facture rattachée à ce chantier."],
        ["**QUELLE: 👷 Mitarbeiter**", "le document vient du Sakra ; **LN-Management** signifie que vous l'avez déposé."],
      ],
      danach: [
        "**À l'acceptation**, la coche LN se pose sur **toutes les Schichten de la période** d'un coup.",
        "L'avertissement disparaît de l'écran du Mitarbeiter concerné.",
        "Le chantier devient facturable : ses heures rejoignent les Erlöse chez le Statistiker.",
        "La pièce est classée au Datencenter avec le nom de celui qui l'a rattachée et la date.",
      ],
      att: "Un chantier sans Sakra n'a pas de responsable désigné : la demande part alors à **toute l'équipe**. S'il y a deux Sakras, elle part aux deux. C'est voulu — mieux vaut deux réponses qu'aucune.",
    },
    {
      id: "pruefen", titel: "Zu prüfen — accepter ou refuser",
      bild: "lnb__ln",
      legende: "Le seul geste qui pose vraiment la coche : l'acceptation.",
      sehen: "Les LN déposés, avec leur image, la Schicht correspondante, le déposant et la date.",
      tun: [
        "Ouvrir le document et le comparer au plan (effectif, date, horaire, chantier).",
        "**Accepter** — la coche se pose.",
        "**Refuser avec un motif** — choisissez un motif type (illisible, incomplet, mauvais chantier) et ajoutez une note.",
        "Poser une **Klärung** à l'Einsatzleitung quand le doute porte sur le plan, pas sur le document.",
      ],
      status: [
        ["[chip:vert]geprueft[/chip]", "accepté : le chantier est facturable."],
        ["[chip:rouge]abgelehnt[/chip]", "refusé — le motif part chez le déposant, dans **sa langue**."],
        ["[chip:ambre]hochgeladen / digital[/chip]", "déposé, en attente de votre contrôle."],
        ["**anzahlAblehnungen ≥ 2**", "deuxième refus : le Teamleiter est saisi automatiquement."],
      ],
      danach: [
        "Un refus renvoie le Sakra au travail : il corrige et redépose.",
        "Au **2ᵉ refus du même LN**, l'escalade part chez le Teamleiter — vous n'avez rien à faire.",
        "Chaque décision est inscrite au Verlauf avec son motif.",
      ],
      att: "Refusez avec précision. « Unleserlich » sans plus ne dit pas quoi refaire. « Auch der 2. Nachweis ist unscharf — bitte gerade und lesbar neu hochladen » donne une consigne exécutable.",
    },
    {
      id: "rechnungen", titel: "Rechnungen — le rapprochement",
      bild: "lnb__ln",
      legende: "L'import du Rechnungsausgang fait le travail simple ; vous tranchez le reste.",
      sehen: "Les factures détectées, classées par type : rapprochement **1 pour 1** proposé automatiquement, **Sammelrechnungen** multi-chantiers, **Storno** et avoirs, et les factures portant un **Leistungszeitraum**.",
      tun: [
        "Approuver un rapprochement 1 pour 1.",
        "Répartir une Sammelrechnung entre plusieurs chantiers.",
        "Traiter un Storno sans que le montant annulé continue de compter comme recette.",
        "Appliquer un Leistungszeitraum à tous les chantiers d'une période.",
      ],
      danach: [
        "La coche **RE** se pose sur le chantier et le Baustellen-Postfach porte la facture.",
        "Les Erlöse du chantier deviennent réels chez le Statistiker : une facture non payée reste distinguée d'une facture encaissée.",
        "Toute affectation porte **nom et date**.",
      ],
    },
    {
      id: "tankbelege", titel: "Tankbelege — ceux qui arrivent chez vous",
      bild: "lnb__ln",
      legende: "Vous en recevez aussi. Coordonnez-vous avec le gestionnaire carburant.",
      sehen: "Les justificatifs arrivés par le dossier de chantier, avec leur statut (neu → … → gelöscht).",
      tun: ["Classer, rattacher au chantier, supprimer un doublon."],
      att: "Un même Tankbeleg traité ici **et** côté Kraftstoff serait compté deux fois. Vérifiez dans le Datencenter avant de le porter.",
    },
    {
      id: "sakra", titel: "Sakra-Kanal & Sakra-Qualität",
      bild: "lnb__ln",
      legende: "Un canal avec tous les Sakras — la direction y est présente.",
      sehen: "Le canal de groupe avec les Sakras, la Geschäftsführung, l'Administrator et le Teamleiter. À côté, l'onglet **Sakra-Qualität** montre qui rend ses LN à temps, et qui les fait refuser.",
      tun: [
        "Écrire une consigne générale (par exemple : LN au plus tard le vendredi 12 h).",
        "Repérer les Sakras dont les LN reviennent systématiquement.",
      ],
      danach: [
        "Le respect des délais LN entre dans la **note objective** du Mitarbeiter — sans qu'il la voie.",
      ],
    },
    {
      id: "speicher", titel: "Speicher — les fichiers reçus",
      bild: "lnb__speicher",
      legende: "Libérer de la place ne détruit jamais une preuve de contrôle.",
      sehen: "Les Leistungsnachweise par semaine avec le nombre de fichiers, et les outils d'entretien du cache.",
      tun: [
        "**Dateien freigeben** semaine par semaine.",
        "Supprimer tous les uploads reçus, ou vider le cache local.",
      ],
      att: "« Freigeben » supprime les **fichiers**. Les statuts, les noms et les preuves (qui, quand, contrôlé) restent. Mais si un client réclame le document six mois plus tard, il n'y sera plus : libérez seulement ce qui a été archivé ailleurs.",
    },
  ],

  procedures: [
    {
      num: "L1", titre: "Contrôler un LN qui vient d'arriver",
      ziel: "Poser la coche — ou renvoyer le document avec une consigne exécutable.",
      voraussetzung: "Un LN en [chip:ambre]EINGEREICHT[/chip].",
      etapes: [
        { t: "Ouvrez **Leistungsnachweise → Zu prüfen**.", d: "Les documents arrivés depuis votre dernier passage.", bild: "lnb__ln" },
        { t: "Ouvrez le document et comparez-le au plan.", d: "Chantier, date, horaire, effectif. Le **Baustellen-Postfach** montre l'équipe réellement planifiée." },
        { t: "Acceptez — ou refusez avec un motif utilisable.", d: "Dites ce qui manque et ce qu'il faut refaire. Le message part dans la langue du Sakra." },
      ],
      systemreaktion: [
        "L'acceptation pose la coche LN sur toutes les Schichten du Leistungszeitraum.",
        "Le chantier sort de la file « ohne LN » et l'avertissement s'éteint chez le Mitarbeiter.",
        "Un refus renvoie le document à son auteur ; au deuxième, le Teamleiter est saisi.",
      ],
      betroffen: [
        ["Mitarbeiter / Sakra", "avertissement éteint, ou consigne de correction"],
        ["Statistiker", "les heures deviennent facturables"],
        ["Datencenter", "la pièce passe en `bearbeitet`"],
        ["Teamleiter", "au 2ᵉ refus"],
      ],
      wichtig: "Ne laissez jamais un LN « déposé » sans décision. Tant qu'il n'est ni accepté ni refusé, le chantier compte comme sans LN et l'avertissement continue de sonner chez quelqu'un qui a pourtant fait le travail.",
      ergebnis: "Le compteur « ZU PRÜFEN » descend, et « KOMPLETT (LN & RE) » monte.",
    },
    {
      num: "L2", titre: "Traiter un chantier sans LN",
      ziel: "Obtenir la preuve, par le chemin le plus court.",
      voraussetzung: "Une Baustellenbox en [chip:rouge]OHNE LN[/chip].",
      etapes: [
        { t: "Ouvrez l'onglet **Ohne LN (Zeitraum)**.", d: "Les boîtes de chantier sont classées par période.", bild: "lnb__ln" },
        { t: "Regardez la proposition de Leistungszeitraum.", d: "L'app propose une période (par exemple 03.08 – 05.08, 3 jours). Acceptez-la si elle correspond." },
        { t: "Choisissez le bon outil.", d: "**LN anfordern** si personne n'a rien envoyé · **Aus Datencenter zuordnen** si la pièce existe déjà quelque part · **LN selbst hochladen** si elle vous est arrivée par e-mail." },
        { t: "Si le Sakra ne répond pas, passez par le client.", d: "L'**Ansprechpartner** est affiché : nom, téléphone, e-mail. C'est souvent lui qui détient le document signé." },
      ],
      systemreaktion: [
        "Une réclamation est traçable et reliée aux Anträge du Mitarbeiter.",
        "Deux réclamations ne créent pas deux demandes : la seconde est une relance.",
        "L'arrivée du LN ferme la réclamation automatiquement.",
      ],
      betroffen: [
        ["Sakra", "réclamation en cloche, dans sa langue"],
        ["Einsatzleitung", "si le doute porte sur le plan, posez une Klärung"],
        ["Statistiker", "un chantier sans LN a des heures non facturables"],
      ],
      ergebnis: "La boîte quitte la liste « ohne LN » et la case passe au vert dans le Baustellen-Postfach.",
    },
    {
      num: "L3", titre: "Réaffecter un LN mal rattaché",
      ziel: "Un document juste, mais posé au mauvais endroit, doit rejoindre son chantier — sans être compté deux fois.",
      voraussetzung: "Un LN accepté sur un chantier qui n'est pas le bon.",
      etapes: [
        { t: "Ouvrez le chantier concerné, ou l'onglet **Dateien**.", d: "Repérez le document et son rattachement actuel." },
        { t: "Choisissez **neu zuordnen**.", d: "Sélectionnez le chantier correct — l'affectation portera votre nom et la date." },
        { t: "Vérifiez les deux chantiers.", d: "L'ancien doit repasser « ohne LN », le nouveau doit être complet." },
      ],
      systemreaktion: [
        "La réaffectation **remplace** l'ancienne : jamais de double comptage.",
        "Les deux chantiers voient leur statut recalculé.",
        "Le Verlauf porte l'opération : `ln neu zugeordnet`.",
      ],
      betroffen: [
        ["Statistiker", "les Erlöse changent de chantier"],
        ["Baustellen-Postfach", "les deux dossiers"],
      ],
      wichtig: "N'effacez jamais un LN pour le redéposer ailleurs : vous perdriez l'auteur, la date et la trace du contrôle. La réaffectation existe pour ça.",
      ergebnis: "Le bon chantier porte la coche LN, l'autre est revenu dans la file — proprement.",
    },
    {
      num: "L4", titre: "Approuver une Rechnung détectée",
      ziel: "Faire tomber la recette sur le bon chantier.",
      voraussetzung: "Un import du Rechnungsausgang effectué.",
      etapes: [
        { t: "Ouvrez l'onglet **Rechnungen**.", d: "Les rapprochements proposés sont en tête." },
        { t: "Approuvez les cas 1 pour 1.", d: "Une facture, un chantier, une A-Nummer : rien à décider." },
        { t: "Traitez les cas ambigus.", d: "**Sammelrechnung** (plusieurs chantiers) : répartissez. **Storno** : le montant annulé ne doit pas rester en recette. **Leistungszeitraum** : appliquez-le à tous les chantiers de la période." },
      ],
      systemreaktion: [
        "La coche RE se pose, le Baustellen-Postfach porte la facture.",
        "Les Erlöse deviennent réels chez le Statistiker, en distinguant facturé et encaissé.",
      ],
      betroffen: [
        ["Statistiker", "recettes du chantier, marge, statut vert/orange/rouge"],
        ["Geschäftsführung", "chiffre d'affaires, créances ouvertes"],
      ],
      wichtig: "Une facture **non payée** n'est pas une liquidité. L'app les distingue : ne considérez pas un chantier comme sauvé parce que la facture est partie.",
      ergebnis: "Le compteur « OHNE RE » descend, et le chantier passe en « KOMPLETT (LN & RE) ».",
    },
  ],

  hintergrund: [
    {
      titre: "Quand vous acceptez un Leistungsnachweis",
      txt: "C'est le moment exact où un travail réalisé devient un travail facturable.",
      chaine: [
        { t: "LN accepté" }, { t: "Coche LN", s: "sur toute la période" }, { t: "Avertissement MA", s: "éteint" },
        { t: "Baustellen-Postfach", s: "dossier complet" }, { t: "Rechnung", s: "possible" }, { t: "Statistik", s: "Erlöse" },
      ],
      geprueft: [
        "que la coche se pose sur toutes les Schichten du Leistungszeitraum",
        "qu'un jour `Storniert` n'exige aucun Nachweis",
        "que la pièce est classée et rattachée au Datencenter",
      ],
    },
    {
      titre: "Quand vous refusez pour la deuxième fois",
      txt: "L'escalade n'est pas une punition : c'est la reconnaissance qu'un blocage à deux ne se résoudra pas à deux.",
      chaine: [
        { t: "2ᵉ refus" }, { t: "Sakra", s: "notifié, sa langue" }, { t: "Teamleiter", s: "saisi automatiquement" },
        { t: "Suivi", s: "jusqu'à résolution" },
      ],
      geprueft: ["que l'escalade ne part qu'une fois", "que le motif accompagne toujours le refus"],
    },
    {
      titre: "Quand un chantier reste sans LN",
      txt: "Le manque ne dort pas : il continue d'avertir, et il pèse sur la rentabilité.",
      chaine: [
        { t: "Ohne LN" }, { t: "Avertissement MA", s: "permanent" }, { t: "Rechnung", s: "impossible" },
        { t: "Heures", s: "non facturables" }, { t: "Baustelle", s: "vers le rouge" },
      ],
      geprueft: ["que les Schichten sans LN des **autres semaines** restent visibles", "que la relance ne crée pas de doublon"],
    },
  ],

  zusammen: [
    ["**Sakra / Mitarbeiter**", "il dépose, vous contrôlez. Votre motif de refus lui arrive dans sa langue."],
    ["**Einsatzleitung**", "vous lui posez vos **Klärungen** : un effectif qui ne colle pas, une date qui ne correspond pas. Elle répond depuis son écran Durchführung."],
    ["**Kraftstoff**", "vous traitez tous les deux des Tankbelege : coordonnez-vous pour éviter le doublon."],
    ["**Statistiker**", "vos acceptations deviennent ses Erlöse ; vos manques deviennent ses heures non facturables."],
    ["**Teamleiter**", "il reçoit l'escalade au 2ᵉ refus, et fait avancer le cas."],
    ["**Geschäftsführung**", "elle est présente sur le canal Sakra et suit les chantiers sans facture."],
  ],

  voisins: [
    { ic: "👷", titre: "Mitarbeiter", txt: "comment le Sakra dépose son LN", href: "mitarbeiter.html" },
    { ic: "⭐", titre: "Sakra", txt: "le rôle qui vous fournit les preuves", href: "sakra.html" },
    { ic: "🧭", titre: "Einsatzleitung", txt: "à qui adresser vos Klärungen", href: "einsatzleiter.html" },
    { ic: "📊", titre: "Statistiker", txt: "ce que vos acceptations déclenchent", href: "statistiker.html" },
  ],

  notifs: {
    empfangen: [
      ["**LN déposé**", "un document attend votre contrôle."],
      ["**Rechnung détectée**", "un rapprochement attend votre approbation."],
      ["**Tankbeleg reçu**", "un justificatif est arrivé par le dossier de chantier."],
      ["**Réponse à une Klärung**", "l'Einsatzleitung a répondu à votre question."],
      ["**Message sur le canal Sakra**", "un Sakra ou la direction s'adresse au groupe."],
    ],
    ausgeloest: [
      ["Vous acceptez un LN", "le Sakra — son avertissement s'éteint"],
      ["Vous refusez un LN", "le Sakra, **avec le motif, dans sa langue**"],
      ["Vous refusez pour la 2ᵉ fois", "le Teamleiter (escalade automatique)"],
      ["Vous réclamez un LN manquant", "le Sakra, ou toute l'équipe s'il n'y en a pas"],
      ["Vous posez une Klärung", "l'Einsatzleitung, sur son écran Durchführung"],
    ],
  },

  fehler: [
    {
      titre: "« Le chantier reste ohne LN alors que le document est là »",
      erkennen: "Le Sakra affirme avoir déposé, et l'avertissement persiste chez lui.",
      loesen: "Le document est déposé mais **non accepté**. La coche ne se pose qu'à l'acceptation. Ouvrez **Zu prüfen** et décidez.",
      danach: "L'acceptation pose la coche sur toute la période et éteint l'avertissement immédiatement.",
    },
    {
      titre: "« Un LN couvre plusieurs jours mais un seul est coché »",
      erkennen: "La Baustellenbox reste incomplète alors que le document couvre toute la période.",
      loesen: "Le LN a été rattaché à un jour au lieu du **Leistungszeitraum**. Utilisez **Vorschlag akzeptieren** ou **Zeitraum auf alle Baustellen** : la coche se pose alors sur toutes les Schichten de la période.",
      danach: "La boîte passe complète, et les jours restants sortent de la file.",
    },
    {
      titre: "« Le même Tankbeleg apparaît deux fois »",
      erkennen: "Un montant de carburant semble compté deux fois sur un chantier.",
      loesen: "Le justificatif a été traité ici **et** par le gestionnaire Kraftstoff. Cherchez le doublon dans le **Datencenter** et supprimez celui qui n'a pas de transaction attachée.",
      danach: "Le coût redevient unique sur le chantier, et la rentabilité se corrige.",
    },
    {
      titre: "« Un chantier annulé apparaît dans ohne LN »",
      erkennen: "Une Schicht `Storniert` réclame un Nachweis.",
      loesen: "Cela ne doit pas arriver : un jour annulé n'exige aucun LN. Vérifiez le statut réel dans le Wochenplan — il est peut-être passé en Storniert **après** la demande. Posez une Klärung à l'Einsatzleitung.",
      danach: "Une fois le statut correct, la Schicht sort d'elle-même du décompte.",
    },
    {
      titre: "« J'ai libéré les fichiers et le client réclame un document »",
      erkennen: "Une semaine affiche 0 fichier alors que les statuts sont verts.",
      loesen: "« Dateien freigeben » supprime les **fichiers**, pas les preuves. Les statuts et les noms restent, le document non. Il faut le redemander au Sakra ou au client.",
      danach: "À l'avenir : n'utilisez Speicher que sur des semaines déjà facturées et archivées ailleurs.",
    },
  ],

  checkliste: {
    morgens: [
      "Onglet **Zu prüfen** : contrôler tous les LN arrivés.",
      "Bandeaux rouges : combien de Schichten sans LN, cette semaine et ailleurs ?",
      "Onglet **Rechnungen** : approuver les rapprochements en attente.",
      "Vérifier les LN refusés une fois : la correction est-elle revenue ?",
    ],
    abends: [
      "**⏰ Fehlende anmahnen** pour tout ce qui reste sans LN.",
      "Poser les **Klärungen** à l'Einsatzleitung pour les cas douteux.",
      "Traiter les **Tankbelege** reçus, sans créer de doublon.",
      "Regarder l'onglet **Sakra-Qualität** : qui décroche ?",
    ],
  },

  quickref: [
    ["Contrôler un LN", "LN → Zu prüfen", "la coche se pose à l'**acceptation**"],
    ["Refuser un LN", "motif + note", "dites ce qu'il faut refaire"],
    ["Couvrir une période", "✓ Vorschlag akzeptieren", "un LN sur toutes les Schichten"],
    ["Rattacher par numéro", "Nach A-Nummer", "utile pour les Sammelrechnungen"],
    ["Réclamer", "⏰ Fehlende anmahnen", "pas de doublon, la 2ᵉ est une relance"],
    ["Contacter le client", "Ansprechpartner du chantier", "nom, téléphone, e-mail"],
    ["Corriger un rattachement", "neu zuordnen", "ne supprimez jamais pour redéposer"],
    ["Approuver une facture", "onglet Rechnungen", "1:1 auto, le reste à décider"],
    ["Poser une question au plan", "Klärung → Einsatzleitung", "elle répond sur Durchführung"],
    ["Libérer de la place", "Speicher → Dateien freigeben", "les fichiers partent, pas les preuves"],
  ],

  faq: [
    ["Pourquoi la coche ne se pose-t-elle pas au dépôt ?", "Parce qu'un document déposé n'est pas un document valable. La coche signifie « ce chantier est prouvé et facturable ». Seul votre contrôle peut l'affirmer."],
    ["Un chantier n'a pas de Sakra. À qui demander ?", "À toute l'équipe. C'est la règle : pas de Sakra désigné, responsabilité collective. S'il y en a deux, la demande part aux deux."],
    ["Que se passe-t-il au troisième refus ?", "L'escalade au Teamleiter part au **deuxième**. Au-delà, le cas est entre ses mains : il décide s'il faut changer de Sakra, passer par le client, ou accepter un document imparfait."],
    ["Puis-je facturer sans LN ?", "L'application ne vous en empêche pas techniquement, mais elle marquera le chantier comme incomplet et le Statistiker le verra. Un LN manquant est une facture contestable."],
    ["Une facture est arrivée avant le LN. C'est un problème ?", "Non. Les deux coches sont indépendantes. Mais un chantier avec RE et sans LN attire l'attention : le client a payé sans que vous ayez la preuve de la prestation."],
    ["Un LN est juste mais concerne un autre chantier. Je le supprime ?", "Non — **neu zuordnen**. Supprimer ferait perdre l'auteur, la date et la preuve du contrôle."],
  ],

  glossar: [
    ["**Leistungsnachweis (LN)**", "l'attestation de prestation, signée côté client."],
    ["**Baustellenbox**", "la boîte d'un chantier : ses jours groupés en une période de prestation."],
    ["**Leistungszeitraum**", "la période couverte par un LN ou une facture."],
    ["**Sakra**", "le Mitarbeiter désigné (fonction 150 SA) pour rapporter le LN."],
    ["**Rechnungsausgang**", "le registre des factures émises, importé dans l'app."],
    ["**Sammelrechnung**", "une facture couvrant plusieurs chantiers."],
    ["**Klärung**", "une question posée à un autre service sur un cas précis."],
  ],

  veux: [
    { q: "**contrôler un LN qui vient d'arriver**", ou: "§ 7 · procédure L1" },
    { q: "**traiter un chantier sans LN**", ou: "§ 7 · procédure L2" },
    { q: "**réaffecter un LN mal rattaché**", ou: "§ 7 · procédure L3" },
    { q: "**approuver une facture détectée**", ou: "§ 7 · procédure L4" },
    { q: "**couvrir plusieurs jours** avec un seul LN", ou: "§ 6 · Ohne LN (Zeitraum)" },
    { q: "**contacter le client** d'un chantier", ou: "§ 6 · Ohne LN (Zeitraum)" },
    { q: "**réclamer tous les LN manquants** d'un coup", ou: "§ 6 · Fehlende anmahnen" },
    { q: "**comprendre un double comptage** de Tankbeleg", ou: "§ 11 · erreurs fréquentes" },
    { q: "**libérer de la place** sans perdre les preuves", ou: "§ 6 · Speicher" },
  ],

  quickstart: {
    sous: "Un objectif : zéro chantier sans LN, zéro chantier sans facture.",
    intro: "Deux gestes seulement : **contrôler** ce qui arrive, **réclamer** ce qui manque. Tout le reste en découle.",
    bereiche: [
      ["**Ohne LN (Zeitraum)**", "les chantiers sans preuve, avec tous les outils"],
      ["**Zu prüfen**", "les documents arrivés, à accepter ou refuser"],
      ["**Rechnungen**", "les factures détectées, à approuver"],
      ["**Tankbelege**", "les justificatifs qui vous arrivent"],
      ["**Sakra-Kanal**", "le canal avec tous les Sakras"],
      ["**Baustellen-Postfach**", "le dossier complet d'un chantier"],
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
      "Poser les Klärungen à l'Einsatzleitung.",
      "Traiter les Tankbelege sans créer de doublon.",
      "Vérifier le compteur « KOMPLETT (LN & RE) ».",
    ],
    regeln: [
      "**La coche se pose à l'acceptation**, jamais au dépôt.",
      "**Un refus dit quoi refaire** — sinon il revient identique.",
      "**Un LN couvre une période**, pas un jour : utilisez le Leistungszeitraum.",
      "**Ne supprimez jamais pour redéposer** : réaffectez.",
      "**Le 2ᵉ refus escalade tout seul.** N'attendez pas le troisième.",
    ],
    wenn: [
      ["Le chantier reste « ohne LN »", "le document est déposé mais pas accepté"],
      ["Un seul jour est coché", "rattachez le Leistungszeitraum, pas le jour"],
      ["Un Tankbeleg compte double", "traité aussi côté Kraftstoff — cherchez dans le Datencenter"],
      ["Un jour storniert réclame un LN", "vérifiez le statut réel, posez une Klärung"],
      ["Le Sakra ne répond pas", "passez par l'Ansprechpartner du client"],
    ],
  },
};
