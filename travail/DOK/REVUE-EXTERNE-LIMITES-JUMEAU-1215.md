# JOSAN · Limites du jumeau numérique au 15 décembre 2026

**Décision recommandée.** Utiliser le jumeau pour repérer les blocages, comparer des hypothèses et préparer les actions. Avant d’accepter un chantier, faire encore valider la disponibilité simultanée de l’équipe, les moyens de transport, les nuitées et les dépenses engagées. Conserver les règles de validation humaine pour la paie et les envois comptables.

## Ce qui a été vérifié

- **Écrans en ligne.** Consultation en lecture seule du [cockpit](https://www.josan-cockpit.de/lage), de la [vue équipe](https://www.josan-cockpit.de/tagesberichte_team), du [jumeau personnel](https://www.josan-cockpit.de/mein_zwilling) et du [pilotage](https://www.josan-cockpit.de/zwilling_regler) le 15 décembre vers 1 h 40, heure de Berlin. Les chiffres ci-dessous décrivent cette session, après chargement. Ils évoluent avec les saisies.
- **Code.** [Fusion du 15 décembre à 1 h 06](https://github.com/Wilyjames/josan-app/commit/e81c9f001b1339f1b544ffa31f87532f0f8b66fb), branche `z1/zwilling-fusion-1213`. La correspondance exacte de toute la version déployée avec ce commit et chaque option active reste à confirmer.
- **Tests.** Essais de fonctions isolées en mémoire sur des entrées fictives. Pour les contrôles de faisabilité, les fonctions centrales du 15 décembre ont été exécutées avec certaines dépendances secondaires de novembre. Pour le nouveau chantier, les lignes de planning ont été fournies directement au calcul. Aucun scénario enregistré dans Josan, aucun paramètre modifié, aucune écriture métier. Ces essais n’établissent aucun cas de double affectation, de double paie ou de perte réelle en production.

## 1. Six tests à remettre aux développeurs

### 1 · Un seul agent pour deux postes simultanés — priorité critique

**Reproduire.** Créer deux besoins SI de 22 h à 6 h sur A et B et un seul agent admissible sur les deux. Comparer avec deux postes dans un seul bloc. Répéter avec le correctif de couverture activé puis désactivé.

**Résultat observé.** Sur A et B, « 2 offen · machbar » et zéro lacune. Dans le même bloc, une lacune. La prévision de couverture identifie un déficit de 1 dans les deux cas. Le contrôle hebdomadaire refait le calcul pour chaque bloc sans réserver les candidats entre les blocs. Une ligne en défaut peut représenter plusieurs postes manquants.

**Variante avec deux qualifications.** Un seul agent dispose des habilitations SI et SA. A exige un SI, B un SA, aux mêmes horaires. La simulation a donné « 2 offen · machbar » et la prévision de couverture n’a identifié aucun déficit. Chacune des fonctions dispose en apparence d’une personne. Il s’agit du même agent. Le contrôle final doit donc porter sur les identifiants individuels, toutes fonctions confondues.

**Critère de réussite.** Les deux présentations doivent donner un seul poste couvert et un poste manquant. Afficher le conflit et les créneaux concernés. Vérifier aussi les chevauchements après minuit, les trajets et le repos. Distinguer une disponibilité à confirmer d’une affectation acceptée.

[Contrôle hebdomadaire](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/einsatzsteuerung/wochePruefen.js#L100-L148) · [Calcul par demande](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/zwilling/machbarkeit.js#L464-L484) · [Synthèse dans le cockpit](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q3/vorausO2.js#L29-L43)

### 2 · Nouveau chantier, deux personnes requises ensemble — priorité critique

**Reproduire.** Demander deux SI pendant une journée de huit heures. Le premier agent a uniquement le lundi libre, le second uniquement le mardi. En témoin, rendre les deux agents libres le lundi.

**Résultat observé.** Dans les deux cas, le moteur renvoie 2 postes théoriquement couvrables, 16 h demandées et un reste de 0. Les jours libres des personnes figurant au planning sont additionnés du lundi au vendredi. La simulation laisse les heures planifiées et confirmées inchangées.

**Critère de réussite.** Pour une équipe indivisible, distinguer les jours-personnes disponibles de l’existence d’un créneau commun. Montrer les dates possibles et les ressources engagées. Un contrat ne doit pas être proposé comme réalisable sur la seule base de ce total.

[Calcul de capacité](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q2/neueBaustelle.js#L24-L74) · [Branchement dans la comparaison A/B](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx#L210-L222)

### 3 · Une réservation partielle suffit pour le statut « couvert » — priorité haute

**Reproduire.** Demander cinq nuits consécutives et fournir une réservation d’une seule nuit sur le même chantier.

**Résultat observé.** La ligne de logement du moteur de faisabilité renvoie « Unterkunft gebucht ». Une intersection entre les dates suffit pour sélectionner une réservation. Cette ligne ne vérifie pas l’ensemble des couples personne/nuit.

**Critère de réussite.** Détailler les nuits couvertes, les lits disponibles, les occupants et les dates manquantes. Une réservation couvrant une seule nuit sur cinq doit laisser quatre nuits à traiter. Vérifier spécifiquement les arrivées et les départs.

[Choix de la réservation](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/zwilling/machbarkeit.js#L604-L625)

### 4 · Une vacation de 8 h peut peser 16 h dans les alertes — priorité haute

**Reproduire.** Donner à une seule vacation de 8 h le même identifiant dans deux alertes, logement absent et matériel manquant. Comparer à deux alertes de logement seules.

**Résultat observé.** « Bedingungen » affiche 16 h pour deux causes et 8 h pour deux signalements de la même cause. La déduplication se fait à l’intérieur de chaque catégorie. Un cumul par motif est utile pour organiser le travail des services. Il ne permet pas de déduire le volume de prestation récupérable.

**Critère de réussite.** Montrer 8 h distinctes à risque, deux blocages et le détail des 8 h pour chacun des deux services. Lever un seul des deux blocages doit laisser les 8 h menacées. Éviter d’additionner les compteurs « Bedingungen », « Ausnahmen » et « Lücke ».

[Calcul par catégorie](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/stundenKette.js#L295-L312) · [Total affiché](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/ausnahmen.js#L101-L128)

### 5 · L’historique incomplet peut inverser une relation — priorité haute pour l’apprentissage

Sur six semaines fictives avec une base de 100 h par semaine, injecter les valeurs suivantes. Le tiret indique une mesure absente.

| Mesure en heures | S1 | S2 | S3 | S4 | S5 | S6 |
|---|---:|---:|---:|---:|---:|---:|
| Confirmations | 75 | 90 | 75 | 90 | 75 | — |
| Justificatifs | — | 35 | 60 | 35 | 60 | 35 |

**Résultat observé.** Le calcul isolé du module Q6 obtient +1. En alignant les quatre semaines communes S2 à S5, la corrélation vaut −1. Les observations absentes sont supprimées séparément avant la comparaison. L’effet mesuré peut donc être affiché dans le mauvais sens. Cet exemple ne prouve pas qu’une décision automatique en production a utilisé ce résultat.

**Critère de réussite.** Conserver la date du lundi dans chaque observation, joindre les deux séries par date, puis afficher la taille de l’échantillon. Présenter un lien statistique comme une association et vérifier séparément l’effet d’une action.

[Préparation des séries](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/kette.js#L311-L326) · [Corrélation](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q6/wirkung.js#L26-L47) · [Affichage](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q6/WirktAuf.jsx#L11-L15)

### 6 · Deux lignes de matériel peuvent consommer le même stock — priorité haute

**Reproduire.** Créer un stock fictif de deux radios en état de marche sans autre réservation. Pour la même nuit, saisir deux lignes « Funkgerät: 2, Funkgerät: 2 » dans la demande de faisabilité.

**Résultat observé.** Le parseur accepte les deux lignes et le moteur déclare le matériel couvert. Chaque ligne est comparée séparément au même stock de deux appareils. L’essai a porté sur le parseur et le calcul, sans saisie en production.

**Critère de réussite.** Regrouper les lignes par identifiant d’article et par nuit. Pour quatre radios demandées et deux disponibles, faire apparaître un manque de deux. Proposer de fusionner les lignes avant validation si elles semblent dupliquées.

[Lecture de la demande](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/projekte/eingabe.js#L25-L39) · [Calcul du stock par nuit](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/zwilling/machbarkeit.js#L570-L598)

## 2. Interpréter les écrans en ligne

| Observation du 15 décembre | Lecture pour la direction |
|---|---|
| Semaine 51, « Deckung » à −53 avec SI et SA en tête, « Machbarkeit » à 6 postes ouverts jugés faisables | Le premier estime le déficit cumulé de journées-personnes par fonction face à la capacité connue. Le second examine les postes ouverts par bloc. Les effectifs incertains et les chevauchements expliquent pourquoi ces deux mesures peuvent diverger. Aucun de ces chiffres seul ne permet de décider combien recruter. |
| 280,5 h au planning, 211,5 h confirmées, 69 h d’écart, 0 h exécutée indiqué comme estimation et justificatifs/validation non mesurés | Les 69 h sont un écart de confirmation. Les 280,5 h qui n’ont pas atteint la fin de la chaîne ne prouvent pas une perte définitive. La source « Beauftragt » affichée ici est le planning hebdomadaire, qui inclut les annulations. |
| « Ziele » affiche 80,8 % sur 970 h du 7 au 15 décembre, jusqu’à l’exécution. « Lage » affiche 0 % au bout de la chaîne sur les jours clos de la semaine 51. | Les dates, le dénominateur et la dernière étape diffèrent. Afficher ces trois éléments près de chaque pourcentage et permettre d’aligner les périodes. |
| « Alles erledigt » et 356 points de la liste commune dans le jumeau personnel | La première mention concerne les étapes et missions du jour attribuées aux fonctions de l’utilisateur. Afficher plutôt « Aucune tâche personnelle due aujourd’hui », puis les blocages partagés qui demandent son intervention. |
| Vue équipe de décembre, 43 journées renseignées sur 176 attendues à date, soit 24 % | Indiquer la complétude à côté des conclusions issues des rapports. Les journées sans rapport ne renseignent pas sur le travail réellement accompli. |
| Pas encore de comparaison sauvegardée pour une semaine terminée. Le comparateur indique que le planning suivant n’a pas été lu. | L’erreur des prévisions n’est pas encore mesurable dans cette vue. Distinguer absence de plan, chargement incomplet et plan vide. |
| Carburant à 0,00 € avec sept entrées sans montant | Afficher un coût partiel ou inconnu avec le nombre d’entrées à compléter avant toute décision de budget. |

[Prévision par fonction](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/bedarfsprognose.js#L344-L415) · [Agrégation de la couverture](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/etape6/vorausblick.js#L17-L31) · [Base des heures et bilan](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/kette.js#L111-L195)

## 3. Ce que le niveau 4 autorise à conclure

L’écran d’autonomie montrait le niveau 4 sélectionné, 661 actions annoncées comme automatiques et 104 conservées par l’utilisateur. Cette répartition décrit la configuration. Elle ne mesure ni les actions exécutées, ni le nombre de problèmes effectivement résolus.

- Le planning peut compter une relance automatique d’un dossier encore ouvert. Un échange accepté exige encore une inscription au planning. [Compteur](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214130000_autopilot_planung.sql#L80-L86) · [Relance](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214130000_autopilot_planung.sql#L211-L213) · [Échange](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/autopilotPlanung/tauschAuto.js#L12-L21)
- Le calcul automatique de propositions de covoiturage pour le lendemain dépend de l’ouverture de la vue des propositions et du couple chantier/date déjà traité. Après un changement d’équipe, contrôler à nouveau les places et les confirmations. [Déclencheur](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/autopilotRessourcen/RessourcenAutopilot.jsx#L26-L47) · [Sélection](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/autopilotRessourcen/planer.js#L29-L47)
- La paie reste sous contrôle humain. Le transfert des justificatifs carburant à Lexoffice exige une validation humaine. Conserver ces protections. [Règles](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/autopilot/autopilot.js#L24-L37) · [Lexoffice](https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214160200_geld_lexoffice_nie_automatisch.sql#L50-L58)

**Ordre de correction proposé.** Commencer par une affectation commune par créneau et par chantier. Ensuite, contrôler les ressources par nuit et par personne, dédupliquer les heures à risque et aligner les historiques. Enfin, suivre les résultats après chaque action en séparant proposition, relance, confirmation et effet constaté.
