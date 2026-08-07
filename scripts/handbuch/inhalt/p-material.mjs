export default {
  id: "material",
  rolle: "material",
  ic: "📦",
  titel: "Materialwirtschaft",
  claim: "Sortir. Suivre. Récupérer.",
  mission: "Vous prenez la suite de l'Einsatzleitung : ce qu'elle a planifié, vous le sortez, le suivez et le récupérez — pièce par pièce, QR par QR.",
  intro: "Votre travail commence là où celui de l'Einsatzleitung s'arrête. Elle décide **quel matériel il faut, quel jour, sur quel chantier** ; vous décidez de son état, de sa sortie, de son suivi et de son retour. La différence entre un stock juste et un stock faux tient à un seul geste : le scan au bon moment.",

  darf: [
    "Reprendre le matériel planifié par l'Einsatzleitung et lui donner ses **statuts**.",
    "Gérer les sorties, les remises à un Mitarbeiter, et les **QR par unité**.",
    "Valider les retours — **la photo est obligatoire**, et l'app refuse le double retour.",
    "Tenir le **Bestand** et le **radar** de stock bas.",
    "Consulter le **Verlauf** du matériel par jour, semaine ou mois.",
    "Modifier, dans le tableau de planification, **ce qui concerne le matériel** — et seulement cela.",
  ],
  darfNicht: [
    "Modifier une Schicht, un horaire, une équipe : le reste du plan vous est en lecture.",
    "Décider quel matériel est nécessaire — c'est l'Einsatzleitung, dans le Baustellenkasten.",
    "Voir les coûts salariaux, les dossiers du personnel ou la rentabilité.",
    "Sortir une pièce sans trace : chaque mouvement est un scan ou une saisie datée.",
  ],
  rolleNote: "La règle qui structure tout : **vous ne planifiez pas, vous exécutez**. Si un chantier manque de matériel, la correction se fait chez l'Einsatzleitung, pas chez vous. Votre pouvoir est ailleurs : sans votre validation, rien ne sort et rien ne rentre.",

  cockpit: {
    bild: "material__material",
    legende: "**Material → Woche (bearbeiten)** — la mosaïque du matériel, jour par jour.",
    txt: "Votre écran principal a cinq faces : la semaine à traiter, le Verlauf, le Bestand & Radar, le suivi QR et l'analyse. Vous commencez toujours par la semaine.",
    reperes: [
      { x: 20, y: 8, titre: "La semaine", txt: "tout l'écran porte sur la KW sélectionnée." },
      { x: 30, y: 15, titre: "Les cinq faces", txt: "Woche (bearbeiten) · Verlauf · Bestand & Radar · 📷 QR-Verfolgung · 📉 Lage & Analyse." },
      { x: 20, y: 24, titre: "Les positions de la semaine", txt: "ce que l'Einsatzleitung a planifié — le nombre en tête est votre charge de travail." },
      { x: 30, y: 34, titre: "Un chantier", txt: "avec ses jours de chantier. Une ligne par pièce, par jour." },
      { x: 60, y: 48, titre: "Le statut", txt: "la colonne où vous travaillez : de `Ausgabe geplant` à `zurück im Lager`." },
    ],
    apres: [
      "Combien de positions cette semaine, et combien sont encore en `Ausgabe geplant` ?",
      "Y a-t-il un retour en attente de validation ?",
      "Le radar signale-t-il un article sous le seuil ?",
      "Quelque chose est-il **überfällig** — dehors depuis trop longtemps ?",
    ],
  },

  navigation: [
    {
      grp: "Votre métier", vues: [
        { label: "Material", txt: "la semaine à traiter, le Verlauf, le Bestand & Radar, le suivi QR et l'analyse." },
        { label: "Material-QR", txt: "le suivi temps réel : scanner, vue d'ensemble, contrôles, propositions, rapport, journal, articles." },
        { label: "Mitteilungen", txt: "vos échanges — seul le thème **Material** vous est adressé." },
      ],
    },
    {
      grp: "Socle commun", vues: [
        { label: "Wochenplan", txt: "en lecture, sauf la mosaïque matériel qui reste éditable pour vous." },
        { label: "Wochen-Übersicht · Wochenbilanz · Monat & Statistik", txt: "le contexte : charge, semaines, mois." },
        { label: "Baustellen-Postfach", txt: "le dossier d'un chantier, matériel compris." },
        { label: "Datencenter", txt: "les pièces de votre domaine." },
        { label: "Meine Aufgaben · Mein Konto · Showroom", txt: "vos tâches, vos informations, le fil de la Disposition." },
      ],
    },
  ],

  arbeitstag: [
    { h: "07:00", titre: "Voir ce qui sort aujourd'hui", txt: "**Material → Woche (bearbeiten)**. Les positions du jour sont en tête : quel chantier, quelle pièce, quelle quantité." },
    { h: "07:30", titre: "Préparer et sortir", txt: "Scannez chaque unité à la sortie. Le statut passe de `Ausgabe geplant` à `bei Mitarbeiter` ou `auf Baustelle`, et la personne devient responsable." },
    { h: "10:00", titre: "Valider les retours", txt: "**Material-QR → ✅ Prüfung**. Chaque retour arrive avec sa photo. Validez, ou refusez avec une raison." },
    { h: "12:00", titre: "Le radar", txt: "**Bestand & Radar** : les articles sous le seuil minimum. Une commande passée à temps évite un chantier arrêté." },
    { h: "14:00", titre: "Traquer ce qui traîne", txt: "**Übersicht** filtrée sur `überfällig` : ce qui est dehors depuis trop longtemps. Relancez le dernier détenteur." },
    { h: "16:00", titre: "Les propositions de l'app", txt: "**🤖 Vorschläge** : ce que l'app a repéré seule (une pièce restée sur un chantier terminé, un mouvement incohérent)." },
    { h: "Vendredi", titre: "Le rapport", txt: "**📋 Bericht** jour / semaine / mois, et le **🕓 Journal** pour retracer un mouvement contesté." },
  ],

  bereiche: [
    {
      id: "woche", titel: "Woche (bearbeiten) — la mosaïque du matériel",
      bild: "material__material__voll",
      legende: "Ce que l'Einsatzleitung a demandé, jour par jour. C'est ici que vous posez les statuts.",
      sehen: "Le nombre de positions de la semaine, puis un bloc par chantier avec ses jours de chantier. Chaque ligne : le jour, la date, le matériel, la quantité, le **statut** et le **standort**.",
      tun: [
        "Poser ou changer le statut d'une position.",
        "Préciser l'emplacement (`Lager Regal A1`, `Baustelle Gleis 1`, `LKW`…).",
        "Ajuster la quantité réellement sortie.",
        "Supprimer une position devenue sans objet (chantier annulé).",
      ],
      status: [
        ["[chip:bleu]Ausgabe geplant[/chip]", "l'Einsatzleitung l'a demandé, rien n'est sorti."],
        ["[chip:ambre]Ausgabe in Prüfung[/chip]", "la sortie est en cours de contrôle."],
        ["[chip:lilas]auf Baustelle · bei Mitarbeiter[/chip]", "la pièce est dehors, quelqu'un en est responsable."],
        ["[chip:ambre]Rückgabe in Prüfung[/chip]", "un retour est déclaré, vous devez le valider."],
        ["[chip:vert]zurück im Lager[/chip]", "le retour est validé, le stock est à jour."],
        ["[chip:rouge]nicht im Bestand · defekt[/chip]", "la pièce n'est pas disponible, ou hors d'usage."],
        ["[chip:gris]storniert · umgebucht[/chip]", "la position est annulée ou déplacée."],
      ],
      danach: [
        "Le statut est immédiatement visible par l'Einsatzleitung dans son écran **Material-QR**.",
        "Une pièce `nicht im Bestand` sur une position planifiée est un signal fort : le chantier partira sans.",
        "Une pièce consommée, perdue ou non rendue devient un **coût** chez le Statistiker ; une pièce seulement déplacée ne l'est pas.",
      ],
    },
    {
      id: "qr", titel: "Material-QR — le suivi temps réel",
      bild: "material__matverfolgung__voll",
      legende: "Chaque ligne dit : quoi, combien, où, pour quel chantier, chez qui, quand.",
      sehen: "Sept onglets : **📷 Scannen**, **📊 Übersicht**, **✅ Prüfung**, **🤖 Vorschläge**, **📋 Bericht**, **🕓 Journal**, **📦 Artikel**. Les compteurs en tête : articles dehors, chantiers concernés, quantité, en retard.",
      tun: [
        "**Scanner** une unité à la sortie ou au retour.",
        "**Filtrer** la vue d'ensemble par statut.",
        "**Valider** les retours en attente, photo à l'appui.",
        "Reprendre les **propositions** de l'app.",
        "Consulter le **journal** pour retracer un mouvement précis.",
      ],
      danach: [
        "La vue d'ensemble mélange deux sources : les **mouvements QR** et la **mosaïque du plan**. Une ligne `Plan (Mosaik)` n'a pas encore été scannée.",
        "Une validation de retour met le stock à jour, et pas avant.",
      ],
      att: "L'app refuse le **double retour** d'une même unité. Si un Mitarbeiter dit avoir rendu et que le compteur ne bouge pas, la ligne est en `Rückgabe in Prüfung` : c'est vous qu'elle attend.",
    },
    {
      id: "bestand", titel: "Bestand & Radar — ne jamais tomber à sec",
      bild: "material__material",
      legende: "Le seuil minimum par article, et l'alerte quand on passe dessous.",
      sehen: "L'inventaire complet avec, pour chaque article, le stock disponible et le seuil minimum. Le radar met en avant tout ce qui est sous le seuil.",
      tun: [
        "Régler le seuil minimum d'un article.",
        "Repérer ce qu'il faut commander.",
        "Voir l'écart entre le stock théorique et ce qui est dehors.",
      ],
      danach: [
        "Un article sous le seuil apparaît aussi dans vos **System-Vorschläge** — il devient une tâche datée si vous la reprenez.",
      ],
    },
    {
      id: "verlauf", titel: "Verlauf — jour, semaine, mois",
      bild: "material__material",
      legende: "Ce qui est sorti, ce qui est rentré, et ce qui manque à l'appel.",
      sehen: "Les mouvements agrégés par période, par chantier et par article.",
      tun: [
        "Choisir la période.",
        "Repérer un chantier qui consomme anormalement.",
        "Préparer un point avec l'Einsatzleitung.",
      ],
    },
  ],

  procedures: [
    {
      num: "T1", titre: "Sortir le matériel d'un chantier",
      ziel: "Que la bonne pièce parte sur le bon chantier, avec un responsable identifié.",
      voraussetzung: "Une position en [chip:bleu]Ausgabe geplant[/chip], posée par l'Einsatzleitung.",
      etapes: [
        { t: "Ouvrez **Material → Woche (bearbeiten)** sur la semaine concernée.", d: "Les positions sont groupées par chantier et par jour.", bild: "material__material" },
        { t: "Vérifiez la disponibilité.", d: "Si l'article n'est pas au stock, posez `nicht im Bestand` : l'Einsatzleitung doit le savoir **avant** le départ." },
        { t: "Scannez chaque unité à la sortie.", d: "**Material-QR → 📷 Scannen**. Le scan attache l'unité à la personne ou au chantier." },
        { t: "Posez le statut et l'emplacement.", d: "`bei Mitarbeiter` avec son nom, ou `auf Baustelle` avec le lieu précis." },
      ],
      systemreaktion: [
        "Le Mitarbeiter est notifié : il en est responsable.",
        "La pièce apparaît dans son onglet **Material**, section « Noch bei mir ».",
        "L'Einsatzleitung voit le statut dans son écran Material-QR.",
      ],
      betroffen: [
        ["Mitarbeiter", "responsabilité, compteur « Teile bei dir »"],
        ["Einsatzleitung", "l'état réel du matériel de son chantier"],
        ["Statistik", "seulement si la pièce est consommée, pas si elle est déplacée"],
      ],
      wichtig: "Ne sortez jamais sans scanner. Une pièce sortie « à la main » n'a pas de détenteur : personne ne la réclamera, et elle disparaîtra du stock sans coupable.",
      ergebnis: "La position passe de `Ausgabe geplant` à `bei Mitarbeiter` / `auf Baustelle`, et le compteur « Artikel draußen » monte.",
    },
    {
      num: "T2", titre: "Valider un retour",
      ziel: "Remettre le stock à jour, sur preuve.",
      voraussetzung: "Un retour déclaré par un Mitarbeiter, en [chip:ambre]Rückgabe in Prüfung[/chip].",
      etapes: [
        { t: "Ouvrez **Material-QR → ✅ Prüfung**.", d: "Les retours en attente, chacun avec sa **photo obligatoire**.", bild: "material__matverfolgung" },
        { t: "Regardez la photo et l'état.", d: "Une pièce rendue cassée n'est pas une pièce rendue : posez `defekt`." },
        { t: "Validez — ou refusez avec une raison.", d: "Un refus renvoie la pièce chez le Mitarbeiter, qui reste responsable." },
      ],
      systemreaktion: [
        "Le stock ne bouge **qu'après** votre validation.",
        "Le Mitarbeiter voit la pièce passer en `zurückgebracht`, et son compteur descend.",
        "L'app refuse tout second retour de la même unité.",
      ],
      betroffen: [
        ["Mitarbeiter", "compteur, notification"],
        ["Bestand", "stock disponible et radar"],
        ["Statistik", "une pièce jamais rendue devient un coût"],
      ],
      ergebnis: "La ligne passe en [chip:vert]zurück im Lager[/chip] et le compteur « Artikel draußen » descend.",
    },
    {
      num: "T3", titre: "Récupérer ce qui traîne",
      ziel: "Vider la colonne **überfällig** avant qu'une pièce ne devienne une perte.",
      voraussetzung: "Des positions marquées en retard dans la vue d'ensemble.",
      etapes: [
        { t: "Ouvrez **Material-QR → 📊 Übersicht** et filtrez sur les retards.", d: "Vous voyez le dernier détenteur et la date du dernier mouvement." },
        { t: "Relancez.", d: "L'app émet déjà « Rückgabe fällig » dès qu'un chantier terminé laisse du matériel dehors. Un message direct accélère." },
        { t: "Si la pièce est perdue, posez le statut.", d: "`nicht im Bestand` ou `defekt` selon le cas — avec une note." },
      ],
      systemreaktion: [
        "La relance « Rückgabe fällig » part chez le dernier détenteur **et** chez vous.",
        "Une pièce non rendue devient un coût affecté au chantier chez le Statistiker.",
      ],
      betroffen: [
        ["Mitarbeiter", "relance, et note de fiabilité si cela se répète"],
        ["Statistiker", "coût de matériel perdu"],
        ["Einsatzleitung", "le chantier suivant ne pourra pas compter dessus"],
      ],
      wichtig: "Une pièce « seulement déplacée » n'est pas consommée. Ne la passez pas en perte parce qu'elle traîne : cherchez d'abord où elle est.",
      ergebnis: "La colonne « ÜBERFÄLLIG » revient à zéro, ou chaque ligne restante porte une explication.",
    },
    {
      num: "T4", titre: "Éviter la rupture de stock",
      ziel: "Qu'aucun chantier ne parte sans son matériel de sécurité.",
      voraussetzung: "Le radar signale un article sous le seuil.",
      etapes: [
        { t: "Ouvrez **Bestand & Radar**.", d: "Les articles sous le seuil sont en tête." },
        { t: "Comparez au planifié de la semaine.", d: "Un seuil franchi n'est grave que si des positions sont prévues." },
        { t: "Commandez, et reprenez la tâche.", d: "**＋ Übernehmen** depuis les System-Vorschläge pour suivre la commande avec une échéance." },
      ],
      systemreaktion: [
        "L'alerte reste tant que le stock est sous le seuil.",
        "La tâche reprise apparaît dans votre calendrier.",
      ],
      betroffen: [
        ["Einsatzleitung", "elle doit savoir si un chantier partira sans"],
        ["Verwaltung", "pour la PSA et les vêtements, c'est elle qui commande"],
      ],
      ergebnis: "Le radar est vide, ou chaque alerte a une commande datée en face.",
    },
  ],

  hintergrund: [
    {
      titre: "Quand vous sortez une pièce",
      txt: "Un scan ne déplace pas seulement un objet : il désigne un responsable.",
      chaine: [
        { t: "Sortie scannée" }, { t: "Mitarbeiter", s: "notifié, responsable" }, { t: "Bestand", s: "diminué" },
        { t: "Einsatzleitung", s: "voit l'état réel" }, { t: "Rückgabe fällig", s: "armée pour la fin du chantier" },
      ],
      geprueft: ["que chaque unité a un détenteur", "qu'un chantier terminé avec du matériel dehors déclenche la relance"],
    },
    {
      titre: "Quand un retour est validé",
      txt: "Le stock ne suit pas la déclaration : il suit la validation.",
      chaine: [
        { t: "Retour déclaré", s: "photo obligatoire" }, { t: "Votre contrôle" }, { t: "Bestand", s: "mis à jour" },
        { t: "Compteur MA", s: "descend" }, { t: "Radar", s: "recalculé" },
      ],
      geprueft: ["que la photo accompagne le retour", "qu'une unité ne peut pas être rendue deux fois"],
    },
    {
      titre: "Quand une Schicht est annulée",
      txt: "Le matériel réservé pour ce jour n'a plus lieu d'être — mieux vaut le savoir avant de le charger.",
      chaine: [
        { t: "Schicht storniert" }, { t: "Positions du jour", s: "sans objet" }, { t: "Votre écran", s: "les signale" },
        { t: "Décision", s: "annuler ou reporter" },
      ],
      geprueft: ["que le matériel réservé pour un jour annulé est remonté"],
    },
  ],

  zusammen: [
    ["**Einsatzleitung**", "elle planifie le matériel par jour ; vous le sortez, le suivez et le récupérez. Vous ne changez que la partie matériel de son tableau."],
    ["**Mitarbeiter**", "il reçoit, il est responsable, il rend avec photo. Vous validez."],
    ["**Verwaltung**", "la PSA et les vêtements passent par elle, pas par vous — mais les seuils se lisent de la même façon."],
    ["**Statistiker**", "le matériel consommé, perdu ou non rendu devient un coût de chantier ; le matériel seulement déplacé, non."],
  ],

  voisins: [
    { ic: "🧭", titre: "Einsatzleitung", txt: "qui planifie ce que vous sortez", href: "einsatzleiter.html" },
    { ic: "👷", titre: "Mitarbeiter", txt: "comment il rend une pièce", href: "mitarbeiter.html" },
    { ic: "🗂️", titre: "Verwaltung", txt: "qui gère la PSA et les vêtements", href: "verwaltung.html" },
  ],

  notifs: {
    empfangen: [
      ["**Material geplant**", "l'Einsatzleitung a planifié du matériel : votre semaine se remplit."],
      ["**Retour déclaré**", "une pièce attend votre validation, photo à l'appui."],
      ["**Rückgabe fällig**", "un chantier est fini et du matériel est encore dehors."],
      ["**Stock sous le seuil**", "le radar a franchi le minimum."],
      ["**Schicht annulée avec matériel réservé**", "les positions du jour n'ont plus d'objet."],
    ],
    ausgeloest: [
      ["Vous sortez une pièce", "le Mitarbeiter — il en devient responsable"],
      ["Vous validez un retour", "le Mitarbeiter — son compteur descend"],
      ["Vous refusez un retour", "le Mitarbeiter — il reste responsable"],
      ["Vous posez `nicht im Bestand`", "l'Einsatzleitung — le chantier partira sans"],
    ],
  },

  fehler: [
    {
      titre: "« Le stock ne correspond pas à la réalité »",
      erkennen: "Un article est physiquement au dépôt mais compté comme dehors, ou l'inverse.",
      loesen: "Une sortie ou un retour a été fait sans scan. Consultez le **🕓 Journal** : la dernière trace vous dit où le compte a décroché. Corrigez par un mouvement daté, jamais par une modification silencieuse du stock.",
      danach: "Le journal garde les deux mouvements : la correction est traçable et explicable.",
    },
    {
      titre: "« Un Mitarbeiter dit avoir rendu, le compteur ne bouge pas »",
      erkennen: "La pièce est toujours dans « Noch bei mir » côté Mitarbeiter.",
      loesen: "La ligne est en `Rückgabe in Prüfung` : elle attend **votre** validation. Ouvrez **✅ Prüfung**.",
      danach: "Une fois validée, la pièce passe en `zurück im Lager` des deux côtés.",
    },
    {
      titre: "« Une position reste en Ausgabe geplant après le chantier »",
      erkennen: "Le chantier est terminé, la position n'a jamais changé de statut.",
      loesen: "Soit la pièce n'est jamais sortie (posez `storniert` ou `nicht im Bestand`), soit elle est sortie sans scan (retracez dans le journal). Ne laissez pas la ligne en l'état : elle fausse le planifié du chantier suivant.",
      danach: "Le statut posé, la mosaïque de l'Einsatzleitung redevient exacte.",
    },
    {
      titre: "« Le radar sonne pour un article dont je n'ai pas besoin »",
      erkennen: "Une alerte de stock bas sur un article jamais planifié.",
      loesen: "Le seuil minimum est trop haut pour cet article. Ajustez-le dans **Bestand & Radar** — le radar est un outil, pas un dogme.",
      danach: "L'alerte disparaît et les vraies ruptures redeviennent visibles.",
    },
  ],

  checkliste: {
    morgens: [
      "**Woche (bearbeiten)** : les positions du jour, prêtes à sortir.",
      "Vérifier la disponibilité de chaque article planifié.",
      "**✅ Prüfung** : valider les retours de la veille.",
      "**Bestand & Radar** : un article sous le seuil ?",
    ],
    abends: [
      "Aucune position du jour ne doit rester en `Ausgabe geplant`.",
      "Filtrer la vue d'ensemble sur **überfällig** et relancer.",
      "Reprendre les **🤖 Vorschläge** utiles.",
      "Vérifier le journal si un compte ne tombe pas juste.",
    ],
  },

  quickref: [
    ["Voir ce qui sort aujourd'hui", "Material → Woche (bearbeiten)", "groupé par chantier et par jour"],
    ["Sortir une pièce", "Material-QR → 📷 Scannen", "sans scan, pas de responsable"],
    ["Valider un retour", "Material-QR → ✅ Prüfung", "la photo fait la preuve"],
    ["Refuser un retour", "avec une raison", "la pièce reste chez le Mitarbeiter"],
    ["Trouver une pièce", "📊 Übersicht + filtre statut", "où, chez qui, depuis quand"],
    ["Retracer un mouvement", "🕓 Journal", "la source de toute correction"],
    ["Signaler une rupture", "statut `nicht im Bestand`", "l'Einsatzleitung doit le savoir avant le départ"],
    ["Régler un seuil", "Bestand & Radar", "un radar trop sensible ne sert à rien"],
  ],

  faq: [
    ["Pourquoi le stock ne bouge-t-il pas dès que le Mitarbeiter déclare un retour ?", "Parce qu'une déclaration n'est pas un contrôle. La photo permet de voir l'état de la pièce ; sans votre validation, une pièce cassée rentrerait au stock comme neuve."],
    ["Une pièce est sur un chantier depuis trois semaines. C'est un problème ?", "Pas forcément : du matériel peut rester sur un chantier long. Le marqueur **überfällig** se déclenche quand la Schicht est finie et que la pièce est encore dehors — là, oui."],
    ["Une pièce perdue, c'est un coût pour qui ?", "Pour le chantier sur lequel elle était. Le Statistiker la compte comme matériel consommé. Une pièce seulement déplacée d'un chantier à l'autre n'est pas un coût."],
    ["Puis-je modifier le plan si l'Einsatzleitung a demandé le mauvais matériel ?", "Vous ne modifiez que la partie **matériel**. Écrivez-lui : c'est elle qui connaît le besoin réel du chantier."],
    ["Deux personnes ont scanné la même unité au retour.", "L'app refuse le second : une unité ne peut pas être rendue deux fois. C'est le garde-fou qui empêche un stock de gonfler tout seul."],
  ],

  glossar: [
    ["**Bestand**", "le stock disponible au dépôt."],
    ["**Radar**", "l'alerte de stock bas, réglée par un seuil minimum."],
    ["**Ausgabe**", "la sortie d'une pièce."],
    ["**Rückgabe**", "le retour d'une pièce."],
    ["**überfällig**", "en retard : dehors alors que le chantier est fini."],
    ["**Plan (Mosaik)**", "une ligne qui vient de la planification, pas encore d'un scan."],
  ],

  veux: [
    { q: "**sortir le matériel** d'un chantier", ou: "§ 7 · procédure T1" },
    { q: "**valider un retour**", ou: "§ 7 · procédure T2" },
    { q: "**récupérer ce qui traîne**", ou: "§ 7 · procédure T3" },
    { q: "**éviter une rupture de stock**", ou: "§ 7 · procédure T4" },
    { q: "**retrouver une pièce**", ou: "§ 6 · Material-QR" },
    { q: "**comprendre un écart de stock**", ou: "§ 11 · erreurs fréquentes" },
    { q: "**signaler qu'un article manque**", ou: "§ 6 · Woche (bearbeiten)" },
  ],

  quickstart: {
    sous: "Trois gestes : sortir avec un scan, valider avec une photo, récupérer avant que ça ne se perde.",
    intro: "Vous exécutez ce que l'Einsatzleitung a planifié. Votre pouvoir : sans votre validation, rien ne sort et rien ne rentre.",
    bereiche: [
      ["**Woche (bearbeiten)**", "les positions de la semaine, par chantier et par jour"],
      ["**Material-QR → Scannen**", "sortir et rendre"],
      ["**✅ Prüfung**", "les retours à valider, photo à l'appui"],
      ["**Bestand & Radar**", "les seuils et les ruptures"],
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
      "Aucune position du jour en `Ausgabe geplant`.",
      "Filtrer sur **überfällig** et relancer les détenteurs.",
      "Reprendre les propositions de l'app.",
      "Vérifier le journal si un compte ne tombe pas juste.",
    ],
    regeln: [
      "**Pas de sortie sans scan.** Sans détenteur, une pièce se perd sans coupable.",
      "**Pas de retour sans photo.** C'est ce qui rend la validation possible sans rappeler tout le monde.",
      "**Le stock suit la validation**, pas la déclaration.",
      "**Déplacé ≠ consommé.** Ne passez pas en perte ce qui est juste ailleurs.",
      "**Corrigez par un mouvement daté**, jamais en silence.",
    ],
    wenn: [
      ["Le stock est faux", "un mouvement s'est fait sans scan — voir le Journal"],
      ["Le compteur d'un MA ne descend pas", "le retour attend votre validation"],
      ["Une position reste « geplant »", "posez le statut réel : sortie sans scan, ou annulée"],
      ["Le radar sonne pour rien", "le seuil est trop haut : ajustez-le"],
      ["Une pièce manque pour demain", "posez `nicht im Bestand` et prévenez l'Einsatzleitung"],
    ],
  },
};
