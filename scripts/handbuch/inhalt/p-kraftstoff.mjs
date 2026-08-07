export default {
  id: "kraftstoff",
  rolle: "kraftstoff",
  ic: "⛽",
  titel: "Kraftstoff",
  claim: "Contrôler. Libérer. Justifier.",
  mission: "Vous décidez de chaque euro de carburant : ce qui est accordé, à quel montant, et ce qui doit encore être justifié.",
  intro: "Le carburant est le deuxième poste de coût de l'entreprise après les salaires, et le seul où l'argent part **avant** la preuve. Votre rôle tient en trois temps : accorder une avance sur un trajet crédible, réclamer le justificatif, et faire en sorte qu'aucune différence ne se perde en route. Josan Cockpit calcule les kilomètres à votre place — vous gardez la décision.",

  darf: [
    "Accepter ou refuser chaque **Anfrage**, avec un montant que vous fixez vous-même.",
    "Voir le trajet complet : départ, détours motivés, points d'arrivée, aller-retour, véhicule choisi.",
    "Régler la **consommation** globale (Auto et Bus) et par véhicule.",
    "Traiter les **Tankbelege** : lecture automatique proposée, montant validé par vous.",
    "Tenir le **compte de chaque Mitarbeiter** et débloquer la retenue (Aufrechnung).",
    "Rattacher un trajet à un chantier, ou le laisser en **Besondere Fahrt** à répartir.",
    "Produire le **Bericht** jour / semaine / mois.",
    "Discuter en temps réel avec le Mitarbeiter sur chaque transaction.",
    "Consulter tout le **Fuhrpark** en lecture, et le Wochenplan réduit à la colonne « mit Auto ».",
  ],
  darfNicht: [
    "**Modifier le Fuhrpark** : véhicules, TÜV, affectations et protocoles appartiennent au Fuhrpark.",
    "Planifier ou modifier une Schicht — vous lisez le Wochenplan, vous n'y écrivez pas.",
    "Libérer un salaire ou toucher à la paie : vous **signalez** une retenue, la Lohnbuchhaltung l'applique.",
    "Décider d'un budget de chantier ou d'une mesure d'économie — cela appartient au Statistiker et à la direction.",
    "Bloquer un Mitarbeiter parce qu'un Beleg manque : la relance existe, le blocage n'existe pas.",
  ],
  rolleNote: "Deux montants coexistent volontairement sur chaque transaction : le **Vorschlag** calculé par l'app à partir des kilomètres et de la consommation, et le **Freigegeben** que vous décidez. L'écart entre les deux est visible par la Geschäftsführung, le Teamleiter et le Statistiker — c'est ce qui rend votre décision explicable.",

  cockpit: {
    bild: "kraftstoff__fuel",
    legende: "Le **Leitstand** — toutes les demandes, dans l'ordre où elles sont arrivées.",
    txt: "Votre écran principal a deux faces : le **Leitstand** (les demandes et les justificatifs) et l'**Auswertung** (le tableau de la semaine). Le Leitstand est là où vous décidez ; l'Auswertung est là où l'on voit le résultat.",
    reperes: [
      { x: 22, y: 8, titre: "La semaine", txt: "tout l'écran porte sur la KW sélectionnée." },
      { x: 25, y: 15, titre: "Les deux faces", txt: "**⛽ Leitstand** pour décider · **📊 Auswertung** pour le tableau hebdomadaire, qui n'est plus statique." },
      { x: 40, y: 21, titre: "L'alerte des Belege manquants", txt: "l'argent est parti, la preuve n'est pas là. Un clic mène directement au compte concerné." },
      { x: 25, y: 27, titre: "Les cinq files", txt: "Anfragen · Belege & Konten · Zuordnung · Rückzahlungen · Bericht. Les pastilles comptent ce qui attend." },
      { x: 40, y: 45, titre: "Une demande", txt: "le trajet point par point : ● départ · ○ détour motivé · ◉ arrivée · ↩ retour. Avec le véhicule et les kilomètres calculés." },
      { x: 82, y: 52, titre: "Vorschlag et Freigegeben", txt: "l'app propose, vous décidez. **✓ Annehmen** ou **✕ Ablehnen** — le refus exige un motif." },
    ],
    apres: [
      "Combien d'Anfragen attendent une décision ?",
      "Y a-t-il un bandeau rouge « Tankbeleg fehlt » — de l'argent sorti sans preuve ?",
      "Une pièce jointe est-elle à ouvrir **avant** de décider ?",
      "Le Bericht de la semaine dérape-t-il par rapport aux précédentes ?",
    ],
  },

  navigation: [
    {
      grp: "Votre métier", vues: [
        { label: "Kraftstoff", txt: "le Leitstand et l'Auswertung : demandes, justificatifs, affectations, remboursements, rapport." },
        { label: "Mitteilungen", txt: "vos échanges — seul le thème **Kraftstoff** vous est adressé." },
      ],
    },
    {
      grp: "Fuhrpark (lecture seule)", vues: [
        { label: "Fahrzeugliste", txt: "les véhicules, leur consommation réelle, leur état. Vous y réglez la consommation de référence Auto / Bus." },
        { label: "Auto ↔ Mitarbeiter · Führerscheine", txt: "qui conduit quoi — utile pour vérifier la cohérence d'une demande." },
        { label: "Fahrten je Fahrzeug", txt: "les trajets reconstitués depuis le plan **et** vos demandes acceptées." },
        { label: "TÜV & Wartung · Ereignisse · ADAC · Versicherung", txt: "l'état du parc et ce qu'il coûte." },
        { label: "Kfz-Kosten", txt: "taxes, assurances, leasing, réparations — ces coûts remontent au Statistiker." },
        { label: "Übergabe-Protokolle · Fahrzeugpostfach", txt: "les remises et les documents de chaque véhicule." },
      ],
    },
    {
      grp: "Socle commun", vues: [
        { label: "Wochenplan", txt: "en lecture seule, réduit au récapitulatif « mit Auto » : qui conduit, où, quel jour." },
        { label: "Wochen-Übersicht · Wochenbilanz · Monat & Statistik", txt: "le contexte : charge, heures, mois." },
        { label: "Baustellen-Postfach", txt: "le dossier d'un chantier, pour rattacher un Beleg au bon endroit." },
        { label: "Datencenter", txt: "vos Tankbelege et vos Kraftstoff-Anfragen, classés automatiquement." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "vos tâches, vos informations, le fil de la Disposition." },
      ],
    },
  ],

  arbeitstag: [
    { h: "08:00", titre: "Vider la file des Anfragen", txt: "**Kraftstoff → ⛽ Anfragen**. Chaque demande montre son trajet complet et un montant proposé. Ouvrez les pièces jointes marquées « VOR DER ENTSCHEIDUNG ÖFFNEN » avant de trancher." },
    { h: "08:30", titre: "Traiter les Tankbelege", txt: "**🧾 Belege & Konten**. La lecture automatique propose un montant : vérifiez-le sur l'image, corrigez si besoin. Une correction ne porte que l'écart." },
    { h: "10:00", titre: "Relancer ce qui manque", txt: "Le bandeau rouge liste les Belege manquants — de l'argent sorti sans preuve. Les relances partent à 3, 7 et 14 jours ; vous pouvez en ajouter une." },
    { h: "12:00", titre: "Regarder les demandes inhabituelles", txt: "Un détour long, une Besondere Fahrt sans lien avec un chantier, un plein de bus au tarif d'une voiture. Ouvrez la discussion sur la transaction plutôt que de refuser sèchement." },
    { h: "14:00", titre: "Rattacher les coûts", txt: "**🛠 Zuordnung** : chaque Beleg doit tomber sur le bon chantier, ou être déclaré Besondere Fahrt pour être réparti. Un coût mal rattaché fausse la rentabilité." },
    { h: "15:00", titre: "Les comptes et les retenues", txt: "**↩ Rückzahlungen** : les soldes des Mitarbeiter. Débloquez la retenue quand elle est justifiée — la personne est prévenue **avant** sa fiche de paie." },
    { h: "Avant de partir", titre: "Le rapport", txt: "**Σ Bericht** : jour, semaine ou mois, en séparant les coûts liés à un chantier et les Besondere Fahrten." },
  ],

  bereiche: [
    {
      id: "anfragen", titel: "Anfragen — accorder ou refuser",
      bild: "kraftstoff__fuel__voll",
      legende: "Chaque demande porte son trajet complet, son véhicule et ses kilomètres.",
      sehen: "Les demandes triées par état. Pour chacune : le demandeur, l'heure de dépôt, le motif s'il s'agit d'une **Besonderheit**, le trajet point par point (● départ, ○ détour avec sa raison, ◉ arrivée, ↩ retour), le véhicule choisi, les kilomètres calculés, les pièces jointes, puis **Vorschlag** et **Freigegeben**.",
      tun: [
        "**✓ Annehmen** — accepter en fixant le montant. Une note est demandée.",
        "**✕ Ablehnen** — refuser, avec un **motif obligatoire** qui part chez le demandeur.",
        "Ouvrir une pièce jointe avant de décider (l'app le rappelle quand il y en a une).",
        "Corriger le montant proposé : c'est le vôtre qui compte.",
        "Ouvrir la discussion en temps réel avec le Mitarbeiter sur la transaction.",
      ],
      status: [
        ["[chip:bleu]EINGEREICHT[/chip]", "en attente de votre décision."],
        ["[chip:ambre]BELEG ERHALTEN[/chip]", "accordée, justificatif reçu, à contrôler."],
        ["[chip:vert]ABGESCHLOSSEN[/chip]", "accordée, justifiée, close."],
        ["[chip:rouge]ABGELEHNT[/chip]", "refusée — le motif est parti chez le demandeur."],
        ["⭐ **Besonderheit**", "trajet hors Schicht : transport de matériel, ravitaillement, course particulière."],
      ],
      danach: [
        "À l'acceptation, une transaction est créée et le **tableau carburant du chantier** se met à jour — start, arrivées réelles, détours accordés.",
        "Les coûts du chantier changent immédiatement, et la rentabilité avec eux.",
        "Le Mitarbeiter reçoit la décision, avec le motif en cas de refus.",
        "L'écart entre Vorschlag et Freigegeben reste visible par la direction.",
      ],
      att: "Un détour sans motif ne doit pas être accepté. Le motif est ce qui rend le kilomètre défendable six mois plus tard, devant le Statistiker ou le client.",
    },
    {
      id: "belege", titel: "Belege & Konten — la preuve et le solde",
      bild: "kraftstoff__fuel",
      legende: "La lecture automatique **propose** ; elle n'applique jamais toute seule.",
      sehen: "Les justificatifs déposés par les Mitarbeiter, avec l'image, le montant lu automatiquement, le montant que vous retenez, et le solde de chaque personne.",
      tun: [
        "Valider ou corriger le montant lu.",
        "Rejeter un justificatif illisible et le faire redéposer.",
        "Consulter le solde d'un Mitarbeiter.",
        "**Freischalten** la retenue sur la prochaine demande.",
      ],
      status: [
        ["**Beleg < versé**", "la différence devient une dette du Mitarbeiter."],
        ["**Beleg > versé**", "ni dette ni crédit — il a payé de sa poche la différence."],
        ["**Correction du montant**", "seul **l'écart** avec ce qui était déjà porté bouge. Jamais deux fois."],
      ],
      danach: [
        "Le Mitarbeiter est prévenu de toute différence **avant** que cela n'atteigne sa fiche de paie.",
        "Le justificatif est classé au Datencenter, rattaché à la transaction et au chantier.",
        "Une retenue débloquée réduit automatiquement la demande suivante.",
      ],
      att: "Ne blindez jamais un compte par principe : un Beleg manquant se relance, il ne se sanctionne pas. L'app envoie des rappels à 3, 7 et 14 jours — sans blocage. C'est vous qui décidez au cas par cas.",
    },
    {
      id: "zuordnung", titel: "Zuordnung — rattacher un coût au bon chantier",
      bild: "kraftstoff__fuel",
      legende: "Un coût mal rattaché n'est pas une erreur d'affichage : c'est une rentabilité fausse.",
      sehen: "Les transactions en attente d'affectation, avec la Schicht d'origine quand elle existe, et les chantiers candidats.",
      tun: [
        "Rattacher automatiquement depuis la Schicht du Mitarbeiter.",
        "Rattacher à la main — l'affectation porte **votre nom et la date**.",
        "Couvrir plusieurs chantiers par un Leistungszeitraum ou une A-Nummer.",
        "Détacher : le coût quitte le dossier **et** les coûts du chantier, sans laisser de fantôme.",
        "Déclarer une **Besondere Fahrt** : non rattachable, elle sera répartie forfaitairement.",
      ],
      danach: [
        "Le coût apparaît dans le **Baustellen-Postfach** et dans la rentabilité du chantier chez le Statistiker.",
        "Une réaffectation **remplace** l'ancienne : le montant n'est jamais compté deux fois.",
        "Les Besondere Fahrten sont réparties sur tous les chantiers selon la règle de Pauschalisierung.",
      ],
    },
    {
      id: "auswertung", titel: "Auswertung — le tableau de la semaine",
      bild: "kraftstoff__fuel",
      legende: "Plus rien n'est statique : le tableau suit les demandes accordées.",
      sehen: "Le récapitulatif hebdomadaire des trajets et des coûts, avec les points de départ et d'arrivée réels et les détours accordés.",
      tun: [
        "Comparer les semaines.",
        "Repérer un chantier dont le carburant dérape.",
        "Séparer coûts de chantier et Besondere Fahrten.",
      ],
      danach: [
        "Ce tableau alimente le **Bericht** et remonte au Statistiker.",
      ],
    },
    {
      id: "bericht", titel: "Bericht — jour, semaine, mois",
      bild: "kraftstoff__fuel",
      legende: "Le rapport que la direction lit — et qui doit se tenir tout seul.",
      sehen: "Les totaux par période, séparés en **coûts liés à un chantier** et **Besondere Fahrten**, avec l'écart entre montants proposés et montants accordés.",
      tun: [
        "Choisir la période.",
        "Exporter pour une réunion.",
        "Expliquer un écart : c'est la vocation de la colonne des motifs.",
      ],
      danach: [
        "Le Statistiker s'appuie sur ce rapport pour la rentabilité par chantier ; la Geschäftsführung pour les anomalies de coûts.",
      ],
    },
    {
      id: "fzliste", titel: "Fahrzeugliste — la consommation de référence",
      bild: "kraftstoff__fzliste__voll",
      legende: "« 👁 Nur-Lese-Zugriff » sur le parc — sauf les réglages de consommation, qui sont à vous.",
      sehen: "Les propositions d'économie du parc, le bloc **Einstellungen — Verbrauch (Auto & Bus)**, puis chaque véhicule avec son état, son TÜV, sa consommation et son conducteur.",
      tun: [
        "Régler la consommation de référence **Auto** et **Bus** (par défaut 8 et 12 l/100 km).",
        "Vérifier qu'un véhicule porte bien sa consommation propre — elle a toujours priorité sur le réglage global.",
        "Contrôler la cohérence d'une demande : le véhicule annoncé existe-t-il, est-il disponible ?",
      ],
      danach: [
        "La consommation retenue change immédiatement le **Vorschlag** de toutes les demandes suivantes.",
        "Une valeur propre au véhicule l'emporte toujours sur la valeur globale.",
      ],
    },
    {
      id: "fzkosten", titel: "Kfz-Kosten — ce que les véhicules coûtent",
      bild: "kraftstoff__fzkosten__voll",
      legende: "Taxes, assurances, leasing, réparations — en lecture, mais utiles à votre lecture des coûts.",
      sehen: "Le total et sa répartition par nature (Kfz-Steuer, Versicherung, Leasing, Reparatur), puis chaque ligne avec son véhicule, sa description, sa date et son montant.",
      tun: [
        "Comprendre le coût réel d'un véhicule au-delà du carburant.",
        "Recouper une réparation avec un Ereignis.",
      ],
      danach: [
        "Ces coûts remontent au **Statistiker** et sont visibles par la **Verwaltung**.",
      ],
    },
    {
      id: "plan", titel: "Wochenplan — réduit à « mit Auto »",
      bild: "kraftstoff__plan__voll",
      legende: "Vous lisez déjà le plan : l'app ne vous montre que ce qui vous concerne.",
      sehen: "La semaine planifiée, en lecture seule. La seule chose que vous pouvez y modifier est la colonne **« mit Auto »**.",
      tun: [
        "Voir qui conduit, où et quand — le contexte de chaque demande.",
        "Corriger la colonne « mit Auto » si l'information est fausse.",
      ],
      att: "Vous ne pouvez pas planifier. Si une Schicht est erronée, écrivez à l'Einsatzleitung : elle seule modifie le tableau.",
    },
  ],

  procedures: [
    {
      num: "K1", titre: "Traiter une Anfrage",
      ziel: "Décider en connaissance de cause, et laisser une décision explicable.",
      voraussetzung: "Une demande en [chip:bleu]EINGEREICHT[/chip] dans la file Anfragen.",
      etapes: [
        { t: "Ouvrez **Kraftstoff → ⛽ Anfragen**.", d: "Les demandes sont triées, la plus ancienne en tête.", bild: "kraftstoff__fuel" },
        { t: "Lisez le trajet en entier.", d: "● le départ · ○ chaque détour **avec sa raison** · ◉ les arrivées · ↩ le retour. Les kilomètres sont calculés depuis ces points." },
        { t: "Ouvrez les pièces jointes.", d: "Quand l'app affiche « VOR DER ENTSCHEIDUNG ÖFFNEN », c'est qu'un document conditionne la décision." },
        { t: "Vérifiez le véhicule.", d: "Auto ou Bus : la consommation n'est pas la même. Un bus déclaré comme voiture sous-estime le montant." },
        { t: "Décidez.", d: "**✓ Annehmen** avec le montant retenu et une note ; ou **✕ Ablehnen** avec un motif — il partira tel quel chez le demandeur." },
      ],
      systemreaktion: [
        "Une transaction est créée avec les deux montants : proposé et accordé.",
        "Le tableau carburant du chantier se met à jour avec les points réels et les détours accordés.",
        "Les coûts du chantier et sa rentabilité bougent immédiatement.",
        "Le Mitarbeiter reçoit la décision.",
      ],
      betroffen: [
        ["Mitarbeiter", "notification, et la transaction attend maintenant son Tankbeleg"],
        ["Statistik", "coût carburant du chantier"],
        ["Fuhrpark", "le trajet apparaît dans « Fahrten je Fahrzeug »"],
        ["Geschäftsführung · Teamleiter", "l'écart Vorschlag / Freigegeben est sous leur regard"],
      ],
      wichtig: "Un refus sans motif est un refus incompréhensible pour celui qui le reçoit — et il reviendra sous forme de message. Écrivez la raison réelle : elle vaut aussi pour vous, six mois plus tard.",
      ergebnis: "La demande quitte la file, passe en attente de justificatif, et le tableau de la semaine porte le nouveau trajet.",
    },
    {
      num: "K2", titre: "Contrôler un Tankbeleg",
      ziel: "Vérifier que l'argent avancé correspond à ce qui a été dépensé.",
      voraussetzung: "Une transaction accordée, et un justificatif déposé par le Mitarbeiter.",
      etapes: [
        { t: "Ouvrez **🧾 Belege & Konten**.", d: "Le justificatif s'affiche avec le montant lu automatiquement." },
        { t: "Comparez l'image et le montant proposé.", d: "La lecture automatique est un **Vorschlag**. Elle se trompe sur les tickets froissés, les virgules, les cartes multiples." },
        { t: "Validez ou corrigez.", d: "Votre montant est celui qui compte." },
      ],
      systemreaktion: [
        "Si le Beleg est inférieur au versé, la différence est portée au compte du Mitarbeiter, et il en est prévenu.",
        "S'il a dépensé plus, rien n'est porté : ni dette, ni crédit.",
        "Une correction ultérieure ne déplace que **l'écart** — jamais le montant entier une seconde fois.",
        "Le justificatif est classé et rattaché.",
      ],
      betroffen: [
        ["Mitarbeiter", "solde de son compte, notification"],
        ["Lohn", "seulement si vous débloquez la retenue"],
        ["Datencenter", "le document est rangé dans la catégorie Tankbelege"],
        ["Statistik", "le coût réel remplace l'estimation"],
      ],
      wichtig: "N'appliquez jamais la lecture automatique sans regarder l'image. C'est le seul endroit de l'application où une machine propose un montant d'argent.",
      ergebnis: "La transaction passe en [chip:vert]ABGESCHLOSSEN[/chip], et le bandeau « Tankbeleg fehlt » perd une ligne.",
    },
    {
      num: "K3", titre: "Réclamer un justificatif manquant",
      ziel: "Fermer les transactions où l'argent est sorti sans preuve.",
      voraussetzung: "Le bandeau rouge « 🚨 Tankbeleg(e) FEHLEN — Geld ist ausgezahlt ».",
      etapes: [
        { t: "Cliquez sur le bandeau → **Belege & Konten**.", d: "Vous arrivez sur le compte concerné." },
        { t: "Vérifiez l'ancienneté.", d: "L'app relance seule à 3, 7 et 14 jours ; au-delà, une relance personnelle est plus efficace." },
        { t: "Écrivez sur la transaction.", d: "La discussion est en temps réel : le Mitarbeiter répond depuis son téléphone, souvent avec la photo dans la foulée." },
        { t: "Si nécessaire, préparez la retenue.", d: "**Freischalten** la compensation sur la prochaine demande — la personne est prévenue avant la paie." },
      ],
      systemreaktion: [
        "Les relances sont automatiques, sans blocage : personne n'est empêché de travailler.",
        "La retenue n'est appliquée que si vous la débloquez.",
      ],
      betroffen: [
        ["Mitarbeiter", "relance en cloche, puis la retenue s'il y a lieu"],
        ["Lohn", "applique la retenue une fois débloquée"],
        ["Statistik", "un coût sans justificatif reste marqué comme provisoire"],
      ],
      wichtig: "L'absence de blocage est un choix. Un Mitarbeiter dont le compte serait gelé ne pourrait plus se rendre au chantier — le remède serait pire que le mal.",
      ergebnis: "Le bandeau rouge disparaît, et le rapport de la semaine ne porte plus de dépense non justifiée.",
    },
    {
      num: "K4", titre: "Régler la consommation d'un véhicule",
      ziel: "Faire correspondre le calcul automatique à la réalité du parc.",
      voraussetzung: "Un écart répété entre le montant proposé et le montant réellement dépensé sur un même véhicule.",
      etapes: [
        { t: "Ouvrez **Fahrzeugliste**.", d: "Le bloc **Einstellungen — Verbrauch (Auto & Bus)** est en haut.", bild: "kraftstoff__fzliste" },
        { t: "Corrigez la valeur globale, ou celle du véhicule.", d: "Vide = valeur standard (Auto 8 · Bus 12 l/100 km). **Une valeur propre au véhicule l'emporte toujours.**" },
        { t: "Enregistrez.", d: "Les demandes suivantes utilisent la nouvelle valeur." },
      ],
      systemreaktion: [
        "Le Vorschlag de toutes les demandes suivantes change.",
        "Les demandes déjà accordées ne sont pas recalculées — leur montant a été décidé.",
      ],
      betroffen: [
        ["Mitarbeiter", "l'estimation affichée dans son assistant de demande"],
        ["Statistik", "les coûts prévisionnels du chantier"],
      ],
      ergebnis: "Sur les semaines suivantes, l'écart entre proposé et réellement dépensé se resserre.",
    },
    {
      num: "K5", titre: "Rattacher un Beleg au bon chantier",
      ziel: "Que chaque euro tombe sur le chantier qui l'a réellement consommé.",
      voraussetzung: "Un justificatif validé, sans affectation ou mal affecté.",
      etapes: [
        { t: "Ouvrez **🛠 Zuordnung**.", d: "Les transactions non affectées sont en tête." },
        { t: "Vérifiez la Schicht d'origine.", d: "Quand elle existe, l'affectation est automatique et juste." },
        { t: "Sinon, choisissez le chantier à la main.", d: "L'affectation porte **votre nom et la date** — c'est ce qui la rend contestable et corrigeable." },
        { t: "Ou déclarez une **Besondere Fahrt**.", d: "Un trajet qui ne se rattache à aucun chantier n'est pas perdu : il est réparti forfaitairement." },
      ],
      systemreaktion: [
        "Le coût apparaît dans le Baustellen-Postfach et dans la rentabilité du chantier.",
        "Une réaffectation **remplace** l'ancienne : jamais de double comptage.",
        "Un détachement retire le coût des deux endroits à la fois.",
      ],
      betroffen: [
        ["Statistiker", "coûts directs du chantier, marge"],
        ["LN-Management", "le dossier du chantier"],
        ["Geschäftsführung", "les coûts carburant par jour et par chantier"],
      ],
      wichtig: "Un coût laissé sans affectation n'est pas neutre : il finit dans la file « nicht zugeordnet » du Statistiker, et une Baustelle apparaît plus rentable qu'elle ne l'est.",
      ergebnis: "La file Zuordnung se vide, et le coût apparaît sur le chantier dans le Baustellen-Postfach.",
    },
  ],

  hintergrund: [
    {
      titre: "Quand vous acceptez une Anfrage",
      txt: "Ce n'est pas seulement une autorisation de dépense : c'est une écriture qui traverse quatre modules.",
      chaine: [
        { t: "Anfrage acceptée" }, { t: "Transaction", s: "créée" }, { t: "Tableau chantier", s: "trajets réels" },
        { t: "Coûts", s: "mis à jour" }, { t: "Statistik", s: "rentabilité" }, { t: "Mitarbeiter", s: "notifié" },
      ],
      geprueft: [
        "que le montant proposé et le montant accordé restent tous deux visibles",
        "qu'un même Tankbeleg n'est jamais compté deux fois",
        "que les trajets non rattachables sont répartis et non perdus",
      ],
    },
    {
      titre: "Quand un Beleg est inférieur au montant versé",
      txt: "La différence ne disparaît pas et ne tombe pas non plus brutalement sur la fiche de paie.",
      chaine: [
        { t: "Beleg < versé" }, { t: "Dette", s: "au compte du MA" }, { t: "MA prévenu", s: "avant la paie" },
        { t: "Aufrechnung", s: "si vous débloquez" }, { t: "Demande suivante", s: "réduite" }, { t: "Lohn", s: "applique" },
      ],
      geprueft: ["qu'une correction ne porte que l'écart", "que la notification part avant l'impact sur la paie"],
    },
    {
      titre: "Quand une Schicht est annulée après une Anfrage acceptée",
      txt: "Le trajet n'a plus d'objet. L'app ne le supprime pas dans votre dos, elle le signale.",
      chaine: [
        { t: "Schicht storniert" }, { t: "Anfrage", s: "sans objet" }, { t: "Votre file", s: "l'affiche" },
        { t: "Décision", s: "annuler ou maintenir" }, { t: "Coûts", s: "suivent" },
      ],
      geprueft: ["que les Anfragen ouvertes sur une Schicht annulée sont remontées", "qu'aucun coût ne reste rattaché à un jour annulé sans décision"],
    },
  ],

  zusammen: [
    ["**Mitarbeiter**", "il demande, vous décidez. Il dépose le justificatif, vous le contrôlez. La discussion se fait sur la transaction, en direct."],
    ["**Einsatzleitung**", "elle désigne qui conduit ; vous lisez sa colonne « mit Auto ». Vous ne modifiez pas son plan."],
    ["**Fuhrpark**", "il tient les véhicules ; vous réglez la consommation de référence et lisez le reste."],
    ["**LN-Management**", "il reçoit et traite aussi des Tankbelege : coordonnez-vous pour qu'un justificatif ne soit pas traité deux fois."],
    ["**Lohnbuchhaltung**", "elle applique la retenue que vous avez débloquée. Vous ne touchez jamais à la paie."],
    ["**Statistiker**", "vos affectations deviennent les coûts carburant de chaque chantier ; vos Besondere Fahrten sont réparties."],
    ["**Geschäftsführung · Teamleiter**", "ils surveillent l'écart entre montant proposé et montant accordé, et les coûts carburant par jour."],
  ],

  voisins: [
    { ic: "👷", titre: "Mitarbeiter", txt: "comment il compose sa demande", href: "mitarbeiter.html" },
    { ic: "🚐", titre: "Fuhrpark", txt: "le parc que vous consultez", href: "fuhrpark.html" },
    { ic: "📊", titre: "Statistiker", txt: "ce qu'il fait de vos affectations", href: "statistiker.html" },
    { ic: "💶", titre: "Lohnbuchhaltung", txt: "qui applique les retenues", href: "lohn.html" },
  ],

  notifs: {
    empfangen: [
      ["**Nouvelle Anfrage**", "une demande attend votre décision."],
      ["**Tankbeleg déposé**", "un justificatif est à contrôler."],
      ["**Message d'un Mitarbeiter sur une transaction**", "la discussion est en temps réel : répondez sur place."],
      ["**Tankbeleg manquant depuis 3 / 7 / 14 jours**", "de l'argent est sorti sans preuve."],
      ["**Schicht annulée avec Anfrage ouverte**", "le trajet n'a plus d'objet : décidez."],
      ["**Tâche assignée**", "par le Teamleiter ou la Geschäftsführung."],
    ],
    ausgeloest: [
      ["Vous acceptez une Anfrage", "le Mitarbeiter, avec le montant accordé"],
      ["Vous refusez une Anfrage", "le Mitarbeiter, **avec votre motif**"],
      ["Vous corrigez un montant de Beleg", "le Mitarbeiter"],
      ["Vous débloquez une retenue", "le Mitarbeiter, avant sa fiche de paie"],
      ["Vous rattachez un coût à un chantier", "le Statistiker (Vorschlag validé)"],
    ],
  },

  fehler: [
    {
      titre: "« Le montant proposé est toujours trop bas »",
      erkennen: "Les Belege dépassent systématiquement le Vorschlag sur un même véhicule.",
      loesen: "La consommation de référence est fausse. Ouvrez **Fahrzeugliste** et corrigez la valeur du véhicule — elle l'emporte sur le réglage global Auto / Bus.",
      danach: "Les demandes suivantes proposent un montant réaliste, et l'écart cesse d'alimenter des dettes injustifiées.",
    },
    {
      titre: "« J'ai corrigé un montant et le compte a bougé deux fois »",
      erkennen: "Le solde du Mitarbeiter semble avoir été débité deux fois pour le même Beleg.",
      loesen: "L'application ne porte que **l'écart** lors d'une correction. Si le solde paraît doublé, la cause est ailleurs : deux transactions distinctes pour le même plein, ou un Beleg traité aussi par le LN-Management. Comparez les deux lignes dans le Datencenter.",
      danach: "Détacher le doublon retire le coût du compte **et** du chantier, sans laisser de trace fantôme.",
    },
    {
      titre: "« Une dépense n'apparaît sur aucun chantier »",
      erkennen: "La rentabilité d'un chantier semble trop belle, et la file Zuordnung ne se vide pas.",
      loesen: "Le coût est resté sans affectation. Ouvrez **🛠 Zuordnung** : rattachez-le à son chantier, ou déclarez-le **Besondere Fahrt** pour qu'il soit réparti. Ne le laissez pas en suspens.",
      danach: "Le coût rejoint le chantier ou la répartition forfaitaire, et sort de la file « nicht zugeordnet » du Statistiker.",
    },
    {
      titre: "« Le Mitarbeiter conteste un refus »",
      erkennen: "Un message arrive sur la transaction, souvent avec des explications qui n'étaient pas dans la demande.",
      loesen: "Répondez sur la transaction — la discussion est faite pour ça. Si les explications tiennent, rien n'interdit d'accepter une nouvelle demande avec le motif corrigé.",
      danach: "L'échange reste attaché à la transaction : la décision finale est documentée avec son contexte.",
    },
    {
      titre: "« Une Anfrage porte sur une Schicht annulée »",
      erkennen: "Le trajet ne correspond à aucun jour de travail réel.",
      loesen: "Vérifiez le statut de la Schicht dans le **Wochenplan** (lecture). Si elle est Storniert, le trajet n'a plus d'objet — sauf si le Mitarbeiter était déjà parti. Décidez, et notez la raison.",
      danach: "Le coût suit votre décision, et le chantier annulé ne porte pas de dépense injustifiée.",
    },
  ],

  checkliste: {
    morgens: [
      "Vider la file **⛽ Anfragen** — chaque demande a une décision.",
      "Contrôler les **🧾 Belege** reçus : image contre montant.",
      "Regarder le bandeau **Tankbeleg fehlt** : de l'argent sorti sans preuve.",
      "Répondre aux messages arrivés sur les transactions.",
    ],
    abends: [
      "Vider la file **🛠 Zuordnung** : aucun coût sans chantier ni Besondere Fahrt.",
      "Vérifier les soldes et les retenues à débloquer.",
      "Lire le **Σ Bericht** du jour : un écart inhabituel ?",
      "Contrôler que les demandes refusées portent toutes un motif.",
    ],
  },

  quickref: [
    ["Accepter une demande", "Kraftstoff → ⛽ Anfragen → ✓ Annehmen", "le montant est le vôtre, pas celui de l'app"],
    ["Refuser une demande", "✕ Ablehnen", "motif obligatoire — il part chez le demandeur"],
    ["Voir le détail d'un trajet", "la demande : ● ○ ◉ ↩", "détour = raison obligatoire"],
    ["Contrôler un justificatif", "🧾 Belege & Konten", "regardez l'image, pas seulement le montant lu"],
    ["Relancer un Beleg", "bandeau rouge → le compte", "relances auto à 3, 7 et 14 jours"],
    ["Débloquer une retenue", "↩ Rückzahlungen → Freischalten", "le Mitarbeiter est prévenu avant la paie"],
    ["Rattacher un coût", "🛠 Zuordnung", "nom + date sur chaque affectation"],
    ["Trajet sans chantier", "déclarer Besondere Fahrt", "il sera réparti, pas perdu"],
    ["Régler la consommation", "Fahrzeugliste → Einstellungen", "la valeur du véhicule prime"],
    ["Produire le rapport", "Σ Bericht", "chantier vs Besondere Fahrten"],
    ["Parler à un Mitarbeiter", "la discussion sur la transaction", "temps réel, des deux côtés"],
  ],

  faq: [
    ["Pourquoi deux montants — Vorschlag et Freigegeben ?", "Parce que le calcul automatique ne connaît que les kilomètres et la consommation. Vous, vous connaissez le contexte : un détour utile, un plein partagé, une erreur de saisie. Garder les deux permet d'expliquer la différence, et c'est exactement ce que la direction regarde."],
    ["Puis-je bloquer un Mitarbeiter qui ne dépose jamais ses Belege ?", "Non, et c'est délibéré : un compte gelé empêcherait la personne d'aller travailler. L'app relance à 3, 7 et 14 jours, et vous pouvez débloquer une retenue sur la prochaine demande. La sanction financière existe, le blocage opérationnel non."],
    ["Que devient un trajet qui ne se rattache à aucun chantier ?", "Il devient une **Besondere Fahrt** et il est réparti forfaitairement sur tous les chantiers. Il n'est jamais supprimé : un coût réel ne disparaît pas."],
    ["La lecture automatique des tickets est-elle fiable ?", "C'est une proposition, jamais une application. Elle est bonne sur un ticket net, mauvaise sur un ticket froissé ou une carte multiple. C'est pourquoi votre validation est obligatoire."],
    ["Puis-je modifier le Fuhrpark ?", "Non. Vous le voyez en entier — c'est nécessaire pour juger une demande — mais l'écriture appartient au Fuhrpark. Seule la consommation de référence est de votre ressort, parce qu'elle sert à votre calcul."],
    ["Le LN-Management traite aussi des Tankbelege. Qui fait quoi ?", "Il reçoit ceux qui arrivent avec un dossier de chantier et peut les classer ou les supprimer ; vous traitez ceux qui viennent des transactions. Le risque, c'est le doublon : vérifiez dans le Datencenter avant de porter un montant."],
    ["Un Mitarbeiter a dépensé plus que ce que je lui ai accordé.", "Rien n'est porté : ni dette, ni crédit. S'il estime avoir avancé de l'argent pour l'entreprise, cela relève d'une note de frais, pas de la mécanique carburant."],
  ],

  glossar: [
    ["**Anfrage**", "la demande de carburant déposée par un Mitarbeiter."],
    ["**Vorschlag**", "le montant proposé par l'app à partir des kilomètres et de la consommation."],
    ["**Freigegeben**", "le montant que vous accordez réellement."],
    ["**Tankbeleg**", "le justificatif de la station-service."],
    ["**Aufrechnung**", "la compensation d'une dette sur la demande suivante."],
    ["**Besondere Fahrt**", "un trajet hors Schicht, non rattachable à un chantier précis."],
    ["**Leitstand**", "la face « décision » de votre écran : demandes et justificatifs."],
    ["**Auswertung**", "la face « tableau » : le récapitulatif de la semaine."],
  ],

  veux: [
    { q: "**accorder ou refuser une demande**", ou: "§ 7 · procédure K1" },
    { q: "**contrôler un Tankbeleg**", ou: "§ 7 · procédure K2" },
    { q: "**réclamer un justificatif** qui ne vient pas", ou: "§ 7 · procédure K3" },
    { q: "**corriger une consommation** trop basse", ou: "§ 7 · procédure K4" },
    { q: "**rattacher un coût** au bon chantier", ou: "§ 7 · procédure K5" },
    { q: "**débloquer une retenue** sur salaire", ou: "§ 6 · Belege & Konten" },
    { q: "**produire le rapport** du mois", ou: "§ 6 · Bericht" },
    { q: "**comprendre un écart** entre proposé et dépensé", ou: "§ 11 · erreurs fréquentes" },
    { q: "**voir qui conduit** cette semaine", ou: "§ 6 · Wochenplan" },
    { q: "**parler à un Mitarbeiter** d'une transaction", ou: "§ 6 · Anfragen" },
  ],

  quickstart: {
    sous: "Ce qu'il faut savoir pour tenir la file dès le premier matin.",
    intro: "Trois files, dans cet ordre : **les demandes**, **les justificatifs**, **les affectations**. Quand les trois sont vides, la journée est faite.",
    bereiche: [
      ["**⛽ Anfragen**", "accorder ou refuser, avec un montant et un motif"],
      ["**🧾 Belege & Konten**", "contrôler les justificatifs et les soldes"],
      ["**🛠 Zuordnung**", "rattacher chaque coût à un chantier"],
      ["**↩ Rückzahlungen**", "les retenues à débloquer"],
      ["**Σ Bericht**", "jour, semaine, mois — chantier vs Besondere Fahrten"],
      ["**Fahrzeugliste**", "la consommation de référence, et l'état du parc"],
    ],
    morgens: [
      "Vider la file **Anfragen** — aucune demande sans décision.",
      "Ouvrir les pièces jointes marquées « avant la décision ».",
      "Contrôler les **Belege** reçus : image contre montant lu.",
      "Regarder le bandeau rouge : quel argent est sorti sans preuve ?",
      "Répondre aux messages sur les transactions.",
    ],
    endeTitel: "Avant de partir",
    ende: [
      "Vider la file **Zuordnung** : aucun coût orphelin.",
      "Vérifier les soldes et les retenues.",
      "Lire le **Bericht** du jour.",
      "Contrôler que chaque refus porte son motif.",
    ],
    regeln: [
      "**Le montant est le vôtre.** L'app propose ; vous décidez, et vous expliquez.",
      "**Un détour sans motif ne s'accepte pas.**",
      "**La lecture automatique se vérifie sur l'image**, toujours.",
      "**Une correction ne porte que l'écart** — jamais deux fois le montant.",
      "**Un coût sans chantier n'est pas neutre** : rattachez-le ou déclarez-le Besondere Fahrt.",
    ],
    wenn: [
      ["Le proposé est toujours trop bas", "corrigez la consommation du véhicule (Fahrzeugliste)"],
      ["Un Beleg ne vient pas", "relances auto 3/7/14 j, puis retenue débloquée — jamais de blocage"],
      ["Un coût n'apparaît nulle part", "il est resté sans affectation : file Zuordnung"],
      ["Un montant semble compté deux fois", "cherchez un doublon dans le Datencenter (LN-Management traite aussi des Belege)"],
      ["Une demande porte sur une Schicht annulée", "vérifiez le statut dans le Wochenplan, puis décidez et notez"],
      ["Un Mitarbeiter conteste", "répondez sur la transaction ; une nouvelle demande motivée reste possible"],
    ],
  },
};
