# Josan — Les sept dimensions, concept concret (version 2, adaptée à l'app)

Date : 30 septembre 2026. Version 2 : la version 1 (une autre fenêtre, le même soir) est adaptée à l'app telle qu'elle est (tête v2-socle 587003e9) et améliorée : chaque scène nomme ce qui existe déjà dans le code, ce qui est à construire, la mission qui le porte, la donnée qui manque encore et le critère qui dira que c'est fait. Les noms de lieux et de personnes sont inventés (« Musterstadt », « … Muster », « … Beispiel ») : aucun chantier ni aucune personne réels, jamais, dans un concept.

**Chaque événement dans Josan ouvre un dossier de décision qui rassemble ses conséquences dans les autres modules, propose des solutions et permet de suivre leur résolution.** Une absence concerne le Wochenplan, mais aussi la confirmation, l'Unterkunft, la Fahrgemeinschaft et les documents. Un LN incomplet concerne la Sakra, le LN-Manager et éventuellement la facturation.

Le dossier de décision existe déjà sous une forme : la file unique de décision (`src/lib/entscheidungen.js`, seize règles, lue par le radar, le Morgen-Digest et les compas de la koordination). Ce concept la fait porter les conséquences croisées, les solutions et la résolution ; il ne crée pas une seconde file.

## 1. Zwilling : avant d'accepter un Auftrag, Josan montre le plan réalisable et ses conséquences

La Geschäftsführung reçoit une demande pour **Musterstadt, Auftrag A-MUSTER-42, cinq vacations de nuit en KW 42**, avec, par vacation : une personne en **150 SA**, deux en **100 SI**, une en **325 BÜP**, et le matériel défini dans l'Auftrag (les codes sont ceux du catalogue de la maison, `src/lib/funktionen.js`, treize fonctions).

Dans la fiche du projet (module Projekte : `state:projekte`, prix par code de fonction et par client, `preisVon`), elle clique sur **« Machbarkeit prüfen »**.

Josan prépare une simulation à partir du Wochenplan (`weekEinsaetze`), des fonctions confirmées et des pièces des personnes (`qualifikationFuer`, régime de blocage des types de documents), des absences et disponibilités (`state:antraege`, `state:verf` : le module Abwesenheit tient déjà les périodes de disponibilité), du matériel (module Material, une seule source), des logements (Unterkunft-Entscheidung) et des données économiques (Wirtschaft, prix du projet).

| Point examiné | Résultat du scénario | Ce qui le calcule |
|---|---|---|
| SA | Couverture possible sur les cinq nuits avec deux personnes | `kandidatenBefund` par nuit et fonction |
| SI | Couverture possible, une disponibilité à confirmer | `kandidatenBefund` + `state:verf` |
| BÜP | Mardi et mercredi non couverts | idem, avec `SCHEIN_GEWICHT` (pièce échue = exclu) |
| Matériel | Un équipement attendu est déjà affecté ailleurs | Material : bewegungen et bedarf par Schicht |
| Unterkunft | Une offre existe ; réservation non confirmée | `entscheidung.js` (formule, source, urgence) |
| Wirtschaft | Comparatif possible avec les coûts renseignés | le simulateur de `wirtschaft.js` |

Sous les deux nuits sans BÜP, l'app propose des solutions précises : **Option A** déplacer une personne depuis un autre chantier (et montre la vacation découverte là-bas) ; **Option B** demander une prestation externe pour les deux nuits (prix absent : la maison n'a pas de tarif de prestation externe, c'est une donnée à saisir, jamais devinée) ; **Option C** proposer au client une couverture limitée aux trois nuits réalisables.

Le changement de chantier se simule **avec son effet sur le chantier d'origine** : Josan ne présente pas une solution qui déplace simplement le problème hors de l'écran.

La Wirtschaft compare ensuite les options de déplacement et de logement (chiffres fictifs) :

