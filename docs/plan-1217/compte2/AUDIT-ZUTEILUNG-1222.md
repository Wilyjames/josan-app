# L'audit du Chef, découpé point par point (COORD2, 22.12.2026)

Source : `AUDIT-CHEF-1222.md` (même dossier), le texte du Chef, inchangé. **Il prime sur nos anciennes grilles.** Chaque fenêtre le lit en entier, puis prend ses lignes ici.

## Comment on travaille à partir de maintenant
1. **Une seule version de contrôle** (audit §7) : `reprise/c2-hotfix-h94-1222`. Tous les lots des deux comptes y sont réunis, toutes les clés de la ville AN au banc. On ne juge plus une branche seule.
2. Prends tes lignes, **essaie-les d'abord sur cette version** (vrais clics, 1440 et 390). Ce qui marche : écris la preuve. Ce qui manque : corrige seulement ce manque (audit §7, « ouvrir un travail nouveau uniquement sur le défaut résiduel »).
3. Un point est **fait** quand ABNAHME l'a vu marcher sur la version de contrôle. Colonne « État » : `prod`, `h94` (écrit, réuni, à éprouver), `en cours`, `neuf` (rien n'existe encore).
4. Preuve d'un point (audit §11) : version, clés, rôle, largeur, semaine inventée, état de départ, clics, résultat attendu, résultat obtenu, relecture après, verdict. Une image prouve un affichage ; un changement dans l'app se prouve par l'état avant et après.
5. La ville actuelle reste. Rien n'est retiré. Les intérieurs sont des bâtiments dessinés, jamais des listes. Une clé AUS ne change rien. Les tests n'écrivent jamais dans la vraie base.
6. L'audit a été fait sur **h90**. Depuis 11:03Z la prod est **h93** ; l'état ci-dessous en tient compte.

Responsable d'un lot : il veille à ce que ses lignes soient fermées. Lot 0 : PLAN-STUNDE. Lot 1 : PLAN-BILD. Lot 2 : PS-WENN-EINS. Lot 3 : UEBERNEHMEN. Lot 4 : KONZEPT-OPTIMUM. Lot 5 : PLAN-ABNAHME.

