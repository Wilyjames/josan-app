export default {
  id: "geschaeftsfuehrung",
  rolle: "chefin",
  ic: "💼",
  titel: "Geschäftsführung",
  claim: "Voir. Arbitrer. Tenir le cap.",
  mission: "Tous les chiffres de tous les services sur un écran, un digest matinal qui dit quoi faire en premier, et le pouvoir d'assigner et de trancher partout.",
  intro: "Vous avez accès à tout — c'est précisément le risque. Ce guide ne vous apprend pas à ouvrir des écrans : il vous montre les trois qui suffisent le matin (Zahlen-Cockpit, Morgen-Digest, Berichte), et à quel moment descendre dans le détail. Le reste de l'application vous est ouvert pour vérifier, pas pour travailler à la place de vos équipes.",

  darf: [
    "Voir **tous les chiffres de tous les services** dans le Zahlen-Cockpit.",
    "Lire le **Morgen-Digest** : ce qui bloque aujourd'hui, classé par urgence.",
    "Recevoir les **Berichte** que chaque service fait remonter.",
    "**Assigner une tâche** à n'importe quel profil, et suivre son avancement.",
    "Trancher les **Vorschüsse** et les **Gespräche** — ils n'appartiennent qu'à vous.",
    "Voir l'écart entre montant carburant proposé et accordé, les notes de fiabilité et les Fälle.",
    "Accéder au **Verlauf global** et à tous les écrans opérationnels.",
    "Modifier la matrice des **droits d'écriture** du tableau de planification.",
  ],
  darfNicht: [
    "Accéder au **System-Health / Diagnose** : il est exclusif à l'Administrator.",
    "Ouvrir un dossier médical : il n'existe que chez la Verwaltung, et chaque accès y est tracé.",
    "Retirer l'Administrator de la matrice des droits.",
  ],
  rolleNote: "Votre accès total n'est pas une invitation à tout faire. Le vrai levier de la fonction est ailleurs : **assigner une tâche à un profil et suivre son avancement jusqu'au bout**. C'est ce que l'application rend visible, et ce qu'aucune réunion ne remplace.",

  cockpit: {
    bild: "chefin__gfcockpit",
    legende: "**Zahlen-Cockpit** — l'ensemble de la maison sur un écran.",
    txt: "Une formule tient tout l'écran : *Gewinn = Erlöse − Lohn − Kraftstoff − Kfz − Verwaltung*. En dessous, le digest du matin, puis un tableau de bord par service.",
    reperes: [
      { x: 30, y: 10, titre: "La formule", txt: "recettes moins salaires, carburant, véhicules et administration. Rien n'est caché derrière un agrégat." },
      { x: 25, y: 20, titre: "Les grands totaux", txt: "Erlöse · Kosten gesamt · Gewinn, puis le détail par nature." },
      { x: 30, y: 42, titre: "Morgen-Digest", txt: "« Heute zuerst : … » — l'app classe ce qui bloque et propose d'ouvrir directement l'écran concerné." },
      { x: 30, y: 72, titre: "Dashboards je Abteilung", txt: "un bloc par service, avec ses deux ou trois chiffres qui comptent et ses alertes." },
    ],
    apres: [
      "Le **Gewinn** est-il négatif — et si oui, à cause de quel poste ?",
      "Que dit le « Heute zuerst » du digest ?",
      "Combien de chantiers sont dans le rouge ?",
      "Un service accumule-t-il des demandes sans réponse ?",
    ],
  },

  navigation: [
    {
      grp: "Direction", vues: [
        { label: "Zahlen-Cockpit", txt: "tous les chiffres de tous les services, le digest du matin et un tableau de bord par service." },
        { label: "Berichte", txt: "les rapports que chaque service fait remonter, avec leurs chiffres clés." },
        { label: "Koordination · Alle Aufgaben · Ziele · Überwachung", txt: "les outils du Teamleiter, à votre disposition : assigner, fixer des objectifs, surveiller les écarts." },
      ],
    },
    {
      grp: "Économie", vues: [
        { label: "Rentabilität · Kosten-Zuordnung · Kostenmodell · Defizit-Analyse", txt: "la vue complète du Statistiker." },
        { label: "Kosten & Erlöse · Monat & Statistik", txt: "les finances et le mois." },
        { label: "Projekte & Nachträge", txt: "les projets, leur budget et leurs avenants." },
        { label: "Lohn (automatisch) · Lohn-Monat · Stundenlöhne · Lohnabrechnungen", txt: "toute la paie." },
      ],
    },
    {
      grp: "Opérations", vues: [
        { label: "Cockpit · Wochenplan · Wochen-Übersicht · Wochenbilanz", txt: "la planification, en lecture et en écriture." },
        { label: "Kraftstoff · Fuhrpark (11 écrans) · Material · Leistungsnachweise", txt: "les files de chaque service." },
        { label: "Unterkunft · Fahrgemeinschaft", txt: "logements et covoiturages." },
        { label: "WhatsApp · Bestätigungen · Durchführung · Mitteilungen · Anträge · Abwesenheiten", txt: "la communication et les demandes — dont les Vorschüsse et Gespräche, qui n'appartiennent qu'à vous." },
      ],
    },
    {
      grp: "Personnel et traçabilité", vues: [
        { label: "Dokumente · Schulungen · Urlaub · Kosten · PSA · Medizin. Unterlagen", txt: "la vue de la Verwaltung." },
        { label: "Notation & Stellungnahme", txt: "les incidents et les notes de fiabilité." },
        { label: "Verlauf", txt: "le journal global de toutes les décisions." },
        { label: "Stammdaten · Speicher · Datencenter", txt: "les données de référence et les pièces." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:30", titre: "Le digest", txt: "**Zahlen-Cockpit → Morgen-Digest**. Sept lignes au plus : Schichten non confirmées, Belege manquants, documents qui expirent, chantiers sans LN, chantiers dans le rouge, matériel en retard. Chaque ligne s'ouvre." },
    { h: "08:00", titre: "Les chiffres", txt: "Erlöse, coûts, bénéfice. Puis les dashboards par service : chacun a deux ou trois chiffres et ses alertes. Un service dont les alertes montent trois jours de suite mérite une conversation." },
    { h: "09:00", titre: "Assigner", txt: "Ce que le digest a montré devient une tâche datée chez quelqu'un. C'est la différence entre voir un problème et le traiter." },
    { h: "11:00", titre: "Les demandes qui n'appartiennent qu'à vous", txt: "**Anträge** : les Vorschüsse et les Gespräche. Personne d'autre ne les voit." },
    { h: "14:00", titre: "Les chantiers rouges", txt: "**Rentabilität** : les alarmes économiques. Un chantier rouge sans décision ouverte est un problème de pilotage, pas de chantier." },
    { h: "16:00", titre: "Les rapports", txt: "**Berichte** : ce que chaque service fait remonter, avec ses chiffres. C'est le reporting sans réunion." },
    { h: "Vendredi", titre: "L'avancement", txt: "**Überwachung** et **Alle Aufgaben** : ce que vous avez demandé cette semaine a-t-il abouti ? Les objectifs du Teamleiter sont-ils tenus ?" },
  ],

  bereiche: [
    {
      id: "gfcockpit", titel: "Zahlen-Cockpit — la maison en un écran",
      bild: "chefin__gfcockpit__voll",
      legende: "Chiffres, digest, et un tableau de bord par service.",
      sehen: "Les grands totaux (recettes, coûts, bénéfice) puis leur décomposition (Lohn, Kraftstoff, Kfz, Verwaltung). En dessous, le **Morgen-Digest** et les **dashboards par service**.",
      tun: [
        "Ouvrir chaque ligne du digest (**Öffnen**) — elle mène à l'écran où l'on agit.",
        "Comparer les services entre eux.",
        "Repérer le poste qui creuse le résultat.",
      ],
      status: [
        ["**Gewinn négatif**", "les coûts dépassent les recettes rattachées — vérifiez d'abord si des recettes manquent."],
        ["**⚠ dans un dashboard**", "une alerte propre au service : demandes ouvertes, Belege manquants, non confirmés."],
      ],
      danach: [
        "Les chiffres sont calculés en direct : ils suivent chaque décision prise dans les services.",
        "Un bénéfice très négatif au début d'un mois est normal — les recettes arrivent après les coûts.",
      ],
      att: "Ne lisez jamais le bénéfice sans regarder les **recettes non rattachées**. Une facture qui n'a pas été affectée à un chantier fait apparaître une perte qui n'existe pas.",
    },
    {
      id: "digest", titel: "Morgen-Digest — quoi faire en premier",
      bild: "chefin__gfcockpit",
      legende: "« Guten Morgen, … » — et sept lignes qui disent où ça bloque.",
      sehen: "Une salutation, puis **Heute zuerst** suivi des blocages classés : Schichten non confirmées, Tankbelege manquants, documents qui expirent, personnes non planifiables, chantiers sans LN, chantiers en perte, matériel en retard.",
      tun: [
        "Ouvrir chaque ligne.",
        "Transformer les lignes qui reviennent en tâches assignées.",
      ],
      danach: [
        "Le digest est recalculé chaque matin : il ne garde pas les lignes réglées.",
        "Une ligne qui revient jour après jour est un problème structurel, pas un oubli.",
      ],
    },
    {
      id: "berichte", titel: "Berichte — le reporting sans réunion",
      bild: "chefin__berichte__voll",
      legende: "Chaque service remonte sa situation, avec ses chiffres.",
      sehen: "Les rapports récents en tête, puis tous les rapports filtrables par service. Chacun porte un texte court et des chiffres clés (demandes traitées, montant, Belege manquants, chantiers ouverts, escalades).",
      tun: [
        "Filtrer par service.",
        "Lire les chiffres clés sans ouvrir le service.",
        "Supprimer un rapport obsolète.",
      ],
      danach: [
        "Un service qui ne remonte plus de rapport est un signal en soi.",
      ],
    },
    {
      id: "rentab", titel: "Rentabilität — les chantiers qui coûtent",
      bild: "chefin__rentab__voll",
      legende: "La vue du Statistiker, avec ses alarmes économiques.",
      sehen: "Les alarmes, puis chaque chantier avec ses recettes, ses coûts, son résultat, sa marge, sa prévision, son statut et sa décision en cours.",
      tun: [
        "Repérer les chantiers rouges **sans décision ouverte**.",
        "Ouvrir un chantier pour voir causes, décisions et simulations.",
        "Arbitrer les mesures lourdes : rendre un véhicule, regrouper des logements, préparer un avenant.",
      ],
      danach: [
        "Un chantier rentable aujourd'hui peut être rouge si sa **prévision** est négative.",
        "Un chantier vert dont la qualité de données est faible reste provisoire.",
      ],
      att: "Le rôle du Statistiker est de chiffrer et de proposer ; le vôtre est de trancher. Un chantier rouge « sans décision ouverte » signale un arbitrage qui n'a pas été rendu — souvent le vôtre.",
    },
    {
      id: "todosall", titel: "Alle Aufgaben — ce que vous avez demandé",
      bild: "chefin__todosall__voll",
      legende: "Toutes les tâches, tous les services, filtrables.",
      sehen: "Les compteurs, les filtres par service, statut, priorité et échéance, et les tâches groupées par service.",
      tun: [
        "**＋ Aufgabe zuweisen** — à n'importe quel profil.",
        "Suivre l'avancement, lire les réponses et les dates proposées.",
        "Filtrer sur ce qui est en retard.",
      ],
      danach: [
        "Le profil assigné reçoit la tâche dans son écran, avec la priorité et l'échéance.",
        "La boucle est bidirectionnelle : il peut proposer une date, poser une question, tenir au courant.",
      ],
    },
    {
      id: "antr", titel: "Anträge — Vorschüsse et Gespräche",
      bild: "chefin__antr__voll",
      legende: "Deux types de demandes n'appartiennent qu'à vous.",
      sehen: "Toutes les demandes, dont les **Vorschüsse** (avances) et les **Gespräche** (entretiens) que l'Einsatzleitung ne voit pas.",
      tun: [
        "Décider une avance, avec son montant.",
        "Traiter une demande d'entretien.",
        "Consulter les congés et maladies traités par les autres.",
      ],
      danach: [
        "Une avance accordée descend chez la Lohnbuchhaltung, qui l'applique.",
        "La décision revient au demandeur avec son motif, dans sa langue.",
      ],
    },
    {
      id: "ueberwachung", titel: "Überwachung — le droit de regard",
      bild: "chefin__ueberwachung__voll",
      legende: "Ce que vous voyez sans que personne n'ait à vous l'envoyer.",
      sehen: "Les écarts entre montant carburant proposé et accordé, avec la note du gestionnaire, et la somme des écarts.",
      tun: [
        "Contrôler la justification de chaque écart.",
        "Repérer une pratique qui dérive.",
      ],
      danach: [
        "Le montant qui entre dans les coûts est toujours celui qui a été **accordé**.",
        "Cet écran est partagé avec le Teamleiter et l'Administrator.",
      ],
    },
    {
      id: "verlauf", titel: "Verlauf — qui a fait quoi",
      bild: "chefin__verlauf",
      legende: "Le journal complet, filtrable et exportable.",
      sehen: "Chaque décision : domaine, action, date, auteur et rôle, état avant et après, motif, pièces.",
      tun: ["Filtrer, exporter, retrouver l'origine d'un changement."],
      danach: ["Le Verlauf ne se corrige jamais. Une erreur se répare par une action qui laisse sa propre trace."],
    },
  ],

  procedures: [
    {
      num: "G1", titre: "La revue du matin en dix minutes",
      ziel: "Savoir où est le problème du jour, et le confier à quelqu'un.",
      voraussetzung: "Rien — c'est le premier geste de la journée.",
      etapes: [
        { t: "Ouvrez **Zahlen-Cockpit**.", d: "Lisez le bénéfice et sa décomposition. Un chiffre inattendu s'explique presque toujours par un poste, pas par une dérive générale.", bild: "chefin__gfcockpit" },
        { t: "Lisez le **Morgen-Digest**.", d: "« Heute zuerst » donne la priorité. Ouvrez les deux ou trois lignes qui comptent." },
        { t: "Regardez les dashboards par service.", d: "Chacun a ses alertes. Une alerte isolée n'est rien ; la même trois jours de suite est un sujet." },
        { t: "Assignez.", d: "Transformez ce que vous avez vu en tâches datées. Ne notez rien à côté de l'app : ce qui n'y est pas ne sera pas suivi." },
      ],
      systemreaktion: [
        "Le digest est recalculé chaque matin et ne conserve pas les lignes réglées.",
        "Les tâches assignées apparaissent chez les personnes concernées.",
      ],
      betroffen: [
        ["Chaque profil assigné", "sa charge du jour"],
        ["Teamleiter", "il voit les mêmes tâches et les fait aboutir"],
      ],
      ergebnis: "Le digest est traité, et chaque ligne qui restait ouverte porte un nom et une date.",
    },
    {
      num: "G2", titre: "Arbitrer un chantier rouge",
      ziel: "Rendre la décision que le Statistiker a préparée.",
      voraussetzung: "Une alarme « rouge sans décision ouverte ».",
      etapes: [
        { t: "Ouvrez **Rentabilität** et le chantier concerné.", d: "Lisez l'analyse des causes : elle est chiffrée, poste par poste.", bild: "chefin__rentab" },
        { t: "Vérifiez d'abord les recettes.", d: "« Kein Erlös zugeordnet » veut souvent dire qu'une facture n'est pas rattachée — pas que le chantier perd." },
        { t: "Lisez les décisions proposées.", d: "Chacune porte une économie attendue, un responsable, un délai et un niveau de confiance." },
        { t: "Tranchez, et laissez la trace.", d: "Accepter, refuser, ou demander une simulation complémentaire. Une décision non tranchée reste une alarme." },
      ],
      systemreaktion: [
        "La décision passe en statut « décidée », puis « en cours », puis « réalisée ».",
        "Son effet est mesuré ensuite : prévu contre obtenu.",
      ],
      betroffen: [
        ["Statistiker", "il suit l'effet"],
        ["Le service concerné", "Fuhrpark, Unterkunft, Kraftstoff, Einsatzleitung…"],
        ["Projektmanager", "si la solution passe par un avenant"],
      ],
      wichtig: "Une décision refusée est aussi une décision — enregistrez-la. Ce qui coûte cher, c'est l'arbitrage jamais rendu : le chantier continue de perdre pendant qu'on l'analyse une deuxième fois.",
      ergebnis: "L'alarme « rouge sans décision ouverte » a disparu, et la décision porte un responsable et un délai.",
    },
    {
      num: "G3", titre: "Faire aboutir ce que vous avez demandé",
      ziel: "Que vos demandes se terminent, sans que vous ayez à les répéter.",
      voraussetzung: "Des tâches assignées les jours précédents.",
      etapes: [
        { t: "Ouvrez **Alle Aufgaben** et filtrez sur ce que vous avez assigné.", d: "Regardez d'abord les tâches en retard.", bild: "chefin__todosall" },
        { t: "Lisez les réponses.", d: "Une date proposée, une question, un blocage : la boucle est faite pour ça." },
        { t: "Décidez pour les tâches bloquées.", d: "Une tâche `blockiert` attend une décision de quelqu'un — souvent la vôtre." },
        { t: "Contrôlez avant de clore.", d: "Passez en `geprüft` ce que vous avez vérifié, pas ce qu'on vous annonce comme fait." },
      ],
      systemreaktion: [
        "Le compteur « überfällig » se déclenche à l'échéance.",
        "Le Teamleiter voit le même tableau et peut prendre le relais.",
      ],
      betroffen: [
        ["Teamleiter", "il fait aboutir au quotidien"],
        ["Les profils assignés", "leur charge et leurs priorités"],
      ],
      ergebnis: "Aucune tâche que vous avez assignée n'est en retard sans explication.",
    },
    {
      num: "G4", titre: "Décider un Vorschuss",
      ziel: "Traiter une demande que personne d'autre ne voit.",
      voraussetzung: "Une demande d'avance déposée par un Mitarbeiter.",
      etapes: [
        { t: "Ouvrez **Anträge**.", d: "Les Vorschüsse et les Gespräche n'apparaissent que chez vous.", bild: "chefin__antr" },
        { t: "Regardez le contexte.", d: "Le compteur d'heures de la personne, ses avances précédentes, son solde carburant." },
        { t: "Décidez.", d: "Accordez avec un montant, ou refusez avec un motif — il partira dans sa langue." },
      ],
      systemreaktion: [
        "Une avance accordée descend chez la Lohnbuchhaltung, qui l'applique et suit son remboursement.",
        "Le demandeur reçoit la décision avec le motif.",
      ],
      betroffen: [
        ["Lohnbuchhaltung", "application et suivi"],
        ["Mitarbeiter", "notification"],
      ],
      ergebnis: "La demande porte un statut définitif, et la Lohnbuchhaltung a ce qu'il lui faut.",
    },
  ],

  hintergrund: [
    {
      titre: "D'où viennent les chiffres du Zahlen-Cockpit",
      txt: "Aucun n'est saisi : chacun est le résultat du travail d'un service.",
      chaine: [
        { t: "Einsatzleitung", s: "heures planifiées et constatées" }, { t: "Lohn", s: "masse salariale" },
        { t: "Kraftstoff", s: "montants accordés" }, { t: "Fuhrpark", s: "Kfz-Kosten" },
        { t: "Verwaltung", s: "coûts RH" }, { t: "LN-Management", s: "recettes" }, { t: "Zahlen-Cockpit" },
      ],
      geprueft: ["que chaque euro n'est compté qu'une fois", "que les recettes non rattachées restent visibles"],
    },
    {
      titre: "Quand vous assignez une tâche",
      txt: "Le suivi n'est pas déclaratif : il est mesuré par l'application.",
      chaine: [
        { t: "Tâche assignée" }, { t: "Profil notifié" }, { t: "Réponse / date proposée" },
        { t: "Avancement" }, { t: "Contrôle", s: "geprüft" }, { t: "Digest", s: "la ligne disparaît" },
      ],
      geprueft: ["que l'échéance déclenche le compteur de retard", "que le Teamleiter voit la même chose"],
    },
    {
      titre: "Quand vous tranchez un chantier rouge",
      txt: "La décision descend, l'effet remonte.",
      chaine: [
        { t: "Décision" }, { t: "Service responsable", s: "tâche" }, { t: "Mise en œuvre" },
        { t: "Coûts", s: "recalculés" }, { t: "Effet", s: "mesuré" }, { t: "Statut", s: "vert ?" },
      ],
      geprueft: ["que l'économie obtenue est comparée à l'économie prévue"],
    },
  ],

  zusammen: [
    ["**Teamleiter**", "votre relais opérationnel : il fait aboutir ce que vous demandez et vous remonte les escalades."],
    ["**Statistiker**", "il chiffre et propose ; vous tranchez. Un chantier rouge sans décision est un arbitrage en attente."],
    ["**Einsatzleitung**", "elle tient la production. Son taux de confirmation est l'indicateur de santé le plus rapide."],
    ["**Lohnbuchhaltung**", "elle vous donne la masse salariale et applique vos décisions d'avance."],
    ["**LN-Management**", "il sécurise les recettes. Un chantier sans LN est du travail non facturable."],
    ["**Verwaltung**", "elle tient la conformité. Un blocage chez elle immobilise une personne et un salaire."],
    ["**Administrator**", "il tient la santé technique de l'app — le seul écran que vous n'avez pas."],
  ],

  voisins: [
    { ic: "🎯", titre: "Teamleiter", txt: "votre relais opérationnel", href: "teamleiter.html" },
    { ic: "📊", titre: "Statistiker", txt: "qui prépare vos arbitrages", href: "statistiker.html" },
    { ic: "👑", titre: "Administrator", txt: "la santé technique et les comptes", href: "administrator.html" },
    { ic: "🧭", titre: "Einsatzleitung", txt: "le cœur de la production", href: "einsatzleiter.html" },
  ],

  notifs: {
    empfangen: [
      ["**Morgen-Digest**", "chaque matin : ce qui bloque, classé."],
      ["**Vorschuss / Gespräch**", "une demande qui n'appartient qu'à vous."],
      ["**Chantier passé au rouge**", "un arbitrage se prépare."],
      ["**Escalade**", "un blocage que les services n'ont pas résolu."],
      ["**Rapport d'un service**", "un Bericht est arrivé."],
      ["**Tâche que vous avez assignée en retard**", "elle a dépassé son échéance."],
    ],
    ausgeloest: [
      ["Vous assignez une tâche", "le profil concerné, et le Teamleiter voit le tableau"],
      ["Vous accordez une avance", "la Lohnbuchhaltung et le demandeur"],
      ["Vous tranchez une décision économique", "le Statistiker et le service responsable"],
      ["Vous modifiez la matrice des droits", "les profils concernés"],
    ],
  },

  fehler: [
    {
      titre: "« Le bénéfice est catastrophique »",
      erkennen: "Un Gewinn très négatif au Zahlen-Cockpit.",
      loesen: "Vérifiez d'abord les **recettes**. Un chiffre d'affaires à zéro alors que des chantiers ont été livrés signifie que les factures ne sont pas rattachées : c'est un sujet pour le LN-Management, pas une perte réelle. Ensuite seulement, regardez les postes de coût.",
      danach: "Une fois les factures rattachées, le résultat se corrige souvent d'un coup.",
    },
    {
      titre: "« Je vois tout, je ne sais pas par où commencer »",
      erkennen: "Vous ouvrez dix écrans le matin sans conclusion.",
      loesen: "Trois écrans suffisent : **Zahlen-Cockpit**, **Morgen-Digest**, **Berichte**. Le reste est là pour vérifier une hypothèse, pas pour explorer. Descendez dans le détail seulement quand une ligne du digest revient plusieurs jours.",
      danach: "La revue du matin tient en dix minutes, et se termine par des tâches assignées.",
    },
    {
      titre: "« Les mêmes lignes reviennent chaque jour dans le digest »",
      erkennen: "Chantiers sans LN, Belege manquants, documents expirés : identiques depuis une semaine.",
      loesen: "Ce ne sont plus des incidents, ce sont des processus qui ne tournent pas. Assignez une tâche au service concerné **avec une échéance**, et confiez le suivi au Teamleiter.",
      danach: "Une ligne structurelle traitée disparaît définitivement, au lieu de revenir chaque matin.",
    },
    {
      titre: "« Une décision économique n'aboutit jamais »",
      erkennen: "Un chantier reste rouge, avec une décision en statut « proposée » depuis des semaines.",
      loesen: "Une décision proposée attend un arbitrage — le vôtre. Tranchez : acceptez, refusez, ou demandez une simulation. Le refus documenté vaut mieux que l'attente.",
      danach: "Le statut avance, et l'effet devient mesurable.",
    },
  ],

  checkliste: {
    morgens: [
      "**Zahlen-Cockpit** : bénéfice et décomposition.",
      "**Morgen-Digest** : « Heute zuerst » et les lignes ouvertes.",
      "Les dashboards par service : quelles alertes montent ?",
      "**Anträge** : un Vorschuss ou un Gespräch en attente ?",
    ],
    abends: [
      "Assigner ce qui a été vu et non traité.",
      "Lire les **Berichte** arrivés.",
      "Vérifier l'avancement des tâches en retard.",
      "Regarder les chantiers rouges sans décision.",
    ],
  },

  quickref: [
    ["La vue d'ensemble", "Zahlen-Cockpit", "Gewinn = Erlöse − Lohn − Kraftstoff − Kfz − Verwaltung"],
    ["Quoi faire en premier", "Morgen-Digest", "chaque ligne s'ouvre sur l'écran d'action"],
    ["Le reporting", "Berichte", "chaque service remonte sa situation"],
    ["Assigner", "Alle Aufgaben → ＋", "échéance et priorité"],
    ["Arbitrer un chantier", "Rentabilität → le chantier", "causes, décisions, simulation"],
    ["Décider une avance", "Anträge", "vous seule les voyez"],
    ["Contrôler les écarts", "Überwachung", "la note du gestionnaire fait foi"],
    ["Retrouver une décision", "Verlauf", "filtrable, exportable"],
  ],

  faq: [
    ["Pourquoi n'ai-je pas accès au System-Health ?", "Il est exclusif à l'Administrator : il expose des détails techniques et des réparations de données qui ne relèvent pas d'un arbitrage de direction. Vous avez en revanche accès à tout ce qui est métier."],
    ["Puis-je voir les dossiers médicaux ?", "Non. Ils n'existent que chez la Verwaltung, et chaque accès y est enregistré. C'est une exigence du RGPD, pas un défaut de droits."],
    ["Le Zahlen-Cockpit est-il fiable en début de mois ?", "Les coûts arrivent avant les recettes : un début de mois affiche presque toujours un résultat négatif. Ce qui compte est la tendance et la prévision, pas l'instantané."],
    ["Dois-je passer par le Teamleiter pour assigner une tâche ?", "Non, vous pouvez assigner directement à n'importe quel profil. Mais le suivi quotidien est son métier : assignez, et laissez-le faire aboutir."],
    ["À quoi sert un Bericht si je peux voir les écrans ?", "À obtenir le regard du service sur sa propre situation, pas seulement ses chiffres. Un rapport qui ne vient plus est déjà une information."],
  ],

  glossar: [
    ["**Zahlen-Cockpit**", "l'écran des chiffres consolidés de tous les services."],
    ["**Morgen-Digest**", "le résumé quotidien de ce qui bloque, classé par priorité."],
    ["**Bericht**", "un rapport remonté par un service."],
    ["**Vorschuss**", "une avance sur salaire, décidée par la direction."],
    ["**Gespräch**", "une demande d'entretien, réservée à la direction."],
    ["**Deckungsbeitrag**", "la marge sur coûts directs d'un chantier."],
  ],

  veux: [
    { q: "**faire ma revue du matin**", ou: "§ 7 · procédure G1" },
    { q: "**arbitrer un chantier rouge**", ou: "§ 7 · procédure G2" },
    { q: "**faire aboutir** ce que j'ai demandé", ou: "§ 7 · procédure G3" },
    { q: "**décider une avance**", ou: "§ 7 · procédure G4" },
    { q: "**comprendre un bénéfice négatif**", ou: "§ 11 · erreurs fréquentes" },
    { q: "**lire les rapports** des services", ou: "§ 6 · Berichte" },
    { q: "**contrôler les écarts** de carburant", ou: "§ 6 · Überwachung" },
    { q: "**retrouver qui a décidé quoi**", ou: "§ 6 · Verlauf" },
  ],

  quickstart: {
    sous: "Trois écrans le matin, des tâches assignées, des arbitrages rendus.",
    intro: "Vous avez accès à tout — n'en ouvrez que trois le matin. Le reste sert à vérifier, pas à explorer.",
    bereiche: [
      ["**Zahlen-Cockpit**", "les chiffres de tous les services"],
      ["**Morgen-Digest**", "ce qui bloque aujourd'hui"],
      ["**Berichte**", "ce que chaque service remonte"],
      ["**Alle Aufgaben**", "assigner et suivre"],
      ["**Rentabilität**", "les chantiers à arbitrer"],
      ["**Anträge**", "Vorschüsse et Gespräche, réservés à vous"],
    ],
    morgens: [
      "Lire le bénéfice et sa décomposition.",
      "Traiter le « Heute zuerst » du digest.",
      "Regarder les alertes par service.",
      "Vérifier les demandes qui n'appartiennent qu'à vous.",
    ],
    endeTitel: "En fin de journée",
    ende: [
      "Assigner ce qui a été vu et non traité.",
      "Lire les rapports arrivés.",
      "Suivre les tâches en retard.",
      "Trancher les décisions économiques en attente.",
    ],
    regeln: [
      "**Vérifiez les recettes avant de conclure à une perte.**",
      "**Trois écrans suffisent le matin** ; le reste sert à vérifier.",
      "**Une ligne qui revient chaque jour est structurelle** — assignez-la.",
      "**Une décision non tranchée coûte plus cher qu'un refus.**",
      "**Ce qui n'est pas dans l'app ne sera pas suivi.**",
    ],
    wenn: [
      ["Le bénéfice est très négatif", "cherchez d'abord les factures non rattachées"],
      ["Vous ne savez pas par où commencer", "Zahlen-Cockpit, Digest, Berichte — puis assignez"],
      ["Les mêmes lignes reviennent", "ce n'est plus un incident : assignez avec une échéance"],
      ["Une décision stagne", "elle attend votre arbitrage, pas une analyse de plus"],
    ],
  },
};