| Hypothèses renseignées | Trajets quotidiens | Unterkunft |
|---|---:|---:|
| Recette prévisionnelle | 10 500 € | 10 500 € |
| Personnel, matériel et autres coûts hors mobilité | 6 800 € | 6 800 € |
| Déplacements | 1 800 € | 450 € |
| Hébergement pour les dates nécessaires | 0 € | 1 000 € |
| Résultat prévisionnel | **1 900 €** | **2 250 €** |

L'offre Unterkunft doit encore être confirmée. Le coût de prestation externe reste absent du calcul tant qu'il n'est pas renseigné. La Geschäftsführung peut **enregistrer une variante**, demander les informations manquantes ou accepter l'Auftrag sous conditions explicites. Le plan réel ne change qu'après la décision autorisée (la porte `planung.writeWeek`, gardée).

**Ce qui existe** : le simulateur de la Wirtschaft (E1, scénarios purs, formule et refus nommé), l'Unterkunft-Entscheidung (F2 et clause 269), les candidats par fonction et par jour (`planungsAssistent.js`), les prix par projet, le matériel par Schicht. **À construire** : la simulation d'un Auftrag entier (une fonction pure `machbarkeit({ projekt, wochen, sd, verf, material, unterkuenfte })` qui rend les six lignes ci-dessus avec leurs hypothèses, sans rien écrire), la variante enregistrée (une décision tracée), l'écran dans la fiche du projet. **Mission** : Smart vague 4 (jumeau), après le socle. **Critère** : sur un monde inventé de cinq nuits, la simulation nomme les deux nuits sans BÜP, la vacation découverte de l'option A, l'absence de prix de l'option B, et n'écrit rien dans `state:weeks`.

## 2. Vorschau : une pièce qui expire produit une proposition sur les vacations qu'elle affecte

Nous sommes le **30 septembre**. Une pièce obligatoire d'Adel Muster expire le **11 octobre** (le type de document porte `ablaufAm`, le Datencenter transporte `gueltigBis`). Adel est déjà prévu comme SA sur cinq vacations entre le 12 et le 16 octobre.

Dans Verwaltung on voit l'échéance ; avec la Vorschau, Josan en montre immédiatement la conséquence :

> **Adel Muster — pièce valable jusqu'au 11.10.** Cinq vacations SA en KW 42 sont concernées. Le renouvellement n'est pas documenté. Responsable : Verwaltung. L'Einsatzleiter doit préparer une solution de remplacement si le renouvellement ne couvre pas ces dates.

Actions proposées : **« Examiner le renouvellement » · « Chercher des remplaçants pour ces cinq vacations » · « Ouvrir les affectations concernées »**. Dans le Wochenplan, ces mêmes vacations portent le même dossier de décision (une règle de `entscheidungen.js` avec ses sources ; aujourd'hui la règle `ma_nicht_planbar` ne regarde que le jour même : la Vorschau la projette à trente jours) ; le Teamleiter et la Geschäftsführung voient sa progression, sans recevoir trois tâches différentes.

La Bedarfsprognose pousse ce raisonnement à l'échelle de la maison (chiffres fictifs) :

| KW 42 — vacations par fonction | Besoin confirmé | Capacité mobilisable | Déficit |
|---|---:|---:|---:|
| 150 SA | 12 | 10 | 2 |
| 325 BÜP | 18 | 12 | 6 |

Le besoin vient des Schichten planifiées et des projets datés (`gehoertZuProjekt`) ; la capacité tient compte des dates des pièces, des absences et disponibilités, des autres affectations. Posséder six BÜP dans les Stammdaten ne signifie pas disposer de six BÜP chaque nuit. Si la prochaine formation enregistrée se termine le 23 octobre, Josan écrit : « Cette formation peut améliorer la capacité à partir du 23.10. Elle ne couvre pas le déficit de KW 42. Pour cette semaine, examiner des personnes déjà qualifiées ou une prestation externe. » L'app sépare la solution pour le chantier proche et la décision de recrutement ou de formation pour les mois suivants.

**Ce qui existe** : les échéances des pièces et des Unterweisungen, le radar « nicht planbar » du jour, `qualifikationFuer` par date. **À construire** : la projection à horizon (une règle « pièce échue avant une affectation future », source = Datencenter et plan), la Bedarfsprognose pure (besoin par fonction et semaine contre capacité qualifiée à la date), l'écran Vorschau par profil. **Donnée qui manque** : la date de fin des formations planifiées (aujourd'hui une formation n'est qu'un document reçu ; la formation planifiée est à saisir). **Mission** : Smart vague 2. **Critère** : sur un monde inventé, la pièce du 11.10 produit UN dossier qui nomme les cinq vacations, et la Bedarfsprognose donne 2 et 6 avec le détail des personnes exclues et pourquoi.

