// ============================================================
//  Notice générale — éléments communs à tous les profils, et
//  enchaînements entre services (§15 à §20).
// ============================================================

export function GUIDE_GENERAL(G) {
  const { page, cover, sec, shot, tuiles, tableau, chaine, carte, grille, p, lead, pts, check, bq, att, ok, info, veux } = G;
  const B = [];
  let n = 0;
  const S = (titre, sub, inner) => B.push(sec(++n, titre, sub, inner));

  S("Index par tâche", "renvoi direct vers la section concernée", veux([
    { q: "Première connexion", ou: "§ 3" },
    { q: "Composition de l'écran : menu, bandeau, contenu", ou: "§ 4" },
    { q: "Notifications et priorités", ou: "§ 5" },
    { q: "Recherche d'une mission, d'un document, d'une personne", ou: "§ 6" },
    { q: "Gestion des tâches et propositions automatiques", ou: "§ 7" },
    { q: "Retrouver un fichier déposé par un autre service", ou: "§ 8" },
    { q: "Consulter le journal des décisions", ou: "§ 9" },
    { q: "Langue, thème, taille du texte", ou: "§ 10" },
    { q: "Utilisation sans réseau", ou: "§ 11" },
    { q: "Cloisonnement des données entre profils", ou: "§ 12" },
    { q: "Environnements de test et mode démonstration", ou: "§ 13" },
    { q: "Signification des couleurs et des statuts", ou: "§ 14" },
    { q: "Effets d'une action sur les autres services", ou: "§ 15 à § 17" },
    { q: "Actions refusées par l'application", ou: "§ 18" },
    { q: "Destinataires des notifications", ou: "§ 19" },
  ]));

  S("Principes de fonctionnement", "trois règles structurantes",
    lead("Josan Cockpit couvre une chaîne unique : une mission est planifiée, confirmée, exécutée, justifiée, facturée, payée, puis analysée. Chaque profil intervient sur une étape de cette chaîne.") +
    grille(3, [
      carte("1", "Saisie unique", p("Une information n'est saisie qu'une fois, par le service qui la détient. L'adresse d'un collaborateur, saisie par lui-même, sert ensuite au calcul du carburant, aux covoiturages et à l'attribution des logements. Aucun autre service ne la ressaisit.")),
      carte("2", "Mise à jour continue", p("Les tableaux ne nécessitent pas de rafraîchissement manuel. Une demande carburant acceptée met à jour le tableau du chantier, ses coûts et sa rentabilité sur tous les postes connectés.")),
      carte("3", "Propagation", p("Une action produit des effets dans plusieurs modules. Une mission annulée modifie la confirmation, le carburant, le matériel, la paie, la statistique et le journal. Ces enchaînements sont décrits dans chaque notice.")),
    ]) +
    bq("Conséquence pratique", p("Aucune information n'a besoin d'être transmise par un canal parallèle. Une action effectuée dans l'application notifie le service concerné et met son écran à jour. Une information transmise en dehors de l'application n'est pas prise en compte par les calculs.")));

  S("Connexion", "un compte par personne",
    shot("login", "Écran de connexion. Les onglets **Collaborateur** et **Exploitation** n'ont pas d'effet sur les droits : ceux-ci proviennent du compte.", [
      { x: 50, y: 62, titre: "Adresse e-mail", txt: "celle à laquelle l'invitation a été envoyée." },
      { x: 50, y: 70, titre: "Mot de passe", txt: "l'icône à droite affiche la saisie en clair." },
      { x: 50, y: 84, titre: "mot de passe vergessen", txt: "envoie un lien de réinitialisation à l'adresse saisie." },
    ]) +
    `<h3>Première connexion</h3>` +
    `<ol class="etapes">
      <li><b>Réception de l'invitation par e-mail.</b><div>La création de compte par l'utilisateur n'est pas possible. Les accès sont créés depuis Mon compte par l'Administrateur ou la Direction générale.</div></li>
      <li><b>Définition du mot de passe.</b><div>Six caractères minimum. Le mot de passe n'est lisible par personne, y compris l'Administrateur, qui peut uniquement le réinitialiser.</div></li>
      <li><b>Ouverture de l'application sur le profil du compte.</b><div>Un compte portant plusieurs profils affiche d'abord une page de sélection. Le changement de profil ultérieur se fait depuis Mon compte, sans déconnexion.</div></li>
    </ol>` +
    info("Installation sur téléphone", p("Ouvrir l'adresse dans le navigateur du téléphone, puis « Ajouter à l'écran d'accueil ». L'application s'affiche alors en plein écran et peut recevoir des notifications push.")) +
    att("Bandeau orange en haut de l'écran", p("Le bandeau **« Environnement de test · aucune donnée réelle »** indique l'environnement de test. Les données saisies dans cet environnement n'ont aucun effet sur l'exploitation. Ce bandeau n'existe pas en production.")) +
    att("Identifiants personnels", p("Les identifiants ne doivent pas être partagés. Le journal attribue chaque décision au titulaire du compte utilisé.")));

  S("Composition de l'écran", "deux mises en page",
    p("Les profils de l'exploitation utilisent une mise en page à trois zones : menu à gauche, bandeau supérieur, contenu au centre. Le profil collaborateur utilise une mise en page mobile : en-tête en haut, six onglets en bas.") +
    shot("master__fenster", "Mise en page d'un profil exploitation (ici l'administrateur).", [
      { x: 7, y: 6, titre: "Identification de l'application", txt: "zone non cliquable.", sombre: true },
      { x: 7, y: 40, titre: "Menu", txt: "regroupé par domaines. Un seul groupe est déplié à la fois.", sombre: true },
      { x: 20, y: 3.5, titre: "Titre de l'écran", txt: "reprend le libellé de l'entrée de menu ouverte." },
      { x: 88, y: 3.5, titre: "Outils", txt: "notifications, recherche, thème, langue, mot de passe, déconnexion." },
      { x: 50, y: 26, titre: "Compteurs", txt: "chaque écran commence par ses compteurs, avant les listes." },
      { x: 7, y: 90, titre: "Pied de menu", txt: "thème, taille du texte, langue, mode de fonctionnement, déconnexion.", sombre: true },
    ]) +
    bq("Convention d'interface", p("Les compteurs en haut d'écran servent de filtres. Les boutons d'action figurent sur la ligne de l'élément concerné : il n'est pas nécessaire de sélectionner une ligne puis de chercher un bouton ailleurs.")));

  S("Notifications", "une file unique, trois priorités",
    p("L'application utilise une seule file de notifications, quelle que soit leur origine. Chaque notification ouvre l'écran permettant de traiter l'élément concerné.") +
    tableau(["Priorité", "Définition", "Exemple"], [
      ["[chip:rouge]kritisch[/chip]", "décision attendue le jour même", "arrêt maladie déposée le matin : un remplacement doit être organisé"],
      ["[chip:ambre]wichtig[/chip]", "traitement attendu dans la journée", "justificatif de prestation refusé, confirmation manquante"],
      ["[chip:bleu]info[/chip]", "information, sans action immédiate", "affectation d'un véhicule, nouveau message"],
    ]) +
    p("Les notifications sont adressées au seul profil concerné. Une demande de carburant n'est transmise qu'au gestionnaire carburant ; un document médical n'est transmis qu'à l'administration. Ce cloisonnement s'applique à l'envoi, et non à l'affichage.") +
    ok("Vérification", p("Un clic sur une notification doit ouvrir l'écran concerné avec l'élément sélectionné. L'ouverture d'une liste générique constitue un défaut à signaler.")));

  S("Recherche", "loupe du bandeau ou Ctrl + K",
    p("La recherche porte sur l'ensemble des données accessibles au profil : chantiers, collaborateur, missions, documents, véhicules, demandes.") +
    pts([
      "Nom de chantier : ouverture de la semaine concernée, case déplié.",
      "Nom de personne : missions, demandes et dossier de la personne.",
      "Numéro (numéro A, numéro de facture, plaque) : accès direct à l'objet.",
    ]) +
    info("Profil collaborateur", p("Sur téléphone, la recherche porte sur les missions, le matériel et les demandes de l'utilisateur, et ouvre la semaine et la mission correspondantes.")));

  S("Tâches", "trois sources dans un même écran",
    shot("master__todos", "L'écran **Mes tâches** est disponible pour tous les profils.", [
      { x: 22, y: 12, titre: "Affichage", txt: "calendrier ou liste ; « Mein Arbeitstag » filtre sur la journée en cours." },
      { x: 20, y: 21, titre: "Compteurs", txt: "offen, en retard, kritisch, erledigt." },
      { x: 50, y: 62, titre: "propositions du système", txt: "anomalies détectées par l'application : LN manquant, justificatif non déposé, document arrivant à échéance. **Übernehmen** crée une tâche datée à partir de la détection." },
    ]) +
    tableau(["Source", "Origine", "Traitement"], [
      ["Tâches personnelles", "saisie par l'utilisateur (＋ tâche)", "organisation propre, échéances"],
      ["Tâches assignées", "chef d'équipe, direction générale, administrateur", "réponse, proposition de date, suivi d'avancement"],
      ["propositions du système", "détection automatique d'anomalies", "reprise par Übernehmen, ou abandon si hors périmètre"],
    ]) +
    bq("Suivi", p("Une anomalie détectée mais non reprise reste sans responsable ni échéance. La reprise par **Übernehmen** la transforme en tâche datée, visible du chef d'équipe et de la direction générale.")));

  S("centre de données", "classement automatique des pièces",
    shot("master__datencenter", "Chaque profil accède d'abord à son domaine (📥 Mein domaine), avec possibilité de basculer sur 🗄 Ganzes maison.", [
      { x: 20, y: 24, titre: "Cycle de vie", txt: "neu, in traitement, bearbeitet, archiviert. Le badge du menu compte les pièces non traitées." },
      { x: 22, y: 33, titre: "Périmètre", txt: "domaine du profil, ou ensemble des documents en lecture." },
      { x: 40, y: 45, titre: "Catégories", txt: "justificatifs de prestation, reçus de carburant, demandes de carburant, documents collaborateur, photos de chantier." },
      { x: 85, y: 55, titre: "Actions", txt: "voir, modifier, suppression, sur la ligne du document." },
    ]) +
    p("Les documents sont déposés sur un objet — une mission, un chantier, un collaborateur, un véhicule — et non dans un dossier. Le centre de données les classe automatiquement en conservant ce rattachement. La suppression d'une piècet ici la retire également du dossier de chantier, et réciproquement.") +
    att("Suppression", p("La corbeille conserve les pièces supprimées, mais un document supprimé disparaît immédiatement du dossier de chantier et des calculs de coûts.")));

  S("Journal des décisions (historique)", "accès administrateur, direction générale, chef d'équipe",
    shot("master__verlauf", "Journal global des décisions, avec filtres par domaine et par période.") +
    p("Chaque décision enregistrée comporte : l'auteur et son rôle, la date et l'heure, l'action, l'état avant et après, le motif, et les pièces jointes éventuelles.") +
    p("Une entrée erronée n'est pas supprimée. Le bouton **✎ Diese inscription richtigstellen** demande un motif et ajoute une nouvelle entrée signalée comme « correction einer antérieur inscription ». L'entrée d'origine reste visible.") +
    tableau(["Type d'entrée", "Usage"], [
      ["LN accepté ou refusé, avec motif", "retrouver la cause d'un retard de facturation"],
      ["Affectation d'un coût, avec auteur et date", "identifier qui a rattaché une dépense à quel chantier"],
      ["Report de congés périmé au 30.03", "justifier la variation d'un compteur"],
      ["Confirmation réinitialisée", "établir qu'un changement d'horaire est à l'origine d'une nouvelle demande de confirmation"],
      ["Rectification, avec motif", "documenter la correction d'une entrée antérieure"],
    ]) +
    info("Filtres et export", p("Filtrage par domaine et par période (aujourd'hui, 7 jours, 31 jours, tout). Export CSV disponible.")));

  S("Langue, thème, taille du texte", "",
    grille(3, [
      carte("1", "Langue", p("Deutsch, Français, English, Türkçe, Polski, Română. Le collaborateur définit la sienne dans son profil ; les messages qu'il reçoit, y compris les motifs de refus, lui parviennent dans cette langue.")),
      carte("2", "Thème", p("Clair ou sombre, mémorisé par appareil. Le thème sombre est prévu pour les missions de nuit.")),
      carte("3", "Taille du texte", p("Deux tailles disponibles, réglables depuis le pied de menu ou l'en-tête mobile.")),
    ]));

  S("Utilisation sans réseau", "",
    p("L'application fonctionne hors connexion. Les saisies effectuées sans réseau sont mises en file d'attente et transmises au rétablissement de la connexion.") +
    chaine([
      { t: "Saisie", s: "sans réseau" },
      { t: "Bandeau hors ligne", s: "affiché" },
      { t: "File d'attente", s: "saisie conservée" },
      { t: "Réseau rétabli", s: "transmission automatique" },
      { t: "Confirmation", s: "bandeau retiré" },
    ]) +
    ok("Recommandation", p("Ne pas ressaisir une donnée déjà enregistrée hors ligne : la file d'attente la transmet automatiquement, une seconde saisie crée un doublon.")));

  S("Cloisonnement des données", "règles appliquées côté serveur",
    p("Les droits sont contrôlés côté serveur. Un écran absent du menu n'est pas accessible par une adresse saisie manuellement.") +
    tableau(["Règle", "Motif"], [
      ["Le profil **Collaborateur** n'accède à aucun montant : ni salaire brut, ni majoration, ni coût", "son écran présente des heures nettes ; les questions salariales relèvent de la comptabilité paie"],
      ["Le profil **Collaborateur** n'accède pas à sa note de fiabilité", "la note sert au pilotage interne"],
      ["Les **documents médicaux** ne sont accessibles qu'à l'administration, chaque consultation étant enregistrée", "article 9 RGPD"],
      ["L'écran **État du système** n'est accessible qu'à l'administrateur", "il expose des informations techniques et des opérations de réparation de données"],
      ["Un **chat de Mission** n'est visible que des personnes planifiées sur cette mission", "cloisonnement à l'envoi"],
      ["Le **canal Sakra** ne présente à chaque Sakra que les éléments le concernant", "cloisonnement par chantier"],
      ["Les **droits d'écriture** du tableau de planification sont paramétrables ; l'administrateur ne peut pas en être retiré", "garantie d'accès en cas de paramétrage erroné"],
    ]));

  S("Environnements de test", "mode démonstration et environnement séparé",
    `<h3>Mode démonstration</h3>` +
    p("données de base → **Demo-Modus starten** remplit l'application de données d'exemple : équipe, chantiers, demandes, factures. Les saisies effectuées dans ce mode ne sont pas prises en compte.") +
    pts([
      "Les données réelles ne sont pas modifiées.",
      "Un bandeau 🎭 Demo reste affiché tant que le mode est actif.",
      "Un sélecteur permet d'afficher l'application avec n'importe quel profil, y compris collaborateur.",
      "La sortie du mode démonstration (✕) rétablit l'état réel.",
    ]) +
    `<h3>Environnement de test</h3>` +
    p("Une seconde adresse de l'application existe, avec une base de données et des comptes distincts. Elle affiche un bandeau orange **« Environnement de test · aucune donnée réelle »** et un titre d'onglet préfixé `[TEST]`.") +
    att("Séparation des environnements", p("Les données saisies dans l'environnement de test ne parviennent pas à l'exploitation, et inversement. Les deux bases n'ont aucun point de contact.")) +
    bq("Formation d'un utilisateur", p("Activer le mode démonstration, sélectionner le profil concerné, et faire exécuter les procédures de sa notice. Aucune correction n'est nécessaire ensuite.")));

  S("Couleurs et statuts", "convention appliquée à tous les écrans",
    tableau(["Couleur", "Signification", "Occurrences"], [
      ["[chip:vert]vert[/chip]", "confirmé, accepté, complet, rentable", "confirmation, LN akzeptiert, chantier vert"],
      ["[chip:rouge]rouge[/chip]", "manquant, refusé, critique, déficitaire", "nom non confirmé, LN abgelehnt, chantier rot"],
      ["[chip:ambre]orange[/chip]", "en cours, à surveiller", "in traitement, marge faible, échéance proche"],
      ["[chip:bleu]bleu[/chip]", "information, proposition, prévision", "proposition de affectation, prévision"],
      ["[chip:lilas]violet[/chip]", "matériel, véhicule", "matériel, véhicule"],
      ["[chip:or]or[/chip]", "élément actif ou sélectionné", "entrée de menu ouverte, action principale"],
    ]) +
    p("Un nom affiché en rouge dans le planning semaine signifie que la personne n'a pas confirmé et que ses heures ne sont pas comptées. Un nom affiché en vert signifie que la confirmation est enregistrée."));

  // ---------- enchaînements entre services ----------
  S("Chaîne principale", "de la planification à l'analyse économique",
    p("Le circuit complet d'une mission associe huit profils. Aucune information n'y est saisie deux fois.") +
    chaine([
      { t: "direction des opérations", s: "planification" },
      { t: "collaborateur", s: "confirmation" },
      { t: "parc auto · carburant", s: "véhicule et trajet" },
      { t: "collaborateur", s: "exécution, check-in" },
      { t: "direction des opérations", s: "constat de réalisation" },
      { t: "Sakra", s: "dépôt du LN" },
      { t: "Gestion des LN", s: "contrôle, rattachement de la facture" },
      { t: "salaire", s: "paiement des heures validées" },
      { t: "statisticien", s: "rentabilité du chantier" },
    ]) +
    bq("Règle de base", p("Une mission non confirmée n'est pas comptée dans les heures. Une mission non constatée `réalisé` n'est pas payée. Ces deux conditions expliquent la majorité des écarts constatés entre le plan et les heures.")));

  S("Origine et destinataires des actions", "matrice des dépendances",
    tableau(["Action", "Auteur", "Destinataire", "Effets"], [
      ["Saisie d'un nom dans le tableau des missions", "direction des opérations", "le collaborateur concerné", "semaine du collaborateur, chat de mission, détection covoiturage et logement"],
      ["Confirmation ou refus d'une mission", "collaborateur", "direction des opérations", "couleur du nom, comptage des heures, bilan semaine"],
      ["Modification de l'horaire ou du lieu après confirmation", "direction des opérations", "le collaborateur", "annulation de la confirmation, nouvelle demande, heures retirées du compte"],
      ["Passage d'une mission en `Annulé`", "direction des opérations", "les collaborateurs planifiés", "heures, salaire, carburant, matériel, LN attendu, statistique"],
      ["Dépôt d'une demande carburant", "collaborateur", "carburant", "file des demandes, estimation kilométrique"],
      ["Acceptation d'une demande", "carburant", "le collaborateur", "tableau carburant du chantier, coûts, rentabilité"],
      ["Dépôt d'un reçu de carburant inférieur au montant versé", "collaborateur", "carburant", "solde du compte, retenue possible sur la demande suivante"],
      ["Dépôt d'un LN", "Sakra ou équipe", "Gestion des LN", "centre de données, file « sans LN »"],
      ["Acceptation d'un LN", "Gestion des LN", "le Sakra", "coche LN sur le chantier, dossier, recettes facturables"],
      ["Deuxième refus d'un LN", "Gestion des LN", "chef d'équipe", "escalade, relance"],
      ["Dépôt d'un arrêt maladie", "collaborateur", "direction des opérations [chip:rouge]kritisch[/chip]", "organisation d'un remplacement"],
      ["Expiration d'un document exigence", "administration (échéance)", "direction des opérations", "le collaborateur devient non planifiable ; la libération de son salaire est bloquée"],
      ["Affectation d'un véhicule", "parc auto", "nouveau et ancien conducteur", "protocole de remise, trajets, coûts véhicule"],
      ["Planification de matériel sur un jour de chantier", "direction des opérations", "gestion du matériel", "statuts, sorties, stock, seuils"],
      ["Saisie d'un coût (formation, PSA, restauration, leasing)", "administration / parc auto", "statisticien", "proposition d'affectation, coûts du chantier, marge"],
      ["Constat `non réalisé`", "direction des opérations", "le collaborateur", "retrait des heures, de la paie, du carburant et des statistiques"],
      ["Hébergement d'une équipe", "administration / direction des opérations", "les collaborateurs concernés", "occupation, coût par nuit, Leerstand, rentabilité du chantier"],
    ]));

  const ch = (l, titre, txt, noeuds, verifie) =>
    `<h3>${l}. ${titre}</h3>${p(txt)}${chaine(noeuds)}${verifie ? bq("Contrôles effectués par l'application", pts(verifie)) : ""}`;

  S("Enchaînements détaillés", "onze cas",
    ch("A", "Annulation d'une mission",
      "Le passage d'une mission en `Annulé` retire l'événement de six calculs.",
      [{ t: "mission storniert" }, { t: "confirmation", s: "annulée" }, { t: "carburant", s: "trajet sans objet" }, { t: "matériel", s: "sortie annulée" }, { t: "salaire", s: "0 h" }, { t: "statistique", s: "coûts retirés" }, { t: "historique", s: "entrée" }],
      ["confirmations existantes sur cette mission", "demandes carburant encore ouvertes", "matériel réservé pour ce jour", "impact sur la paie", "statistique du chantier", "enregistrement de l'événement"]) +

    ch("B", "Modification de l'horaire d'une mission confirmée",
      "La confirmation est versionnée : elle enregistre l'horaire et le lieu sur lesquels elle portait. Une modification de l'un des deux l'invalide.",
      [{ t: "Horaire modifié" }, { t: "Confirmation", s: "retirée" }, { t: "collaborateur", s: "nouvelle demande" }, { t: "Heures", s: "recalculées" }, { t: "planning semaine", s: "nom en rouge" }],
      ["comparaison de l'empreinte de la mission avec la confirmation enregistrée", "recalcul des heures de la semaine"]) +

    ch("C", "Circuit du carburant",
      "Le collaborateur sélectionne sa mission, saisit son adresse de départ, ses détours avec motif obligatoire, ses points d'arrivée aller et retour, et le type de véhicule (voiture ou Bus, consommations paramétrables).",
      [{ t: "demande" }, { t: "carburant", s: "acceptation, montant" }, { t: "Tableau chantier", s: "mise à jour" }, { t: "reçu de carburant", s: "dépôt" }, { t: "Compte du MA", s: "écart éventuel" }, { t: "statistique", s: "coût carburant" }],
      ["montant proposé et montant accordé conservés séparément", "unicité de chaque reçu de carburant dans les calculs", "répartition forfaitaire des trajets non rattachables"]) +

    ch("D", "reçu de carburant inférieur au montant versé",
      "L'écart constitue une dette du collaborateur. Il n'est retenu sur la demande suivante que si le gestionnaire carburant a activé la compensation.",
      [{ t: "reçu < versé" }, { t: "Dette", s: "portée au compte" }, { t: "Notification", s: "avant la paie" }, { t: "compensation", s: "si activée" }, { t: "Demande suivante", s: "montant réduit" }],
      ["une correction de montant ne porte que l'écart", "notification adressée avant l'impact sur la paie"]) +

    ch("E", "Du justificatif de prestation à la facture",
      "Chaque chantier doit disposer d'un LN et d'une facture. Le LN est demandé au Sakra ; en l'absence de Sakra, à l'ensemble de l'équipe ; s'il y en a deux, aux deux.",
      [{ t: "LN déposé" }, { t: "centre de données", s: "classement" }, { t: "Gestion des LN", s: "contrôle" }, { t: "Coche LN", s: "sur le chantier" }, { t: "facture", s: "rattachement" }, { t: "Recettes", s: "facturables" }],
      ["la coche est posée à l'acceptation, non au dépôt", "le motif de refus est transmis dans la langue du collaborateur", "escalade au chef d'équipe au deuxième refus"]) +

    ch("F", "Rapprochement automatique des factures",
      "L'import du Rechnungsausgang rapproche les factures correspondant à un seul chantier. Les factures groupées, annulation et avoirs sont dirigés vers une file de traitement manuel.",
      [{ t: "Rechnungsausgang" }, { t: "Rapprochement", s: "1 facture / 1 chantier" }, { t: "Approbation", s: "Gestion des LN" }, { t: "case", s: "coche RE" }, { t: "statistique", s: "recettes" }],
      ["chaque affectation porte un auteur et une date", "un période de prestation peut couvrir plusieurs chantiers"]) +

    ch("G", "Déclaration de maladie",
      "La déclaration est transmise en priorité kritisch, l'organisation d'un remplacement étant requise le jour même.",
      [{ t: "arrêt maladie" }, { t: "direction des opérations", s: "kritisch" }, { t: "Remplacement", s: "assistant de planification" }, { t: "Nouveau MA", s: "notification" }, { t: "AU", s: "centre de données" }],
      ["classement automatique du certificat joint", "transmission de la décision au demandeur, avec motif"]) +

    ch("H", "Échéance d'un document",
      "L'administration enregistre les Scheine et leurs dates d'expiration. Un document exigence expiré rend le collaborateur non planifiable et bloque la libération de son salaire.",
      [{ t: "J-30 / J-7", s: "alerte" }, { t: "administration", s: "relance" }, { t: "Date d'expiration", s: "planbar = false" }, { t: "direction des opérations", s: "notification" }, { t: "Lohn-Freigabe", s: "bloquée" }],
      ["alerte émise avant la date d'expiration", "vérification du permis pour l'affectation d'un véhicule"]) +

    ch("I", "Changement de conducteur d'un véhicule",
      "Le conducteur est responsable de l'état, du carburant et du protocole. La fiche du véhicule indique la date de début d'affectation.",
      [{ t: "affectation" }, { t: "Nouveau conducteur", s: "notification" }, { t: "Ancien conducteur", s: "notification" }, { t: "Protocole", s: "km, état, signature" }, { t: "trajets", s: "reconstitution" }, { t: "coûts véhicules", s: "statisticien" }],
      ["affectation refusée si le contrôle technique est expiré", "signature du protocole possible par QR sans intervention du gestionnaire"]) +

    ch("J", "Circuit du matériel",
      "La direction des opérations planifie le matériel par jour de chantier. La gestion du matériel assure les sorties, le suivi par QR et la validation des retours.",
      [{ t: "matériel geplant" }, { t: "gestion du matériel", s: "notification" }, { t: "Sortie", s: "scan QR" }, { t: "collaborateur", s: "responsable" }, { t: "Retour", s: "photo obligatoire" }, { t: "stock", s: "seuils de stock" }],
      ["refus d'un second retour pour la même unité", "émission d'une relance « retour échu » à la fin du chantier"]) +

    ch("K", "Du coût à la décision",
      "Les coûts remontent des services, sont affectés par le statisticien, déterminent le statut du chantier, et donnent lieu à des décisions dont l'effet est mesuré.",
      [{ t: "Coût saisi" }, { t: "Proposition", s: "d'affectation" }, { t: "Validation", s: "statisticien" }, { t: "Rentabilité", s: "vert / orange / rouge" }, { t: "Analyse des causes" }, { t: "Décision", s: "responsable, délai" }, { t: "Effet", s: "mesuré" }],
      ["unicité de chaque coût (identifiant économique stable)", "répartition des coûts refusés", "signalement des chantiers verts dont les données sont incomplètes"])
  );

  S("Actions refusées par l'application", "conditions bloquantes",
    p("Les conditions ci-dessous ne sont pas des avertissements : elles empêchent l'action.") +
    tableau(["Condition", "Action refusée", "Levée"], [
      ["Document exigence expiré", "planification du collaborateur et libération de son salaire", "administration : mise à jour du document"],
      ["Formation en cours", "affectation pendant la période de formation", "fin de la période"],
      ["contrôle technique expiré", "affectation d'un conducteur au véhicule", "parc auto : contrôle technique"],
      ["Permis absent", "affectation véhicule ↔ collaborateur, y compris par QR", "administration / parc auto : saisie du permis"],
      ["mission terminée", "confirmation par le collaborateur", "direction des opérations : confirmation rétroactive"],
      ["mission non confirmée ou non constatée", "comptage et paiement des heures", "collaborateur puis direction des opérations"],
    ]) +
    info("Repos entre deux missions", p("Un intervalle inférieur à onze heures entre la fin d'une mission et le début de la suivante déclenche un avertissement à la planification. Il ne s'agit pas d'un blocage.")) +
    att("Diagnostic", p("Un refus de planification correspond presque toujours à l'une de ces conditions. Le message indique laquelle ; la notice du service compétent décrit la procédure de levée.")));

  S("Destinataires des notifications", "",
    tableau(["Événement", "Destinataire", "Priorité"], [
      ["mission proposée, modifiée ou annulée", "le collaborateur concerné", "[chip:ambre]wichtig[/chip]"],
      ["arrêt maladie déposée", "direction des opérations", "[chip:rouge]kritisch[/chip]"],
      ["demande de congés / acompte", "administration, salaire, chef d'équipe, direction générale", "[chip:ambre]wichtig[/chip]"],
      ["demande carburant", "carburant", "[chip:ambre]wichtig[/chip]"],
      ["reçu de carburant manquant (3, 7, 14 jours)", "le collaborateur", "[chip:bleu]info[/chip] puis [chip:ambre]wichtig[/chip]"],
      ["LN déposé", "Gestion des LN", "[chip:ambre]wichtig[/chip]"],
      ["LN refusé", "le Sakra, dans sa langue", "[chip:ambre]wichtig[/chip]"],
      ["Deuxième refus d'un LN", "chef d'équipe", "[chip:rouge]kritisch[/chip]"],
      ["Matériel planifié", "gestion du matériel", "[chip:bleu]info[/chip]"],
      ["Retour de matériel attendu", "dernier détenteur et gestion du matériel", "[chip:ambre]wichtig[/chip]"],
      ["contrôle technique à 2 mois, 1 mois, 1 semaine", "parc auto et direction", "[chip:ambre]wichtig[/chip]"],
      ["Véhicule affecté", "nouveau et ancien conducteur", "[chip:bleu]info[/chip]"],
      ["Document arrivant à échéance (J-30, J-7)", "administration et direction des opérations", "[chip:ambre]wichtig[/chip]"],
      ["Stellungnahme demandée", "le collaborateur concerné", "[chip:ambre]wichtig[/chip]"],
      ["Problème de logement signalé", "administration et direction des opérations", "[chip:ambre]wichtig[/chip]"],
    ]) +
    bq("Cloisonnement", p("Une notification propre à un profil n'est transmise qu'à ce profil. La direction générale, le chef d'équipe et l'administrateur disposent d'un droit de consultation, sans réception automatique.")));

  S("Classement des documents", "",
    tableau(["Document", "Origine", "Classement"], [
      ["justificatif de prestation", "application collaborateur ou Gestion des LN", "catégorie *justificatifs de prestation*, rattaché au chantier et au jour"],
      ["reçu de carburant", "application collaborateur", "catégorie *reçus de carburant*, rattaché à la transaction et au chantier"],
      ["Certificat d'arrêt de travail (AU)", "demande arrêt maladie", "catégorie *documents collaborateur*, dossier de la personne"],
      ["Schein ou certificat", "profil du collaborateur ou administration", "dossier du collaborateur, échéancier des dates d'expiration"],
      ["Photo de chantier", "application collaborateur ou direction des opérations", "catégorie *photos de chantier*, dossier du chantier"],
      ["Protocole de véhicule", "parc auto ou scan QR", "boîte aux lettres du véhicule, fiche du véhicule"],
      ["facture", "import Rechnungsausgang", "catégorie *factures*, rattachée au chantier après approbation"],
      ["Échange sur un chantier", "chat de la mission", "dossier du chantier"],
    ]));

  return page({
    titre: "Notice générale — Josan Cockpit",
    description: "Éléments communs à tous les profils : principes de fonctionnement, connexion, navigation, notifications, recherche, tâches, centre de données, journal, sécurité, et enchaînements entre services.",
    cover: cover({
      h1: `Notice <em>générale</em>`,
      claim: "Éléments communs à tous les profils",
      sous: "Principes de fonctionnement, connexion, composition de l'écran, notifications, recherche, tâches, centre de données, journal des décisions, cloisonnement des données, et enchaînements entre services.",
      bild: "login",
      legende: "L'adresse de l'application ouvre sur cet écran.",
    }),
    corps: B.join("\n"),
    pied: "Notice générale",
    actif: "general",
  });
}
