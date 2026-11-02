export default {
  id: "administrator",
  rolle: "master",
  ic: "👑",
  titel: "Administrateur",
  farbe: "#3A4A5E",
  mission: "Gestion des comptes et des rôles, droits d'écriture, contrôles techniques, sauvegardes, environnements de démonstration.",
  intro: "Certaines opérations de ce profil sont irréversibles. Trois éléments lui sont réservés : l'écran **État du système**, les **Master-Schalter** et la matrice des **droits d'écriture**. Les autres écrans sont accessibles en consultation, dans les mêmes conditions que pour la direction générale.",

  darf: [
    "Créer, modifier et désactiver les **comptes** : invitation, rôle, multi-profils, réinitialisation de mot de passe.",
    "Modifier la **matrice des droits d'écriture** (plan, matériel, parc auto).",
    "Ouvrir le **État du système** : contrôles automatiques, anomalies techniques et métier.",
    "Actionner les **Master-Schalter**, dont la **Démo globale**.",
    "Tenir les **Données de base** : fonctions, taux, majorations, pauses, consommations.",
    "Gérer les **sauvegardes**, la restauration et la purge.",
    "Accéder au **Historique global** et à tous les écrans métier.",
  ],
  darfNicht: [
    "Retirer l'administrateur de la matrice des droits : l'opération est refusée.",
    "Corriger automatiquement une anomalie **métier** : chacune correspond à une décision relevant d'un service.",
    "Lire un mot de passe : seule la réinitialisation est possible.",
    "Ouvrir un dossier médical sans enregistrement : l'accès est tracé pour tous les profils.",
  ],
  rolleNote: "Les anomalies techniques peuvent être corrigées automatiquement ; les anomalies métier ne le sont jamais. Une double affectation simultanée relève d'une correction de planification par la direction des opérations.",

  cockpit: {
    bild: "master__diagnose",
    legende: "Écran **État du système**, réservé à l'administrateur.",
    txt: "Les contrôles automatiques classent leurs constats en deux catégories : anomalies techniques corrigeables et anomalies métier requérant une décision.",
    reperes: [
      { x: 30, y: 12, titre: "Synthèse", txt: "nombre de constats et de contrôles non exécutés faute de données chargées." },
      { x: 30, y: 20, titre: "Règle de séparation", txt: "« Technische Befunde lassen sich gefahrlos reparieren. Fachliche NIE automatisch. »" },
      { x: 25, y: 34, titre: "Constat métier", txt: "[chip:rouge]BRAUCHT EINE FREIGABE[/chip] : par exemple une double affectation simultanée. La décision relève de la direction des opérations." },
      { x: 25, y: 52, titre: "Constat technique", txt: "[chip:ambre]TECHNISCH REPARIERBAR[/chip] : clés hors schéma, formats obsolètes. Correction sans risque." },
      { x: 25, y: 75, titre: "Master-Schalter", txt: "commutateurs globaux, dont la démonstration globale : l'ensemble des utilisateurs bascule dans une copie sans effet sur les données réelles." },
    ],
    apres: [
      "Nombre de constats et part requérant une décision.",
      "Présence de données de démonstration dans les données réelles.",
      "État du commutateur de démonstration globale.",
      "Créations et désactivations de comptes récentes (journal).",
    ],
  },

  navigation: [
    {
      grp: "Exclusif à l'administrateur", vues: [
        { label: "état du système", txt: "les contrôles automatiques : anomalies techniques réparables, anomalies métier à faire trancher, et les Master-Schalter." },
      ],
    },
    {
      grp: "Comptes et paramétrage", vues: [
        { label: "Mon compte", txt: "informations personnelles et gestion des accès : invitation, modification de rôle, attribution de plusieurs rôles, réinitialisation, désactivation, suppression." },
        { label: "données de base", txt: "les données de référence : collaborateur, fonctions, taux, majorations, pauses, consommations, droits d'écriture, mode Démo." },
        { label: "stockage", txt: "les fichiers reçus, la libération d'espace et l'entretien du cache." },
        { label: "historique", txt: "le journal global de toutes les décisions." },
      ],
    },
    {
      grp: "Tous les écrans métier", vues: [
        { label: "tableau chiffré · rapports · coordination · objectifs · Suivi", txt: "la vue de la direction et du chef d'équipe." },
        { label: "Tableau de bord · planning semaine · Bilan · Boîte · réalisation", txt: "la production." },
        { label: "carburant · parc auto (11 écrans) · matériel · justificatifs de prestation", txt: "les files des services." },
        { label: "rentabilité · affectation des coûts · modèle de coûts · analyse des déficits · Projekte", txt: "l'économie." },
        { label: "salaire · documents · formations · congés · Documents médicaux", txt: "paie et personnel ; l'accès aux documents médicaux reste enregistré." },
      ],
    },
  ],

  arbeitstag: [
    { h: "Chaque matin", titre: "état du système", txt: "Constats du jour. Les constats techniques sont corrigés ; les constats métier sont transmis au service compétent." },
    { h: "À la demande", titre: "Les accès", txt: "Arrivée, départ ou changement de fonction. L'accès est créé uniquement par invitation." },
    { h: "Hebdomadaire", titre: "L'historique", txt: "Consultation du journal : créations de comptes, modifications de rôle, suppressions. Ce contrôle porte sur la cohérence des accès." },
    { h: "Ponctuel", titre: "Les données de base", txt: "Ajout d'une fonction, modification d'un taux ou d'une consommation. Ces paramètres constituent la source unique et s'appliquent à l'ensemble de l'application." },
    { h: "Avant une formation", titre: "La Démo", txt: "L'activation de la démonstration globale bascule l'ensemble des utilisateurs dans une copie sans effet. Après désactivation, le contrôle des traces est effectué." },
    { h: "Régulier", titre: "Les sauvegardes", txt: "La restauration doit être testée en mode démonstration." },
  ],

  bereiche: [
    {
      id: "diagnose", titel: "état du système — les contrôles automatiques",
      bild: "master__diagnose__voll",
      legende: "Deux catégories de constats, deux modes de traitement.",
      sehen: "Le nombre de constats et de contrôles non exécutés, puis chaque contrôle avec son verdict. En bas, les **Master-Schalter**.",
      tun: [
        "Ouvrir le détail d'un constat.",
        "Corriger un constat **technique**.",
        "Transmettre un constat **métier** au service compétent.",
        "Actionner un Master-Schalter.",
      ],
      status: [
        ["[chip:vert]🟢 en ordre[/chip]", "le contrôle passe."],
        ["[chip:ambre]🟠 TECHNISCH REPARIERBAR[/chip]", "réparable sans risque : clés hors schéma, format ancien."],
        ["[chip:rouge]🔴 BRAUCHT EINE FREIGABE[/chip]", "il y a une décision derrière : doublons de mission, personne à deux endroits."],
        ["[chip:gris]ⓘ non contrôlé[/chip]", "le contrôle n'a pas pu tourner : les données ne sont pas chargées."],
      ],
      danach: [
        "Une correction technique est inscrite au journal.",
        "Un constat métier transmis devient une tâche chez le service concerné.",
        "Le contrôle « aucune trace de démonstration dans les données réelles » est vérifié après chaque session de démonstration.",
      ],
      att: "Une double affectation simultanée ne doit pas être corrigée depuis ce profil : la mission à conserver relève de la direction des opérations, et la décision a une incidence sur la paie.",
    },
    {
      id: "konto", titel: "Mon compte — les accès de toute la maison",
      bild: "master__konto__voll",
      legende: "Invitation, modification de rôle, attribution de plusieurs profils, réinitialisation, désactivation.",
      sehen: "Informations personnelles, puis bloc **Team & Rôles** : formulaire d'invitation (adresse et rôle) et liste des accès existants avec leur rôle, leur statut et les actions disponibles.",
      tun: [
        "**Inviter** — inviter une personne avec un rôle.",
        "**✎ Rôles** — attribuer **plusieurs** rôles à un même compte.",
        "**Reset** — envoyer une réinitialisation de mot de passe.",
        "**Désactiver** — couper l'accès sans supprimer l'historique.",
        "**Supprimer** — supprimer un accès.",
      ],
      status: [
        ["[chip:vert]✓ actif[/chip]", "l'accès fonctionne."],
        ["[chip:gris]deaktiviert[/chip]", "l'accès est coupé, l'historique reste."],
        ["**Multi-profils**", "un compte peut porter plusieurs rôles ; une page de choix apparaît à la connexion."],
      ],
      danach: [
        "Le rôl'est enregistré immédiatement ; la personne le voit à sa prochaine ouverture de l'app.",
        "**Personne ne peut se créer un compte** : l'accès se donne uniquement sur invitation.",
        "Pour donner plusieurs profils à quelqu'un, n'invitez pas deux fois la même adresse — utilisez **✎ Rôles**.",
      ],
      att: "En cas de départ, la désactivation est préférable à la suppression : l'accès est coupé et l'historique reste attribuable. La suppression rend le journal moins exploitable.",
    },
    {
      id: "rechte", titel: "Les droits d'écriture — la matrice",
      bild: "master__stamm__voll",
      legende: "La règle standard est modifiable, dans la limite de deux garanties.",
      sehen: "Dans les données de base, la section des droits d'écriture par domaine : **Tableau des missions**, **Matériel**, **Parc auto**, chacun avec la liste des profils autorisés.",
      tun: [
        "Ajouter ou retirer un profil pour un domaine.",
        "Revenir à la règle standard en vidant la surcharge.",
      ],
      status: [
        ["**Standard — plan**", "administrateur, direction générale, chef d'équipe, direction des opérations."],
        ["**Standard — matériel**", "les mêmes, plus la gestion du matériel."],
        ["**Standard — Parc auto**", "administrateur, direction générale, parc auto."],
      ],
      danach: [
        "**L'Administrateur n'est jamais retirable** : sinon un réglage malheureux verrouillerait l'app sans personne pour la rouvrir.",
        "Une surcharge vide ou illisible retombe sur la règle standard — jamais sur « personne ne peut écrire ».",
        "Seuls l'administrateur, la direction générale et le chef d'équipe peuvent modifier cette matrice.",
      ],
      att: "Une modification de la matrice affecte plusieurs profils sans notification préalable. Elle est annoncée aux personnes concernées ; le journal enregistre la modification, non son motif.",
    },
    {
      id: "demo", titel: "Le mode Démo — global ou individuel",
      bild: "master__diagnose",
      legende: "Deux modes distincts : démonstration individuelle et démonstration globale.",
      sehen: "Le Master-Schalter **Globale Demo** dans état du système, et le bouton **Demo-Modus starten** dans les données de base.",
      tun: [
        "Activer la démonstration individuelle à des fins d'essai ou de formation.",
        "Activer la **Démo globale** : tous les utilisateurs basculent dans une copie en ligne partagée.",
        "La couper et vérifier qu'aucune trace ne subsiste.",
      ],
      status: [
        ["**Démo individuelle**", "locale, en mémoire : aucune donnée ne quitte le navigateur."],
        ["**Démo globale**", "en ligne et partagée : les écritures partent dans un monde parallèle, préfixé, qui ne compte pas."],
      ],
      danach: [
        "Les comptes, les invitations et les préférences d'interface restent **réels** même en démo globale.",
        "Le contrôle « aucune trace de démonstration dans les données réelles » de l'état du système vérifie qu'aucune donnée de test n'a fui.",
      ],
      att: "La démonstration globale s'applique à tous les utilisateurs, y compris les collaborateurs. Une information préalable est nécessaire : une confirmation saisie dans ce mode n'a aucun effet.",
    },
    {
      id: "stamm", titel: "données de base — la source unique",
      bild: "master__stamm",
      legende: "Les paramètres définis ici s'appliquent à l'ensemble de l'application.",
      sehen: "Les collaborateur, les fonctions et leurs taux, les majorations, les pauses, les consommations de véhicules, les droits d'écriture, l'import Excel et le mode Démo.",
      tun: [
        "Créer une fonction, régler un taux.",
        "Modifier les règles de majoration et de pause.",
        "Importer un fichier de planification.",
        "Lancer ou arrêter le mode Démo.",
      ],
      danach: [
        "Les champs de conditions (NZ / SZ / FZ) écrivent **directement** les règles de majoration de la paie, et le justificatif en dérive ses taux : il n'y a qu'une seule source.",
        "Un taux modifié recalcule le mois en cours.",
      ],
    },
    {
      id: "verlauf", titel: "historique — le contrôle de cohérence",
      bild: "master__verlauf__voll",
      legende: "Enregistrement des actions : auteur, date, objet, motif.",
      sehen: "Chaque décision de l'app, filtrable par domaine et par période, exportable en CSV.",
      tun: [
        "Filtrer sur un domaine sensible (comptes, rôles, suppressions).",
        "Exporter pour un audit.",
        "Retrouver l'origine d'un changement contesté.",
      ],
      danach: [
        "Le journal ne se corrige pas. Les actions de l'administrateur y figurent au même titre que les autres.",
      ],
    },
    {
      id: "speicher", titel: "stockage — l'espace et les fichiers",
      bild: "master__speicher",
      legende: "La libération d'espace ne supprime ni les statuts ni les preuves de contrôle.",
      sehen: "Les fichiers par semaine et par catégorie, et les outils d'entretien du cache.",
      tun: [
        "Libérer les fichiers d'une semaine.",
        "Supprimer tous les uploads reçus.",
        "Vider le cache local et recharger.",
      ],
      att: "Un fichier libéré n'est pas récupérable. Les statuts, les noms et les preuves de contrôle sont conservés, mais le document original n'est plus disponible. Cette opération ne s'applique qu'aux périodes archivées par ailleurs.",
    },
  ],

  procedures: [
    {
      num: "A1", titre: "Ouvrir un accès",
      ziel: "Attribuer le rôle correspondant aux fonctions de la personne.",
      voraussetzung: "Son adresse e-mail professionnelle, et le rôle décidé avec la direction.",
      etapes: [
        { t: "Ouvrez **Mon compte → Team & Rôles**.", d: "Le formulaire d'invitation attend une adresse et un rôle.", bild: "master__konto" },
        { t: "Choisissez le rôl'avec précision.", d: "Le rôle détermine l'ensemble des données accessibles. Un rôle trop large expose des informations non nécessaires ; un rôle trop restreint empêche l'exercice de la fonction." },
        { t: "**Inviter**.", d: "La personne reçoit un lien et définit son mot de passe, qui n'est lisible par personne." },
        { t: "Si elle a plusieurs fonctions, utilisez **✎ Rôles**.", d: "Une adresse ne doit pas être invitée deux fois : un compte par personne, plusieurs rôles possibles." },
      ],
      systemreaktion: [
        "Le rôl'est enregistré immédiatement et s'applique à la prochaine ouverture.",
        "Un compte multi-rôles affiche une page de choix du profil à la connexion.",
        "L'opération est inscrite au historique.",
      ],
      betroffen: [
        ["La personne", "elle voit exactement ce que son rôl'autorise"],
        ["direction générale", "elle partage la responsabilité d'attribution des rôles"],
      ],
      wichtig: "Opération administrative. Un rôl'inexact donne accès à des données hors du périmètre de la personne (coûts, dossiers, notes). La vérification précède l'envoi de l'invitation.",
      ergebnis: "Le compte apparaît en [chip:vert]✓ actif[/chip] avec le bon rôle, et la personne peut se connecter.",
    },
    {
      num: "A2", titre: "Traiter les constats de l'état du système",
      ziel: "Corriger les anomalies techniques et transmettre les anomalies métier.",
      voraussetzung: "Des constats affichés à l'ouverture de l'écran.",
      etapes: [
        { t: "Ouvrez **État du système**.", d: "Les constats sont classés en techniques et métier.", bild: "master__diagnose" },
        { t: "Traitez les **techniques**.", d: "Clés hors schéma, formats anciens : la réparation est sans risque et tracée." },
        { t: "Transmettez les **métier**.", d: "Doublons de mission, personne à deux endroits : assignez une tâche à la direction des opérations avec le détail." },
        { t: "Vérifiez « aucune trace de démonstration ».", d: "Surtout après une session de démonstration ou de formation." },
      ],
      systemreaktion: [
        "Chaque réparation est inscrite au historique.",
        "Les contrôles marqués « non contrôlé » n'ont pas pu tourner faute de données chargées — ce n'est pas un échec.",
      ],
      betroffen: [
        ["direction des opérations", "les incohérences de planification"],
        ["Le service concerné", "selon le domaine du constat"],
      ],
      wichtig: "Opération administrative. La correction automatique d'un constat métier substitue une valeur à une décision qui n'a pas été prise. L'application ne l'effectue pas.",
      ergebnis: "Les constats techniques sont à zéro, et chaque constat métier porte une tâche assignée.",
    },
    {
      num: "A3", titre: "Modifier les droits d'écriture",
      ziel: "Adapter la règle standard sans interrompre l'accès des profils concernés.",
      voraussetzung: "Une décision prise avec la direction générale ou le chef d'équipe.",
      etapes: [
        { t: "Ouvrez **Données de base → droits d'écriture**.", d: "Trois domaines : Einsattabelle, matériel, parc auto.", bild: "master__stamm" },
        { t: "Ajoutez ou retirez un profil.", d: "L'administrateur est conservé dans tous les cas." },
        { t: "Information des personnes concernées.", d: "Leur interface est modifiée sans action de leur part." },
        { t: "Vérification au moyen d'un compte de test, en mode démonstration.", d: "Activer le mode démonstration, sélectionner le profil concerné et contrôler les actions disponibles." },
      ],
      systemreaktion: [
        "La surcharge remplace la règle standard, domaine par domaine.",
        "Une surcharge vide ou illisible retombe sur le standard — jamais sur « personne ne peut écrire ».",
        "L'administrateur est réinjecté automatiquement s'il a été omis.",
      ],
      betroffen: [
        ["Tous les profils du domaine", "leur capacité d'écriture change"],
        ["chef d'équipe · direction générale", "ils partagent ce droit"],
      ],
      wichtig: "Opération administrative. Le retrait du droit d'écriture sur le plan à la direction des opérations interrompt la planification. Un test en mode démonstration précède l'application.",
      ergebnis: "Le domaine porte la nouvelle liste, et un test en Démo confirme le comportement attendu.",
    },
    {
      num: "A4", titre: "Activer et couper la Démo globale",
      ziel: "Effectuer une démonstration ou une formation sans effet sur les données réelles.",
      voraussetzung: "Une annonce faite à tous les utilisateurs concernés.",
      etapes: [
        { t: "Information préalable des utilisateurs.", d: "L'ensemble des utilisateurs bascule, y compris les collaborateurs. Une confirmation saisie dans ce mode reste sans effet." },
        { t: "**État du système → Master-Schalter → Globale Demo**.", d: "Une copie en ligne de l'état réel est prise ; les écritures partent dans un monde parallèle.", bild: "master__diagnose" },
        { t: "Utilisation sans restriction.", d: "Rien ne compte. Les comptes, les invitations et les préférences d'interface restent réels." },
        { t: "Désactivation, puis vérification.", d: "Repassez en réel, puis contrôlez « aucune trace de démonstration dans les données réelles » dans les contrôles automatiques." },
      ],
      systemreaktion: [
        "Les écritures de démo sont préfixées et isolées ; le réel n'est jamais touché.",
        "À la coupure, l'exploitation reprend exactement là où elle en était.",
      ],
      betroffen: [
        ["Tous les utilisateurs", "y compris les collaborateurs sur le terrain"],
      ],
      wichtig: "Opération administrative. L'activation de la démonstration globale pendant une période de planification rend sans effet les confirmations saisies.",
      ergebnis: "Le bandeau de démo a disparu, et le contrôle « aucune trace de démonstration » est vert.",
    },
    {
      num: "A5", titre: "Sauvegarder et restaurer",
      ziel: "Disposer d'un point de restauration vérifié.",
      voraussetzung: "Un accès aux données de base.",
      etapes: [
        { t: "Création d'une sauvegarde.", d: "Avant toute opération lourde : import massif, changement de règles, purge." },
        { t: "Test de la restauration en mode démonstration.", d: "Une sauvegarde dont la restauration n'a jamais été testée n'offre aucune garantie." },
        { t: "Restauration en cas d'incident.", d: "Information préalable : la restauration écrase les données saisies depuis le point de sauvegarde." },
      ],
      systemreaktion: [
        "La sauvegarde couvre l'ensemble des clés d'exploitation.",
        "La restauration remplace l'état courant : ce qui a été fait entre-temps est perdu.",
      ],
      betroffen: [
        ["Tous les services", "toute donnée saisie depuis le point de sauvegarde"],
      ],
      wichtig: "Opération irréversible. Une restauration ne peut être annulée. Une sauvegarde de l'état courant précède la restauration d'un état antérieur.",
      ergebnis: "La restauration est faite, les services sont prévenus, et une sauvegarde du dernier état existe.",
    },
  ],

  hintergrund: [
    {
      titre: "Attribution d'un rôle",
      txt: "Le rôle détermine des droits appliqués côté serveur.",
      chaine: [
        { t: "Rôl'attribué" }, { t: "Menu", s: "recomposé" }, { t: "Écritures", s: "autorisées ou non" },
        { t: "Notifications", s: "cloisonnées par domaine" }, { t: "historique", s: "trace de l'attribution" },
      ],
      geprueft: ["qu'un écran absent du menu n'est pas atteignable autrement", "qu'un compte peut porter plusieurs rôles sans double compte"],
    },
    {
      titre: "Modification de la matrice des droits",
      txt: "Paramétrage global, encadré par deux garanties.",
      chaine: [
        { t: "Surcharge" }, { t: "Domaine", s: "plan / matériel / parc auto" }, { t: "administrateur", s: "toujours conservé" },
        { t: "Surcharge vide", s: "retour au standard" }, { t: "Écrans concernés", s: "recomposés" },
      ],
      geprueft: ["que l'administrateur est réinjecté s'il a été omis", "qu'une surcharge illisible ne bloque jamais tout le monde"],
    },
    {
      titre: "Activation de la démonstration globale",
      txt: "Copie en ligne partagée, sans effet sur les données réelles.",
      chaine: [
        { t: "Démo globale" }, { t: "Tous les utilisateurs", s: "basculés" }, { t: "Écritures", s: "préfixées, isolées" },
        { t: "Réel", s: "intact" }, { t: "Coupure" }, { t: "Contrôle", s: "aucune trace de démonstration" },
      ],
      geprueft: ["que les comptes et préférences restent réels", "qu'aucune trace ne subsiste après la coupure"],
    },
  ],

  zusammen: [
    ["**Direction générale**", "décide des rôles conjointement et partage la matrice des droits."],
    ["**Chef d'équipe**", "partage également ce droit et transmet les blocages structurels."],
    ["**Direction des opérations**", "elle tranche les constats métier de l'état du système : c'est sa décision, pas la vôtre."],
    ["**Administration**", "seul service accédant aux dossiers médicaux ; l'administrateur y accède dans les mêmes conditions de traçabilité."],
    ["**Tous les services**", "leurs écrans sont accessibles à des fins de vérification."],
  ],

  voisins: [
    { ic: "💼", titre: "direction générale", txt: "décision conjointe sur les rôles", href: "geschaeftsfuehrung.html" },
    { ic: "🎯", titre: "chef d'équipe", txt: "qui partage la matrice des droits", href: "teamleiter.html" },
    { ic: "🧭", titre: "direction des opérations", txt: "à qui reviennent les constats métier", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Constat État du système**", "une anomalie technique ou métier a été détectée."],
      ["**Erreur applicative capturée**", "le journal de diagnostic a enregistré une erreur."],
      ["**Escalade**", "un blocage remonté par les services."],
      ["**Tâche assignée**", "par la direction."],
    ],
    ausgeloest: [
      ["Attribution d'un rôle", "la personne, à sa prochaine ouverture"],
      ["Désactivation d'un accès", "la personne perd l'accès immédiatement"],
      ["Modification de la matrice des droits", "tous les profils du domaine"],
      ["Activation de la démonstration globale", "tous les utilisateurs, sans exception"],
    ],
  },

  fehler: [
    {
      titre: "« J'ai supprimé un compte et l'historique est illisible »",
      erkennen: "Des décisions passées n'ont plus d'auteur identifiable.",
      loesen: "Pour un départ, utilisez **Désactiver**, pas **Supprimer** : l'accès est coupé, l'historique reste attribuable. La suppression est faite pour une erreur de saisie, pas pour un départ.",
      danach: "Un compte désactivé ne consomme rien et ne peut plus se connecter — sans dégrader la traçabilité.",
    },
    {
      titre: "« J'ai invité deux fois la même personne »",
      erkennen: "Deux comptes pour un seul e-mail, ou une invitation qui échoue.",
      loesen: "Un compte par adresse. Pour donner plusieurs fonctions à quelqu'un, utilisez **✎ Rôles** sur son compte existant : il obtiendra une page de choix du profil à la connexion.",
      danach: "La personne bascule entre ses profils sans se déconnecter, depuis Mon compte.",
    },
    {
      titre: "« Un profil ne peut plus rien écrire »",
      erkennen: "Après un changement de matrice, un service se plaint de ne plus pouvoir travailler.",
      loesen: "Vérifiez la surcharge du domaine. Une liste vide **devrait** retomber sur le standard ; si le profil a été explicitement retiré, remettez-le. Testez en Démo avant de conclure.",
      danach: "La capacité d'écriture revient au prochain chargement de l'écran.",
    },
    {
      titre: "« Des données de test sont dans les données réelles »",
      erkennen: "Le contrôle « aucune trace de démonstration dans les données réelles » n'est plus vert.",
      loesen: "Cela signifie qu'une écriture a échappé à l'isolement — le plus souvent parce qu'une session travaillait hors du mode démo pendant une démonstration. Identifiez les enregistrements via le détail du constat, et supprimez-les.",
      danach: "Le contrôle repasse au vert et les statistiques redeviennent fiables.",
    },
    {
      titre: "« J'ai réparé une anomalie métier automatiquement »",
      erkennen: "Un doublon de mission a disparu sans que personne n'ait décidé lequel garder.",
      loesen: "Il n'y a pas de retour arrière propre : consultez le **Historique** pour retrouver l'état d'avant, et faites trancher la direction des opérations sur la base des faits. À l'avenir, transmettez au lieu de réparer.",
      danach: "La planification est corrigée par celui qui en a la responsabilité — et la paie suit.",
    },
  ],

  checkliste: {
    morgens: [
      "**État du système** : combien de constats, et de quelle famille ?",
      "Le contrôle « aucune trace de démonstration » est-il vert ?",
      "Un compte a-t-il été créé ou modifié hier (historique) ?",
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
    ["Inviter quelqu'un", "Mon compte → Team & rôles", "un compte par e-mail"],
    ["Donner plusieurs rôles", "✎ rôles sur le compte", "jamais deux invitations"],
    ["Couper un accès", "désactiver", "préférez-l'à supprimer"],
    ["Réinitialiser un mot de passe", "Reset", "aucun mot de passe n'est lisible"],
    ["Voir la santé de l'app", "état du système", "technique vs métier"],
    ["Changer les droits d'écriture", "données de base", "l'administrateur reste toujours"],
    ["Basculer toute la maison en démo", "Master-Schalter → Globale Demo", "prévenez avant"],
    ["Vérifier après une démo", "aucune trace de démonstration", "à faire systématiquement"],
    ["Retrouver une action", "historique", "filtrable, exportable"],
    ["Libérer de l'espace", "stockage", "les fichiers partent, pas les preuves"],
  ],

  faq: [
    ["Pourquoi ne puis-je pas réparer automatiquement un constat métier ?", "Parce qu'il n'y a pas de bonne réponse technique. « Trois personnes à deux endroits » signifie qu'une planification est fausse : laquelle ? La réponse change les heures payées. Elle appartient à la direction des opérations."],
    ["Puis-je lire le mot de passe de quelqu'un ?", "Non. Seule la réinitialisation est possible : aucun mot de passe n'est lisible, quel que soit le profil."],
    ["Que se passe-t-il si je me retire de la matrice des droits ?", "L'administrateur est réintégré automatiquement. Cette garantie évite qu'un paramétrage erroné rende l'application inaccessible."],
    ["La Démo globale peut-elle abîmer les données réelles ?", "Non : les écritures sont préfixées et isolées. Le vrai risque est humain — quelqu'un qui confirme une mission en démo croira l'avoir confirmée. Prévenez avant d'activer."],
    ["Dois-je supprimer les anciens comptes ?", "Non — désactivez-les. La suppression rend l'historique plus difficile à lire, et la traçabilité est ce qui protège l'entreprise."],
    ["Que veut dire « non contrôlé (aucune donnée chargée) » ?", "Le contrôle n'a pas pu tourner parce que les données du domaine n'étaient pas chargées dans la session. Ouvrez l'écran concerné puis relancez le diagnostic."],
  ],

  glossar: [
    ["**État du système / Diagnose**", "l'écran des contrôles automatiques, exclusif à l'administrateur."],
    ["**Master-Schalter**", "les interrupteurs globaux, dont la Démo globale."],
    ["**Globale Demo**", "une copie en ligne partagée où rien ne compte."],
    ["**Schreibrechte**", "la matrice qui décide qui peut écrire dans quel domaine."],
    ["**Multi-profils**", "un compte portant plusieurs rôles, avec une page de choix à la connexion."],
    ["**Befund**", "un constat du diagnostic : technique ou métier."],
  ],

  veux: [
    { q: "**ouvrir un accès** à quelqu'un", ou: "§ 8 · procédure A1" },
    { q: "**traiter les constats** du diagnostic", ou: "§ 8 · procédure A2" },
    { q: "**modifier les droits d'écriture**", ou: "§ 8 · procédure A3" },
    { q: "**basculer toute la maison en démo**", ou: "§ 8 · procédure A4" },
    { q: "**sauvegarder ou restaurer**", ou: "§ 8 · procédure A5" },
    { q: "**donner plusieurs rôles** à une personne", ou: "§ 7 · Mon compte" },
    { q: "**retrouver qui a fait quoi**", ou: "§ 7 · historique" },
    { q: "**vérifier après une démonstration**", ou: "§ 7 · Le mode Démo" },
  ],

  quickstart: {
    sous: "Trois écrans réservés à ce profil, et une règle de traitement des constats.",
    intro: "Les anomalies techniques sont corrigées, les anomalies métier sont transmises pour décision. Le profil couvre par ailleurs les comptes, les droits et les sauvegardes.",
    bereiche: [
      ["**État du système**", "les contrôles automatiques et les Master-Schalter"],
      ["**Mon compte → Team & Rôles**", "inviter, changer un rôle, désactiver"],
      ["**Données de base**", "taux, majorations, droits d'écriture, démo"],
      ["**Historique**", "qui a fait quoi, partout"],
      ["**Stockage**", "l'espace et les fichiers"],
    ],
    morgens: [
      "Ouvrir **État du système** : combien de constats, de quelle famille ?",
      "Vérifier « aucune trace de démonstration dans les données réelles ».",
      "Parcourir l'historique sur les comptes et les rôles.",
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
      "**Désactiver plutôt que Supprimer** — la traçabilité protège l'entreprise.",
      "**Un compte par personne**, plusieurs rôles si nécessaire.",
      "**Testez tout changement de droits en Démo** avant de l'appliquer.",
      "**Prévenez avant d'activer la Démo globale** : tout le monde bascule.",
    ],
    wenn: [
      ["L'historique devient illisible", "des comptes ont été supprimés au lieu d'être désactivés"],
      ["Un profil ne peut plus écrire", "vérifiez la surcharge du domaine, testez en Démo"],
      ["Des données de test dans le réel", "une session travaillait hors démo — supprimez via le détail du constat"],
      ["Un constat métier a été réparé par erreur", "retrouvez l'état d'avant dans l'historique, faites trancher le service"],
      ["Un contrôle dit « non contrôlé »", "ouvrez l'écran concerné, puis relancez le diagnostic"],
    ],
  },
};