## 3. Josan-Assistent : une question ouvre une réponse calculée et le geste correspondant

L'Einsatzleiter écrit : « Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die SA machen? »

Josan répond avec les candidats et les raisons (c'est `kandidatenBefund` de `planungsAssistent.js`, qui existe, rendu par une question) :

| Personne | Situation examinée | Suite proposée |
|---|---|---|
| Adel Muster | Fonction et pièces compatibles ; disponibilité déclarée ; aucun conflit | Examiner le remplacement |
| Stefan Beispiel | Vacation précédente terminant à 15 h ; sept heures avant Musterstadt | L'avertissement de repos (`arbzgMap`, moins de 11 h) et la règle |
| Ion Muster | Pièce obligatoire échue à la date demandée | Ouvrir le manque documentaire |
| Malik Beispiel | Fonction compatible ; disponibilité non renseignée | Demander sa disponibilité (`state:verf`) |

L'assistant ajoute : « Adel Muster est le candidat proposé avec les données actuellement disponibles. Son trajet est estimé ; il reste à vérifier. Son affectation devra être confirmée selon le parcours habituel (Bestätigung). » Boutons : **« Voir pourquoi » · « Préparer le remplacement » · « Demander à Malik »**.

Côté LN-Manager : « Prépare les LN de Musterbahn pour la KW 40. » Josan examine les dossiers dont la période de prestation chevauche cette semaine (`lnwPerioden`, le LN-Dossier de E3) : « Trois dossiers concernés : un accepté, un retour à contrôler, un brouillon incomplet. Pour le brouillon, les heures réelles du mercredi restent à confirmer (Zeitbefund). » Il ouvre les dossiers existants et prépare ce qui peut l'être ; **il ne crée pas un deuxième LN parce que le premier traverse deux KW** (clause 237).

Sur le téléphone, la Sakra demande dans sa langue : « Qu'est-ce qui manque pour terminer ma vacation ? » La réponse porte sur sa Schicht et ses droits (la Sakra-Mappe sait déjà ce qu'elle n'a pas mesuré) : pièce attendue, signature à recueillir, retour à déposer, contact à appeler ; elle n'expose ni les coûts salariaux ni les informations privées des collègues.

**Ce qui existe** : les candidats et leur « Warum », les avertissements ArbZG, les périodes de LN, la Mappe. **À construire** : le Faktenraum (une couche de questions → fonctions pures, avec les droits du profil), la formulation déterministe dans les six langues, puis, sur décision de Wilfrid quant à la frontière des données, un modèle de langage pour comprendre la question et formuler ; la voix. **Mission** : Smart vague 5. **Critère** : les quatre questions ci-dessus reçoivent, sur un monde inventé, la même réponse que les écrans, avec les mêmes refus, et aucun fait qui ne vienne d'une fonction de la maison.

## 4. Erfahrungsgedächtnis : les corrections de LN deviennent une prévention sur le prochain chantier

Sur les six derniers dossiers d'un client, quatre ont nécessité une correction pour une signature client manquante (le Verlauf et le LN-Dossier portent ces faits : `korrekturAnfordern`, retours, motifs).

Lors de la préparation du prochain LN pour ce client, Josan affiche : « Sur les six derniers dossiers comparables, quatre retours concernaient la signature client. Le modèle applicable exige cette signature. Proposition : prévoir sa collecte avant le départ de la personne responsable. » Le LN-Manager consulte les quatre retours et leurs motifs. Le Teamleiter écrit une leçon : « Pour ces vacations, identifier avant le démarrage qui peut signer et à quel moment. Le contact de nuit n'est pas toujours le signataire attendu. » Lors du prochain chantier comparable, cette leçon réapparaît **dans la préparation**, avec une action : **« Confirmer le contact pour la signature »** (un contact du Zusatz du Kasten, catégorie existante).

La mémoire sert aussi à l'Unterkunft (« Lors du précédent séjour, l'arrivée après 22 h n'était pas possible ») et au matériel (« Le dernier chantier comparable a nécessité un deuxième GSM-R »). Chaque suggestion ouvre son expérience source. Le droit, les qualifications exigées et les conditions financières restent issus des règles écrites.

**Ce qui existe** : le Verlauf universel (qui, quand, avant, après, motif, pièces), les motifs de refus des LN, les Mängel de la Kontrolle, les Ereignisse du Baustellen-Postfach, les Bewertungen. **À construire** : les « leçons » (un objet : texte, auteur, portée = client, type de chantier, fonction, matériel ; relu à la préparation), les statistiques par client et par type avec leur périmètre, la relecture automatique à la préparation d'un chantier semblable. **Mission** : Smart vague 6 ; les leçons peuvent naître dès la vague 1 comme simple registre. **Critère** : une leçon écrite sur un client inventé réapparaît à la préparation du chantier suivant de ce client, avec son action, et disparaît quand la condition est remplie.

## 5. Kompass : chaque rôle reçoit la partie du travail qu'il peut résoudre

Pour la même vacation de Musterstadt, ce que chacun voit :

| Rôle | Contenu concret de son compas | Où il vit déjà |
|---|---|---|
| **Sakra** | Vacation 22–06 ; contacts ; consigne modifiée depuis sa dernière consultation ; Einweisung attendue ; matériel à vérifier ; LN à compléter | Sakra-Mappe (neuf sections, plus « Dokumente » avec M1) |
| **Einsatzleiter** | Remplacement en préparation ; confirmation d'Adel attendue ; conséquence sur son trajet | Wochenplan, cloche, file de décision |
| **Materialverwaltung** | Équipement attendu pour cette Schicht, disponibilité et personne chargée de sa remise | Material (bedarf par Schicht, F1) |
| **Unterkunft** | Changement d'occupant à examiner, dates et réservation | Unterkunft-Entscheidung (F2, 269) |
| **Fahrgemeinschaft** | Place et point de rendez-vous à réexaminer après le remplacement | module Fahrgemeinschaft |
| **LN-Manager** | Brouillon affecté par le changement de personne ; retour et signatures attendus | LN-Dossier, Postfach (L3) |
| **Lohn** | Écart d'heures réel à examiner, avec ses justificatifs | Zeiterfassung, réajustement (E4) |
| **Geschäftsführung** | Arbitrages ou exceptions qui nécessitent son droit de décision | Zahlen-Cockpit, file de décision |

À 21 h 35, la Sakra ouvre sa Mappe. En haut : « **Deux points restent ouverts avant la vacation :** preuve d'Einweisung attendue ; remise du GSM-R non confirmée. » Elle clique sur le matériel et indique **« Nicht erhalten »** (aujourd'hui la Mappe montre le matériel attendu et « bei mir » ; le geste « nicht erhalten » est à ajouter, il écrit par la porte du Material). Le responsable matériel reçoit une tâche contenant la Schicht, le lieu, l'équipement et la personne ; si l'équipement appartient à une Fremdfirma selon les données du chantier (la propriété de la mesure, `eigentum` du Zusatz), la tâche le dit : l'app ne suppose pas que Josan doit le fournir. Lorsque la remise est enregistrée, la Sakra voit la mise à jour : le même dossier suit le manque et sa résolution dans les deux compas.

