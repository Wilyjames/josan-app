// ============================================================
//  INDEX DES WORKFLOWS TRANSVERSAUX — ce qui relie les profils.
//  Source : docs/WORKFLOWS-KOMPLETT.md + docs/CAHIER-2026-07-25.md.
// ============================================================

export function TRANSVERSAL(G) {
  const { page, cover, sec, shot, tuiles, tableau, chaine, carte, grille, p, lead, pts, bq, att, ok, info, nav } = G;
  const B = [];

  B.push(sec(1, "Pourquoi ce document existe", "l'app est une chaîne, pas un classeur",
    lead("Chaque guide de profil répond à « que dois-je faire ? ». Celui-ci répond à « qu'est-ce que mon geste déclenche chez les autres ? ». C'est le document à lire quand une action a des conséquences que personne ne s'explique.") +
    tuiles([
      { v: "12", l: "profils reliés" },
      { v: "11", l: "chaînes majeures", c: "bleu" },
      { v: "5", l: "verrous de sécurité", c: "rouge" },
      { v: "1", l: "cloche pour tout", c: "vert" },
    ])));

  B.push(sec(2, "La chaîne principale", "une Schicht, du crayon à la statistique",
    p("Tout part de l'Einsatzplanung et finit chez le Statistiker. Entre les deux, huit profils se passent le relais sans jamais ressaisir la même information.") +
    chaine([
      { t: "Einsatzleitung", s: "planifie la Schicht" },
      { t: "Mitarbeiter", s: "bestätigt" },
      { t: "Fuhrpark · Kraftstoff", s: "véhicule & trajet" },
      { t: "Mitarbeiter", s: "exécute, check-in" },
      { t: "Einsatzleitung", s: "constate la Durchführung" },
      { t: "Sakra", s: "dépose le LN" },
      { t: "LN-Management", s: "prüft, rattache la Rechnung" },
      { t: "Lohn", s: "paie les heures validées" },
      { t: "Statistiker", s: "rentabilité du chantier" },
    ]) +
    bq("La règle qui tient tout", p("**Une Schicht qui n'a pas été confirmée ne compte pas, et une Schicht qui n'a pas été constatée `durchgeführt` ne se paie pas.** Ces deux verrous expliquent presque toutes les questions du type « pourquoi ces heures n'apparaissent-elles pas ? »."))));

  B.push(sec(3, "Qui déclenche quoi", "la matrice des dépendances",
    tableau(["Le geste", "Qui le fait", "Qui est prévenu", "Ce qui bouge ailleurs"], [
      ["Écrire un nom dans l'Einsatztabelle", "Einsatzleitung", "le Mitarbeiter concerné", "sa semaine, son chat de Schicht, la détection Fahrgemeinschaft & Unterkunft"],
      ["Bestätigen / ablehnen une Schicht", "Mitarbeiter", "Einsatzleitung", "nom rouge → vert, heures comptées, Bilanz de la semaine"],
      ["Changer l'heure ou le lieu après confirmation", "Einsatzleitung", "le Mitarbeiter", "la coche verte **saute**, il doit re-confirmer, les heures sortent du compte"],
      ["Passer une Schicht en `Storniert`", "Einsatzleitung", "les Mitarbeiter planifiés", "heures, salaire, carburant, matériel, LN attendu, statistique"],
      ["Envoyer une Anfrage carburant", "Mitarbeiter", "Kraftstoff", "file des Anfragen, estimation km/€"],
      ["Accepter une Anfrage (montant fixé)", "Kraftstoff", "le Mitarbeiter", "tableau carburant du chantier, coûts, rentabilité"],
      ["Déposer un Tankbeleg inférieur au versé", "Mitarbeiter", "Kraftstoff", "dette sur son compte, retenue possible à la demande suivante"],
      ["Déposer un LN", "Sakra / équipe", "LN-Management", "Datencenter, file « ohne LN »"],
      ["Accepter un LN", "LN-Management", "le Sakra", "coche LN sur le chantier, dossier, Erlöse facturables"],
      ["Refuser un LN 2 fois", "LN-Management", "Teamleiter (escalade)", "file d'escalade, relance"],
      ["Déposer une Krankmeldung", "Mitarbeiter", "Einsatzleitung [chip:rouge]kritisch[/chip]", "remplacement à organiser le matin même"],
      ["Un document Voraussetzung expire", "Verwaltung (échéance)", "Einsatzleitung", "le Mitarbeiter devient **non planifiable**"],
      ["Affecter un véhicule à un Mitarbeiter", "Fuhrpark", "le nouveau **et** l'ancien conducteur", "protocole de remise, trajets, coûts véhicule"],
      ["Planifier du matériel sur un jour de chantier", "Einsatzleitung", "Materialwirtschaft", "statuts, sorties, stock, radar"],
      ["Saisir un coût (formation, PSA, Verpflegung, leasing)", "Verwaltung / Fuhrpark", "Statistiker", "Vorschlag de Zuordnung, coûts du chantier, marge"],
      ["Constater `nicht durchgeführt`", "Einsatzleitung", "le Mitarbeiter", "la Schicht sort des heures, de la paie, du carburant et des statistiques"],
    ])));

  const ch = (n, titre, txt, noeuds, verifie) =>
    `<h3>${n}. ${titre}</h3>${p(txt)}${chaine(noeuds)}${verifie ? bq("Automatiquement vérifié", pts(verifie)) : ""}`;

  B.push(sec(4, "Les onze chaînes, en détail", "à afficher au mur",
    ch("A", "Une Schicht est annulée",
      "C'est la chaîne la plus longue de l'application, et celle qui surprend le plus. Une seule case changée en `Storniert` retire l'événement de six calculs différents.",
      [{ t: "Schicht storniert" }, { t: "Bestätigung", s: "annulée" }, { t: "Kraftstoff", s: "trajet caduc" }, { t: "Material", s: "à ne pas sortir" }, { t: "Lohn", s: "0 h" }, { t: "Statistik", s: "coûts retirés" }, { t: "Verlauf", s: "trace" }],
      ["les Bestätigungen existantes sur cette Schicht", "les Anfragen carburant encore ouvertes", "le matériel réservé pour ce jour", "l'impact sur la paie (aucune heure)", "la statistique du chantier", "la documentation de l'événement"]) +

    ch("B", "L'horaire d'une Schicht confirmée change",
      "La confirmation est **versionnée** : elle porte l'empreinte de ce qui a été promis. Si l'heure ou le lieu bouge, la promesse ne vaut plus.",
      [{ t: "Horaire modifié" }, { t: "Coche verte", s: "retirée" }, { t: "Mitarbeiter", s: "re-notifié" }, { t: "Heures", s: "re-décomptées" }, { t: "Einsatzleitung", s: "voit du rouge" }],
      ["l'empreinte du Schicht (heure, lieu) contre la confirmation portée", "le recalcul des heures de la semaine"]) +

    ch("C", "Le carburant, de la demande au coût du chantier",
      "Le Mitarbeiter choisit sa Schicht, saisit son adresse de départ, ses détours **avec motif obligatoire**, ses points d'arrivée aller-retour, et signale son véhicule (Auto ou Bus, consommations réglables).",
      [{ t: "Anfrage" }, { t: "Kraftstoff", s: "accepte, fixe le montant" }, { t: "Tableau chantier", s: "mis à jour" }, { t: "Tankbeleg", s: "déposé" }, { t: "Compte MA", s: "écart éventuel" }, { t: "Statistik", s: "coût carburant" }],
      ["le montant proposé par le tableau **et** le montant freigegeben restent tous deux visibles", "un même Tankbeleg n'est jamais compté deux fois", "les trajets non rattachables sont pauschalisés sur les chantiers"]) +

    ch("D", "Le Tankbeleg inférieur au versé",
      "Si le justificatif est inférieur à ce qui a été avancé, la différence devient une dette du Mitarbeiter. Elle n'est retenue sur la demande suivante **que si** le gestionnaire carburant l'a débloquée.",
      [{ t: "Beleg < versé" }, { t: "Dette", s: "portée au compte" }, { t: "MA notifié", s: "avant la paie" }, { t: "Aufrechnung", s: "si freigeschaltet" }, { t: "Demande suivante", s: "montant réduit" }],
      ["une correction du montant ne porte que l'**écart**, jamais deux fois", "le Mitarbeiter est prévenu avant de le découvrir sur sa fiche"]) +

    ch("E", "Le Leistungsnachweis, du chantier à la facture",
      "Chaque Baustelle doit avoir un LN et une Rechnung. Le LN est demandé au Sakra ; s'il n'y en a pas dans l'équipe, à toute l'équipe ; s'il y en a deux, aux deux.",
      [{ t: "LN déposé" }, { t: "Datencenter", s: "classé" }, { t: "LN-Management", s: "prüft" }, { t: "Coche LN", s: "sur le chantier" }, { t: "Rechnung", s: "rattachée" }, { t: "Erlöse", s: "facturables" }],
      ["c'est **à l'acceptation** que la coche se pose, jamais au dépôt", "un refus part dans la **langue** du Mitarbeiter, avec le motif", "au 2ᵉ refus, le Teamleiter est saisi"]) +

    ch("F", "La Rechnung détectée automatiquement",
      "L'import du Rechnungsausgang rapproche tout seul les factures 1 pour 1 avec un chantier. Les cas ambigus — Sammelrechnung, Storno, avoir — partent en file manuelle.",
      [{ t: "Rechnungsausgang" }, { t: "Rapprochement", s: "1 RE = 1 Baustelle" }, { t: "Approbation", s: "LN-Management" }, { t: "Kasten", s: "coche RE" }, { t: "Statistik", s: "Erlöse" }],
      ["toute affectation porte **nom et date**", "un Leistungszeitraum peut couvrir plusieurs chantiers d'un coup"]) +

    ch("G", "Une Krankmeldung à 5 h du matin",
      "C'est le cas le plus urgent de l'application : quelqu'un doit être remplacé le matin même. La demande part en priorité **kritisch**.",
      [{ t: "Krankmeldung" }, { t: "Einsatzleitung", s: "kritisch" }, { t: "Remplacement", s: "assistant de planification" }, { t: "Nouveau MA", s: "notifié" }, { t: "AU", s: "au Datencenter" }],
      ["l'AU jointe est classée automatiquement", "la décision revient au demandeur, avec le motif"]) +

    ch("H", "Un document arrive à échéance",
      "La Verwaltung tient les Scheine et leurs Ablaufdaten. Un document Voraussetzung expiré rend le Mitarbeiter **non planifiable** — ce n'est pas un avertissement, c'est un verrou.",
      [{ t: "J-30 / J-7", s: "alerte" }, { t: "Verwaltung", s: "relance" }, { t: "Jour J", s: "planbar = false" }, { t: "Einsatzleitung", s: "notifiée" }, { t: "Planification", s: "bloquée" }],
      ["l'alerte part **avant** le jour J, pas après", "la Zuordnung d'un véhicule exige aussi le permis"]) +

    ch("I", "Un véhicule change de conducteur",
      "Le conducteur est responsable de l'état, du carburant et du protocole. L'ancien doit savoir qu'il ne l'est plus.",
      [{ t: "Zuordnung" }, { t: "Nouveau conducteur", s: "notifié" }, { t: "Ancien conducteur", s: "déchargé" }, { t: "Protocole", s: "km, état, signature" }, { t: "Fahrten", s: "reconstitués" }, { t: "Kfz-Kosten", s: "au Statistiker" }],
      ["TÜV expiré = affectation **impossible**", "le protocole se signe aussi au téléphone par QR, sans le manager"]) +

    ch("J", "Le matériel, de la planification au retour",
      "L'Einsatzleitung planifie le matériel **par jour de chantier**. La Materialwirtschaft prend la suite : statuts, sorties, QR par unité, retours à valider avec photo.",
      [{ t: "Material geplant" }, { t: "Materialwirtschaft", s: "notifiée" }, { t: "Sortie", s: "QR, remise au MA" }, { t: "MA responsable", s: "notifié" }, { t: "Retour", s: "photo obligatoire" }, { t: "Bestand", s: "radar de stock" }],
      ["anti-double-retour : une unité rendue ne peut pas l'être deux fois", "une Schicht finie avec du matériel dehors déclenche « Rückgabe fällig »"]) +

    ch("K", "Un coût devient une décision",
      "C'est la boucle économique complète : les coûts remontent, le Statistiker les affecte, la Baustelle vire au rouge, une décision est prise, et on mesure si elle a marché.",
      [{ t: "Coût saisi" }, { t: "Vorschlag", s: "de Zuordnung" }, { t: "Validation", s: "Statistiker" }, { t: "Rentabilität", s: "grün/orange/rot" }, { t: "Ursachenanalyse" }, { t: "Entscheidung", s: "responsable + délai" }, { t: "Wirkung", s: "mesurée" }],
      ["chaque euro n'est compté qu'une fois (identifiant économique stable)", "un coût refusé n'est pas perdu : il est réparti", "une Baustelle verte avec des données très incomplètes reste **provisoire**"])
  ));

  B.push(sec(5, "Les cinq verrous", "ce que l'app refuse de laisser faire",
    p("Ces règles ne sont pas des messages d'avertissement que l'on peut ignorer : elles bloquent réellement l'action.") +
    tableau(["Verrou", "Ce qui est refusé", "Qui débloque"], [
      ["**Document Voraussetzung expiré**", "planifier ce Mitarbeiter", "Verwaltung — mettre le document à jour"],
      ["**TÜV expiré**", "affecter un conducteur à ce véhicule", "Fuhrpark — passer le contrôle"],
      ["**Permis manquant**", "la Zuordnung véhicule ↔ Mitarbeiter", "Verwaltung / Fuhrpark — saisir le permis"],
      ["**Schicht terminée**", "le Mitarbeiter ne peut plus confirmer lui-même", "Einsatzleitung — confirmation rétroactive"],
      ["**Schicht non confirmée ou non `durchgeführt`**", "compter les heures et les payer", "Mitarbeiter (bestätigen) puis Einsatzleitung (Durchführung)"],
    ]) +
    att("Un verrou n'est pas un bug", p("Si l'app refuse une planification, la cause est presque toujours dans cette table. Le message vous dit laquelle ; le guide du profil concerné vous dit comment la lever."))));

  B.push(sec(6, "La carte des notifications", "qui reçoit quoi, et pourquoi seulement lui",
    tableau(["Événement", "Destinataire unique", "Priorité"], [
      ["Schicht proposée / modifiée / annulée", "le Mitarbeiter concerné", "[chip:ambre]wichtig[/chip]"],
      ["Krankmeldung déposée", "Einsatzleitung", "[chip:rouge]kritisch[/chip]"],
      ["Urlaubsantrag / Vorschuss", "Verwaltung · Lohn · Teamleiter · Geschäftsführung", "[chip:ambre]wichtig[/chip]"],
      ["Anfrage carburant", "Kraftstoff", "[chip:ambre]wichtig[/chip]"],
      ["Tankbeleg manquant (3 / 7 / 14 jours)", "le Mitarbeiter", "[chip:bleu]info[/chip] puis [chip:ambre]wichtig[/chip]"],
      ["LN déposé", "LN-Management", "[chip:ambre]wichtig[/chip]"],
      ["LN refusé", "le Sakra, dans sa langue", "[chip:ambre]wichtig[/chip]"],
      ["LN refusé 2×", "Teamleiter", "[chip:rouge]kritisch[/chip]"],
      ["Material geplant", "Materialwirtschaft", "[chip:bleu]info[/chip]"],
      ["Rückgabe fällig", "dernier détenteur + Materialwirtschaft", "[chip:ambre]wichtig[/chip]"],
      ["TÜV à 2 mois / 1 mois / 1 semaine", "Fuhrpark + direction", "[chip:ambre]wichtig[/chip]"],
      ["Véhicule affecté", "nouveau **et** ancien conducteur", "[chip:bleu]info[/chip]"],
      ["Document qui expire (J-30 / J-7)", "Verwaltung + Einsatzleitung", "[chip:ambre]wichtig[/chip]"],
      ["Stellungnahme demandée", "le Mitarbeiter concerné", "[chip:ambre]wichtig[/chip]"],
    ]) +
    bq("La règle de cloisonnement", p("Une notification qui concerne exclusivement un profil n'est reçue **que** par ce profil. Ce n'est pas un filtre d'affichage : le message n'est pas envoyé aux autres. La Geschäftsführung, le Teamleiter et l'Administrator conservent un droit de regard, jamais une réception automatique."))));

  B.push(sec(7, "Où va chaque document", "le Datencenter range tout seul",
    tableau(["Vous déposez", "Depuis", "Ça atterrit"], [
      ["un **Leistungsnachweis**", "l'app du Mitarbeiter, ou le LN-Management", "catégorie *Leistungsnachweise*, rattaché au chantier et au jour"],
      ["un **Tankbeleg**", "l'app du Mitarbeiter", "catégorie *Tankbelege*, rattaché à la transaction et au chantier"],
      ["une **AU** (arrêt maladie)", "l'Antrag Krankmeldung", "catégorie *Mitarbeiter-Dokumente*, dossier de la personne"],
      ["un **Schein / certificat**", "le profil du Mitarbeiter ou la Verwaltung", "dossier du Mitarbeiter + échéancier des Ablaufdaten"],
      ["une **photo de chantier**", "l'app du Mitarbeiter, l'Einsatzleitung", "catégorie *Baustellen-Fotos*, dossier du chantier"],
      ["un **protocole de véhicule**", "Fuhrpark ou le scan QR du Mitarbeiter", "Fahrzeugpostfach, fiche du véhicule"],
      ["une **Rechnung**", "l'import Rechnungsausgang", "catégorie *Rechnungen*, rattachée au chantier après approbation"],
    ])));

  return page({
    titre: "JOSAN Cockpit Academy — Workflows transversaux",
    cover: nav("wf") + cover({
      h1: `Workflows <em>transversaux</em>`,
      claim: "Ce que votre geste déclenche ailleurs.",
      sous: "Les onze chaînes qui relient les douze profils, la carte des notifications et les cinq verrous de l'application.",
      bild: "einsatzleiter__plan",
      kicker: "Josan Cockpit Academy · Comprendre les liens",
    }),
    corps: B.join("\n"),
    pied: "Workflows transversaux",
  });
}
