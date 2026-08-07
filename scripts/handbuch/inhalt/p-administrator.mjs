export default {
  id: "administrator",
  rolle: "master",
  ic: "👑",
  titel: "Administrator",
  claim: "Ouvrir. Protéger. Réparer.",
  mission: "Les comptes et les rôles, les droits d'écriture, la santé technique de l'application, les sauvegardes et le mode Démo — plus tous les écrans métier.",
  intro: "Vous êtes le seul profil dont certaines actions sont irréversibles. Ce guide est donc différent des autres : il insiste moins sur le quotidien et davantage sur les conséquences. Trois écrans n'existent que pour vous : **System-Health**, les **Master-Schalter** et la matrice des **droits d'écriture**. Le reste, vous le voyez comme la Geschäftsführung — pour vérifier, pas pour travailler à la place des services.",

  darf: [
    "Créer, modifier et désactiver les **comptes** : invitation, rôle, multi-profils, réinitialisation de mot de passe.",
    "Modifier la **matrice des droits d'écriture** (plan, matériel, Fuhrpark).",
    "Ouvrir le **System-Health** : contrôles automatiques, anomalies techniques et métier.",
    "Actionner les **Master-Schalter**, dont la **Démo globale**.",
    "Tenir les **Stammdaten** : fonctions, taux, majorations, pauses, consommations.",
    "Gérer les **sauvegardes**, la restauration et la purge.",
    "Accéder au **Verlauf global** et à tous les écrans métier.",
  ],
  darfNicht: [
    "Vous retirer vous-même de la matrice des droits — le garde-fou l'interdit.",
    "Réparer automatiquement une anomalie **métier** : derrière chacune, il y a une décision que quelqu'un doit assumer.",
    "Lire un mot de passe : vous ne pouvez que le réinitialiser.",
    "Ouvrir un dossier médical sans laisser de trace — l'accès est enregistré comme pour tout le monde.",
  ],
  rolleNote: "La règle qui gouverne votre écran de diagnostic : **les anomalies techniques se réparent sans risque ; les anomalies métier, jamais automatiquement.** « Trois personnes au même moment à deux endroits » n'est pas un bug de données : c'est une planification à corriger par l'Einsatzleitung.",

  cockpit: {
    bild: "master__diagnose",
    legende: "**System-Health** — l'écran qui n'existe que pour vous.",
    txt: "Les contrôles automatiques passent l'application au crible et classent leurs constats en deux familles : ce qui se répare sans danger, et ce qui demande une décision humaine.",
    reperes: [
      { x: 30, y: 12, titre: "Le verdict", txt: "le nombre de constats, et le nombre de contrôles non exécutés faute de données chargées." },
      { x: 30, y: 20, titre: "La règle de séparation", txt: "« Technische Befunde lassen sich gefahrlos reparieren. Fachliche NIE automatisch. »" },
      { x: 25, y: 34, titre: "Un constat métier", txt: "[chip:rouge]BRAUCHT EINE FREIGABE[/chip] — par exemple trois personnes au même moment à deux endroits. La décision revient à l'Einsatzleitung." },
      { x: 25, y: 52, titre: "Un constat technique", txt: "[chip:ambre]TECHNISCH REPARIERBAR[/chip] — des clés hors schéma, par exemple. Réparable sans risque." },
      { x: 25, y: 75, titre: "Master-Schalter", txt: "les interrupteurs globaux, dont la Démo globale : tous les utilisateurs basculent dans une copie en ligne où rien ne compte." },
    ],
    apres: [
      "Combien de constats, et combien exigent une décision humaine ?",
      "Des traces de démo se sont-elles glissées dans les données réelles ?",
      "La Démo globale est-elle active ?",
      "Un compte a-t-il été créé ou désactivé récemment (Verlauf) ?",
    ],
  },

  navigation: [
    {
      grp: "Exclusif à l'Administrator", vues: [
        { label: "System-Health", txt: "les contrôles automatiques : anomalies techniques réparables, anomalies métier à faire trancher, et les Master-Schalter." },
      ],
    },
    {
      grp: "Comptes et paramétrage", vues: [
        { label: "Mein Konto", txt: "vos informations **et** la gestion des accès : inviter, changer un rôle, attribuer plusieurs rôles, réinitialiser, désactiver, supprimer." },
        { label: "Stammdaten", txt: "les données de référence : Mitarbeiter, fonctions, taux, majorations, pauses, consommations, droits d'écriture, mode Démo." },
        { label: "Speicher", txt: "les fichiers reçus, la libération d'espace et l'entretien du cache." },
        { label: "Verlauf", txt: "le journal global de toutes les décisions." },
      ],
    },
    {
      grp: "Tous les écrans métier", vues: [
        { label: "Zahlen-Cockpit · Berichte · Koordination · Ziele · Überwachung", txt: "la vue de la direction et du Teamleiter." },
        { label: "Cockpit · Wochenplan · Bilanz · Postfach · Durchführung", txt: "la production." },
        { label: "Kraftstoff · Fuhrpark (11 écrans) · Material · Leistungsnachweise", txt: "les files des services." },
        { label: "Rentabilität · Kosten-Zuordnung · Kostenmodell · Defizit-Analyse · Projekte", txt: "l'économie." },
        { label: "Lohn · Dokumente · Schulungen · Urlaub · Medizin. Unterlagen", txt: "paie et personnel — le médical reste tracé, même pour vous." },
      ],
    },
  ],

  arbeitstag: [
    { h: "Chaque matin", titre: "System-Health", txt: "Les constats du jour. Réparez le technique, transmettez le métier au service compétent. Un constat métier réparé par vous serait une décision prise à la place de quelqu'un." },
    { h: "À la demande", titre: "Les accès", txt: "Une arrivée, un départ, un changement de fonction. L'invitation est le seul chemin : personne ne peut se créer un compte." },
    { h: "Hebdomadaire", titre: "Le Verlauf", txt: "Parcourez le journal : créations de comptes, changements de rôle, suppressions. C'est votre contrôle de cohérence." },
    { h: "Ponctuel", titre: "Les Stammdaten", txt: "Une nouvelle fonction, un taux qui change, une consommation à ajuster. Ces réglages sont la **source unique** : ils se propagent partout." },
    { h: "Avant une formation", titre: "La Démo", txt: "Activez la Démo globale : tout le monde travaille dans une copie où rien ne compte. Coupez-la ensuite — et vérifiez qu'aucune trace n'est restée." },
    { h: "Régulier", titre: "Les sauvegardes", txt: "Une sauvegarde qu'on n'a jamais essayé de restaurer n'est pas une sauvegarde. Testez la restauration en Démo." },
  ],

  bereiche: [
    {
      id: "diagnose", titel: "System-Health — les contrôles automatiques",
      bild: "master__diagnose__voll",
      legende: "Deux familles de constats, deux traitements radicalement différents.",
      sehen: "Le nombre de constats et de contrôles non exécutés, puis chaque contrôle avec son verdict. En bas, les **Master-Schalter**.",
      tun: [
        "Ouvrir le détail d'un constat.",
        "Réparer un constat **technique**.",
        "Transmettre un constat **métier** au service compétent.",
        "Actionner un Master-Schalter.",
      ],
      status: [
        ["[chip:vert]🟢 en ordre[/chip]", "le contrôle passe."],
        ["[chip:ambre]🟠 TECHNISCH REPARIERBAR[/chip]", "réparable sans risque : clés hors schéma, format ancien."],
        ["[chip:rouge]🔴 BRAUCHT EINE FREIGABE[/chip]", "il y a une décision derrière : doublons de Schicht, personne à deux endroits."],
        ["[chip:gris]ⓘ nicht geprüft[/chip]", "le contrôle n'a pas pu tourner : les données ne sont pas chargées."],
      ],
      danach: [
        "Une réparation technique est inscrite au Verlauf, comme toute autre action.",
        "Un constat métier transmis devient une tâche chez le service concerné.",
        "Le contrôle « keine Demo-Spuren in den Echtdaten » est celui à surveiller après chaque session de démonstration.",
      ],
      att: "Ne réparez jamais « trois personnes à deux endroits » vous-même. Le doublon désigne une planification incohérente : seule l'Einsatzleitung sait laquelle des deux Schichten est la bonne — et sa décision a des conséquences sur la paie.",
    },
    {
      id: "konto", titel: "Mein Konto — les accès de toute la maison",
      bild: "master__konto__voll",
      legende: "Inviter, changer un rôle, attribuer plusieurs profils, réinitialiser, désactiver.",
      sehen: "Vos informations personnelles, puis le bloc **Team & Rollen** : le formulaire d'invitation (e-mail + rôle) et la liste des accès existants avec leur rôle, leur statut et leurs actions.",
      tun: [
        "**Einladen** — inviter une personne avec un rôle.",
        "**✎ Rollen** — attribuer **plusieurs** rôles à un même compte.",
        "**Reset** — envoyer une réinitialisation de mot de passe.",
        "**Deaktivieren** — couper l'accès sans supprimer l'historique.",
        "**Löschen** — supprimer un accès.",
      ],
      status: [
        ["[chip:vert]✓ Aktiv[/chip]", "l'accès fonctionne."],
        ["[chip:gris]deaktiviert[/chip]", "l'accès est coupé, l'historique reste."],
        ["**Multi-profils**", "un compte peut porter plusieurs rôles ; une page de choix apparaît à la connexion."],
      ],
      danach: [
        "Le rôle est enregistré immédiatement ; la personne le voit à sa prochaine ouverture de l'app.",
        "**Personne ne peut se créer un compte** : l'accès se donne uniquement sur invitation.",
        "Pour donner plusieurs profils à quelqu'un, n'invitez pas deux fois la même adresse — utilisez **✎ Rollen**.",
      ],
      att: "**Deaktivieren** plutôt que **Löschen** pour un départ. La désactivation coupe l'accès tout en gardant l'historique : les décisions passées de cette personne restent attribuables. Une suppression rend le Verlauf plus difficile à lire.",
    },
    {
      id: "rechte", titel: "Les droits d'écriture — la matrice",
      bild: "master__stamm__voll",
      legende: "La règle standard est modifiable ; deux garde-fous ne le sont pas.",
      sehen: "Dans les Stammdaten, la section des droits d'écriture par domaine : **Einsatztabelle**, **Material**, **Fuhrpark**, chacun avec la liste des profils autorisés.",
      tun: [
        "Ajouter ou retirer un profil pour un domaine.",
        "Revenir à la règle standard en vidant la surcharge.",
      ],
      status: [
        ["**Standard — plan**", "Administrator, Geschäftsführung, Teamleiter, Einsatzleitung."],
        ["**Standard — matériel**", "les mêmes, plus la Materialwirtschaft."],
        ["**Standard — Fuhrpark**", "Administrator, Geschäftsführung, Fuhrpark."],
      ],
      danach: [
        "**L'Administrator n'est jamais retirable** : sinon un réglage malheureux verrouillerait l'app sans personne pour la rouvrir.",
        "Une surcharge vide ou illisible retombe sur la règle standard — jamais sur « personne ne peut écrire ».",
        "Seuls l'Administrator, la Geschäftsführung et le Teamleiter peuvent modifier cette matrice.",
      ],
      att: "Une modification de la matrice change le travail quotidien de plusieurs personnes sans les prévenir. Annoncez-la avant de l'appliquer, et notez la raison — le Verlauf garde le changement, pas son intention.",
    },
    {
      id: "demo", titel: "Le mode Démo — global ou individuel",
      bild: "master__diagnose",
      legende: "Deux démos différentes : la vôtre, et celle de toute la maison.",
      sehen: "Le Master-Schalter **Globale Demo** dans System-Health, et le bouton **Demo-Modus starten** dans les Stammdaten.",
      tun: [
        "Activer la démo **individuelle** pour vous entraîner ou former quelqu'un.",
        "Activer la **Démo globale** : tous les utilisateurs basculent dans une copie en ligne partagée.",
        "La couper et vérifier qu'aucune trace ne subsiste.",
      ],
      status: [
        ["**Démo individuelle**", "locale, en mémoire : rien ne quitte votre navigateur."],
        ["**Démo globale**", "en ligne et partagée : les écritures partent dans un monde parallèle, préfixé, qui ne compte pas."],
      ],
      danach: [
        "Les comptes, les invitations et les préférences d'interface restent **réels** même en démo globale.",
        "Le contrôle « keine Demo-Spuren in den Echtdaten » du System-Health vérifie qu'aucune donnée de test n'a fui.",
      ],
      att: "La Démo globale fait basculer **tout le monde**, y compris les Mitarbeiter sur le terrain. Prévenez avant de l'activer : quelqu'un qui confirme une Schicht en démo croira l'avoir confirmée pour de bon.",
    },
    {
      id: "stamm", titel: "Stammdaten — la source unique",
      bild: "master__stamm",
      legende: "Ce qui est réglé ici se propage partout, sans ressaisie.",
      sehen: "Les Mitarbeiter, les fonctions et leurs taux, les majorations, les pauses, les consommations de véhicules, les droits d'écriture, l'import Excel et le mode Démo.",
      tun: [
        "Créer une fonction, régler un taux.",
        "Modifier les règles de majoration et de pause.",
        "Importer un fichier de planification.",
        "Lancer ou arrêter le mode Démo.",
      ],
      danach: [
        "Les champs de conditions (NZ / SZ / FZ) écrivent **directement** les règles de majoration de la paie, et le Nachweis en dérive ses taux : il n'y a qu'une seule source.",
        "Un taux modifié recalcule le mois en cours.",
      ],
    },
    {
      id: "verlauf", titel: "Verlauf — le contrôle de cohérence",
      bild: "master__verlauf__voll",
      legende: "Votre outil de contrôle : ce qui a été fait, par qui, quand, avec quel motif.",
      sehen: "Chaque décision de l'app, filtrable par domaine et par période, exportable en CSV.",
      tun: [
        "Filtrer sur un domaine sensible (comptes, rôles, suppressions).",
        "Exporter pour un audit.",
        "Retrouver l'origine d'un changement contesté.",
      ],
      danach: [
        "Le Verlauf ne se corrige jamais. Vos propres actions y figurent au même titre que les autres.",
      ],
    },
    {
      id: "speicher", titel: "Speicher — l'espace et les fichiers",
      bild: "master__speicher",
      legende: "Libérer de la place ne supprime jamais un statut ni une preuve de contrôle.",
      sehen: "Les fichiers par semaine et par catégorie, et les outils d'entretien du cache.",
      tun: [
        "Libérer les fichiers d'une semaine.",
        "Supprimer tous les uploads reçus.",
        "Vider le cache local et recharger.",
      ],
      att: "Un fichier libéré n'est pas récupérable. Les statuts, les noms et les preuves restent — mais si un client réclame le document original six mois plus tard, il ne sera plus là. N'utilisez cet écran que sur des périodes archivées ailleurs.",
    },
  ],

  procedures: [
    {
      num: "A1", titre: "Ouvrir un accès",
      ziel: "Donner à une nouvelle personne le bon rôle, du premier coup.",
      voraussetzung: "Son adresse e-mail professionnelle, et le rôle décidé avec la direction.",
      etapes: [
        { t: "Ouvrez **Mein Konto → Team & Rollen**.", d: "Le formulaire d'invitation attend une adresse et un rôle.", bild: "master__konto" },
        { t: "Choisissez le rôle avec précision.", d: "Le rôle décide de tout ce que la personne verra. Un rôle trop large est un risque ; un rôle trop étroit, un appel au support dès le premier jour." },
        { t: "**Einladen**.", d: "La personne reçoit un lien et choisit son mot de passe. Vous ne le connaîtrez jamais." },
        { t: "Si elle a plusieurs fonctions, utilisez **✎ Rollen**.", d: "N'invitez pas deux fois la même adresse : un compte par personne, plusieurs rôles possibles." },
      ],
      systemreaktion: [
        "Le rôle est enregistré immédiatement et s'applique à la prochaine ouverture.",
        "Un compte multi-rôles affiche une page de choix du profil à la connexion.",
        "L'opération est inscrite au Verlauf.",
      ],
      betroffen: [
        ["La personne", "elle voit exactement ce que son rôle autorise"],
        ["Geschäftsführung", "elle partage la responsabilité d'attribution des rôles"],
      ],
      wichtig: "**Achtung — action administrative.** Un rôle mal attribué ouvre des données que la personne ne devrait pas voir (coûts, dossiers, notes). Vérifiez le rôle avant d'envoyer l'invitation, pas après.",
      ergebnis: "Le compte apparaît en [chip:vert]✓ Aktiv[/chip] avec le bon rôle, et la personne peut se connecter.",
    },
    {
      num: "A2", titre: "Traiter les constats du System-Health",
      ziel: "Réparer ce qui est réparable, et faire décider le reste.",
      voraussetzung: "Des constats affichés à l'ouverture de l'écran.",
      etapes: [
        { t: "Ouvrez **System-Health**.", d: "Les constats sont classés en techniques et métier.", bild: "master__diagnose" },
        { t: "Traitez les **techniques**.", d: "Clés hors schéma, formats anciens : la réparation est sans risque et tracée." },
        { t: "Transmettez les **métier**.", d: "Doublons de Schicht, personne à deux endroits : assignez une tâche à l'Einsatzleitung avec le détail." },
        { t: "Vérifiez « keine Demo-Spuren ».", d: "Surtout après une session de démonstration ou de formation." },
      ],
      systemreaktion: [
        "Chaque réparation est inscrite au Verlauf.",
        "Les contrôles marqués « nicht geprüft » n'ont pas pu tourner faute de données chargées — ce n'est pas un échec.",
      ],
      betroffen: [
        ["Einsatzleitung", "les incohérences de planification"],
        ["Le service concerné", "selon le domaine du constat"],
      ],
      wichtig: "**Achtung — action administrative.** Une réparation automatique d'un constat métier écrase une décision humaine sans que personne ne l'ait prise. C'est exactement ce que l'application refuse de faire toute seule : ne le faites pas non plus.",
      ergebnis: "Les constats techniques sont à zéro, et chaque constat métier porte une tâche assignée.",
    },
    {
      num: "A3", titre: "Modifier les droits d'écriture",
      ziel: "Adapter la règle standard à une organisation particulière, sans casser l'accès.",
      voraussetzung: "Une décision prise avec la Geschäftsführung ou le Teamleiter.",
      etapes: [
        { t: "Ouvrez **Stammdaten → droits d'écriture**.", d: "Trois domaines : Einsattabelle, Material, Fuhrpark.", bild: "master__stamm" },
        { t: "Ajoutez ou retirez un profil.", d: "Rappel : l'Administrator reste toujours, quoi que vous fassiez." },
        { t: "Prévenez les personnes concernées.", d: "Leur écran va changer sans qu'elles l'aient demandé." },
        { t: "Vérifiez avec un compte de test, en Démo.", d: "Ouvrez la démo, basculez sur le profil concerné, et regardez ce qu'il peut réellement faire." },
      ],
      systemreaktion: [
        "La surcharge remplace la règle standard, domaine par domaine.",
        "Une surcharge vide ou illisible retombe sur le standard — jamais sur « personne ne peut écrire ».",
        "L'Administrator est réinjecté automatiquement s'il a été omis.",
      ],
      betroffen: [
        ["Tous les profils du domaine", "leur capacité d'écriture change"],
        ["Teamleiter · Geschäftsführung", "ils partagent ce droit"],
      ],
      wichtig: "**Achtung — action administrative.** Retirer l'écriture du plan à l'Einsatzleitung arrête la production. Testez toujours en Démo avant d'appliquer en réel.",
      ergebnis: "Le domaine porte la nouvelle liste, et un test en Démo confirme le comportement attendu.",
    },
    {
      num: "A4", titre: "Activer et couper la Démo globale",
      ziel: "Former ou démontrer sans toucher aux données réelles — et sortir proprement.",
      voraussetzung: "Une annonce faite à tous les utilisateurs concernés.",
      etapes: [
        { t: "Prévenez.", d: "Tout le monde bascule, y compris les Mitarbeiter. Quelqu'un qui confirme une Schicht en démo croira l'avoir confirmée." },
        { t: "**System-Health → Master-Schalter → Globale Demo**.", d: "Une copie en ligne de l'état réel est prise ; les écritures partent dans un monde parallèle.", bild: "master__diagnose" },
        { t: "Travaillez librement.", d: "Rien ne compte. Les comptes, les invitations et les préférences d'interface restent réels." },
        { t: "Coupez, puis vérifiez.", d: "Repassez en réel, puis contrôlez « keine Demo-Spuren in den Echtdaten » dans les contrôles automatiques." },
      ],
      systemreaktion: [
        "Les écritures de démo sont préfixées et isolées ; le réel n'est jamais touché.",
        "À la coupure, l'exploitation reprend exactement là où elle en était.",
      ],
      betroffen: [
        ["Tous les utilisateurs", "y compris les Mitarbeiter sur le terrain"],
      ],
      wichtig: "**Achtung — action administrative.** N'activez jamais la Démo globale un matin de planification. Les confirmations données pendant la démo ne compteront pas, et personne ne le saura.",
      ergebnis: "Le bandeau de démo a disparu, et le contrôle « keine Demo-Spuren » est vert.",
    },
    {
      num: "A5", titre: "Sauvegarder et restaurer",
      ziel: "Pouvoir revenir en arrière — et le savoir avant d'en avoir besoin.",
      voraussetzung: "Un accès aux Stammdaten.",
      etapes: [
        { t: "Créez une sauvegarde.", d: "Avant toute opération lourde : import massif, changement de règles, purge." },
        { t: "Testez la restauration **en Démo**.", d: "Une sauvegarde qu'on n'a jamais restaurée n'est pas une sauvegarde." },
        { t: "En cas de problème réel, restaurez.", d: "Prévenez avant : une restauration écrase le travail fait depuis le point de sauvegarde." },
      ],
      systemreaktion: [
        "La sauvegarde couvre l'ensemble des clés d'exploitation.",
        "La restauration remplace l'état courant : ce qui a été fait entre-temps est perdu.",
      ],
      betroffen: [
        ["Tous les services", "toute donnée saisie depuis le point de sauvegarde"],
      ],
      wichtig: "**Achtung — action irréversible.** Une restauration ne se défait pas. Faites une sauvegarde de l'état **actuel** avant de restaurer un état ancien : vous aurez au moins le choix.",
      ergebnis: "La restauration est faite, les services sont prévenus, et une sauvegarde du dernier état existe.",
    },
  ],

  hintergrund: [
    {
      titre: "Quand vous attribuez un rôle",
      txt: "Le rôle ne pilote pas un affichage : il pilote un droit, appliqué côté serveur.",
      chaine: [
        { t: "Rôle attribué" }, { t: "Menu", s: "recomposé" }, { t: "Écritures", s: "autorisées ou non" },
        { t: "Notifications", s: "cloisonnées par domaine" }, { t: "Verlauf", s: "trace de l'attribution" },
      ],
      geprueft: ["qu'un écran absent du menu n'est pas atteignable autrement", "qu'un compte peut porter plusieurs rôles sans double compte"],
    },
    {
      titre: "Quand vous modifiez la matrice des droits",
      txt: "Un réglage global, avec deux protections qui ne se négocient pas.",
      chaine: [
        { t: "Surcharge" }, { t: "Domaine", s: "plan / matériel / Fuhrpark" }, { t: "Administrator", s: "toujours conservé" },
        { t: "Surcharge vide", s: "retour au standard" }, { t: "Écrans concernés", s: "recomposés" },
      ],
      geprueft: ["que l'Administrator est réinjecté s'il a été omis", "qu'une surcharge illisible ne bloque jamais tout le monde"],
    },
    {
      titre: "Quand vous activez la Démo globale",
      txt: "Un monde parallèle en ligne, partagé, qui ne compte pas — mais qui ressemble au vrai.",
      chaine: [
        { t: "Démo globale" }, { t: "Tous les utilisateurs", s: "basculés" }, { t: "Écritures", s: "préfixées, isolées" },
        { t: "Réel", s: "intact" }, { t: "Coupure" }, { t: "Contrôle", s: "keine Demo-Spuren" },
      ],
      geprueft: ["que les comptes et préférences restent réels", "qu'aucune trace ne subsiste après la coupure"],
    },
  ],

  zusammen: [
    ["**Geschäftsführung**", "elle décide des rôles avec vous, et partage la matrice des droits."],
    ["**Teamleiter**", "il partage aussi ce droit, et vous remonte les blocages structurels."],
    ["**Einsatzleitung**", "elle tranche les constats métier du System-Health : c'est sa décision, pas la vôtre."],
    ["**Verwaltung**", "seule à voir les dossiers médicaux — vous aussi, mais avec la même traçabilité."],
    ["**Tous les services**", "vous voyez leurs écrans pour vérifier, pas pour travailler à leur place."],
  ],

  voisins: [
    { ic: "💼", titre: "Geschäftsführung", txt: "avec qui vous décidez des rôles", href: "geschaeftsfuehrung.html" },
    { ic: "🎯", titre: "Teamleiter", txt: "qui partage la matrice des droits", href: "teamleiter.html" },
    { ic: "🧭", titre: "Einsatzleitung", txt: "à qui reviennent les constats métier", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Constat System-Health**", "une anomalie technique ou métier a été détectée."],
      ["**Erreur applicative capturée**", "le journal de diagnostic a enregistré une erreur."],
      ["**Escalade**", "un blocage remonté par les services."],
      ["**Tâche assignée**", "par la direction."],
    ],
    ausgeloest: [
      ["Vous attribuez un rôle", "la personne, à sa prochaine ouverture"],
      ["Vous désactivez un accès", "la personne perd l'accès immédiatement"],
      ["Vous modifiez la matrice des droits", "tous les profils du domaine"],
      ["Vous activez la Démo globale", "tous les utilisateurs, sans exception"],
    ],
  },

  fehler: [
    {
      titre: "« J'ai supprimé un compte et le Verlauf est illisible »",
      erkennen: "Des décisions passées n'ont plus d'auteur identifiable.",
      loesen: "Pour un départ, utilisez **Deaktivieren**, pas **Löschen** : l'accès est coupé, l'historique reste attribuable. La suppression est faite pour une erreur de saisie, pas pour un départ.",
      danach: "Un compte désactivé ne consomme rien et ne peut plus se connecter — sans dégrader la traçabilité.",
    },
    {
      titre: "« J'ai invité deux fois la même personne »",
      erkennen: "Deux comptes pour un seul e-mail, ou une invitation qui échoue.",
      loesen: "Un compte par adresse. Pour donner plusieurs fonctions à quelqu'un, utilisez **✎ Rollen** sur son compte existant : il obtiendra une page de choix du profil à la connexion.",
      danach: "La personne bascule entre ses profils sans se déconnecter, depuis Mein Konto.",
    },
    {
      titre: "« Un profil ne peut plus rien écrire »",
      erkennen: "Après un changement de matrice, un service se plaint de ne plus pouvoir travailler.",
      loesen: "Vérifiez la surcharge du domaine. Une liste vide **devrait** retomber sur le standard ; si le profil a été explicitement retiré, remettez-le. Testez en Démo avant de conclure.",
      danach: "La capacité d'écriture revient au prochain chargement de l'écran.",
    },
    {
      titre: "« Des données de test sont dans les données réelles »",
      erkennen: "Le contrôle « keine Demo-Spuren in den Echtdaten » n'est plus vert.",
      loesen: "Cela signifie qu'une écriture a échappé à l'isolement — le plus souvent parce qu'une session travaillait hors du mode démo pendant une démonstration. Identifiez les enregistrements via le détail du constat, et supprimez-les.",
      danach: "Le contrôle repasse au vert et les statistiques redeviennent fiables.",
    },
    {
      titre: "« J'ai réparé une anomalie métier automatiquement »",
      erkennen: "Un doublon de Schicht a disparu sans que personne n'ait décidé lequel garder.",
      loesen: "Il n'y a pas de retour arrière propre : consultez le **Verlauf** pour retrouver l'état d'avant, et faites trancher l'Einsatzleitung sur la base des faits. À l'avenir, transmettez au lieu de réparer.",
      danach: "La planification est corrigée par celui qui en a la responsabilité — et la paie suit.",
    },
  ],

  checkliste: {
    morgens: [
      "**System-Health** : combien de constats, et de quelle famille ?",
      "Le contrôle « keine Demo-Spuren » est-il vert ?",
      "Un compte a-t-il été créé ou modifié hier (Verlauf) ?",
      "Une escalade technique attend-elle ?",
    ],
    abends: [
      "Réparer les constats techniques restants.",
      "Assigner les constats métier au service compétent.",
      "Vérifier les demandes d'accès traitées aujourd'hui.",
      "Confirmer qu'aucune Démo globale n'est restée active.",
    ],
  },

  quickref: [
    ["Inviter quelqu'un", "Mein Konto → Team & Rollen", "un compte par e-mail"],
    ["Donner plusieurs rôles", "✎ Rollen sur le compte", "jamais deux invitations"],
    ["Couper un accès", "Deaktivieren", "préférez-le à Löschen"],
    ["Réinitialiser un mot de passe", "Reset", "vous ne le lisez jamais"],
    ["Voir la santé de l'app", "System-Health", "technique vs métier"],
    ["Changer les droits d'écriture", "Stammdaten", "l'Administrator reste toujours"],
    ["Basculer toute la maison en démo", "Master-Schalter → Globale Demo", "prévenez avant"],
    ["Vérifier après une démo", "keine Demo-Spuren", "à faire systématiquement"],
    ["Retrouver une action", "Verlauf", "filtrable, exportable"],
    ["Libérer de l'espace", "Speicher", "les fichiers partent, pas les preuves"],
  ],

  faq: [
    ["Pourquoi ne puis-je pas réparer automatiquement un constat métier ?", "Parce qu'il n'y a pas de bonne réponse technique. « Trois personnes à deux endroits » signifie qu'une planification est fausse : laquelle ? La réponse change les heures payées. Elle appartient à l'Einsatzleitung."],
    ["Puis-je lire le mot de passe de quelqu'un ?", "Non. Vous pouvez seulement envoyer une réinitialisation. C'est vrai même pour vous : personne dans l'entreprise ne lit un mot de passe."],
    ["Que se passe-t-il si je me retire de la matrice des droits ?", "Rien : le garde-fou vous réinjecte automatiquement. Sans lui, un réglage malheureux verrouillerait l'application sans personne pour la rouvrir."],
    ["La Démo globale peut-elle abîmer les données réelles ?", "Non : les écritures sont préfixées et isolées. Le vrai risque est humain — quelqu'un qui confirme une Schicht en démo croira l'avoir confirmée. Prévenez avant d'activer."],
    ["Dois-je supprimer les anciens comptes ?", "Non — désactivez-les. La suppression rend le Verlauf plus difficile à lire, et la traçabilité est ce qui protège l'entreprise."],
    ["Que veut dire « nicht geprüft (keine Daten geladen) » ?", "Le contrôle n'a pas pu tourner parce que les données du domaine n'étaient pas chargées dans la session. Ouvrez l'écran concerné puis relancez le diagnostic."],
  ],

  glossar: [
    ["**System-Health / Diagnose**", "l'écran des contrôles automatiques, exclusif à l'Administrator."],
    ["**Master-Schalter**", "les interrupteurs globaux, dont la Démo globale."],
    ["**Globale Demo**", "une copie en ligne partagée où rien ne compte."],
    ["**Schreibrechte**", "la matrice qui décide qui peut écrire dans quel domaine."],
    ["**Multi-profils**", "un compte portant plusieurs rôles, avec une page de choix à la connexion."],
    ["**Befund**", "un constat du diagnostic : technique ou métier."],
  ],

  veux: [
    { q: "**ouvrir un accès** à quelqu'un", ou: "§ 7 · procédure A1" },
    { q: "**traiter les constats** du diagnostic", ou: "§ 7 · procédure A2" },
    { q: "**modifier les droits d'écriture**", ou: "§ 7 · procédure A3" },
    { q: "**basculer toute la maison en démo**", ou: "§ 7 · procédure A4" },
    { q: "**sauvegarder ou restaurer**", ou: "§ 7 · procédure A5" },
    { q: "**donner plusieurs rôles** à une personne", ou: "§ 6 · Mein Konto" },
    { q: "**retrouver qui a fait quoi**", ou: "§ 6 · Verlauf" },
    { q: "**vérifier après une démonstration**", ou: "§ 6 · Le mode Démo" },
  ],

  quickstart: {
    sous: "Trois écrans qui n'existent que pour vous — et une règle qui gouverne tout.",
    intro: "**Le technique se répare, le métier se fait décider.** Le reste de votre fonction tient dans les comptes, les droits et les sauvegardes.",
    bereiche: [
      ["**System-Health**", "les contrôles automatiques et les Master-Schalter"],
      ["**Mein Konto → Team & Rollen**", "inviter, changer un rôle, désactiver"],
      ["**Stammdaten**", "taux, majorations, droits d'écriture, démo"],
      ["**Verlauf**", "qui a fait quoi, partout"],
      ["**Speicher**", "l'espace et les fichiers"],
    ],
    morgens: [
      "Ouvrir **System-Health** : combien de constats, de quelle famille ?",
      "Vérifier « keine Demo-Spuren in den Echtdaten ».",
      "Parcourir le Verlauf sur les comptes et les rôles.",
      "Traiter les demandes d'accès.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Réparer les constats techniques restants.",
      "Assigner les constats métier au bon service.",
      "Confirmer qu'aucune Démo globale n'est restée active.",
      "Vérifier qu'une sauvegarde récente existe.",
    ],
    regeln: [
      "**Le technique se répare, le métier se fait décider.**",
      "**Deaktivieren plutôt que Löschen** — la traçabilité protège l'entreprise.",
      "**Un compte par personne**, plusieurs rôles si nécessaire.",
      "**Testez tout changement de droits en Démo** avant de l'appliquer.",
      "**Prévenez avant d'activer la Démo globale** : tout le monde bascule.",
    ],
    wenn: [
      ["Le Verlauf devient illisible", "des comptes ont été supprimés au lieu d'être désactivés"],
      ["Un profil ne peut plus écrire", "vérifiez la surcharge du domaine, testez en Démo"],
      ["Des données de test dans le réel", "une session travaillait hors démo — supprimez via le détail du constat"],
      ["Un constat métier a été réparé par erreur", "retrouvez l'état d'avant dans le Verlauf, faites trancher le service"],
      ["Un contrôle dit « nicht geprüft »", "ouvrez l'écran concerné, puis relancez le diagnostic"],
    ],
  },
};