**Ce qui existe** : la Mappe, la file par profil, les portes de chaque domaine. **À construire** : le compas comme VUE filtrée de la file dans chaque écran d'accueil (pas d'écran neuf), les gestes de terrain qui créent une tâche chez le bon rôle (« nicht erhalten », « Angaben stimmen nicht »), la continuité d'identité d'un dossier à travers les écrans. **Mission** : Smart vague 2 (compas), M1 et L4 pour les gestes du LN. **Critère** : un « nicht erhalten » posé par la Sakra apparaît chez la Materialverwaltung avec Schicht, lieu, équipement, personne et propriétaire, et se ferme quand la remise est enregistrée.

## 6. Handlungsketten : remplacer une personne sans oublier les cinq conséquences autour

Karim Muster signale son absence pour la nuit du 2 octobre à Musterstadt (un Antrag du module Abwesenheit). L'Einsatzleiter ouvre **« Ersatz vorbereiten »**. Après sélection d'Adel Muster, l'app présente la chaîne :

| Étape | Geste préparé | Porte existante | Validation |
|---|---|---|---|
| 1 | Remplacer Karim par Adel dans la vacation | `planung.writeWeek` (gardée, CAS) | Décision de l'Einsatzleiter |
| 2 | Présenter la nouvelle vacation à Adel | Bestätigung (`bestaetigung.antwort`, cloche) | Confirmation d'Adel |
| 3 | Préparer les informations aux personnes concernées | notifications, WhatsApp (`teilen`) | Envoi selon canal et droits |
| 4 | Réexaminer Einweisung et brouillons documentaires | `nachfuehren` (Checkliste), LN vorbereitet → version neuve | Nouvelle version si nécessaire ; signatures conservées |
| 5 | Réexaminer logement et Fahrgemeinschaft | Zuordnungen Unterkunft, Fahrgemeinschaft | Traitement par les responsables |
| 6 | Préparer une information client si une règle l'exige | `versenden` du document | Validation du profil habilité |