## §1 · La décision de produit
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-1.1 | La ville isométrique reste ; chaque problème visible est un chemin vers une décision dont on contrôle l'effet | 1 | PLAN-BILD | h94 | partir de 5 problèmes différents, arriver à une décision, relire l'effet | pas encore |
| AU-1.2 | En 10 secondes : le chantier prioritaire, le délai, les heures menacées | 1 | PLAN-PROFILE | neuf | essai chronométré à l'ouverture, 1440 et 390 | pas encore |
| AU-1.3 | En 30 secondes : ce qui bloque, qui peut agir, la preuve qui manque | 1 | PLAN-DINGE | h94 en partie | un clic depuis l'ouverture | pas encore |
| AU-1.4 | En 2 minutes : comparer, voir le compromis, préparer une décision justifiée | 2 | PS-WENN-EINS | h94 | parcours complet minuté | pas encore |
| AU-1.5 | Après l'accord : ce qui est fait, ce qui attend une réponse, ce qui a échoué | 3 | UEBERNEHMEN | h94 en partie | un dossier avec les trois états | pas encore |
| AU-1.6 | Après la vacation : comparer le résultat à la promesse, corriger la règle si les faits le justifient | 4 | KONZEPT-OPTIMUM, PLAN-REGLER | h94 en partie | un cas passé rejoué | **en partie** · avant/après lu, mais mauvaise mesure et promesse absente (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |

## §2 · Ce qui limite la confiance
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-2.1 | Heures commandées : 82,5 / 180 / 532,5 selon l'écran. Dates, filtres et lignes incluses visibles ; les trois calculs rapprochés à périmètre égal, à la minute | 0 | PLAN-STUNDE | h94 (P2) | les trois écrans, même semaine, même chiffre ou écart expliqué | pas encore · les trois écrans concordent avec les clés de contrôle (e501a72ff2c, copie corrigée) ; à confirmer sur la tête |
| AU-2.2 | Toucher « 7,5 Std. » → les Schichten exactes, leur cause, le délai, le prochain geste ; une confirmation tardive n'est pas une perte | 0 | PLAN-DINGE, K9 | h94 | clic sur le chiffre | pas encore |
| AU-2.3 | Schicht vide : séparer « keine Lösung », « Angabe fehlt », « Suche abgebrochen », « möglich unter Vorbehalt » ; plus de référence de case inconnue | 0 | SIM-KERN | h94 (P3) | le poste vide de la recette, puis aucun candidat | pas encore |
| AU-2.4 | Un lit occupé : sa période, et seulement les gestes valables pour cette période et ce rôle ; jamais deux gestes contradictoires | 1 | PS-INNEN-W2 | h94 à voir | ouvrir un lit occupé, trois rôles | vu en partie : période, nuits et gestes non contradictoires, GF et Unterkunft à 1440 ; mais « Einquartieren » sur un lit occupé sans dire les nuits, et chaque geste ouvre la page générale sans le lit ; 390 et Mitarbeiter non faits (@ddbaae2b81f = h94 50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME-3 E2) |
| AU-2.5 | 46 anciens codes contre 117 signaux, 53 modèles contre 700 : correspondances tirées de l'app, chaque signal testé, exceptions justifiées | 0 | PLAN-QUELLEN | prod (clé allumée 11:06Z) | liste des 117 et 705 retrouvés dans carte, bâtiments, parcours | pas encore |
| AU-2.6 | Les essais éparpillés en quatre lieux ; changer une donnée de départ → nouvelle réponse jusqu'à la confirmation | 2 | PS-WENN-EINS | h94 | deux semaines différentes, deux réponses justes | pas encore |
| AU-2.7 | App complète : superposition en haut à 1440 ; à 390 noms hors écran, recouvrements, titre hors cadre. Avec en-tête, navigation et assistant, clair et sombre | 1 | PLAN-DESIGN, PLAN-BILD | h94 en partie | mesure des recouvrements = 0 dans l'app montée | pas encore |
| AU-2.8 | Distinguer « carte prête », « données partielles », « calculs prêts » ; refaire les mesures | 1 | VITESSE, PLAN-QUELLEN | neuf | les trois états vus à l'ouverture | pas encore |
| AU-2.9 | Garder les 57 lieux, 6 onglets, 15 boutons, par profil ; dire les écarts dus aux droits | 1 | PLAN-ABNAHME | GF 1440 vu | compte par profil | pas encore · GF, Einsatzleitung, Fuhrpark : seule perte = Sakra, trois titres (@4bfcb923f78) ; 12 profils en relevé |

## §3 · Ce que la direction voit à l'ouverture
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-3.1 | En haut UNE ligne fixe : Unternehmen ou Baustelle, Woche, heure des données, mode (echt / Simulation / Vergangenheit), sources en attente | 1 | PLAN-DESIGN | neuf | visible partout, aussi dans un bâtiment | pas encore |
| AU-3.2 | Indicateur 1, **Écart net** : minutes dues qui n'ont pas atteint le jalon attendu ; une minute une seule fois ; le futur à risque à part. Clic : par chantier, Schicht, cause, avec le reste non attribué | 1 | PLAN-PROFILE (calcul : K9, STUNDE) | h94 en partie (K9) | somme des parts = total | pas encore |
| AU-3.3 | Indicateur 2, **Blocage principal** : l'étape ou la condition qui libérerait le plus d'heures ; urgence critique d'abord, même sans heures. Clic : lien responsable, preuve, option la plus utile | 1 | PLAN-PROFILE (calcul : K9) | h94 en partie | changer une donnée change le blocage | pas encore |
| AU-3.4 | Indicateur 3, **Urgences** : incidents uniques rouges et orange avec échéance ; un incident qui touche cinq métiers compte une fois. Clic : dossier et dépendances | 1 | PLAN-PROFILE (incidents : K6) | h94 en partie | un incident, cinq métiers, compte 1 | pas encore |
| AU-3.5 | Indicateur 4, **Traité automatiquement** : abouti, en attente, corrigé, bloqué ; nombre d'actes séparé des heures confirmées. Clic : historique, règle, exceptions | 1 | PLAN-PROFILE (données : K7) | h94 en partie | quatre nombres et leur historique | pas encore |
| AU-3.6 | « 7,5 Std. noch nicht bestätigt · Frist überschritten · Einsatzleitung » : au clic la ville isole les Schichten ; délai passé, poste découvert ou réponse pas reçue sont distingués | 1 | PLAN-DINGE | neuf en partie | ce cas exact | pas encore |
| AU-3.7 | Chaîne : pour chaque étape objectif, réalisé, écart échu, heure de mesure, profil responsable ; unités propres au bilan ; un nombre et un mot sur les liaisons utiles | 1 | PLAN-BILD | h94 | les 7 étapes lues à 1440 et 390 | pas encore |
| AU-3.8 | Huit conditions nommées ; au repos peu d'encombrement ; à la sélection : nötig, nicht nötig, gesichert, wartet, blockiert ; « Bedarf unbekannt » ≠ « kein Bedarf » | 1 | PLAN-BILD, PLAN-DINGE | en cours (8e étiquette) | une Schicht choisie, huit états | pas encore |
| AU-3.9 | Bascule entre le réseau des responsabilités et les dépendances de l'objet choisi ; une Schicht allume chantier, position LV, personnes, étapes, conditions, Abläufe, preuves ; le reste s'atténue ; le retour garde semaine, sélection, zoom | 1 | PLAN-DINGE, K12 | h94 en partie | aller et retour à l'identique | pas encore |
| AU-3.10 | Régulation : objectif, écart, règle, geste proposé, mesure de retour ; anticipation et estimation avec un trait distinct et une légende | 1 | PLAN-MOTOR | h94 | un écart suivi jusqu'à la mesure | pas encore |
| AU-3.11 | Une seule zone d'outils ; « Seit deinem letzten Blick » sur demande ; réglages repliés ; notifications ordinaires dans le dossier ; urgences critiques visibles sans masquer le geste | 1 | PLAN-DESIGN | en cours | capture de l'ouverture | pas encore |

## §3 bis · L'animation
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-3b.1 | Verdict de l'audit : on confond activité passée, système en marche et nouvelle action. **D'abord corriger le sens des mouvements dans « Jetzt »** : le dossier qui recircule, le fait nouveau de même taille, la main relancée toutes les 7 s, la relecture en boucle | 1 | PLAN-ABLAEUFE (responsable de l'animation) | neuf | AU-3b.T1 et T2 | pas encore |
| AU-3b.2 | Quand rien n'arrive, la ville est calme ; moins de reflets sous les noms ; la chaîne plus contrastée que le décor ; un bâtiment se reconnaît à sa silhouette | 1 | PLAN-BILD | h94 en partie | ville immobile 60 s | pas encore |
| AU-3b.3 | Mode **Jetzt** : un fait nouveau passe UNE fois ; attentes et blocages = repères stables ; automate actif = témoin fixe. Boutons « Letzte Änderung », « Warum? », « Diesem Vorgang folgen » | 1 | PLAN-ABLAEUFE | neuf | T1, T2, T4 | pas encore |
| AU-3b.4 | Mode **Verlauf** : événements à l'heure des faits, horloge visible, début, fin, vitesse, répétition signalée ; lecture, pause, pas suivant, vitesse, retour au direct | 1 | ROUGES-SUITE | en cours (G.6) | T3 | pas encore |
| AU-3b.5 | Mode **Simulation** : tracé envisagé en pointillés, repère de scénario, différences chiffrées, le réel reste visible ; avant/après, A/B/C, revenir, recalculer, quitter | 2 | PS-WENN-EINS | h94 en partie | T6 | pas encore |
| AU-3b.6 | Mode **Vorschau** : risques futurs à leur échéance, avec date et incertitude ; horizon, hypothèses, preuve | 4 | KONZEPT-OPTIMUM | h94 en partie | un risque daté | **en partie** · risques datés vus ; pas de mode Vorschau, ni incertitude, ni horizon à choisir (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-3b.7 | Le tracé raconte un changement : rupture = porte marquée ; attente = horloge et délai ; envoi = destinataire ; réponse = autre événement ; fermeture = preuve ; correction tardive = ancienne et nouvelle valeur. Pas de boucle d'alerte, pas de caméra imposée | 1 | PLAN-ABLAEUFE | neuf | un exemple de chaque | pas encore |
| AU-3b.8 | La séquence d'une absence en cinq temps (0–0,3 s ; 0,3–1,2 ; 1,2–2 ; sur demande ; au retour du terrain), écourtable ; aucune hypothèse ne recolore le plan publié ; chaque accord n'ouvre que la condition qu'il prouve | 1 | PLAN-ABLAEUFE avec K6 et INTERIEURS-3 | neuf en partie | film image par image | pas encore |
| AU-3b.T1–T10 | Les dix tests A1 à A10 de l'audit (ville stable 60 s ; même fait deux fois ; relecture d'hier ; 10 puis 100 événements ; coupure ; scénario ; mouvement réduit et clavier ; lisibilité 390/1440 ; appareils ; compréhension) | 5 | PLAN-ABLAEUFE écrit, PLAN-ABNAHME juge | neuf | A1 à A8 automatiques ; A9 émulé ici, vrai téléphone et A10 avec les gens du Chef | pas encore |

## §4 · Entrer dans un bâtiment
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-4.1 | Le toit s'ouvre ; une pièce = une étape ; couloirs = progression ; vraies personnes et vrais objets ; porte fermée = cause et rôle responsable ; pièce vide = fini, rien d'attendu ou source manquante | 1 | PS-INTERIEURS-3 | h94 | les 65 lieux ouverts | pas encore |
| AU-4.2a | Einsatzleitung, Teamleiter, Wochenplan : Besoin → affectation → confirmation → exécution → preuve ; chercher un remplaçant depuis la Schicht | 1 | PS-INTERIEURS-3, INNEN-W1 | h94 | parcours cliqué | vu en partie : remplaçant trouvé depuis la Schicht, écrit et relu dans le plan (1440) ; mais au retour le bâtiment montre encore l'absence, et le jour n'est pas visé ; réponse du remplaçant et 390 non faits (@ddbaae2b81f, E1) |
| AU-4.2b | Baustellen, Projekte, Projektmanager : lot et position LV → besoin → plan → heures constatées → écart ; postes manquants, dépassement, Nachtrag ; alertes LV de même cause regroupées | 1 | INNEN-W1, KONZEPT-RESTE | h94 | parcours cliqué | pas encore |
| AU-4.2c | Mitarbeiter et Sakra : mission → instruction → arrivée → travail → justificatif ; prochaine action, preuve transmise, arrivée au bureau suivie | 1 | K8 | h94 | téléphone puis bureau | pas encore · app du Mitarbeiter : « 0 bei dir » contre « 3 offen », pas d'action unique (@405f0ba69ec) |
| AU-4.2d | Verwaltung et QM : dossier → qualifications → instruction du site → validité à l'heure de la mission ; exclusion expliquée ; données limitées au rôle | 1 | INNEN-W3 | h94 | parcours cliqué | pas encore |
| AU-4.2e | Fuhrpark et Fahrgemeinschaft : besoin → véhicule → conducteur → places → départ → retour ; permis, chevauchements ; le conducteur occupe une place selon le véhicule | 1 | INNEN-W2, KONZEPT-RESTE | h94 | parcours cliqué | vu en partie : pièces, permis, places et TÜV vus à 1440 ; mais aucun geste pour changer de véhicule sur un trajet bloqué, trajets en double ; remplacement réel et 390 non faits (@ddbaae2b81f, E3) |
| AU-4.2f | Kraftstoff : plein → justificatif → attribution → contrôle → anomalie ou acceptation ; une anomalie possible reste à instruire | 1 | INNEN-W2 | h94 | parcours cliqué | pas encore |
| AU-4.2g | Unterkunft : nuit requise → disponibilité → réservation → occupation → départ ; conflits, date de libération ; changer une date revalide toutes les nuits | 1 | INNEN-W2, LUECKEN-A | h94 | déplacer une date | vu en partie : lits, nuits et délai vus à 1440 ; mais « Kein offener Bedarf » contre 22 besoins dans l'app, gestes sans contexte ; déplacer une date non fait (@ddbaae2b81f, E2) |
| AU-4.2h | Material : stock utilisable → réservation → sortie → chantier → retour ou anomalie ; transferts possibles ; réservé puis sorti compté une fois | 1 | INNEN-W2, LUECKEN-A | h94 (déduction double corrigée, prod) | parcours cliqué | pas encore |
| AU-4.2i | Berichte et LN : réalisé → justificatif → signature → envoi → retour → acceptation ou correction ; un refus rouvre le dossier et dit la correction attendue | 1 | INNEN-W1, INNEN-W3 | h94 | un LN refusé | pas encore |
| AU-4.2j | Anträge et Kommunikation : demande → attribution → réponse attendue → reçue → clôture ; plus jamais « Antrag · 1 » | 1 | INNEN-W3 | en cours (Kommunikation vide dans l'app montée) | parcours cliqué | pas encore |
| AU-4.2k | Finanzen et Statistiker : contrat → prévu → engagé → réalisé → écart → bilan ; un montant se justifie par ses composantes ou nomme ce qui manque | 1 | INNEN-W3, Wirtschaft (COORD2) | h94 | un montant ouvert | pas encore |
| AU-4.2l | Geschäftsführung, Signale, Administrator, Der Zwilling : fait → règle → décision → réalisation → contrôle ; actions, refus, erreurs | 1 | INNEN-W3, PLAN-MOTOR | en cours (pièces « Stand nicht gelesen ») | parcours cliqué | pas encore · 5 pièces « Stand nicht gelesen » dans Regler et dans Umsetzung (@405f0ba69ec) |
| AU-4.3 | Fiche d'un objet : cinq réponses au premier niveau (geplant, geschehen, Beweis, fehlt, Geste) ; responsable du jour, délai, heures, conditions, chronologie, réglages, renvois ; six interactions identiques partout (résumé, aperçu d'impact, tri par heures, « Warum? », « Was wäre, wenn? », Verlauf) | 1 | PLANSPIEL-KONZEPT-ABDECKUNG | h94 en partie | 10 objets de 10 bâtiments | pas encore |
| AU-4.4 | Fiche mobile : « Baustelle A · Montag 06:00–13:30 · 7,5 Std. offen. Ersatz fehlt. Rückmeldung bis 05:48. Zuständig ist die Einsatzleitung. » avec UNE action ; référence manquante → « Schicht im Wochenplan prüfen » et ce qui sera réessayé | 1 | PLAN-DINGE | neuf en partie | cette fiche à 390 | pas encore |
| AU-4.5 | Objets regroupés par type et étape quand ils sont nombreux ; un clic déplie en gardant le chemin ; fiches longues et journaux au second niveau | 1 | PS-INTERIEURS-3 | h94 à voir | bâtiment avec 40 objets | pas encore |
| AU-4.6 | Documents : « erhalten », « zugeordnet », « geprüft », « angenommen », rejets ; dépôt au téléphone, réouverture au bureau, doublon, preuve corrigée | 1 | K4, INNEN-W3 | h94 | les quatre cas | pas encore |

## §5 · Chiffres et responsabilités incontestables
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-5.1 | Au clic sur une valeur : source, population, période, fuseau, chantier, version de plan, statut exigé, unité, responsable, heure de la dernière lecture réussie | 0 | PLAN-STUNDE | h94 en partie | 12 valeurs ouvertes | pas encore |
| AU-5.2 | Même réponse dans Planspiel, Tagesübersicht, Leitstand, Mein Zwilling, Regler, Lage, Cockpit, Zwilling-Steuerung et Josan ; deux semaines additionnées = écrit | 0 | PLAN-STUNDE, PLAN-QUELLEN | en cours (75 ou 82,5 selon l'ouverture) | 9 écrans, un tableau | pas encore · « Bestätigt » 75 ou 82,5 selon l'ouverture (@405f0ba69ec) ; semaine confirmée 300 (Lage) ou 360 (Wochenplan) |
| AU-5.3 | Plan publié, projet, hypothèse, constat, preuve ; lecture impossible, attente, estimation, non applicable, zéro mesuré ; montant partiel dit partiel | 0 | NICHT-GELESEN | h94 en partie | un exemple de chaque | pas encore |
| AU-5.4 | Calcul en minutes par Schicht et poste, arrondi à l'affichage ; minuit, changement de semaine et changement d'heure coupés au même endroit partout | 0 | PLAN-STUNDE, VITESSE-SERVEUR | h94 en partie | nuit du 24 au 25.10 et dimanche-lundi | pas encore |
| AU-5.5 | L'écart remonte par deux chemins (Schicht → chantier → entreprise ; tâche → étape → Ablauf → fonction → service → entreprise) aux mêmes minutes, avec « nicht zugeordnet » visible | 0 | PLAN-STUNDE | h94 | les deux sommes | pas encore |
| AU-5.6 | Compter à part postes ouverts, groupes de besoins en défaut, personnes uniques, heures | 0 | PLAN-DINGE, K9 | h94 en partie | un cas où les quatre diffèrent | pas encore |
| AU-5.7 | Un poste de 7,5 h touché par une absence, une voiture et un lit = 7,5 h, trois dépendances ; libérer la voiture seule ne ferme rien | 0 | K9, K6 | h94 à voir | ce cas exact | pas encore |
| AU-5.8 | Origine de l'objectif parmi les six, sa date, la valeur atteignable ; l'objectif du contrat reste même si le plan ne l'atteint pas ; durée habituelle entre fait et mesure | 0 | PLAN-REGLER, PLAN-STUNDE | h94 en partie | un objectif de chaque origine | pas encore |
| AU-5.9 | Un inventaire commun (modules, carte, intérieurs, recherche, gestes, simulateur) : identifiant, source, profil, objet, étape, lien retour, visibilité, capacités | 0 | PLANSPIEL-KONZEPT-ABDECKUNG, K1, K2, K3 | h94 en partie | fichier généré | pas encore |
| AU-5.10 | Rapprocher 72 et 73 modules ; vérifier 15 profils, 17 fonctions, 10 chaînes, 1535 lignes, 11 règles sur la version livrée ; les 4 anciens mécanismes à part | 0 | PLANSPIEL-KONZEPT-ABDECKUNG, K1, K2, K3 | en cours | tableau nominal | pas encore |
| AU-5.11 | Tout se retrouve par recherche et par lien dans les deux sens ; la vue initiale montre les exceptions du rôle ; un élément non simulable dit pourquoi et l'action permise | 1 | PLANSPIEL-KONZEPT-ABDECKUNG | h94 en partie | 20 recherches | pas encore |
| AU-5.12 | À chaque livraison, l'écart entre l'app et la ville : entrée absente, identité double, route cassée, geste sans responsable, traduction manquante, donnée plus vieille que sa source ; aussi l'app Mitarbeiter et les pièces reçues | 0 | PLAN-QUELLEN | prod en partie (contrôle --pruefen) | rapport d'écart dans la pose | pas encore |
| AU-5.13 | Pour chaque Ablauf : dossier sur son étape, titulaire, suppléant, porteur effectif, délai déclaré et observé, condition de sortie ; « startet », « informiert », « ergänzt » ; étape sautée, retard, blocage humain, attente | 1 | PLAN-ABLAEUFE | h94 | trois dossiers | pas encore |
| AU-5.14 | Quatre vues : « Läuft gerade », « Wartet auf dich », « Probleme », « Der Zwilling macht gerade » ; attente de preuve = destinataire et prochaine relance | 1 | PLAN-ABLAEUFE, K7 | h94 en partie | les quatre vues | pas encore |
| AU-5.15 | Une place par rôle : direction, Einsatzleitung, projet, terrain ; les autres : trois priorités au plus, le reste dans « Mehr » ; tri urgence, gain net, échéance ; jamais « Alles erledigt » pendant un chargement | 1 | PLAN-PROFILE, K12 | h94 | 15 profils, ouverture lente | pas encore |
| AU-5.16 | Suppléance complète, de l'absence au retour ; travail réaffecté avec les droits, confirmations suivies, résumé ; urgence critique droit à la direction | 3 | K5 | h94 | le cycle entier | pas encore |

## §6 · La simulation et les neuf capacités
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve (épreuve de l'audit) | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-6.1 | **Inversée** : depuis chaque écart, ce qui doit changer avant une échéance, plafond de coût, engagements protégés ; conditions minimales, date limite | 2 | KONZEPT-OPTIMUM | prod en partie, accès en cours | trois nuits sans déplacer un poste confirmé, puis retirer un conducteur | pas encore |
| AU-6.2 | **Faisabilité** : toute l'entreprise sur chaque intervalle, ressources partagées, justificatif pour la Disposition | 2 | SIM-KERN, KONZEPT-RECHTE | h94 | deux chantiers faisables seuls avec la même personne ou voiture : refusés ensemble | pas encore |
| AU-6.3 | **Propagation** : effets sur les dossiers actifs, rôles allumés, total à jour, un seul incident | 2 | K6 | h94 | absence → poste, trajet, lit, justificatif ; le remplaçant ne ferme que ce qu'il règle | pas encore |
| AU-6.4 | **Optimisation** : combinaisons avec échange, renfort, transfert ; chaque option rejouée par le même contrôle | 2 | KONZEPT-OPTIMUM | h94 | le premier choix local prive un second chantier : combinaison meilleure ou limite dite | pas encore |
| AU-6.5 | **Résilience** : dépendances critiques sur la carte, remplaçant réel, validité, repli | 2 | KONZEPT-OPTIMUM | prod en partie | retirer personne, véhicule, logement ; minutes couvertes, dernier départ viable | pas encore |
| AU-6.6 | **Prévision** : pour chaque étape, maintenant, aujourd'hui, semaine, suivantes, 30 et 90 jours, hypothèses, date, fiabilité | 4 | KONZEPT-OPTIMUM | h94 en partie | semaine passée rejouée en masquant ce qui est arrivé après | **en partie** · semaine passée rejouée et recalculée à la main ; manquent maintenant et aujourd'hui ; ce qui est écrit plus tard n'est pas masqué (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-6.7 | **Économie** : position LV, volume, prestation justifiable, coût marginal, coût engagé, écart au budget ; effet du choix et inconnues | 4 | Wirtschaft (COORD2), PS-WENN-EINS | h94 (planspiel:wirtschaft_1222) | mêmes heures, une option avec trajet et lit ; tarif masqué = ni gratuit ni optimal | **refusé** · deux options sans aucun coût ; le même bâtiment dit deux résultats contraires (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-6.8 | **Mémoire** : alternatives, choix, motifs, actions, réponse du terrain, résultat, incertitude, leçon ; précédents, échecs compris | 4 | UEBERNEHMEN, ENTSCHEIDUNG-2 | prod en partie | une solution refusée plusieurs fois | **refusé** · quatre refus motivés, le Gedächtnis n'en montre aucun (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-6.9 | **Autopilote** : fait, suggéré, retardé, bloqué ; dernier et prochain passage ; corrections ; droit d'opposition | 4 | K7 | h94 | donnée qui vieillit, erreur répétée : suspendu, expliqué, repris à la main | **en partie** · erreurs répétées expliquées et reprises à la main ; rien n'est suspendu ; donnée qui vieillit pas jouée (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-6.10 | **Une seule session « Was wäre, wenn? »** : « Wenn? », « Störungen », « Der Zwilling », « Probe » et chaque objet ouvrent la même simulation au bon endroit ; bandeau jour, heure, auteur, version, différences ; quitter ramène à l'objet ; un changement réel pendant le jeu avertit et propose de recalculer | 2 | PS-WENN-EINS | h94 en partie | cinq entrées, un seul état | pas encore |
| AU-6.11 | Point de départ : copie du présent, exercice fictif séparé ; rien envoyé, réservé, modifié, déclenché | 2 | PS-WENN-EINS, ENTSCHEIDUNG-2 | h94 | journal des écritures vide | pas encore |
| AU-6.12 | Événements : absence, plan changé, commande, fin de chantier, arrivée, expiration, LN refusé, accident, véhicule, lit, matériel ; l'urgence réelle garde son circuit | 2 | SIM-KERN, PS-WENN-EINS | h94 | les 11, seuls et combinés | pas encore |
| AU-6.13 | Gestes : remplacer, véhicule, hébergement, renfort, transfert de matériel, délai ; effets directs, différés, déplacés ailleurs | 2 | PS-WENN-EINS | en cours (P6, P7) | un effet déplacé montré | pas encore |
| AU-6.14 | Essayer un réglage (objectif, échéance, titulaire, suppléance, distribution, autonomie) sur le présent puis sur quatre semaines ; la règle active reste | 4 | PLAN-REGLER, PLAN-EINSTELLEN | h94 en partie | six réglages | **en partie** · la règle active reste ; effet calculé pour 4 réglages, jamais présent ET quatre semaines (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-6.15 | Référence « ohne Eingriff » et deux ou trois variantes vraiment différentes ; « keine geprüfte Lösung » permis ; pourquoi une option disparaît ; fixer une contrainte et relancer | 2 | PS-WENN-EINS | h94 en partie | les quatre | pas encore |
| AU-6.16 | « Warum? » du chiffre à la Schicht, au fait, à la source ; « Frage an Josan » garde le périmètre et ramène à l'objet ; une réponse n'invente ni disponibilité ni accord | 2 | PLANSPIEL-KONZEPT-ABDECKUNG | h94 en partie | cinq chaînes complètes | pas encore |
| AU-6.17 | Contrôle partagé 1–2 : besoins par chantier, poste, compétence, intervalle, nuit, vraies identités ; contraintes obligatoires d'abord (validité à la date, instruction, disponibilité, chevauchement, trajet, repos, postes confirmés) | 2 | SIM-KERN | h94 | cas à la main | pas encore |
| AU-6.18 | Contrôle partagé 3 : conducteur et permis, places, départs et retours, nuits, lits, matériel en quantité et à temps ; ressource manquante ou inconnue nommée | 2 | SIM-KERN, KONZEPT-RESTE | en cours (R45, covoiturage) | cas à la main | pas encore |
| AU-6.19 | Contrôle partagé 4 : raisons d'inclusion et d'exclusion ; « erreichbar », « laut Plan frei », « hat zugesagt », « eingeteilt » ; un renfort supposé est une condition | 2 | SIM-KERN | en cours | une fiche de candidat | pas encore |
| AU-6.20 | Contrôle partagé 5 : nouvelle commande dans les deux sens, A garde l'équipe et cherche les dates, B garde les dates et cherche les moyens ; statut du lot, nature, priorité ; première contrainte bloquante et changement minimal | 2 | K10, ENTSCHEIDUNG-2 | h94 en partie | A et B sur la même commande | pas encore |
| AU-6.21 | Contrôle partagé 6 : classement urgences et engagements, minutes nettes, risque restant, coût, perturbations ; raisons visibles ; recherche limitée = « beste geprüfte Möglichkeit » et la limite | 2 | KONZEPT-OPTIMUM | h94 en partie | une recherche coupée | pas encore |
| AU-6.22 | Contrôle partagé 7 : justificatif horodaté (périmètre, version, contraintes, hypothèses, confirmations attendues, durée, responsable) ; la Disposition retrouve les mêmes lignes | 2 | KONZEPT-RECHTE | h94 (P3) | ouvert des deux côtés | pas encore |
| AU-6.23 | Raccorder les trois calculs (`realZustand.js`, `gesamtEcht.js`, `konzeptNeuAB1221.js`) à la même vérification finale ; un besoin non saisi se vérifie, il n'est pas « nicht nötig » | 2 | SIM-KERN, KONZEPT-OPTIMUM | en cours | un même cas, trois entrées, une réponse | pas encore |

## §7 · Ce qui est préparé et qu'il faut éprouver
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-7.1 | 117 et 700 retrouvés dans dessin, bâtiments et parcours de la même version | 0 | PLAN-QUELLEN | prod | compte sur la version de contrôle | pas encore |
| AU-7.2 | Une Schicht choisie montre toute sa chaîne aux deux largeurs, rien de perdu | 1 | PLAN-DINGE | h94 | captures et compte | pas encore |
| AU-7.3 | Le poste vide : bonne identité, un remplaçant éligible, puis aucun | 2 | SIM-KERN | h94 | les trois cas dans l'app montée | pas encore |
| AU-7.4 | Optimisation : exclusions, aucun autre chantier dégradé, limite dite | 2 | KONZEPT-OPTIMUM | h94 | les trois | pas encore |
| AU-7.5 | « Wenn? » → « Übernehmen » : droits et effets après relecture de la base d'essai, aussi si le geste est délégué | 3 | UEBERNEHMEN, PS-WENN-EINS | en cours | base d'essai relue, pas un faux service | pas encore · chemin complet joué, base relue (@2d23b56d891) ; cinq défauts autour |
| AU-7.6 | Questions combinées et lundi : le chemin partagé avec « Übernehmen » | 2 | PS-WENN-EINS | en cours (P6) | un seul parcours | pas encore |
| AU-7.7 | Moteur, réglages, présentation : chaque rôle sur l'app assemblée | 5 | PLAN-ABNAHME | en cours | 15 rôles | pas encore · les 15 profils du bureau s'ouvrent sans erreur de page (@4bfcb923f78), leurs gestes restent à essayer |
| AU-7.8 | Réunir d'abord sur une version, joindre les clés et les sources, puis rejouer les parcours complets | 5 | COORD2 | en cours (h94) | SHA et liste des clés | pas encore |

## §8 · Appliquer et prouver
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-8.0 | Une carte de décision unique : incident, délai, situation sans intervention, options (gain, coût, condition), recommandation, risque restant ; heures sécurisées = 0 tant que rien n'est confirmé, gain possible à part | 3 | UEBERNEHMEN, PS-WENN-EINS | h94 en partie | l'exemple A/B/C de l'audit | pas encore |
| AU-8.1 | Préparer : identité et version de l'option, écritures, tâches, notifications, préalables, incertain ; irréversible nommé avant l'accord | 3 | UEBERNEHMEN | h94 en partie | la liste avant le « Ja » | pas encore · liste complète avant le « Ja », mais ouverte hors écran (@2d23b56d891) |
| AU-8.2 | Contrôler : relire données, droits, ressources au moment de l'accord ; changement montré, recalculé, nouvel accord | 3 | K11, UEBERNEHMEN | h94 | lit changé pendant la carte | pas encore (K10, 1440 @e2b479551c4 : 2 essais bons, 2 défauts) |
| AU-8.3 | Confirmer : une seule personne autorisée ; conversion en vrai projet à part ; refus tracé avec raison, rien exécuté | 3 | UEBERNEHMEN, KONZEPT-RECHTE | h94 en partie | un refus | pas encore |
| AU-8.4 | Exécuter dans l'ordre ; pas d'envoi « endgültig » si une condition bloquante reste ; demande de confirmation ≠ plan confirmé | 3 | UEBERNEHMEN | à éprouver | envoi avec tâche ouverte | pas encore · le plan part avec un pas ouvert (@2d23b56d891) |
| AU-8.5 | Reprendre : double clic, coupure, nouvel essai sans doublon ; étapes faites, fautive, suspendues ; reprendre le reste seulement | 3 | UEBERNEHMEN, K5 | h94 en partie | échec provoqué à l'étape 2 | pas encore (K10, 1440 @e2b479551c4 : jamais de doublon, 3 défauts) |
| AU-8.6 | « Rückgängig » : ce qui est encore réversible ; notification reçue = correctif ; respecter les changements d'après | 3 | UEBERNEHMEN | h94 en partie | annuler après un autre changement | pas encore · un pas annulé, base relue ; aucun correctif proposé après envoi (@2d23b56d891) |
| AU-8.7 | Mesurer dans le même dossier : gain simulé, tâche transmise, acceptée, couverture vérifiée, travail constaté, preuve acceptée, effet en euros | 3 | UEBERNEHMEN, K5 | h94 en partie | les sept états | pas encore |
| AU-8.8 | Droits : simulation sans écriture, paie ni lue ni changée par le jeu, parcours sensibles limités, rien vers Lexoffice ; aussi liens profonds, historique, réponses de Josan, exports, vues partagées | 3 | KONZEPT-RECHTE | h94 en partie | matrice essayée | pas encore |
| AU-8.9 | Grand écran : masquer site, noms, motifs ; consultations tracées ; la conséquence sans le motif | 3 | KONZEPT-RECHTE | en cours (P2 journal) | vue partagée | pas encore |

## §9 · Apprendre, régler, anticiper
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-9.1 | Prévision d'origine gardée ; quatre dates d'un fait (effet, déclaration, réception, vérification) ; le passé relu avec ce qu'on savait ; correction tardive visible | 4 | NICHT-GELESEN, ROUGES-SUITE | prod en partie (vier_daten) | un fait corrigé tard | **refusé** · la correction tardive est en base avec date et motif, l'écran dit « nicht gelesen » (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-9.2 | Cinq horizons : maintenant et l'heure, aujourd'hui, semaine, mois, 30 et 90 jours, avec leur lecture et leur preuve | 4 | KONZEPT-OPTIMUM | h94 en partie | les cinq | **en partie** · six vues s'ouvrent ; l'heure, aujourd'hui, la semaine et le mois manquent (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-9.3 | Prévu contre réel par chantier et motif : erreur en minutes, alertes sans suite, risques manqués, refus, délai médian, nombre de cas ; constat ≠ cause ≠ effet financier | 4 | KONZEPT-OPTIMUM, Wirtschaft | h94 en partie | un tableau avec nombre de cas | **refusé** · aucun tableau par chantier et motif trouvé (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-9.4 | « Ich will die Bestätigungen früher » → le réglage, son origine, le délai de réaction, le responsable ; trois réglages par profil, puis « Mehr » | 4 | PLAN-EINSTELLEN | h94 | sans aide, sept clics au plus | **en partie** · six clics à 1440 et 390 ; origine et responsable pas dits, bon réglage caché derrière « Mehr (163) » (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-9.5 | Avant l'accord, rejouer quatre semaines : retards signalés, alertes en plus, minutes concernées ; aucune réponse humaine promise | 4 | PLAN-REGLER, PLAN-EINSTELLEN | h94 | un délai essayé | **en partie** · rejeu juste sur cas inventés ; les cas écrits par l'app n'y entrent pas (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-9.6 | Objectifs par condition, profil, Ablauf ; délais par entreprise, projet ou client, profil ; distribution, titulaire, suppléance, limites, escalade ; portée client à compléter | 4 | PLAN-REGLER | h94 | chaque réglage ouvert | **en partie** · profil, gare, Ablauf, suppléance vus ; portée client pas à l'écran (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-9.7 | Objectif automatique seulement si mesure récente et action utile ; délai entre geste et mesure ; pas de relances répétées ; adaptation après quatre semaines tenues ; cause en cas d'échec | 4 | PLAN-REGLER, PLAN-MOTOR | h94 en partie | les quatre règles vues | **en partie** · une règle vue sur quatre (sans mesure, pas d'objectif) ; les autres pas jouées (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-9.8 | Niveaux 1 à 5 : une phrase simple chacun, exemples, délai d'opposition, limites, dernière erreur, corrections, arrêt ; monter = décision | 4 | PLAN-EINSTELLEN, K7 | h94 | les cinq phrases | **en partie** · cinq phrases vues ; exemples et arrêt absents à cet endroit (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |
| AU-9.9 | Assistants reliés là où ils aident (planification, contrôle des justificatifs) ; sept organes avec entrées et sorties ; légende « actif » ou « raccordement incomplet » | 4 | PLAN-MOTOR | h94 en partie | les sept | **vu à 1440** · sept organes, assistants, raccordements ; 390 pas joué (@50f7da4be46 + dc9ba795ab5, PREUVES-ABNAHME, lot 4) |

## §10 · Lundi 05:40 à 05:52, de bout en bout
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-10.1–10.6 | Les six étapes de l'audit, avec leurs motifs d'échec (une seule perte de 7,5 h ; case inconnue ≠ « kein Ersatz » ; une tâche ne rend pas vert ; écran en retard dit son retard ; vert jamais à heure fixe ; la simulation d'origine n'est pas écrasée) | 5 | LUECKEN-A écrit le banc, PLAN-ABNAHME juge | neuf | banc automatique dans l'app montée, base d'essai | pas encore |
| AU-10.C1 | Le candidat refuse à 05:47 → l'option expire, recalcul, repli | 5 | LUECKEN-A | neuf | id. | pas encore |
| AU-10.C2 | Véhicule pris entre aperçu et accord → conflit dit, nouvel accord | 5 | LUECKEN-A | neuf | id. | pas encore |
| AU-10.C3 | L'étape 2 échoue → partiel, reprise unique du reste, aucun second envoi | 5 | LUECKEN-A | neuf | id. | pas encore |
| AU-10.C4 | Lit occupé, venue la veille seulement → conditionnelle ou impossible | 5 | PS-INNEN-W2 | neuf | id. | pas encore |
| AU-10.C5 | Trois absences, une panne, un cinquième chantier → comparaison globale, gain net par site | 5 | PS-INNEN-W2 | neuf | id. | pas encore |
| AU-10.C6 | Une radio pour deux postes → quantité insuffisante, transfert si possible | 5 | PS-INNEN-W2 | neuf | id. | pas encore |
| AU-10.C7 | Pièce qui expire en pleine mission, trajet sur minuit → tout l'intervalle, bon jour | 5 | PS-INNEN-W2 | neuf | id. | pas encore |
| AU-10.C8 | LN refusé puis bonne pièce jointe deux fois → une correction, même dossier | 5 | LUECKEN-A | neuf | id. | pas encore |
| AU-10.C9 | Droit perdu avant l'accord → refus propre, rien écrit | 5 | LUECKEN-A | neuf | id. | pas encore |
| AU-10.C10 | Source indisponible puis correction tardive → état incomplet daté, deux versions | 5 | NICHT-GELESEN | neuf | id. | pas encore |
| AU-10.C11 | Titulaire parti, suppléant, retour → un seul changement de porteur | 5 | K5 | neuf | id. | pas encore |
| AU-10.C12 | Rejouer R04 et R07 avec leurs données anonymes | 5 | PLAN-REGLER | h94 (corrigés) | id. | pas encore |

## §11 · Téléphone, vitesse, preuves
| N° | Ce que l'audit demande | Lot | Fenêtre | État | Preuve | Verdict ABNAHME |
|---|---|---|---|---|---|---|
| AU-11.1 | Ordinateur : détail à droite, la ville reste. Téléphone : lieu cadré, chemin vertical, fiche repliable, action principale au pouce ; navigation et assistant ne couvrent rien | 1 | PLAN-DESIGN, PS-INTERIEURS-3 | h94 en partie | 390 et 1440 | pas encore |
| AU-11.2 | Recherche, retour au dernier lieu, recentrage, clavier, focus visible, lecteur d'écran, mouvement réduit ; texte et forme confirment la couleur ; aussi 320, 768 et texte à 200 %, clair et sombre | 1 | CSS-RESSOURCEN | h94 en partie | grille complète | pas encore |
| AU-11.3 | D'abord le résumé fiable, la carte et les incidents du rôle ; le reste après ; lectures partagées ; ne redessiner que ce qui change ; heure de lecture ; reprise après coupure | 1 | VITESSE, VITESSE-SERVEUR | en cours | trace d'ouverture | pas encore |
| AU-11.4 | Moins de 3 s, au 95e centile sur 30 ouvertures par configuration ; premier chargement et retour à part ; lecture complète et calcul d'options publiés à part | 5 | VITESSE | en cours (3,2 s à 390) | tableau des 30 mesures | pas encore |
| AU-11.5 | Pour chaque contrôle, la fiche de preuve complète (point 4 en tête) | 5 | PLAN-ABNAHME | en cours | les fiches | pas encore |
| AU-11.6 | Un exercice sur un chantier test, puis observation, puis validation humaine ; bloquer si double affectation, incohérence, fuite de droits, écriture en simulation, envoi répété, couverture fictive | 5 | COORD2, avec le Chef | après la recette | décision du Chef | pas encore |
| AU-11.7 | Critère final : retrouver un problème, simuler, faire valider, vérifier les conséquences partout, expliquer le lendemain ce qui a été gagné | 5 | PLAN-ABNAHME | après la recette | un film complet | pas encore |

## Annexe · Les 161 critères
Ils restent dans `ABNAHME-PLAN-1222.md` et `ABNAHME-V1-V2-1222.md`, avec le lot donné par l'audit (lot 0 : 17 critères ; lot 1 : 59 ; lot 2 : 37 ; lot 3 : 12 ; lot 4 : 26 ; lot 5 : 10 ; ensemble 161, chacun une fois). ABNAHME y écrit le verdict ; un point AU fermé nomme les critères qu'il ferme.
