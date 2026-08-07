export default {
  id: "statistiker",
  rolle: "statistiker",
  ic: "📊",
  titel: "Statistiker",
  claim: "Comprendre. Décider. Ramener au vert.",
  mission: "Le centre de contrôle économique de chaque chantier : trouver tous les coûts, les affecter, les comparer aux recettes, expliquer une perte, décider, et mesurer si la décision a marché.",
  intro: "Votre module n'est pas un tableau de chiffres : c'est une machine à répondre à quatre questions. *Que coûte réellement ce chantier ? Ces coûts sont-ils affectables directement, ou faut-il les répartir ? Est-il rentable aujourd'hui ? Quelles décisions le ramèneront au vert ?* Ce guide fonctionne comme une petite formation au contrôle de gestion de chantier — parce que la fonction en est une.",

  darf: [
    "Contrôler **tous les coûts** qui remontent des autres services, et valider ou refuser leur affectation.",
    "Définir **comment chaque nature de coût agit** sur les chantiers : direct, ou réparti selon une règle.",
    "Saisir vos **propres coûts** et créer des catégories libres.",
    "Calculer la **rentabilité** de chaque chantier, avec la répartition forfaitaire du carburant.",
    "Lire la **qualité des données** : un chantier vert avec 50 % de données est un chantier provisoire.",
    "Analyser les causes d'un déficit, poste par poste.",
    "Préparer des **décisions** avec un responsable, un délai et une économie attendue — puis mesurer leur effet.",
  ],
  darfNicht: [
    "Modifier les données sources : un salaire, un Tankbeleg, un loyer appartiennent à leur service.",
    "Planifier, affecter, ou décider à la place de l'Einsatzleitung.",
    "Supprimer un coût qui vous dérange : un coût réel ne disparaît jamais, il se reclasse.",
    "Considérer une simulation comme une décision — le simulateur ne touche jamais les données réelles.",
  ],
  rolleNote: "La règle qui fonde tout le module : **Statistik n'est pas une deuxième saisie.** Vous ne ressaisissez rien. Tout ce que vous voyez vient d'un autre service qui l'a saisi une fois. Votre travail est de dire *où* cela agit, et *ce que cela veut dire*.",

  cockpit: {
    bild: "statistiker__rentab",
    legende: "**Rentabilität je Baustelle** — les alertes d'abord, les chiffres ensuite.",
    txt: "Votre écran d'accueil ne commence pas par un total, mais par des **alarmes économiques** : quel chantier est rouge sans décision ouverte, quel chantier a des recettes non sécurisées, quel chantier repose sur des données trop incomplètes pour être cru.",
    reperes: [
      { x: 30, y: 10, titre: "Les alarmes économiques", txt: "chaque alarme mène à une décision ou à un contrôle. Aucune n'est décorative." },
      { x: 30, y: 22, titre: "« rouge et sans décision ouverte »", txt: "la règle 13 : chaque chantier rouge doit avoir une décision en cours. C'est la seule alarme qui met en cause *votre* travail." },
      { x: 30, y: 40, titre: "Recettes non sécurisées", txt: "un LN ou une facture manquants transforment des heures faites en heures non facturables." },
      { x: 30, y: 55, titre: "Qualité des données", txt: "le pourcentage et ce qui manque. Un chantier ne doit pas paraître définitivement vert si une part importante des coûts est absente." },
    ],
    apres: [
      "Combien de chantiers sont rouges — et combien sans décision ouverte ?",
      "Quelle est la somme des coûts **non affectés** ?",
      "Un chantier vert repose-t-il sur une qualité de données faible ?",
      "Une recette non sécurisée dépasse-t-elle le déficit d'un chantier ?",
    ],
  },

  navigation: [
    {
      grp: "L'analyse économique", vues: [
        { label: "Rentabilität je Baustelle", txt: "le tableau de pilotage : recettes, coûts, résultat, marge, prévision, statut, potentiel, décision — avec les alarmes en tête." },
        { label: "Kosten-Zuordnung", txt: "l'inventaire des coûts : pour chaque nature, **comment elle agit** sur les chantiers. C'est le réglage qui précède toute proposition." },
        { label: "Kostenmodell", txt: "vos propres coûts et vos catégories libres, avec leur mode de répartition et leur rythme." },
        { label: "Defizit-Analyse", txt: "les chantiers en perte, du plus lourd au plus léger, avec le poste principal et une piste concrète." },
      ],
    },
    {
      grp: "Contexte", vues: [
        { label: "Kosten & Erlöse", txt: "les factures, les dépenses, le modèle de coûts et l'objectif de marge." },
        { label: "Projekte & Nachträge", txt: "les projets, leur budget, leur Soll/Ist — et les avenants qui peuvent sauver un chantier." },
        { label: "Wochenplan · Wochen-Übersicht · Wochenbilanz · Monat", txt: "d'où viennent les heures et les Einsätze." },
        { label: "Baustellen-Postfach · Datencenter", txt: "le dossier d'un chantier, et les pièces justificatives." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "vos tâches, vos informations, le fil de la Disposition." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Lire les alarmes", txt: "**Rentabilität** : les alarmes économiques en tête. Commencez par « rouge sans décision ouverte » — c'est la seule qui vous met directement en cause." },
    { h: "09:00", titre: "Vider la file des non affectés", txt: "**Kosten-Zuordnung** : chaque coût sans chantier fausse une rentabilité. Validez les propositions, corrigez les mauvaises, réglez les règles générales." },
    { h: "10:30", titre: "Contrôler la qualité", txt: "Un chantier vert à 50 % de données est **provisoire**. Identifiez ce qui manque : un LN, deux Tankbelege, trois Schichten non clôturées." },
    { h: "13:00", titre: "Analyser un rouge", txt: "**Defizit-Analyse** : le plus gros déficit d'abord. Le module vous donne le poste principal et une piste — vérifiez-la avant de l'adopter." },
    { h: "15:00", titre: "Préparer une décision", txt: "Une cause identifiée doit produire une décision : un responsable, un délai, une économie attendue, les modules concernés." },
    { h: "16:00", titre: "Mesurer l'effet", txt: "Les décisions prises il y a un mois ont-elles produit l'économie prévue ? C'est la partie du travail que tout le monde saute — et c'est la seule qui prouve que le module sert à quelque chose." },
  ],

  bereiche: [
    {
      id: "rentab", titel: "Rentabilität je Baustelle — le tableau de pilotage",
      bild: "statistiker__rentab__voll",
      legende: "Les rouges d'abord, puis les orange, puis les données incomplètes, puis les verts.",
      sehen: "Les **alarmes économiques**, puis par chantier : recettes, coûts, résultat, marge, prévision, statut, potentiel et décision en cours. Chaque chantier s'ouvre sur six volets : structure des coûts, structure des recettes, analyse des causes, centre de décision, simulation, historique.",
      tun: [
        "Ouvrir un chantier et parcourir ses six volets.",
        "Comparer marge actuelle et **Prognose** : c'est la prévision qui décide de la couleur, pas seulement le présent.",
        "Lancer une **simulation** — elle ne modifie jamais les données réelles.",
        "Créer une décision et lui donner un responsable et un délai.",
      ],
      status: [
        ["[chip:vert]Grün[/chip]", "rentable et sans risque majeur : marge au-dessus du seuil, budget tenu, LN et factures complets."],
        ["[chip:ambre]Orange[/chip]", "positif mais fragile : marge faible, carburant en hausse, logement sous-occupé, heures non facturées, avenant nécessaire."],
        ["[chip:rouge]Rot[/chip]", "déficitaire ou fortement à risque : coûts supérieurs aux recettes, prévision négative, LN manquants."],
        ["**Datenqualität**", "le pourcentage de complétude, avec la liste de ce qui manque."],
      ],
      danach: [
        "Les seuils sont **réglables** (par exemple : vert ≥ 12 %, orange 5–12 %, rouge < 5 % ou prévision négative).",
        "Un chantier rentable aujourd'hui peut être **rouge** si sa prévision montre une perte certaine.",
        "Un chantier vert dont la qualité des données est faible reste **provisoire** — ne le présentez pas comme acquis.",
      ],
      att: "Ne confondez jamais **marge actuelle** et **prévision de fin**. Un chantier à +8 % aujourd'hui qui finira à −2 700 € est un chantier rouge : c'est exactement ce que le module est fait pour montrer avant qu'il ne soit trop tard.",
    },
    {
      id: "statzuord", titel: "Kosten-Zuordnung — comment chaque coût agit",
      bild: "statistiker__statzuord__voll",
      legende: "Ce réglage précède tout : c'est lui qui produit les propositions d'affectation.",
      sehen: "L'inventaire des coûts par nature, avec le nombre de positions, le montant total, le mode d'action choisi, le statut et le résultat.",
      tun: [
        "Choisir le mode d'action de chaque nature de coût.",
        "Donner à une position une règle propre — elle l'emporte sur le réglage général.",
        "Valider ou refuser une proposition d'affectation.",
      ],
      status: [
        ["🎯 **Direkt auf EINE Baustelle**", "le coût appartient clairement à un chantier (Tankbeleg d'une Schicht, matériel acheté pour un seul chantier)."],
        ["⚖ **Pauschal nach Einsatztagen**", "réparti au prorata des jours de chantier."],
        ["📊 **Pauschal nach Umsatz**", "réparti au prorata du chiffre d'affaires."],
        ["🔢 **Pauschal nach Schichten**", "réparti au prorata du nombre de Schichten."],
        ["🟰 **Pauschal gleichmäßig**", "réparti à parts égales."],
        ["[chip:bleu]Automatisch vorgeschlagen[/chip]", "l'app propose ; **rien n'entre dans le résultat définitif avant votre validation**."],
        ["[chip:rouge]Nicht zugeordnet[/chip]", "sans affectation fiable : reste visible en permanence, ne disparaît jamais."],
      ],
      danach: [
        "Les coûts de véhicules et leurs assurances vont sur **tous** les chantiers : le parc roule pour tout le monde.",
        "Le matériel va sur le chantier où il part.",
        "Chaque coût porte un **identifiant économique stable** (nature + module source + objet + période + chantier) : c'est ce qui empêche un double comptage.",
        "Un coût refusé n'est pas perdu : il est réparti.",
      ],
      att: "Un coût laissé « nicht zugeordnet » rend tous les chantiers plus rentables qu'ils ne le sont. C'est la façon la plus courante de se mentir avec des chiffres justes.",
    },
    {
      id: "statkosten", titel: "Kostenmodell — vos propres coûts",
      bild: "statistiker__statkosten__voll",
      legende: "Le module reste flexible : vous pouvez ajouter ce que les autres services ne saisissent pas.",
      sehen: "Un formulaire de saisie : catégorie (ou catégorie libre), désignation, nature, montant fixe ou taux calculé, date, chantier, mode de répartition, rythme.",
      tun: [
        "Saisir un coût que personne d'autre ne porte (frais externes, sous-traitance, prestation ponctuelle).",
        "Créer une **catégorie libre**.",
        "Choisir la répartition : direct, forfait par tête et par jour, au prorata du chiffre d'affaires, ou réparti sur plusieurs chantiers.",
        "Définir un rythme pour les coûts récurrents.",
      ],
      danach: [
        "Un coût saisi ici entre dans la rentabilité comme n'importe quel autre.",
        "Il porte votre nom et la date : la traçabilité vaut aussi pour vous.",
      ],
    },
    {
      id: "defizit", titel: "Defizit-Analyse — pourquoi ce chantier perd",
      bild: "statistiker__defizit__voll",
      legende: "Le plus gros déficit en tête, avec son poste principal et une piste concrète.",
      sehen: "Le résultat net global, le déficit total, le nombre de chantiers déficitaires et rentables, la marge moyenne. Puis chaque chantier en perte, avec le montant, le plus gros poste de coût, la marge, et une piste (💡).",
      tun: [
        "Ouvrir un chantier pour voir la décomposition complète.",
        "Vérifier la piste proposée avant de l'adopter.",
        "Transformer une cause en décision.",
      ],
      status: [
        ["💡 **Kein Erlös zugeordnet**", "le chantier n'a aucune recette : souvent une facture non rattachée, pas une vraie perte."],
        ["💡 **Pauschal-Umlage macht X % der Kosten aus**", "la répartition forfaitaire pèse trop : des Besondere Fahrten devraient être affectées directement."],
        ["**Größter Kostenposten**", "le poste qui explique le plus gros du déficit."],
      ],
      danach: [
        "Séparez toujours quatre choses : la cause **principale**, la cause **secondaire**, le problème **ponctuel** et le problème **structurel**.",
        "Une donnée incertaine n'est pas une cause : elle est une tâche de contrôle.",
      ],
      att: "Le premier réflexe devant un gros déficit n'est pas de couper une dépense : c'est de vérifier qu'il n'y a pas simplement une **recette non rattachée**. Une facture oubliée fait apparaître des pertes qui n'existent pas.",
    },
    {
      id: "finanzen", titel: "Kosten & Erlöse — la vue financière",
      bild: "statistiker__finanzen__voll",
      legende: "Factures, dépenses, modèle de coûts, objectif de marge.",
      sehen: "Les factures avec leur état, les dépenses récurrentes et ponctuelles, le modèle de coûts (par exemple : PSA 35 €/mois/personne, formation 300 €/an pour une fonction), et l'objectif de marge.",
      tun: [
        "Régler l'objectif de marge de l'entreprise.",
        "Entretenir le modèle de coûts standard.",
        "Suivre les factures payées et ouvertes.",
      ],
      danach: [
        "Distinguez toujours : recette **prévue**, **prouvée**, **facturable**, **facturée**, **encaissée**, et **potentiel ouvert**. Une facture non payée n'est pas une liquidité.",
      ],
    },
  ],

  procedures: [
    {
      num: "S1", titre: "Vider la file des coûts non affectés",
      ziel: "Qu'aucun euro ne reste sans chantier — ni sans règle de répartition.",
      voraussetzung: "Des positions en `nicht zugeordnet` dans Kosten-Zuordnung.",
      etapes: [
        { t: "Ouvrez **Kosten-Zuordnung**.", d: "L'inventaire montre, par nature, le nombre de positions et le montant total.", bild: "statistiker__statzuord" },
        { t: "Réglez d'abord la **règle générale** de chaque nature.", d: "Les coûts de véhicules vont sur tous les chantiers ; le matériel va sur le chantier où il part. Une bonne règle générale supprime des dizaines de décisions individuelles." },
        { t: "Traitez ensuite les propositions.", d: "Validez celles qui sont justes. Une proposition **n'entre pas** dans le résultat définitif tant qu'elle n'est pas validée." },
        { t: "Donnez une règle propre aux exceptions.", d: "Une position peut porter sa propre règle — elle l'emporte sur le réglage de sa nature." },
      ],
      systemreaktion: [
        "Chaque coût validé entre dans la rentabilité du chantier concerné.",
        "Un coût refusé est **réparti**, pas supprimé.",
        "L'identifiant économique stable empêche qu'il soit compté deux fois.",
      ],
      betroffen: [
        ["Rentabilität", "marge et statut de chaque chantier"],
        ["Geschäftsführung", "chiffres consolidés"],
        ["Le service source", "il voit son coût atterrir quelque part"],
      ],
      wichtig: "Ne validez pas une proposition « pour vider la file ». Une affectation fausse est pire qu'une absence d'affectation : elle est invisible.",
      ergebnis: "Le montant « nicht zugeordnet » est proche de zéro, et chaque nature de coût porte une règle explicite.",
    },
    {
      num: "S2", titre: "Analyser un chantier rouge",
      ziel: "Passer d'un chiffre négatif à une liste de causes chiffrées.",
      voraussetzung: "Un chantier en [chip:rouge]Rot[/chip].",
      etapes: [
        { t: "Vérifiez d'abord les **recettes**.", d: "« Kein Erlös zugeordnet » signifie souvent qu'une facture n'est pas rattachée — pas que le chantier perd. Voyez avec le LN-Management.", bild: "statistiker__defizit" },
        { t: "Regardez la **qualité des données**.", d: "Un chantier à 50 % de complétude ne peut pas être analysé sérieusement. Notez ce qui manque et réclamez-le." },
        { t: "Ouvrez la **structure des coûts**.", d: "Soll / Ist / Pauschalisiert / Noch offen / Prognose / Abweichung, par catégorie. L'écart, pas le total, désigne le coupable." },
        { t: "Écrivez les causes, séparées.", d: "Cause principale, cause secondaire, ponctuel, structurel. Chiffrez chacune." },
      ],
      systemreaktion: [
        "Le module propose lui-même un poste principal et une piste — à vérifier, jamais à recopier.",
        "La prévision de fin de chantier est recalculée à chaque nouveau coût.",
      ],
      betroffen: [
        ["LN-Management", "les recettes non sécurisées"],
        ["Einsatzleitung", "les heures supplémentaires et l'organisation"],
        ["Fuhrpark · Kraftstoff · Unterkunft", "les postes trop lourds"],
      ],
      wichtig: "Une répartition forfaitaire qui pèse 44 % des coûts d'un chantier n'est pas une analyse : c'est un aveu que trop de coûts ne sont pas affectés directement. Traitez la cause, pas le symptôme.",
      ergebnis: "Le chantier porte une analyse écrite : trois à cinq causes chiffrées, chacune reliée à un service.",
    },
    {
      num: "S3", titre: "Préparer une décision",
      ziel: "Transformer une cause en action, avec un responsable, un délai et une économie attendue.",
      voraussetzung: "Une analyse de causes terminée.",
      etapes: [
        { t: "Ouvrez le **Entscheidungscenter** du chantier.", d: "Il n'existe que pour les chantiers orange et rouges." },
        { t: "Créez une décision par cause.", d: "Problème, coût actuel, économie ou recette attendue, **profil responsable**, action, délai, niveau de confiance, modules touchés." },
        { t: "Simulez avant de vous engager.", d: "Le simulateur calcule les nouveaux coûts, la nouvelle marge, le nouveau statut. **Il ne modifie jamais les données réelles.**" },
        { t: "Soumettez à la direction si l'arbitrage la dépasse.", d: "Rendre un véhicule ou regrouper deux logements n'est pas votre décision — c'est votre proposition chiffrée." },
      ],
      systemreaktion: [
        "La décision passe par les statuts : proposée → en examen → décidée → en cours → réalisée → effet confirmé, ou refusée / sans effet.",
        "L'alarme « rouge sans décision ouverte » s'éteint dès qu'une décision existe.",
      ],
      betroffen: [
        ["Le profil responsable", "il reçoit la tâche"],
        ["Geschäftsführung", "elle arbitre les décisions lourdes"],
        ["Le module concerné", "Fuhrpark, Unterkunft, Kraftstoff, Einsatzleitung…"],
      ],
      wichtig: "Une décision sans responsable ni délai n'est pas une décision : c'est un vœu. Le module vous force à nommer les deux — utilisez-le pour ça.",
      ergebnis: "Chaque cause importante porte une décision avec un nom, une date et un montant attendu.",
    },
    {
      num: "S4", titre: "Mesurer si la décision a marché",
      ziel: "Savoir quelles décisions produisent réellement un effet — et lesquelles n'en produisent aucun.",
      voraussetzung: "Une décision en statut « réalisée », prise il y a assez longtemps pour être mesurable.",
      etapes: [
        { t: "Ouvrez le suivi des décisions du chantier.", d: "Chaque décision porte son économie prévue et son économie obtenue." },
        { t: "Comparez.", d: "Exemple : réduire de 4 à 2 véhicules, prévu 1 150 €/mois, obtenu 820 € après 30 jours." },
        { t: "Classez le résultat.", d: "**Wirkung bestätigt** ou **ohne Wirkung**. Les deux sont utiles — la seconde encore plus." },
        { t: "Recalculez le statut du chantier.", d: "Le vert obtenu est-il durable, ou la prévision replonge-t-elle ?" },
      ],
      systemreaktion: [
        "Le module conserve l'écart entre prévu et obtenu : c'est ce qui rend les futures estimations crédibles.",
        "Le statut du chantier suit le nouveau calcul.",
      ],
      betroffen: [
        ["Geschäftsführung", "elle voit ce qui marche"],
        ["Les services concernés", "leur effort a produit un résultat mesuré"],
      ],
      wichtig: "Une décision « sans effet » n'est pas un échec du module : c'est une information qui évite de reproduire la même mesure ailleurs. Enregistrez-la honnêtement.",
      ergebnis: "Chaque décision close porte un verdict chiffré, et la prévision du chantier est à jour.",
    },
  ],

  hintergrund: [
    {
      titre: "Le cycle complet, de l'euro à la décision",
      txt: "C'est la boucle que le module automatise — et la raison pour laquelle il n'y a rien à ressaisir.",
      chaine: [
        { t: "Coût saisi", s: "par son service" }, { t: "Proposition", s: "de règle" }, { t: "Votre validation" },
        { t: "Rentabilité", s: "recalculée" }, { t: "Statut", s: "vert / orange / rouge" }, { t: "Causes" },
        { t: "Décision", s: "responsable + délai" }, { t: "Effet", s: "mesuré" },
      ],
      geprueft: [
        "que chaque euro n'est compté qu'une fois (identifiant économique stable)",
        "qu'un coût hors période est exclu",
        "qu'un coût refusé est réparti, pas perdu",
        "que le taux est calculé sur la base réelle, pas sur une estimation",
      ],
    },
    {
      titre: "Quand une facture est rattachée par le LN-Management",
      txt: "La recette apparaît chez vous sans que vous ayez rien fait — et un chantier peut changer de couleur.",
      chaine: [
        { t: "LN accepté" }, { t: "Rechnung rattachée" }, { t: "Erlöse", s: "facturables" },
        { t: "Marge", s: "recalculée" }, { t: "Statut", s: "peut passer au vert" },
      ],
      geprueft: ["que facturé, payé et potentiel ouvert restent distincts"],
    },
    {
      titre: "Quand une Schicht sort du circuit",
      txt: "Une annulation ou un constat « non réalisé » retire des coûts que vous aviez peut-être déjà expliqués.",
      chaine: [
        { t: "Storniert / nicht durchgeführt" }, { t: "Heures", s: "retirées" }, { t: "Lohn", s: "0" },
        { t: "Kraftstoff", s: "sans objet" }, { t: "Rentabilité", s: "recalculée" },
      ],
      geprueft: ["qu'une Schicht annulée ne porte plus de coût opérationnel actif", "que les coûts déjà engagés restent visibles, reclassés"],
    },
  ],

  zusammen: [
    ["**Lohnbuchhaltung**", "elle sécurise le plus gros poste. Un salaire provisoire rend une rentabilité provisoire."],
    ["**Kraftstoff**", "ses affectations et ses Besondere Fahrten décident de la part directe et de la part forfaitaire."],
    ["**Fuhrpark**", "ses Kfz-Kosten et ses kilomètres alimentent la répartition véhicule."],
    ["**Verwaltung**", "formations, PSA, Verpflegung, leasing, assurances — elle saisit, vous affectez."],
    ["**Materialwirtschaft**", "le matériel consommé ou perdu est un coût ; le matériel déplacé ne l'est pas."],
    ["**LN-Management**", "il sécurise vos recettes. Un LN manquant est une recette qui n'existe pas."],
    ["**Projektmanager**", "budget, Soll/Ist et avenants — souvent la seule façon de ramener un chantier au vert."],
    ["**Geschäftsführung**", "elle tranche, valide, et surveille le retour au vert."],
  ],

  voisins: [
    { ic: "✅", titre: "LN-Management", txt: "qui sécurise vos recettes", href: "lnb.html" },
    { ic: "💶", titre: "Lohnbuchhaltung", txt: "votre plus gros poste de coût", href: "lohn.html" },
    { ic: "⛽", titre: "Kraftstoff", txt: "direct ou forfaitaire, c'est lui qui décide", href: "kraftstoff.html" },
    { ic: "📁", titre: "Projektmanager", txt: "les avenants qui changent la marge", href: "projektmanager.html" },
  ],

  notifs: {
    empfangen: [
      ["**Nouveau coût remonté**", "une proposition d'affectation attend votre validation."],
      ["**Chantier passé au rouge**", "une analyse et une décision sont attendues."],
      ["**Recette non sécurisée**", "un LN ou une facture manquent."],
      ["**Qualité de données faible**", "un chantier ne peut pas être jugé en l'état."],
      ["**Décision arrivée à échéance**", "il est temps d'en mesurer l'effet."],
    ],
    ausgeloest: [
      ["Vous validez une affectation", "la rentabilité du chantier concerné"],
      ["Vous créez une décision", "le profil responsable, avec sa tâche"],
      ["Vous confirmez un effet", "la Geschäftsführung"],
    ],
  },

  fehler: [
    {
      titre: "« Un chantier est rouge alors qu'il s'est bien passé »",
      erkennen: "Déficit important, et l'alerte dit « Kein Erlös zugeordnet ».",
      loesen: "Ce n'est pas une perte, c'est une **recette non rattachée**. Voyez avec le LN-Management : la facture existe probablement, mais elle n'est affectée à aucun chantier.",
      danach: "Une fois la facture rattachée, le chantier retrouve sa vraie couleur — parfois vert d'un coup.",
    },
    {
      titre: "« La répartition forfaitaire écrase tout »",
      erkennen: "Sur un chantier, la Pauschal-Umlage représente 40 % ou plus des coûts.",
      loesen: "Trop de coûts ne sont pas affectés directement — souvent des **Besondere Fahrten** côté carburant. Demandez au gestionnaire de les rattacher, ou changez la règle de la nature concernée dans **Kosten-Zuordnung**.",
      danach: "La part directe augmente, et la comparaison entre chantiers redevient honnête.",
    },
    {
      titre: "« Un coût apparaît deux fois »",
      erkennen: "Un montant identique sur deux lignes, souvent un leasing ou une réparation.",
      loesen: "La dépense a été saisie dans deux modules (Verwaltung **et** Fuhrpark, ou Ereignis **et** Kfz-Kosten). L'identifiant économique stable permet de les rapprocher : supprimez la saisie en trop **dans le module d'origine**, pas ici.",
      danach: "Le coût redevient unique et la marge se corrige sur tous les chantiers concernés.",
    },
    {
      titre: "« Un chantier vert que je n'ose pas présenter »",
      erkennen: "Statut vert, mais qualité de données à 55 %.",
      loesen: "Il est **provisoire**, et le module le dit. Listez ce qui manque (LN, Tankbelege, Schichten non clôturées), réclamez, et ne le présentez comme acquis qu'ensuite.",
      danach: "Une fois les données complètes, le vert est défendable — ou il ne l'était pas.",
    },
    {
      titre: "« Mes simulations ne changent rien »",
      erkennen: "Après une simulation, les chiffres réels sont inchangés.",
      loesen: "C'est exactement le comportement attendu : **le simulateur ne modifie jamais les données réelles**. Pour agir, créez une décision dans l'Entscheidungscenter.",
      danach: "La décision, elle, produit une tâche chez un responsable et un effet mesurable.",
    },
  ],

  checkliste: {
    morgens: [
      "Lire les **alarmes économiques**, en commençant par « rouge sans décision ».",
      "Regarder le montant total des coûts **non affectés**.",
      "Vérifier les chantiers dont la qualité de données est faible.",
      "Contrôler les recettes non sécurisées (LN / facture manquants).",
    ],
    abends: [
      "Valider les propositions d'affectation examinées aujourd'hui.",
      "Écrire l'analyse des chantiers rouges traités.",
      "Créer ou mettre à jour les décisions, avec responsable et délai.",
      "Mesurer les décisions arrivées à échéance.",
    ],
  },

  quickref: [
    ["Voir tous les chantiers", "Rentabilität je Baustelle", "rouges d'abord, verts en dernier"],
    ["Régler comment un coût agit", "Kosten-Zuordnung", "la règle générale avant les cas particuliers"],
    ["Saisir un coût propre", "Kostenmodell", "catégories libres autorisées"],
    ["Comprendre une perte", "Defizit-Analyse", "vérifiez d'abord les recettes non rattachées"],
    ["Tester une idée", "Simulation", "ne touche jamais les données réelles"],
    ["Créer une décision", "Entscheidungscenter", "responsable + délai obligatoires"],
    ["Mesurer un effet", "suivi des décisions", "prévu vs obtenu"],
    ["Juger la fiabilité", "Datenqualität", "vert + 50 % = provisoire"],
  ],

  faq: [
    ["Pourquoi ne puis-je pas corriger un coût faux moi-même ?", "Parce que Statistik n'est pas une deuxième saisie. Si un Tankbeleg est faux, c'est le gestionnaire carburant qui le corrige — sinon deux versions du même euro coexisteraient, et plus personne ne saurait laquelle est vraie."],
    ["Un chantier peut-il être rouge avec une marge positive ?", "Oui, et c'est une des forces du module : le statut tient compte de la **prévision de fin**. Un chantier à +8 % qui finira à −2 700 € est rouge, et il faut agir maintenant."],
    ["Que devient un coût que je refuse ?", "Il est **réparti**, jamais supprimé. Un coût réel ne disparaît pas parce qu'on ne sait pas où le mettre."],
    ["Comment savoir si un vert est fiable ?", "Regardez la **Datenqualität**. Un chantier vert dont il manque deux Tankbelege, un LN et trois Schichten non clôturées n'est pas vert : il est provisoire."],
    ["Une simulation peut-elle casser quelque chose ?", "Non. Elle calcule une hypothèse et l'affiche. Rien n'est écrit. C'est ce qui permet de tester des scénarios inconfortables sans risque."],
    ["Qui décide de retirer un véhicule ou de regrouper des logements ?", "Pas vous. Vous **chiffrez** la mesure et vous nommez le responsable ; la Geschäftsführung tranche. Votre force est la démonstration, pas l'autorité."],
    ["À quoi sert d'enregistrer une décision « sans effet » ?", "À ne pas la reproduire ailleurs. Un module qui n'enregistre que ses succès finit par produire des estimations que personne ne croit."],
  ],

  glossar: [
    ["**Deckungsbeitrag**", "la marge sur coûts directs."],
    ["**Prognose**", "la prévision de résultat en fin de chantier."],
    ["**Pauschalisierung**", "la répartition d'un coût commun sur plusieurs chantiers, selon une règle."],
    ["**Pauschal-Umlage**", "la part de coûts qui arrive par répartition et non en direct."],
    ["**Datenqualität**", "le pourcentage de complétude des données d'un chantier."],
    ["**Entscheidungscenter**", "le centre de décision d'un chantier orange ou rouge."],
    ["**Wirkung bestätigt**", "la décision a produit l'effet attendu, mesuré."],
    ["**Leerstand**", "un logement payé mais inoccupé — un coût sans contrepartie."],
  ],

  veux: [
    { q: "**vider la file des coûts non affectés**", ou: "§ 7 · procédure S1" },
    { q: "**analyser un chantier rouge**", ou: "§ 7 · procédure S2" },
    { q: "**préparer une décision** chiffrée", ou: "§ 7 · procédure S3" },
    { q: "**mesurer si une décision a marché**", ou: "§ 7 · procédure S4" },
    { q: "**tester un scénario** sans rien casser", ou: "§ 6 · Rentabilität (simulation)" },
    { q: "**comprendre une répartition forfaitaire** trop lourde", ou: "§ 11 · erreurs fréquentes" },
    { q: "**savoir si un chantier vert est fiable**", ou: "§ 6 · Datenqualität" },
    { q: "**saisir un coût** que personne ne porte", ou: "§ 6 · Kostenmodell" },
  ],

  quickstart: {
    sous: "Quatre questions, dans cet ordre : que coûte ? où l'affecter ? est-ce rentable ? que décider ?",
    intro: "Vous ne saisissez presque rien. Vous **réglez** comment les coûts agissent, vous **validez** les affectations, vous **expliquez** les pertes et vous **mesurez** les décisions.",
    bereiche: [
      ["**Rentabilität je Baustelle**", "le tableau de pilotage et les alarmes"],
      ["**Kosten-Zuordnung**", "comment chaque nature de coût agit"],
      ["**Kostenmodell**", "vos propres coûts et catégories libres"],
      ["**Defizit-Analyse**", "les pertes, du plus lourd au plus léger"],
      ["**Entscheidungscenter**", "les décisions, leur responsable, leur effet"],
      ["**Simulation**", "tester sans rien écrire"],
    ],
    morgens: [
      "Lire les alarmes économiques, « rouge sans décision » en premier.",
      "Regarder le total des coûts non affectés.",
      "Repérer les chantiers à faible qualité de données.",
      "Vérifier les recettes non sécurisées.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Valider les affectations examinées.",
      "Écrire les causes des chantiers rouges traités.",
      "Créer les décisions manquantes, avec responsable et délai.",
      "Mesurer les décisions arrivées à échéance.",
    ],
    regeln: [
      "**Statistik n'est pas une deuxième saisie.** Corrigez à la source.",
      "**Vérifiez les recettes avant d'accuser les coûts.**",
      "**Un coût refusé est réparti, jamais supprimé.**",
      "**Vert + données incomplètes = provisoire.**",
      "**Une décision sans responsable ni délai n'est pas une décision.**",
    ],
    wenn: [
      ["Un chantier est rouge sans raison", "cherchez une facture non rattachée (LN-Management)"],
      ["La Pauschal-Umlage écrase tout", "trop de coûts non affectés directement — voyez le carburant"],
      ["Un coût apparaît deux fois", "double saisie dans deux modules — corrigez à la source"],
      ["Un vert semble trop beau", "regardez la Datenqualität"],
      ["Une simulation ne change rien", "c'est normal : créez une décision pour agir"],
    ],
  },
};