Le bouton **« Valider le remplacement et lancer la chaîne »** autorise les gestes de l'Einsatzleiter ; les autres deviennent des étapes assignées avec leur contexte. La confirmation de Karim ne passe pas à Adel ; les signatures existantes ne se récupèrent pas sur un document modifié ; l'absence ne supprime aucun droit de paie. Si une étape échoue, l'écran reste précis : « **Planning modifié. Confirmation d'Adel attendue. Nachricht non envoyée. Unterkunft à examiner.** » L'Einsatzleiter reprend l'envoi sans recréer le remplacement (idempotence par identifiant de chaîne). Le dossier se termine quand les conditions annoncées sont réellement satisfaites ; un remplaçant inscrit au plan mais non confirmé reste visible comme tel. Même logique pour une fin de chantier : retours LN, matériel rendu, logement terminé, pièces manquantes, clôture.

**Ce qui existe** : toutes les portes de la chaîne, une par une. **À construire** : l'objet chaîne (étapes, préconditions relues, résultats par étape, reprise, réversibilité là où la porte le permet), son écran de prévisualisation, la règle « une seule confirmation par profil et par périmètre ». **Mission** : Smart vague 3. **Critère** : sur un monde inventé, la chaîne « absence » rejouée deux fois produit un seul remplacement, une seule confirmation demandée, un seul message, et son écran distingue les étapes terminées, échouées, bloquées.

## 7. Compliance-Radar : préparer un audit avec les preuves et les trous du dossier

Le Teamleiter lance **« Audit-Probe — A-MUSTER-42 — période choisie »**. Josan construit un examen documentaire :

