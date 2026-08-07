export default {
  id: "lohn",
  rolle: "lohn",
  ic: "💶",
  titel: "Lohnbuchhaltung",
  claim: "Calculer. Vérifier. Exporter.",
  mission: "Le salaire se calcule tout seul à partir des heures confirmées et constatées. Votre travail est de vérifier les règles, trancher les cas ambigus et livrer un export propre.",
  intro: "Josan Cockpit calcule les salaires à votre place — et c'est là que commence votre travail, pas qu'il finit. Le calcul ne vaut que par ses règles : taux par fonction, majorations, pauses, volumes contractuels. Vous les réglez, vous contrôlez le résultat, vous tranchez ce que la machine ne peut pas trancher, et vous exportez aux normes du Steuerberater.",

  darf: [
    "Régler les **Konditionen** : taux par fonction, Funktionszusatz par personne, majorations nuit / dimanche / férié / samedi, pauses, volumes contractuels.",
    "Contrôler le **Lohn-Monat** calculé automatiquement, ligne par ligne, Einsatz par Einsatz.",
    "Saisir et **valider** les heures de bureau — seules les heures validées comptent.",
    "Gérer les **Abzüge** : retenues, avances, compensations carburant débloquées.",
    "Poser des **Klärungen** à l'Einsatzleitung sur les cas ambigus.",
    "Déposer les **fiches de paie** — le Mitarbeiter les voit aussitôt dans son profil.",
    "Exporter : PDF, Excel, CSV, **DATEV**.",
    "Traiter les Anträge d'avance et de congés qui vous concernent.",
  ],
  darfNicht: [
    "Planifier ou modifier une Schicht — vous posez une Klärung à l'Einsatzleitung.",
    "Décider si une Schicht a été réalisée : c'est la **Durchführung**.",
    "Lever un blocage de dossier : c'est la **Verwaltung** qui referme, vous qui libérez ensuite.",
    "Fixer un montant de carburant, ni décider d'une retenue non débloquée par le gestionnaire.",
    "Montrer un montant au Mitarbeiter dans l'app : son écran ne parle jamais d'argent.",
  ],
  rolleNote: "Deux verrous conditionnent chaque euro : **seules les heures confirmées (vertes) comptent**, et **une Schicht non constatée `durchgeführt` ne se paie pas**. Un troisième s'y ajoute : la **Lohn-Freigabe est bloquée** tant que la Verwaltung n'a pas refermé un dossier incomplet.",

  cockpit: {
    bild: "lohn__lohnauto",
    legende: "**Lohn (automatisch)** — le calcul du mois, avec ses verrous en évidence.",
    txt: "Votre écran principal porte sept onglets : Lohn-Monat, Mitarbeiter-Verlauf, Nachweis, Büro, Abzüge, Klärung, Konditionen. Le premier montre le résultat ; le dernier explique pourquoi il est ce qu'il est.",
    reperes: [
      { x: 30, y: 8, titre: "Les sept onglets", txt: "du résultat (Lohn-Monat) aux règles (Konditionen), en passant par les preuves et les cas à trancher." },
      { x: 20, y: 17, titre: "Le mois", txt: "et les quatre exports : PDF · Excel · CSV · DATEV." },
      { x: 45, y: 25, titre: "La règle du calcul", txt: "Grundlohn = heures nettes × taux par fonction · majorations selon les Konditionen. Storniert et Ausfall non payé ne comptent pas." },
      { x: 45, y: 34, titre: "Le verrou de libération", txt: "🔒 un dossier incomplet chez la Verwaltung bloque la libération du salaire — la personne et le motif sont nommés." },
      { x: 30, y: 50, titre: "Le tableau", txt: "par Mitarbeiter : Einsätze, heures nettes, Grundlohn, Zuschläge, brut. La flèche ▾ ouvre le détail." },
    ],
    apres: [
      "Un cadenas 🔒 bloque-t-il une libération de salaire ?",
      "Le total du mois est-il cohérent avec le mois précédent ?",
      "Des heures de bureau attendent-elles validation ?",
      "Une Klärung est-elle restée sans réponse ?",
    ],
  },

  navigation: [
    {
      grp: "Le calcul", vues: [
        { label: "Lohn (automatisch)", txt: "l'écran maître : Lohn-Monat, Verlauf par personne, Nachweis, heures de bureau, retenues, Klärungen et Konditionen." },
        { label: "Lohn-Monat", txt: "la base du mois pour tous les Mitarbeiter, avec majorations et jours fériés, et les exports CSV / DATEV." },
        { label: "Stundenlöhne", txt: "les taux : Funktionszusatz par personne, volumes contractuels par type de contrat." },
        { label: "Lohnabrechnungen", txt: "le dépôt des fiches de paie — le Mitarbeiter les voit dans son profil." },
      ],
    },
    {
      grp: "Demandes et absences", vues: [
        { label: "Anträge", txt: "les demandes qui vous concernent : avances, congés." },
        { label: "Abwesenheiten", txt: "qui manque et pourquoi — la base du traitement des absences." },
        { label: "Mitteilungen", txt: "vos échanges — seul le thème **Lohn** vous est adressé." },
      ],
    },
    {
      grp: "Socle commun", vues: [
        { label: "Wochenplan · Wochen-Übersicht · Wochenbilanz · Monat", txt: "le plan en lecture : d'où viennent les heures." },
        { label: "Baustellen-Postfach · Datencenter", txt: "les dossiers de chantier et les pièces." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "vos tâches, vos informations, le fil de la Disposition." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Les Klärungen", txt: "**Lohn → Klärung** : les cas que la machine ne tranche pas. Une Ausfallschicht payée ou non payée, un effectif qui ne colle pas. Posez la question à l'Einsatzleitung — elle répond depuis son écran Durchführung." },
    { h: "09:00", titre: "Les heures de bureau", txt: "**Büro** : saisir et **valider**. Seules les heures validées entrent dans le calcul — c'est le seul endroit où la saisie est manuelle." },
    { h: "10:30", titre: "Les verrous", txt: "Un cadenas 🔒 sur un Mitarbeiter ? Son dossier est incomplet chez la Verwaltung. Signalez-le : vous ne pouvez pas le lever vous-même." },
    { h: "13:00", titre: "Les retenues", txt: "**Abzüge** : avances accordées, compensations carburant débloquées par le gestionnaire. Vérifiez que le Mitarbeiter a bien été prévenu avant." },
    { h: "15:00", titre: "Le contrôle du mois", txt: "**Lohn-Monat** : parcourez les lignes, ouvrez le détail (▾) sur celles qui surprennent. Une majoration inattendue vient toujours d'une règle." },
    { h: "Fin de mois", titre: "L'export", txt: "PDF pour l'archive, Excel pour le contrôle, CSV ou **DATEV** pour le Steuerberater. Puis déposez les fiches : le Mitarbeiter les voit immédiatement." },
  ],

  bereiche: [
    {
      id: "lohnmonat", titel: "Lohn-Monat — la base du mois",
      bild: "lohn__lohnmonat__voll",
      legende: "Une ligne par Mitarbeiter ; cliquer ouvre tous ses Einsätze.",
      sehen: "Le mois, un filtre « nur Erfolgreich / Ausfall bezahlt », les exports, puis le tableau : Mitarbeiter, Einsätze, heures nettes, Grundlohn, Zuschläge, brut, et la case « abgerechnet ».",
      tun: [
        "Ouvrir une ligne (▾) pour voir tous les Einsätze qui la composent.",
        "Filtrer sur ce qui est payable.",
        "Exporter en CSV ou DATEV.",
        "Imprimer.",
      ],
      status: [
        ["**Grundlohn**", "heures nettes × taux horaire de la fonction (Stammdaten)."],
        ["**Zuschläge**", "les majorations, selon les règles de l'onglet Konditionen."],
        ["[chip:gris]Storniert · Ausfall (unbezahlt/offen)[/chip]", "ne comptent pas."],
        ["[chip:ambre]Ausfall (bezahlt)[/chip]", "Grundlohn **sans** majoration."],
        ["**heures vertes**", "seules les heures confirmées entrent dans le calcul."],
      ],
      danach: [
        "Le total du mois alimente le Zahlen-Cockpit de la Geschäftsführung et la rentabilité du Statistiker.",
        "Une Schicht constatée `nicht durchgeführt` disparaît du calcul, rétroactivement.",
      ],
      att: "Si un total vous paraît trop bas, vérifiez d'abord les deux verrous : heures non confirmées (nom rouge chez l'Einsatzleitung) et Schichten sans Durchführung. C'est presque toujours l'un des deux.",
    },
    {
      id: "konditionen", titel: "Konditionen — les règles qui font le calcul",
      bild: "lohn__lohnauto",
      legende: "Ce qui est réglé ici décide de tous les montants du mois.",
      sehen: "Les règles de majoration : nuit, dimanche, jour férié, samedi ; les plages horaires et les pourcentages ; les règles de pause ; le traitement des Ausfallschichten.",
      tun: [
        "Régler chaque majoration : plage horaire et taux.",
        "Définir les pauses déduites.",
        "Choisir le traitement des absences et des Ausfälle.",
      ],
      danach: [
        "Toute modification recalcule le mois en cours immédiatement.",
        "Ces mêmes réglages alimentent le **Nachweis** : les taux n'y sont pas ressaisis, ils en dérivent.",
      ],
      att: "Ces champs sont la **source unique** des majorations. Ne cherchez pas à corriger un montant ligne par ligne : corrigez la règle, et tout se recalcule de façon cohérente.",
    },
    {
      id: "loehne", titel: "Stundenlöhne — taux et volumes",
      bild: "lohn__loehne__voll",
      legende: "Le Funktionszusatz s'attache à la **personne**, pas seulement à la fonction.",
      sehen: "Deux blocs : le **Funktionszusatz (€/h)** par fonction — une valeur de départ, pas une règle générale — et les **volumes contractuels** (heures/mois) par type de contrat.",
      tun: [
        "Régler la valeur de départ d'un Funktionszusatz.",
        "Saisir un supplément propre à un Mitarbeiter (colonne ± sur sa ligne).",
        "Ajuster le volume mensuel d'un type de contrat.",
      ],
      status: [
        ["**Valeur de départ**", "s'applique à ceux pour qui rien de personnel n'est saisi."],
        ["**Valeur personnelle**", "l'emporte toujours."],
        ["**UP · Krank · Urlaub · Feiertag**", "ne reçoivent **jamais** de supplément : Grundlohn nu."],
      ],
      danach: [
        "Les volumes contractuels définissent le **Soll AZK** de tous les Nachweise.",
        "Un champ vide reprend la valeur du catalogue.",
      ],
    },
    {
      id: "buero", titel: "Büro — les heures qui ne viennent pas du plan",
      bild: "lohn__lohnauto__voll",
      legende: "Chantier et bureau sont calculés séparément — et seul le validé compte.",
      sehen: "Les heures de bureau par date et par personne, avec la note, qui les a saisies et si elles sont validées. En dessous, la ventilation Baustelle / Büro / total.",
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
        "Les heures de bureau suivent le Grundlohn ou un salaire fixe : **pas de Funktionszusatz, pas de majoration**.",
        "L'Einsatzleitung voit ce suivi en lecture seule, sans pouvoir saisir ni valider.",
      ],
    },
    {
      id: "abzuege", titel: "Abzüge — retenues et compensations",
      bild: "lohn__lohnauto",
      legende: "Vous appliquez ce que d'autres ont décidé — jamais l'inverse.",
      sehen: "Les avances accordées, les compensations carburant débloquées par le gestionnaire Kraftstoff, et les autres retenues.",
      tun: [
        "Appliquer une compensation débloquée.",
        "Enregistrer une avance et son remboursement.",
      ],
      danach: [
        "Une compensation carburant n'apparaît ici **que si** le gestionnaire l'a débloquée — et le Mitarbeiter a déjà été prévenu.",
      ],
      att: "N'appliquez jamais une retenue dont le Mitarbeiter n'a pas été informé. La règle de l'app est explicite : il est prévenu **avant** sa fiche de paie, pas dessus.",
    },
    {
      id: "abrechnungen", titel: "Lohnabrechnungen — déposer les fiches",
      bild: "lohn__lohn__voll",
      legende: "Déposée ici, la fiche apparaît immédiatement dans le profil du Mitarbeiter.",
      sehen: "La liste complète des Mitarbeiter et la zone de dépôt (PDF ou photo, ~2,5 Mo maximum).",
      tun: ["Choisir la personne, déposer le fichier."],
      danach: [
        "Le Mitarbeiter la voit dans **Profil → Meine Lohnabrechnungen**.",
        "C'est le seul endroit de l'application où un montant lui est accessible — dans un document, pas dans un écran.",
      ],
    },
    {
      id: "klaerung", titel: "Klärung — ce que la machine ne tranche pas",
      bild: "lohn__lohnauto",
      legende: "Vous posez la question ; l'Einsatzleitung répond depuis son écran Durchführung.",
      sehen: "Les cas ouverts, avec le Mitarbeiter, le chantier, le jour et la question.",
      tun: [
        "Poser une question sur un cas précis.",
        "Lire la réponse et appliquer la décision.",
      ],
      danach: [
        "La réponse de l'Einsatzleitung modifie directement le calcul (par exemple : Ausfall payé ou non payé).",
      ],
    },
  ],

  procedures: [
    {
      num: "P1", titre: "Clôturer un mois",
      ziel: "Livrer un calcul juste, contrôlable et exportable.",
      voraussetzung: "Le mois terminé, les Durchführungen constatées par l'Einsatzleitung.",
      etapes: [
        { t: "Videz l'onglet **Klärung**.", d: "Chaque cas ambigu doit avoir une réponse avant le calcul final." },
        { t: "Validez les heures de **Büro**.", d: "Ce qui reste en `OFFEN` ne comptera pas.", bild: "lohn__lohnauto" },
        { t: "Contrôlez **Lohn-Monat** ligne par ligne.", d: "Ouvrez le détail (▾) sur toute ligne surprenante : un Einsatz manquant se voit immédiatement.", bild: "lohn__lohnmonat" },
        { t: "Traitez les cadenas 🔒.", d: "Un dossier incomplet bloque la libération. Signalez-le à la Verwaltung : elle seule peut le refermer." },
        { t: "Appliquez les **Abzüge**.", d: "Avances, compensations carburant débloquées." },
        { t: "Exportez.", d: "PDF pour l'archive, Excel pour le contrôle, CSV ou **DATEV** pour le Steuerberater." },
      ],
      systemreaktion: [
        "Seules les heures confirmées et constatées entrent dans le calcul.",
        "Le total alimente le Zahlen-Cockpit et la rentabilité par chantier.",
      ],
      betroffen: [
        ["Geschäftsführung", "masse salariale du mois"],
        ["Statistiker", "coûts de personnel par chantier"],
        ["Mitarbeiter", "sa fiche, une fois déposée"],
      ],
      wichtig: "N'exportez jamais avec un cadenas 🔒 ouvert : vous livreriez un salaire que l'entreprise n'a pas le droit de verser tant que le dossier n'est pas conforme.",
      ergebnis: "Le fichier DATEV est produit, aucune Klärung n'est ouverte, et chaque fiche est déposée.",
    },
    {
      num: "P2", titre: "Corriger une majoration",
      ziel: "Faire correspondre le calcul à l'accord réel — sans bricoler ligne par ligne.",
      voraussetzung: "Un écart constaté entre le montant calculé et ce qui est dû.",
      etapes: [
        { t: "Ouvrez l'onglet **Konditionen**.", d: "Toutes les majorations y sont : plages horaires et taux." },
        { t: "Corrigez la règle, pas la ligne.", d: "Le montant d'un Mitarbeiter n'est jamais saisi à la main : il est calculé." },
        { t: "Vérifiez l'effet sur le mois.", d: "Le recalcul est immédiat — revenez au Lohn-Monat et contrôlez plusieurs lignes." },
      ],
      systemreaktion: [
        "Tout le mois est recalculé.",
        "Le **Nachweis** dérive ses taux des mêmes réglages : il suit sans ressaisie.",
      ],
      betroffen: [
        ["Statistiker", "coûts salariaux par chantier"],
        ["Geschäftsführung", "masse salariale"],
      ],
      wichtig: "Une majoration corrigée sur une seule ligne serait fausse pour toutes les autres. La règle est la source unique — c'est ce qui rend le calcul défendable.",
      ergebnis: "Les lignes concernées portent le bon montant, et la règle explique pourquoi.",
    },
    {
      num: "P3", titre: "Trancher une Ausfallschicht",
      ziel: "Décider si une Schicht qui n'a pas eu lieu se paie.",
      voraussetzung: "Une Schicht en Ausfall, sans décision.",
      etapes: [
        { t: "Ouvrez l'onglet **Klärung**.", d: "Posez la question à l'Einsatzleitung : le client a-t-il annulé sur place, ou la veille ?" },
        { t: "Attendez la réponse.", d: "Elle arrive sur votre écran ; l'Einsatzleitung répond depuis Durchführung." },
        { t: "Appliquez la décision.", d: "`Ausfall bezahlt` = Grundlohn **sans** majoration. `Ausfall unbezahlt` = rien." },
      ],
      systemreaktion: [
        "Le statut de la Schicht pilote le calcul : vous n'avez pas de montant à saisir.",
        "Le Statistiker voit le coût suivre la même décision.",
      ],
      betroffen: [
        ["Einsatzleitung", "elle pose le statut définitif"],
        ["Mitarbeiter", "sa rémunération du jour"],
        ["Statistiker", "coût du chantier"],
      ],
      ergebnis: "La ligne affiche le bon Grundlohn, sans majoration, et la Klärung est close.",
    },
    {
      num: "P4", titre: "Débloquer un salaire retenu",
      ziel: "Lever un cadenas — sans pouvoir le lever soi-même.",
      voraussetzung: "Un message 🔒 nommant un Mitarbeiter et un document.",
      etapes: [
        { t: "Lisez le motif.", d: "Par exemple : « BÜP-Schein abgelaufen ». Le message nomme la personne et le document." },
        { t: "Écrivez à la Verwaltung.", d: "Elle seule peut refermer le dossier — dépôt du document et date d'expiration." },
        { t: "Vérifiez la levée.", d: "Une fois le dossier refermé, le cadenas disparaît de lui-même." },
      ],
      systemreaktion: [
        "Le verrou tombe automatiquement dès que la Verwaltung a complété le dossier.",
        "Aucune action n'est nécessaire de votre côté.",
      ],
      betroffen: [
        ["Verwaltung", "elle referme le dossier"],
        ["Mitarbeiter", "son salaire est libéré"],
        ["Einsatzleitung", "la personne redevient planifiable"],
      ],
      wichtig: "Ne contournez pas le verrou en exportant quand même. Il existe parce qu'un Mitarbeiter sans qualification valide n'aurait pas dû travailler ces heures-là.",
      ergebnis: "Le cadenas a disparu et la ligne peut être exportée.",
    },
  ],

  hintergrund: [
    {
      titre: "D'où viennent les heures que vous payez",
      txt: "Vous ne saisissez presque rien : vous recevez le résultat d'une chaîne qui commence trois profils plus loin.",
      chaine: [
        { t: "Einsatzleitung", s: "planifie" }, { t: "Mitarbeiter", s: "bestätigt (vert)" }, { t: "Einsatzleitung", s: "constate durchgeführt" },
        { t: "Heures nettes", s: "pauses déduites" }, { t: "Konditionen", s: "taux et majorations" }, { t: "Lohn-Monat" },
      ],
      geprueft: [
        "que seules les heures confirmées comptent",
        "qu'une Schicht non constatée n'est pas payée",
        "que Storniert et Ausfall non payé sont exclus",
        "qu'un arrondi ne détruit pas le calcul",
      ],
    },
    {
      titre: "Quand vous changez une règle de majoration",
      txt: "Une seule modification traverse tout le mois — et jusqu'au Nachweis.",
      chaine: [
        { t: "Konditionen modifiées" }, { t: "Mois recalculé" }, { t: "Nachweis", s: "taux dérivés" },
        { t: "Statistik", s: "coûts salariaux" }, { t: "Zahlen-Cockpit", s: "masse salariale" },
      ],
      geprueft: ["que le Nachweis dérive les mêmes taux, sans ressaisie"],
    },
    {
      titre: "Quand un dossier est incomplet chez la Verwaltung",
      txt: "Le verrou ne vient pas de vous et ne se lève pas chez vous.",
      chaine: [
        { t: "Document expiré" }, { t: "Verwaltung", s: "dossier ouvert" }, { t: "Lohn-Freigabe", s: "bloquée" },
        { t: "Verwaltung referme" }, { t: "Verrou levé", s: "automatiquement" },
      ],
      geprueft: ["que le motif et la personne sont nommés", "que la levée est automatique"],
    },
  ],

  zusammen: [
    ["**Einsatzleitung**", "elle constate la Durchführung et répond à vos Klärungen. Sans elle, rien n'est payable."],
    ["**Mitarbeiter**", "ses confirmations sont votre base de calcul. Il ne voit jamais de montant dans l'app — seulement sa fiche déposée."],
    ["**Verwaltung**", "elle referme les dossiers qui bloquent vos libérations, et vous transmet congés et absences."],
    ["**Kraftstoff**", "il débloque les compensations que vous appliquez. Vous ne décidez pas d'une retenue carburant."],
    ["**Statistiker**", "vos coûts salariaux sont son plus gros poste par chantier."],
    ["**Geschäftsführung**", "elle lit votre masse salariale dans son Zahlen-Cockpit."],
  ],

  voisins: [
    { ic: "🧭", titre: "Einsatzleitung", txt: "qui rend les heures payables", href: "einsatzleiter.html" },
    { ic: "🗂️", titre: "Verwaltung", txt: "qui lève vos verrous", href: "verwaltung.html" },
    { ic: "⛽", titre: "Kraftstoff", txt: "qui débloque les compensations", href: "kraftstoff.html" },
    { ic: "📊", titre: "Statistiker", txt: "qui consomme vos coûts", href: "statistiker.html" },
  ],

  notifs: {
    empfangen: [
      ["**Urlaubsantrag / Vorschuss**", "une demande vous concerne."],
      ["**Réponse à une Klärung**", "l'Einsatzleitung a tranché."],
      ["**Compensation carburant débloquée**", "à appliquer sur la prochaine paie."],
      ["**Dossier refermé par la Verwaltung**", "un verrou est tombé."],
      ["**Message d'un Mitarbeiter**", "thème Lohn — souvent une question sur une fiche."],
    ],
    ausgeloest: [
      ["Vous posez une Klärung", "l'Einsatzleitung, sur son écran Durchführung"],
      ["Vous déposez une fiche de paie", "le Mitarbeiter — elle apparaît dans son profil"],
      ["Vous validez des heures de bureau", "elles entrent dans le calcul et la ventilation"],
      ["Vous clôturez le mois", "le Statistiker et la Geschäftsführung"],
    ],
  },

  fehler: [
    {
      titre: "« Il manque des heures pour un Mitarbeiter »",
      erkennen: "Le nombre d'Einsätze ou d'heures nettes est inférieur à ce que le plan laissait attendre.",
      loesen: "Trois causes, dans cet ordre : la Schicht n'est **pas confirmée** (nom rouge chez l'Einsatzleitung) ; elle n'est **pas constatée durchgeführt** ; elle est **Storniert** ou en Ausfall non payé. Ouvrez le détail (▾) de la ligne : les Einsätze manquants s'y voient.",
      danach: "Une fois le constat posé par l'Einsatzleitung, la ligne se recalcule d'elle-même.",
    },
    {
      titre: "« Une majoration est fausse sur toutes les lignes »",
      erkennen: "Un même écart se répète chez plusieurs personnes.",
      loesen: "C'est une règle, pas une erreur de saisie : ouvrez **Konditionen** et corrigez la plage horaire ou le taux. Ne touchez jamais aux lignes une par une.",
      danach: "Le mois entier se recalcule, et le Nachweis suit sans ressaisie.",
    },
    {
      titre: "« Des heures de bureau n'apparaissent pas »",
      erkennen: "La ventilation Büro reste vide alors que la saisie a été faite.",
      loesen: "Les heures sont en `OFFEN` : **seules les heures validées comptent**. Validez-les dans l'onglet Büro.",
      danach: "Elles entrent immédiatement dans le total et dans la ventilation.",
    },
    {
      titre: "« Un salaire est bloqué et je ne peux rien faire »",
      erkennen: "Un cadenas 🔒 nomme une personne et un document.",
      loesen: "C'est le verrou de la Verwaltung. Vous ne pouvez pas le lever : signalez-le. Elle dépose le document manquant avec sa date d'expiration, et le verrou tombe tout seul.",
      danach: "La ligne redevient exportable, sans autre manipulation.",
    },
    {
      titre: "« Un Mitarbeiter conteste une retenue »",
      erkennen: "Un message arrive après le dépôt de la fiche.",
      loesen: "Vérifiez l'origine : une compensation carburant vient du gestionnaire Kraftstoff, qui doit avoir prévenu **avant**. Renvoyez-le vers lui s'il conteste le principe ; corrigez si la retenue n'a jamais été débloquée.",
      danach: "L'échange reste tracé, et la correction éventuelle apparaît au mois suivant.",
    },
  ],

  checkliste: {
    morgens: [
      "**Klärung** : un cas attend-il une réponse ?",
      "**Büro** : des heures à valider ?",
      "Un cadenas 🔒 bloque-t-il une libération ?",
      "Des Anträge (avance, congé) sont-ils en attente ?",
    ],
    abends: [
      "Appliquer les compensations débloquées.",
      "Contrôler les lignes qui ont bougé aujourd'hui.",
      "Répondre aux messages thème Lohn.",
      "Vérifier que les règles modifiées ont donné l'effet attendu.",
    ],
  },

  quickref: [
    ["Voir le mois", "Lohn-Monat", "▾ ouvre le détail d'une personne"],
    ["Corriger une majoration", "onglet Konditionen", "jamais ligne par ligne"],
    ["Régler un taux personnel", "Stundenlöhne → colonne ±", "la valeur personnelle prime"],
    ["Valider des heures de bureau", "onglet Büro", "sans validation, elles ne comptent pas"],
    ["Poser une question", "onglet Klärung", "l'Einsatzleitung répond sur Durchführung"],
    ["Appliquer une retenue", "onglet Abzüge", "seulement si elle a été débloquée"],
    ["Déposer une fiche", "Lohnabrechnungen", "visible aussitôt par le Mitarbeiter"],
    ["Exporter", "PDF · Excel · CSV · DATEV", "pas avant d'avoir levé les cadenas"],
  ],

  faq: [
    ["Pourquoi certaines heures ne sont-elles pas payées ?", "Deux verrous : une Schicht **non confirmée** ne compte pas, et une Schicht **non constatée durchgeführt** ne se paie pas. Les deux se lèvent chez l'Einsatzleitung, pas chez vous."],
    ["Puis-je corriger un montant directement sur une ligne ?", "Non, et c'est une force : tout montant est calculé. Corrigez la règle (Konditionen) ou le taux (Stundenlöhne), et l'ensemble redevient cohérent."],
    ["Le Funktionszusatz dépend-il de la fonction ou de la personne ?", "De la **personne**. Ce qui est réglé par fonction n'est qu'une valeur de départ pour ceux qui n'ont rien de personnel. Et ni UP, ni maladie, ni congé, ni férié n'y donnent droit."],
    ["Que se passe-t-il si j'exporte avec un cadenas ouvert ?", "Vous livreriez un salaire que l'entreprise ne devrait pas verser : la personne a travaillé sans qualification valide. Le verrou existe pour ça."],
    ["Le Mitarbeiter voit-il son brut dans l'app ?", "Jamais dans un écran. Il voit ses **heures nettes**. Le seul montant qui lui parvient est celui de la fiche que vous déposez."],
    ["Pourquoi bureau et chantier sont-ils calculés séparément ?", "Parce que les règles ne sont pas les mêmes : le bureau suit le Grundlohn ou un fixe, sans Funktionszusatz ni majoration. Les mélanger fausserait les deux."],
  ],

  glossar: [
    ["**Grundlohn**", "le salaire de base : heures nettes × taux de la fonction."],
    ["**Zuschlag**", "une majoration : nuit, dimanche, férié, samedi."],
    ["**Funktionszusatz**", "le supplément horaire lié à une fonction, réglé par personne."],
    ["**Nachweis**", "le justificatif mensuel d'heures, aux normes attendues."],
    ["**AZK**", "le compte d'heures : l'écart entre réalisé et volume contractuel."],
    ["**Ausfallschicht**", "une Schicht qui n'a pas eu lieu ; payée ou non selon la décision."],
    ["**DATEV**", "le format d'export attendu par le cabinet comptable."],
  ],

  veux: [
    { q: "**clôturer un mois**", ou: "§ 7 · procédure P1" },
    { q: "**corriger une majoration**", ou: "§ 7 · procédure P2" },
    { q: "**trancher une Ausfallschicht**", ou: "§ 7 · procédure P3" },
    { q: "**débloquer un salaire retenu**", ou: "§ 7 · procédure P4" },
    { q: "**comprendre des heures manquantes**", ou: "§ 11 · erreurs fréquentes" },
    { q: "**régler un taux** pour une personne", ou: "§ 6 · Stundenlöhne" },
    { q: "**valider des heures de bureau**", ou: "§ 6 · Büro" },
    { q: "**exporter pour le Steuerberater**", ou: "§ 6 · Lohn-Monat" },
  ],

  quickstart: {
    sous: "Le calcul est automatique. Votre travail : les règles, les verrous, les cas ambigus, l'export.",
    intro: "Trois choses conditionnent chaque euro : **heures confirmées**, **Durchführung constatée**, **dossier complet**. Le reste est du réglage.",
    bereiche: [
      ["**Lohn-Monat**", "le résultat du mois, ligne par ligne"],
      ["**Konditionen**", "les règles qui produisent les montants"],
      ["**Stundenlöhne**", "taux par fonction et par personne"],
      ["**Büro**", "les heures hors chantier, à valider"],
      ["**Abzüge · Klärung**", "les retenues, et les cas à trancher"],
      ["**Lohnabrechnungen**", "déposer les fiches"],
    ],
    morgens: [
      "Vider l'onglet **Klärung**.",
      "Valider les heures de **Büro**.",
      "Regarder les cadenas 🔒 et signaler à la Verwaltung.",
      "Traiter les Anträge d'avance et de congé.",
    ],
    endeTitel: "À la clôture du mois",
    ende: [
      "Contrôler **Lohn-Monat** ligne par ligne (▾ pour le détail).",
      "Appliquer les **Abzüge** débloquées.",
      "Lever tous les cadenas avant d'exporter.",
      "Exporter (DATEV) et déposer les fiches.",
    ],
    regeln: [
      "**Seules les heures vertes comptent.**",
      "**Pas de Durchführung, pas de paie.**",
      "**Corrigez la règle, jamais la ligne.**",
      "**Les heures de bureau non validées ne comptent pas.**",
      "**N'exportez jamais avec un cadenas 🔒 ouvert.**",
    ],
    wenn: [
      ["Des heures manquent", "non confirmées, non constatées, ou Storniert — dans cet ordre"],
      ["Une majoration est fausse partout", "c'est la règle : onglet Konditionen"],
      ["Le bureau n'apparaît pas", "les heures sont en OFFEN : validez-les"],
      ["Un salaire est bloqué", "dossier incomplet : la Verwaltung referme, le verrou tombe"],
      ["Une retenue est contestée", "vérifiez qu'elle a été débloquée par le Kraftstoff"],
    ],
  },
};
