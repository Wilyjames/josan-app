// ============================================================
//  GUIDE GÉNÉRAL — ce que tout le monde doit savoir, quel que soit le profil.
// ============================================================

export function GUIDE_GENERAL(G) {
  const { page, cover, sec, shot, tuiles, tableau, chaine, carte, grille, p, lead, pts, check, bq, att, ok, info, veux } = G;
  const B = [];

  B.push(sec(1, "Je veux…", "l'index par intention", veux([
    { q: "**me connecter la première fois**", ou: "§ 3" },
    { q: "**comprendre l'écran** : menu, bandeau, contenu", ou: "§ 4" },
    { q: "**savoir ce que la cloche attend de moi**", ou: "§ 5" },
    { q: "**retrouver quelque chose** — une Schicht, un document, une personne", ou: "§ 6" },
    { q: "**gérer mes tâches** et celles que l'app me propose", ou: "§ 7" },
    { q: "**retrouver un fichier** déposé par quelqu'un d'autre", ou: "§ 8" },
    { q: "**savoir qui a fait quoi** et quand", ou: "§ 9" },
    { q: "**changer la langue, le thème, la taille du texte**", ou: "§ 10" },
    { q: "**travailler sans réseau** (tunnel, zone blanche)", ou: "§ 11" },
    { q: "**comprendre ce que mon profil n'a pas le droit de voir**", ou: "§ 12" },
    { q: "**m'entraîner sans rien casser** (mode Démo)", ou: "§ 13" },
    { q: "**décoder une couleur ou un statut**", ou: "§ 14" },
  ])));

  B.push(sec(2, "La philosophie de l'application", "trois principes qui expliquent tout le reste",
    lead("Josan Cockpit n'est pas une collection d'écrans. C'est une seule chaîne : une Schicht est planifiée, confirmée, exécutée, prouvée, facturée, payée, analysée. Chaque profil tient un maillon.") +
    grille(3, [
      carte("①", "Une seule source", p("Une information n'est saisie qu'une fois, à l'endroit où quelqu'un la connaît vraiment. L'adresse d'un Mitarbeiter est saisie par lui : elle sert ensuite au calcul du carburant, aux Fahrgemeinschaften et aux Unterkünfte. Personne ne la ressaisit.")),
      carte("②", "Rien n'est statique", p("Aucun tableau n'attend qu'on le rafraîchisse. Une Anfrage carburant acceptée met à jour le tableau du chantier, ses coûts et la rentabilité — dans la seconde, sur tous les écrans ouverts, y compris ceux des collègues.")),
      carte("③", "Toute action se propage", p("C'est le cœur du système, et la raison d'être de la rubrique « ce qui se passe en coulisse » de chaque guide. Une Schicht annulée touche la confirmation, le carburant, le matériel, la paie, la statistique et le Verlauf.")),
    ]) +
    bq("Ce que cela change pour vous", p("Vous n'avez jamais à « prévenir » un autre service par un canal parallèle. Si vous faites le geste au bon endroit dans l'app, la personne concernée est prévenue avec le bon niveau d'urgence, et son écran s'est déjà mis à jour. **Une information qui circule à côté de l'app est une information que l'app ne peut pas garantir.**"))));

  B.push(sec(3, "Se connecter", "e-mail et mot de passe, un compte par personne",
    shot("login", "L'écran d'accueil. Les onglets **Mitarbeiter** / **Disposition** sont purement cosmétiques : vos droits viennent de votre compte, jamais du bouton choisi.", [
      { x: 50, y: 62, titre: "E-mail", txt: "l'adresse à laquelle vous avez reçu l'invitation." },
      { x: 50, y: 70, titre: "Mot de passe", txt: "l'œil à droite l'affiche en clair si vous doutez d'une frappe." },
      { x: 50, y: 84, titre: "Passwort vergessen ?", txt: "envoie un lien de réinitialisation à votre adresse. Rien d'autre à faire." },
    ]) +
    `<h3>La première connexion</h3>` +
    `<ol class="etapes">
      <li><b>Vous recevez une invitation par e-mail.</b><div>Personne ne peut créer son propre compte : l'accès se donne depuis Mein Konto par l'Administrator ou la Geschäftsführung.</div></li>
      <li><b>Vous choisissez votre mot de passe.</b><div>Six caractères minimum. Il n'est connu que de vous — même l'Administrator ne peut que le réinitialiser, pas le lire.</div></li>
      <li><b>L'app s'ouvre sur votre profil.</b><div>Si votre compte porte plusieurs profils, une page de choix apparaît d'abord. Vous pourrez en changer sans vous déconnecter, depuis Mein Konto → « Profil wechseln ».</div></li>
    </ol>` +
    info("Sur le téléphone", p("Josan Cockpit s'installe comme une application : ouvrez le site dans le navigateur du téléphone, puis « Ajouter à l'écran d'accueil ». Vous obtenez l'icône, le plein écran, et les notifications push.")) +
    att("Un compte = une personne", p("Ne partagez jamais vos identifiants. Le Verlauf attribue chaque décision à un nom : un compte partagé rend la traçabilité fausse, et c'est votre nom qui restera écrit."))));

  B.push(sec(4, "L'architecture de l'écran", "deux mises en page, une seule logique",
    p("Les profils de la **Disposition** (tous sauf le Mitarbeiter) travaillent sur un écran large : menu à gauche, bandeau en haut, contenu au centre. Le **Mitarbeiter** travaille sur un écran de téléphone : en-tête en haut, six onglets en bas.") +
    shot("master__fenster", "L'écran type d'un profil Disposition — ici l'Administrator.", [
      { x: 7, y: 8, titre: "La marque", txt: "un clic ne fait rien : ce n'est pas un bouton, c'est un repère.", sombre: true },
      { x: 7, y: 40, titre: "Le menu", txt: "regroupé par domaines. Un seul groupe reste ouvert à la fois, pour que la liste ne devienne jamais un mur.", sombre: true },
      { x: 30, y: 4, titre: "Le titre de l'écran", txt: "toujours le nom exact de l'entrée de menu que vous avez ouverte." },
      { x: 88, y: 4, titre: "Les outils", txt: "la cloche, la recherche, le thème, la langue, le mot de passe, la déconnexion." },
      { x: 50, y: 30, titre: "Le contenu", txt: "les chiffres d'abord, les listes ensuite, les actions au plus près de la ligne concernée." },
      { x: 7, y: 92, titre: "Le pied de menu", txt: "thème clair/sombre, taille du texte, langue, mode Team, déconnexion.", sombre: true },
    ]) +
    bq("Une règle de lecture qui vaut partout", p("Dans Josan Cockpit, **les chiffres du haut sont cliquables ou filtrants**, et **les boutons d'action sont toujours sur la ligne qu'ils concernent**. Vous n'aurez jamais à sélectionner une ligne puis à chercher un bouton ailleurs."))));

  B.push(sec(5, "La cloche — une seule, pour tout", "et jamais un clic dans le vide",
    p("Il n'y a pas une cloche par module : il y en a **une**. Elle porte tout ce qui vous concerne, classé par priorité, et **chaque notification ouvre l'écran où l'on peut agir**, à l'endroit exact du problème.") +
    tableau(["Priorité", "Ce que ça veut dire", "Exemple"], [
      ["[chip:rouge]kritisch[/chip]", "quelqu'un attend une décision aujourd'hui, sinon la journée casse", "une Krankmeldung déposée à 5 h : il faut remplacer quelqu'un ce matin"],
      ["[chip:ambre]wichtig[/chip]", "à traiter dans la journée", "un Leistungsnachweis refusé, une Bestätigung qui manque"],
      ["[chip:bleu]info[/chip]", "à savoir, sans geste immédiat", "un véhicule vous a été affecté, un message est arrivé"],
    ]) +
    p("**Une notification ne s'adresse qu'à qui elle concerne.** Une demande de carburant n'atteint que le gestionnaire carburant ; un dossier médical n'atteint que la Verwaltung. Ce cloisonnement n'est pas un réglage d'affichage : c'est la règle d'envoi elle-même.") +
    ok("Le test à faire une fois", p("Ouvrez la cloche et cliquez sur n'importe quelle ligne. Vous devez arriver sur l'écran concerné, avec l'élément déjà ouvert ou surligné. Si un clic vous laisse devant une liste générique, c'est un défaut — signalez-le."))));

  B.push(sec(6, "La recherche globale", "🔎 ou Ctrl + K",
    p("La loupe du bandeau — ou le raccourci **Ctrl + K** (⌘ + K sur Mac) — cherche dans tout ce que votre profil a le droit de voir : Baustellen, Mitarbeiter, Schichten, documents, véhicules, Anträge.") +
    pts([
      "Tapez un nom de chantier : vous atterrissez sur sa semaine, le Kasten ouvert.",
      "Tapez un nom de personne : vous obtenez ses Schichten, ses Anträge, son dossier.",
      "Tapez un numéro (A-Nummer, numéro de facture, plaque) : vous tombez directement sur l'objet.",
    ]) +
    info("Le Mitarbeiter aussi", p("Sur le téléphone, la loupe cherche dans **vos** Schichten, **votre** matériel et **vos** Anträge — et vous emmène à la bonne semaine, la bonne Schicht ouverte en grand."))));

  B.push(sec(7, "Meine Aufgaben — votre coin de travail", "trois sources, un calendrier",
    shot("master__todos", "Le coin todo existe pour **chaque** profil, avec le même fonctionnement.", [
      { x: 22, y: 12, titre: "Calendrier ou liste", txt: "deux façons de voir les mêmes tâches ; « Mein Arbeitstag » ne montre qu'aujourd'hui." },
      { x: 20, y: 20, titre: "Le compteur", txt: "offen · überfällig · kritisch · erledigt. Le rouge n'attend pas demain." },
      { x: 50, y: 62, titre: "System-Vorschläge", txt: "ce que l'app a détecté seule : un LN qui manque, un Beleg jamais déposé, un document qui expire. **Übernehmen** transforme la détection en tâche datée." },
    ]) +
    tableau(["Source", "D'où ça vient", "Ce que vous en faites"], [
      ["**Ce que vous notez**", "vous, avec ＋ Aufgabe", "votre organisation, vos échéances"],
      ["**Ce qu'on vous assigne**", "Teamleiter, Geschäftsführung, Administrator", "vous répondez, proposez une date, tenez au courant"],
      ["**System-Vorschläge**", "l'app, en scrutant les anomalies", "Übernehmen pour la suivre, ou ignorez si ce n'est pas à vous"],
    ]) +
    bq("Pourquoi ça compte", p("Une anomalie détectée mais jamais reprise reste une anomalie. Le bouton **Übernehmen** est le moment où une alerte devient un engagement daté, avec un responsable. C'est ce que le Teamleiter et la Geschäftsführung surveillent."))));

  B.push(sec(8, "Le Datencenter — toutes les pièces de la maison", "classées automatiquement",
    shot("master__datencenter", "Chaque profil voit d'abord **son** domaine (📥 Mein Bereich) et peut basculer sur 🗄 Ganzes Haus.", [
      { x: 20, y: 22, titre: "Le cycle de vie", txt: "neu → in Bearbeitung → bearbeitet → archiviert. Le badge du menu compte ce qui n'est pas traité." },
      { x: 20, y: 34, titre: "Mein Bereich", txt: "les pièces de votre domaine. « Ganzes Haus » ouvre le reste, en lecture." },
      { x: 30, y: 42, titre: "Les catégories", txt: "Leistungsnachweise, Tankbelege, Kraftstoff-Anfragen, documents Mitarbeiter, photos de chantier…" },
      { x: 82, y: 60, titre: "Les actions", txt: "Ansehen, Bearbeiten, supprimer — toujours sur la ligne du document." },
    ]) +
    p("Aucun document n'est déposé « dans un dossier ». Il est déposé **sur un objet** — une Schicht, un chantier, un Mitarbeiter, un véhicule — et le Datencenter le range tout seul, en gardant le lien. C'est pourquoi supprimer une pièce ici la retire aussi du dossier de chantier, et vice-versa.") +
    att("La corbeille n'est pas un débarras", p("🗑 Papierkorb garde ce qui a été supprimé — mais un document supprimé disparaît immédiatement du dossier de chantier et des calculs de coûts. Vérifiez avant, pas après."))));

  B.push(sec(9, "Le Verlauf — qui a fait quoi", "en lecture seule, pour toujours",
    shot("master__verlauf", "Le Verlauf global, réservé à l'Administrator, à la Geschäftsführung et au Teamleiter.") +
    p("Chaque décision de l'app y écrit une ligne : **qui**, **quand**, **quoi**, l'état **avant** et **après**, le **motif**, et les pièces jointes. Le Verlauf ne se corrige jamais — une erreur se répare par une nouvelle action, qui laisse sa propre trace.") +
    tableau(["Ce que vous y trouvez", "À quoi ça sert au quotidien"], [
      ["Un LN accepté ou refusé, avec le motif", "retrouver pourquoi une facture a été retardée"],
      ["Une Zuordnung de coût, avec nom et date", "savoir qui a rattaché une dépense à quel chantier"],
      ["Un congé reporté ou périmé au 31.03", "expliquer un compteur qui a bougé"],
      ["Une Bestätigung remise à zéro", "prouver qu'un changement d'horaire est à l'origine du re-questionnement"],
    ]) +
    info("Filtres", p("Par domaine, et par période : aujourd'hui · 7 jours · 31 jours · tout. Export CSV en un clic pour une réunion ou un contrôle."))));

  B.push(sec(10, "Langue, thème, confort", "six langues, deux thèmes",
    grille(3, [
      carte("🌐", "La langue", p("Deutsch · Français · English · Türkçe · Polski · Română. Le Mitarbeiter choisit la sienne dans son profil : **les messages qu'il reçoit lui arrivent dans cette langue**, y compris les motifs de refus.")),
      carte("🌙", "Le thème", p("Clair ou sombre. Le choix est mémorisé par appareil. Le mode sombre a été dessiné pour les Schichten de nuit — il ne se contente pas d'inverser les couleurs.")),
      carte("🔠", "La taille du texte", p("Deux tailles. Utile sur un téléphone tenu à bout de bras dans un gilet de sécurité, et sur un grand écran de bureau.")),
    ])));

  B.push(sec(11, "Hors ligne", "les zones blanches font partie du métier",
    p("Un Mitarbeiter dans un tunnel ou au fond d'un Rangierbahnhof n'a pas de réseau. L'app le sait.") +
    chaine([
      { t: "Vous saisissez", s: "sans réseau" },
      { t: "Bandeau hors ligne", s: "affiché en haut" },
      { t: "File d'attente", s: "la saisie est gardée" },
      { t: "Réseau revenu", s: "envoi automatique" },
      { t: "Confirmé", s: "le bandeau disparaît" },
    ]) +
    ok("Ce que vous ne devez jamais faire", p("Ressaisir « pour être sûr ». La file d'attente n'oublie pas ; une double saisie, elle, crée un vrai doublon."))));

  B.push(sec(12, "Sécurité et confidentialité", "ce que votre profil ne verra jamais",
    p("Les droits ne sont pas un décor : ils sont appliqués côté serveur. Un écran absent de votre menu n'est pas accessible par une adresse devinée.") +
    tableau(["Règle", "Pourquoi"], [
      ["Le **Mitarbeiter** ne voit **jamais** d'argent — ni brut, ni majorations, ni coûts", "décision explicite de la direction : son écran parle d'heures nettes, pas de salaire"],
      ["Le **Mitarbeiter** ne voit **jamais** sa note de fiabilité", "la note sert au pilotage, pas à la sanction affichée"],
      ["Les **dossiers médicaux** n'existent que chez la Verwaltung, et chaque consultation est tracée", "exigence RGPD"],
      ["Le **System-Health / Diagnose** n'existe que chez l'Administrator", "il révèle des détails techniques"],
      ["Un **chat de Schicht** ne montre jamais la conversation d'une autre équipe", "cloisonnement par Schicht, pas par filtre d'affichage"],
      ["Les **droits d'écriture** du tableau de planification sont réglables — mais l'Administrator n'est jamais retirable", "sinon un réglage malheureux verrouillerait l'app sans personne pour la rouvrir"],
    ])));

  B.push(sec(13, "Le mode Démo", "s'entraîner sans rien casser",
    p("Stammdaten → **Demo-Modus starten**. L'app se remplit de données d'exemple : une équipe, des chantiers, des Anfragen, des factures. Tout ce que vous y faites vit dans un monde parallèle et **ne compte pas**.") +
    pts([
      "Vos vraies données restent intactes, et ne sont pas touchées une seule fois.",
      "Le bandeau 🎭 Demo reste visible en haut tant que le mode est actif.",
      "Un sélecteur permet de voir l'app avec **n'importe quel profil**, y compris un Mitarbeiter — idéal pour comprendre ce que voit la personne à qui vous parlez.",
      "Quitter la démo (✕) rend l'app à son état réel, sans traces.",
    ]) +
    bq("La bonne façon de former quelqu'un", p("Ouvrez le mode Démo, basculez sur son profil, et laissez-le faire les gestes de son guide. Il n'y a rien à annuler après."))));

  B.push(sec(14, "Le code couleur de l'application", "à connaître une fois pour toutes",
    tableau(["Couleur / pastille", "Ce qu'elle dit", "Où vous la croisez"], [
      ["[chip:vert]vert[/chip]", "confirmé, accepté, complet, rentable", "Bestätigung, LN akzeptiert, Baustelle grün"],
      ["[chip:rouge]rouge[/chip]", "manquant, refusé, critique, déficitaire", "nom non confirmé, LN abgelehnt, Baustelle rot"],
      ["[chip:ambre]orange[/chip]", "en cours, à surveiller, risque", "in Bearbeitung, marge faible, échéance proche"],
      ["[chip:bleu]bleu[/chip]", "information, proposition, prévision", "Vorschlag de Zuordnung, Prognose"],
      ["[chip:lilas]violet[/chip]", "matériel, véhicule, logistique", "Material, Fahrzeug"],
      ["[chip:or]or[/chip]", "l'accent de la maison : ce qui est actif, sélectionné, mis en avant", "entrée de menu ouverte, action principale"],
    ]) +
    p("Un nom **rouge** dans le Wochenplan a toujours le même sens, quel que soit l'écran : *cette personne n'a pas confirmé, et ses heures ne comptent pas encore*. Un nom **vert** : *elle a confirmé, l'engagement tient*.")));

  return page({
    titre: "JOSAN Cockpit Academy — Guide général",
    cover: cover({
      h1: `Guide <em>général</em>`,
      claim: "Comprendre. Naviguer. Ne rien perdre.",
      sous: "La philosophie de l'application, la navigation, la cloche, la recherche, les tâches, le Datencenter, le Verlauf et la sécurité — valable pour tous les profils.",
      bild: "master__cockpit",
      kicker: "Josan Cockpit Academy · Le socle commun",
    }),
    corps: B.join("\n"),
    pied: "Guide général",
    actif: "general",
  });
}