| Point examiné | Résultat dans cet exemple | Source dans l'app |
|---|---|---|
| Prestations réalisées | Cinq Schichten constatées | Zeitbefund (constat), plan |
| Couverture LN | Quatre couvertes par des versions acceptées ; une ouverte | Postfach (L3, lecture « Deckung ») |
| Qualifications à la date des prestations | Une pièce reçue tard : situation à l'affectation à examiner | Datencenter, `qualifikationFuer` à la date |
| Einweisung | Une preuve non rattachée | Zusatz de la Schicht, Datencenter (Zeiger) |
| Baustellenkontrolle | Un Mangel ouvert ; correction déclarée, efficacité non vérifiée | Kontrolle, registre des non-conformités (concept DB, R13) |
| Historique | Décisions et versions disponibles pour les objets lus | Verlauf |

En cliquant sur « une Schicht reste ouverte », il arrive dans le LN ; sur le Mangel, dans le constat et sa mesure corrective. Il demande **« Nachweis-Paket vorbereiten »** (concept DB, R16) : les pièces disponibles, leurs versions et un bordereau des manques ; jamais un dossier déclaré complet parce que l'export a réussi. Pour la déclaration DB (13.10), la Geschäftsführung reçoit une proposition de texte appuyée sur ces preuves ; les processus encore prévus restent présentés comme travaux en cours.

La boucle fermée vérifie des résultats observables : Adel a-t-il confirmé ? la prestation a-t-elle été constatée ? la pièce renouvelée reçue et vérifiée avant les affectations ? le LN corrigé accepté ? l'efficacité de la mesure contrôlée ? L'app mesure un délai de résolution ou une récidive ; elle garde séparée l'hypothèse qu'une proposition aurait évité un problème.

**Ce qui existe** : la Kontrolle et ses Mängel, la complétude des documents, le Verlauf, la Wirtschaft (efficacité avant/après des Befunde). **À construire** : le registre des non-conformités (R13), l'Audit-Probe (une lecture pure sur un chantier et une période), le Nachweis-Paket (R16), la mesure de la boucle fermée. **Mission** : concept DB phases G et H, Smart vague 6. **Critère** : sur un chantier inventé, l'Audit-Probe nomme la Schicht sans LN, la pièce reçue tard et le Mangel non vérifié, et le Nachweis-Paket liste exactement ces trois manques.

## Les trois premiers parcours à construire, et qui les porte

| Parcours | Résultat attendu pour l'usager | Ce qui existe déjà | Mission |
|---|---|---|---|
| **Absence → remplacement → confirmation → logement et trajet → documents** | L'Einsatzleiter voit tout ce qui reste à terminer autour du remplacement | Les six portes ; la file de décision | Smart vague 3 (chaîne), après la vague 1 (socle) |
| **Pièce arrivant à échéance → vacations affectées → renouvellement ou remplacement** | Verwaltung et Planung interviennent avant la première vacation concernée | Échéances, `qualifikationFuer`, radar du jour | Smart vague 2 (Vorschau) |
| **Prestation réalisée → LN attendu → retour → correction → acceptation** | Le LN-Manager sait exactement ce qui empêche de terminer le dossier | L2 fusionné ; L3, L4, M1 en cours | En cours ce soir |

Chacun de ces parcours fait travailler plusieurs dimensions. Leur achèvement se vérifie dans l'app : une vacation confirmée, une qualification valable pour les dates prévues, un dossier accepté avec ses preuves et sa trace ; et il se mesure : propositions faites, acceptées, refusées avec motif, manques évités, sans jamais prétendre une causalité non mesurée.

## Les garde-fous qui valent pour les sept scènes

Rien n'est inventé (un prix absent reste absent, une disponibilité non renseignée se demande) ; l'humain décide (chaque geste passe par sa porte, gardée et tracée) ; aucune décision automatisée sur une personne ; les données personnelles restent dans la maison (le formulateur externe, s'il vient, ne voit que des faits nécessaires) ; chaque proposition dit son « Warum » et sa source ; les scènes ci-dessus sont fictives et le restent dans les bancs (noms inventés, mondes inventés).
