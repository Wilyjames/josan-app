# JOSAN-COCKPIT - Stepplan chronologique

**Production :** [josan-cockpit.de](https://josan-cockpit.de/)

## Accès et dossiers Mitarbeiter

À compléter avant la première disposition du personnel.

### 01. Attribuer les accès et les responsabilités

**Responsable :** Administrator + Geschäftsführung  
**Où :** Comptes Disposition / Mein Konto / Stammdaten > Schreibrechte  
**Prérequis :** Au démarrage

- Désigner le responsable de chaque Abteilung et attribuer à son compte de production le rôle correspondant. Garder les comptes Mitarbeiter distincts des accès Disposition.
- Chaque responsable renseigne son identité dans **Mein Konto** et vérifie qu’il accède à son module avec les droits nécessaires.
- Contrôler la matrice **Schreibrechte** et la règle **Nachweise - Sperrregel** avec la direction. Conserver les restrictions décidées pour les documents manquants ou expirés.

**Automatique :** Les droits du profil déterminent les modules visibles et les actions autorisées.

**Résultat pour la suite :** Chaque Abteilung peut entretenir ses données ; les étapes 02 à 11 peuvent être réparties entre leurs responsables.

---

### 02. Compléter les identités et les adresses de départ

**Responsable :** Verwaltung + chaque Mitarbeiter  
**Où :** Mitarbeiter > Stammdaten / Profil > Startpunkt / Adresse  
**Prérequis :** Après 01

- Reprendre la liste existante : corriger les fiches incomplètes sans recréer les mêmes personnes. Vérifier **nom, e-mail, téléphone, date de naissance, langue et Urlaub/J.**
- Renseigner **Startpunkt** avec l’adresse habituelle complète : rue, numéro, code postal et ville. Utiliser la vérification d’adresse lorsqu’elle est proposée.
- Associer l’accès Mitarbeiter à la bonne fiche et effectuer l’invitation si nécessaire. Chaque salarié vérifie ses coordonnées et renseigne son **contact d’urgence : nom et téléphone**.

**Automatique :** L’identité et le Startpunkt sont réutilisés par le planning, Unterkunft et Fahrgemeinschaft.

**Résultat pour la suite :** Personnes identifiables et points de départ exploitables pour 03, 05, 06, 08 et 13.

---

### 03. Rendre les dossiers professionnels exploitables

**Responsable :** Verwaltung  
**Où :** Dokumente und Scheine / Medizinisch  
**Prérequis :** Après 02, avant l’affectation à une fonction

- Attribuer les **fonctions et qualifications** réellement détenues. Vérifier les types de documents : catégorie, caractère obligatoire et délais d’alerte.
- Pour chaque justificatif requis, sélectionner le salarié et le type ; saisir **date d’émission, date de validité, note utile et fichier lisible**. Laisser l’expiration vide uniquement pour une pièce réellement sans limite.
- Compléter les justificatifs médicaux applicables dans **Medizinisch**, puis effectuer le contrôle documentaire. Traiter les pièces manquantes, refusées ou expirées signalées.

**Automatique :** Le planning vérifie l’aptitude documentaire à la date de la Schicht ; certaines anomalies bloquent aussi la Lohn-Freigabe.

**Résultat pour la suite :** L’Einsatzleitung peut sélectionner des personnes admissibles pour la fonction et la date prévues.

---

## PSA, disponibilités et conditions

La configuration PSA par fonction précède le planning. Les dossiers existants restent la source commune.

### 04. Remplir PSA & Sicherheit je Funktion

**Responsable :** Verwaltung ; contenu validé avec l’Einsatzleitung  
**Où :** Mitarbeiter > Stammdaten > PSA & SICHERHEIT JE FUNKTION  
**Prérequis :** Après 03 ; avant les affectations de personnel en 13

- Pour **chaque fonction affichée**, renseigner à gauche la liste complète des **vêtements, équipements et protections à préparer**, avec **un élément par ligne**.
- À droite, renseigner les **consignes de sécurité propres à la fonction**, avec **une consigne par ligne**. Faire valider ce contenu par le responsable compétent avant utilisation.
- Une liste personnalisée **remplace** la liste standard de la colonne concernée : conserver dans la saisie tous les éléments qui restent nécessaires. Un champ vide réutilise la liste standard ; il ne signifie pas « aucune exigence ».
- Quitter chaque champ pour enregistrer. Dès que le planning existe, vérifier la liste dans une Schicht correspondante. Ces consignes sont distinctes du stock **PSA & Kleidung** et des justificatifs de qualification.

**Automatique :** Les listes sont reprises selon la fonction dans le planning du salarié, la carte de prochaine Schicht et le rappel calendrier. Elles n’attestent pas une remise d’équipement.

**Résultat pour la suite :** Exigences par fonction renseignées ; le salarié sait quoi préparer et les services peuvent vérifier la disponibilité des équipements.

---

### 05. Enregistrer les indisponibilités connues

**Responsable :** Verwaltung + Einsatzleitung + Mitarbeiter  
**Où :** Urlaub-Verwaltung / Abwesenheiten / Schulungen / Profil  
**Prérequis :** Après 02

- Verwaltung : vérifier les **droits et soldes de congés**, puis enregistrer les périodes déjà approuvées et les absences connues, avec les justificatifs requis.
- Pour une formation : renseigner **thème, participants, début, fin, coût, chantier si applicable et état du paiement**. Vérifier la sélection des participants : une sélection vide peut concerner tous les salariés.
- Mitarbeiter : renseigner les disponibilités proposées dans le profil et déposer les demandes de congé, maladie ou échange dans le circuit prévu. Le responsable habilité traite la demande ; une disponibilité ne vaut pas autorisation de congé.

**Automatique :** Les absences et formations enregistrées alimentent les contrôles de disponibilité du planning.

**Résultat pour la suite :** Le personnel peut être disposé en 13 sans ignorer une indisponibilité déjà connue.

---

### 06. Compléter les conditions individuelles

**Responsable :** Lohnbuchhaltung  
**Où :** Stundenlöhne / Lohn > Konditionen  
**Prérequis :** Après 02

- Pour chaque salarié, vérifier **type de contrat, Steuerklasse, Grundlohn** et volume d’heures contractuel applicable.
- Renseigner les taux par fonction et les majorations individuelles convenues. Un **taux par fonction rempli est un taux final**, pas un supplément à ajouter au Grundlohn.
- Lorsqu’un taux par fonction reste vide, contrôler le taux résultant du salaire de base et des suppléments configurés. Corriger les fonctions sans taux avant leur utilisation.

**Automatique :** Le moteur réutilise ces conditions pour les heures éligibles et le calcul des coûts de personnel.

**Résultat pour la suite :** Les taux nécessaires au planning et à la paie existent ; aucune fonction utilisée n’est laissée sans valorisation.

---

## Règles de paie, véhicules et stock

07, 08 et 09 peuvent être préparés en parallèle par leurs responsables, avec les prérequis indiqués.

### 07. Régler les règles de calcul et les soldes initiaux

**Responsable :** Lohnbuchhaltung ; réglages communs avec la Geschäftsführung  
**Où :** Konditionen / Stammdaten > Parameter / Nachweis  
**Prérequis :** Après 06

- Vérifier les règles convenues de **pauses, NZ/SZ/FZ, heures supplémentaires et AZK**, les absences rémunérées et le traitement des **Ausfall bezahlt**.
- Contrôler le réglage **nur bestätigte Stunden**, l’arrondi, les heures hebdomadaires de référence et les paramètres **VMA : mode, montant, seuil et date d’effet**.
- Au premier mois repris, renseigner le **solde AZK du mois précédent** à partir du solde réel. Maintenir séparés les circuits chantier et Büro ; ne pas ressaisir chaque mois un solde déjà reporté.

**Automatique :** Les heures, suppléments et reports sont calculés à partir des règles enregistrées ; les conditions ne sont pas à ressaisir sur chaque Schicht.

**Résultat pour la suite :** La base de calcul est prête pour le contrôle de la paie en 34 et 35.

---

### 08. Entretenir le Fuhrpark et les permis

**Responsable :** Fuhrpark  
**Où :** Fahrzeugliste / Führerscheine / Zuordnung / Versicherungen  
**Prérequis :** Après 02 pour les conducteurs

- Contrôler les véhicules existants : **immatriculation, désignation, type, consommation propre si connue, TÜV bis, statut, ADAC et coordonnées du contrat** si applicable.
- Pour chaque conducteur, renseigner **numéro de permis, classe et validité** ; indiquer la disponibilité d’un véhicule privé lorsqu’elle est réelle.
- Actualiser le conducteur habituel et les affectations par période : **personne, véhicule, début, fin**. Compléter l’assurance : numéro, période, contribution et statut. Enregistrer les indisponibilités et échéances d’entretien.

**Automatique :** Le planning et Fahrgemeinschaft lisent les véhicules, les affectations et les permis ; les restrictions sont vérifiées pour le jour du trajet.

**Résultat pour la suite :** Véhicules et conducteurs fiables pour 13 et 17 ; aucune disponibilité fictive.

---

### 09. Fiabiliser le Lagerbestand et les articles QR

**Responsable :** Materialwirtschaft ; Verwaltung pour PSA & Kleidung  
**Où :** Material > Bestand & Radar / Material QR / PSA & Kleidung  
**Prérequis :** Après 01

- Comparer le stock conservé à l’inventaire physique. Compléter chaque article : **Bezeichnung, catégorie, groupe, unité, quantité totale, minimum, valeur unitaire, emplacement et Lager chantier/Büro**.
- Corriger les quantités et identifier le matériel défectueux. Configurer les unités avec QR individuel lorsque nécessaire ; contrôler le nombre d’unités et imprimer les étiquettes de production.
- Verwaltung : compléter les articles PSA/vêtements avec **désignation, taille, unité, stock et minimum**. Pour les commandes en cours : quantité, fournisseur, montant, date et statut.

**Automatique :** Disponibilité, seuils et propositions sont dérivés du stock, des mouvements QR et du planning. La valeur unitaire sert à la valorisation des coûts.

**Résultat pour la suite :** Les besoins pourront être comparés au stock en 13 et traités en 18 sans créer un second inventaire.

---

## Logements, paramètres et Baustellen

Préparer les ressources, puis créer les chantiers réels dans le Wochenplan.

### 10. Créer ou compléter le parc de logements

**Responsable :** Unterkunft  
**Où :** Unterkunft > Unterkünfte / Verträge & Zahlungen  
**Prérequis :** Après 01 ; après 02 pour les occupants existants

- Pour chaque logement : **nom, type, adresse complète, places, loyer mensuel, dates de contrat, propriétaire, contact et indications d’accès utiles**. Saisir les occupations déjà réelles avec leurs dates.
- Compléter le contrat : **partenaire, début/fin, loyer, charges, caution, cycle et préavis**. Renseigner les paiements déjà effectués pour la période reprise.
- Vérifier les règles de besoin par éloignement, de sous-occupation et d’alerte avant échéance. Le rattachement des nouveaux chantiers et l’attribution nominative se feront en 15.

**Automatique :** Le module calcule capacité, occupation, échéances et paiements attendus à partir des fiches et contrats.

**Résultat pour la suite :** Logements disponibles et adresses exploitables pour l’affectation après disposition.

---

### 11. Régler les calculs de transport et de coûts

**Responsable :** Kraftstoff + Fahrgemeinschaft + Statistiker  
**Où :** Kraftstoff / Fahrgemeinschaft > Statistik & Regeln / Kostenmodell  
**Prérequis :** Après 01 ; avec les consommations de 08

- Kraftstoff : vérifier **consommations Auto/Bus, prix du carburant et budget de suivi**. Contrôler les consommations propres aux véhicules.
- Fahrgemeinschaft : régler **tolérance horaire, détour maximal, distance maximale entre départs, minimum de passagers, priorité Dienstwagen et autorisation des voitures privées**. Vérifier les valeurs de consommation et de prix utilisées par l’estimation.
- Statistiker : configurer les catégories et règles du **Kostenmodell**, la répartition des frais communs et les coûts récurrents connus : libellé, montant ou taux, période et mode d’imputation.

**Automatique :** Ces paramètres servent aux propositions et aux calculs ; les coûts déjà issus d’un autre module ne doivent pas être saisis une seconde fois.

**Résultat pour la suite :** Règles disponibles pour l’analyse du planning, du transport et de la rentabilité.

---

### 12. Créer les Baustellen dans le planning

**Responsable :** Einsatzleitung  
**Où :** Wochenplan > Baustellenkasten  
**Prérequis :** Après 01 ; avant les traitements par projet ou chantier

- Créer ou importer la semaine réelle, puis ses blocs chantier. Renseigner les **dates, noms des Baustellen, horaires et client**.
- Compléter les références disponibles : **Projekt-Nr., A-Nummer, Share-ID et SAP-Nr.** pour les commandes concernées. Vérifier les références jour par jour si elles changent.
- Saisir l’**adresse complète du chantier**, puis le **Treffpunkt** et l’**Ansprechpartner** dans leurs champs distincts. Le responsable Kraftstoff complète les adresses communes dans **Kraftstoff > Adressen** ; contrôler aussi l’adresse spécifique du bloc/semaine, qui peut la remplacer.

**Automatique :** Les listes de Baustellen et le Baustellen-Register se remplissent depuis le Wochenplan ; les références sans projet deviennent détectables.

**Résultat pour la suite :** Chantiers et références existants pour la disposition, les projets, les logements, les trajets et les LN.

---

## Disposition, projets et hébergement

Après 13, les traitements Projektmanager et Unterkunft peuvent avancer en parallèle. Le premier ne précède pas la disposition.

### 13. Disposer les personnes et les besoins

**Responsable :** Einsatzleitung  
**Où :** Wochenplan / Einsatzsteuerung  
**Prérequis :** Après 02 à 09 et 12 ; règles de 11 disponibles

- Affecter les salariés existants par jour avec leur **fonction, horaire et statut exact**. Désigner les fonctions Sakra/BÜP lorsqu’elles sont requises et renseigner **mit Auto** pour les conducteurs réellement prévus.
- Ajouter les besoins matériels du chantier : **article, quantité et unité**. Vérifier les alertes de disponibilité du stock.
- Traiter les blocages documentaires, absences, formations, doublons et adresses manquantes. Enregistrer une disposition cohérente avant de transmettre le travail aux services suivants.

**Automatique :** Le planning alimente la détection Fahrgemeinschaft, le besoin Unterkunft, les propositions Material et les données des projets. Il ne valide pas ces opérations à la place des responsables.

**Résultat pour la suite :** 14, 15, 16 et 18 peuvent démarrer en parallèle sur les mêmes données, sans ressaisie du planning.

---

### 14. Reprendre les projets détectés et fixer le Soll

**Responsable :** Projektmanager  
**Où :** Projekte & Nachträge / Baustellen-Register  
**Prérequis :** Après la disposition de l’Einsatzleitung en 12 et 13

- Consulter **Nummern im Plan OHNE Projekt** et reprendre les références du planning avec l’action de création proposée. Vérifier le titre, client, Projekt-Nr., A-Nummern, Share-ID/SAP et période.
- Contrôler les Baustellen rattachées : priorité à la **Projekt-Nr.**, sinon à l’**A-Nummer**. Ajouter un rattachement manuel seulement si nécessaire ; demander à l’Einsatzleitung de corriger une référence erronée dans sa source.
- Saisir le **budget client, Soll d’heures par fonction, besoins en personnel/matériel, exigences et période**. Compléter les prix de vente par fonction ou le catalogue client utilisé par défaut.

**Automatique :** Le registre et les suggestions viennent du plan ; reprendre une suggestion crée le projet. Le suivi Ist est alimenté par le planning.

**Résultat pour la suite :** Cadre contractuel prêt pour le contrôle des écarts et des Nachträge en 31.

---

### 15. Traiter le besoin de logement détecté

**Responsable :** Unterkunft  
**Où :** Unterkunft > Baustellen / Unterkünfte  
**Prérequis :** Après 10 et 13 ; avant la validation du transport en 17

- Lire **Bedarf je Baustelle** : personnel planifié, besoin probable, cas à vérifier et capacité. Corriger les adresses manquantes avec Verwaltung ou Einsatzleitung avant de conclure.
- Enregistrer la **Zuordnung logement/chantier** avec début, fin, nombre planifié et nombre effectivement hébergé.
- Dans la maison, enregistrer chaque **occupant nominativement** avec arrivée, départ et lit si utilisé. Vérifier la capacité sur les dates concernées et les modalités de remise des clés.

**Automatique :** Le besoin est calculé depuis le planning. Pour Fahrgemeinschaft, une occupation active avec adresse devient le départ prioritaire devant l’adresse privée.

**Résultat pour la suite :** L’affectation nominative datée fournit le vrai point de départ à 17. Une simple Zuordnung chiffrée ne la remplace pas.

---

## Confirmations et propositions

Fahrgemeinschaft détecte depuis le planning ; l’analyse détaillée et les décisions utilisent les données à jour.

### 16. Obtenir les Bestätigungen du planning

**Responsable :** Mitarbeiter + Einsatzleitung  
**Où :** Mon planning / Bestätigungen / WhatsApp  
**Prérequis :** Dès que 13 est enregistré

- Einsatzleitung : transmettre les Schichten à confirmer. Chaque salarié vérifie **jour, Baustelle, fonction, horaires et consignes**, puis confirme ou signale immédiatement une impossibilité.
- Suivre les réponses dans **Bestätigungen**. Lorsqu’une réponse est reçue hors application, la personne habilitée enregistre la validation avec la provenance réelle, au lieu de supposer une réponse.
- Traiter les refus ou absences de réponse. Si une Schicht doit changer, corriger le planning puis reprendre les confirmations nécessaires et prévenir les services concernés.

**Automatique :** L’état des confirmations est partagé avec les contrôles aval. Une proposition Fahrgemeinschaft affichée en Simulation ne peut pas être confirmée en l’état.

**Résultat pour la suite :** Engagement des personnes établi ; cela ne prouve pas encore que le travail a été effectué.

---

### 17. Vérifier et confirmer les Fahrgemeinschaften

**Responsable :** Fahrgemeinschaft ; Fuhrpark pour les véhicules  
**Où :** Fahrgemeinschaft > Vorschläge / Nicht optimiert  
**Prérequis :** Planning 13 ; bases 08/11 ; logements 15 à jour ; confirmations 16 à contrôler

- Sélectionner le jour et consulter les regroupements **détectés automatiquement depuis le planning**. Ne pas ressaisir tous les salariés pour refaire cette détection.
- Dans **Vorschläge**, utiliser **Analyse aktualisieren** pour recalculer les propositions détaillées, notamment après changement du planning, d’adresse ou de logement.
- Vérifier **conducteur, passagers, véhicule, places, départ réel, direction, détour et heure proposée**. Faire corriger les données manquantes. Si Simulation apparaît, régler les confirmations puis actualiser l’analyse.
- Compléter le **Treffpunkt et l’heure de départ**, puis confirmer ou refuser avec motif. Une Fahrt manuelle reste une exception ; justifier un second véhicule lorsqu’il est demandé.

**Automatique :** L’analyse propose les regroupements ; la confirmation enregistre la décision et informe les participants.

**Résultat pour la suite :** Trajets décidés et exploitables par Kraftstoff en 19 ; une proposition n’est pas encore un trajet réalisé.

---

### 18. Préparer les besoins Material détectés

**Responsable :** Materialwirtschaft  
**Où :** Material > Bestand & Radar / Material QR > Vorschläge  
**Prérequis :** Après 09 et 13 ; en parallèle de 14 à 17

- Consulter les propositions : **Geplante Materialausgabe, Nachbestellen, Rückgabe fällig**. Vérifier le chantier, les quantités demandées, celles déjà sorties et le stock restant.
- Préparer les articles disponibles ; traiter les manques par réapprovisionnement ou réaffectation réelle. Informer l’Einsatzleitung si le besoin planifié doit être corrigé.
- Préparer le destinataire prévu sur le chantier et le mode de remise. Pour une sortie ou un transfert, suivre la procédure QR avec quantité, état et preuves demandées ; ne pas accepter une proposition comme si la remise avait déjà eu lieu.

**Automatique :** Les propositions et statuts comparent le plan aux mouvements QR. La procédure de sortie peut être préremplie avec le besoin planifié.

**Résultat pour la suite :** Matériel prêt pour la remise réelle en 21, sans confondre une préparation avec une réception confirmée.

---

## Carburant et préparation du départ

Les préparations convergent avant le départ. Enregistrer une remise seulement lorsqu’elle a lieu.

### 19. Contrôler les besoins de Kraftstoff

**Responsable :** Kraftstoff + conducteur concerné  
**Où :** Kraftstoff > Anfragen / Wochenplan, colonne mit Auto  
**Prérequis :** Après 11 et 17 ; adresses de 12/15 à jour

- Contrôler les conducteurs et trajets issus du planning et du covoiturage. Vérifier **véhicule, date, Baustelle, départ/destination, aller-retour et détour justifié**.
- Le conducteur dépose la demande nécessaire avec les informations et justificatifs demandés. Kraftstoff compare le montant proposé au trajet réel et vérifie les conflits, notamment une demande de conducteur faite par un passager.
- Accorder le montant justifié ou refuser avec motif. Consigner séparément le versement réellement effectué ; conserver les demandes restant à justifier par un Tankbeleg.

**Automatique :** L’application fournit les estimations selon les données et paramètres disponibles, et signale des incohérences avec les Fahrgemeinschaften.

**Résultat pour la suite :** Carburant autorisé pour les trajets prévus ; les dépenses effectives seront rapprochées en 29.

---

### 20. Réunir les réponses avant le départ

**Responsable :** Einsatzleitung + Teamleiter  
**Où :** Wochenplan / Bestätigungen / Meine Aufgaben / Überwachung  
**Prérequis :** Après les étapes applicables 14 à 19

- Einsatzleitung : contrôler les postes, confirmations, adresses, logements, conducteurs, véhicules, places et matériel. Ouvrir les alertes restantes dans leur module d’origine. Vérifier aussi les équipements et consignes de fonction définis en **04**.
- Teamleiter : attribuer les points non résolus à l’Abteilung compétente avec **objet précis, responsable, échéance et priorité**. Suivre la réponse dans les tâches/coordination et solliciter la direction pour un arbitrage nécessaire.
- Si la disposition change, corriger d’abord le **Wochenplan**. Faire reprendre les projets si les références changent, Unterkunft, Fahrgemeinschaft, Material et Kraftstoff selon l’impact ; obtenir les nouvelles confirmations nécessaires.

**Automatique :** Les indicateurs et propositions relisent leurs sources. Une modification du plan ne remplace pas la décision sur une réservation, une remise ou un trajet déjà confirmé.

**Résultat pour la suite :** Chaque équipe dispose des consignes finales et chaque point bloquant a une résolution réelle.

---

### 21. Enregistrer les remises et l’arrivée au logement

**Responsable :** Fuhrpark + Materialwirtschaft + Unterkunft + bénéficiaires  
**Où :** Fahrzeugprotokoll / Material QR / Meine Unterkunft  
**Prérequis :** Après 20, au moment de la remise ou de l’arrivée

- Fuhrpark et conducteur : établir le **protocole de remise** du véhicule avec personne, véhicule, date, kilométrage, état et signature ou pièce prévue. Signaler immédiatement les défauts.
- Materialwirtschaft : enregistrer la sortie ou le dépôt réel avec **article/unité QR, quantité, chantier, destinataire, état et preuve demandée**. Motiver le choix d’un destinataire non planifié lorsque requis.
- Le destinataire confirme la réception effective du matériel. Unterkunft vérifie l’arrivée, les dates d’occupation, les lits et les clés ; corriger la fiche si l’hébergement réel diffère de la préparation.

**Automatique :** Les mouvements et confirmations alimentent le suivi des ressources ; l’occupation datée alimente le départ du covoiturage.

**Résultat pour la suite :** Ressources réellement confiées aux bonnes personnes, avec les preuves de remise correspondantes.

---

## Travail réel, Durchführung et dépôt LN

23 et 24 peuvent avancer en parallèle après les faits du terrain ; leurs validations restent distinctes.

### 22. Saisir les faits sur le terrain

**Responsable :** Mitarbeiter + Sakra/BÜP concerné  
**Où :** Schicht / Ist-Zeiten / présence / signalements  
**Prérequis :** Après le début effectif de la Schicht

- Vérifier la Schicht affichée. Renseigner les **heures réellement travaillées, début, fin et pause** dans le circuit prévu, en distinguant un service de nuit d’une erreur de date.
- Signaler absence, retard, remplacement, arrêt, prolongation ou incident avec les informations factuelles et les justificatifs nécessaires.
- Le responsable terrain rassemble les éléments du **Leistungsnachweis** : chantier, période, personnes, fonctions, heures et validation/signature requise. Les salariés de bureau utilisent le circuit **Büro-Stunden**, distinct du chantier.

**Automatique :** L’application rapproche les données reçues du planning ; les heures proposées ou signalées ne valent pas encore décision de validation.

**Résultat pour la suite :** Faits disponibles pour Durchführung en 23, LN en 24 et contrôle de paie en 34.

---

### 23. Constater la Durchführung et trancher les écarts

**Responsable :** Einsatzleitung ; autres profils selon Schreibrechte  
**Où :** Durchführung / contrôle de présence / Ist-Zeiten  
**Prérequis :** Après 22

- Contrôler chaque personne et chaque Schicht. Confirmer **durchgeführt** lorsque le travail a eu lieu. Utiliser la validation groupée uniquement pour les lignes réellement vérifiées.
- Pour une non-exécution, choisir le **motif exact** et compléter l’explication. Distinguer absence individuelle, annulation du chantier et décision **Ausfall payé/non payé/à clarifier**.
- Accepter ou corriger les heures réelles après contrôle. Résoudre les contradictions signalées : heures malgré absence, personnes différentes, durée incohérente ou statut chantier incompatible.

**Automatique :** Le module met en évidence les différences avec le plan. Les heures Ist acceptées sont reprises par le calcul ; les changements affectant une personne sont tracés/notifiés.

**Résultat pour la suite :** Exécution et heures justifiées pour LN, suivi des coûts et paie. Bestätigung préalable et Durchführung restent deux faits distincts.

---

### 24. Déposer le LN sur la bonne période

**Responsable :** Sakra/BÜP ou Mitarbeiter responsable du LN  
**Où :** Leistungsnachweise / dépôt du justificatif  
**Prérequis :** Après 22 ; sans attendre la clôture mensuelle

- Ouvrir la bonne Baustellenbox et choisir la **période réellement couverte**. Déposer le document complet et lisible avec les pièces nécessaires.
- Contrôler les dates, chantier, références, personnes et heures du document. Un LN de période peut couvrir plusieurs jours du même bloc : ne pas déposer une copie identique pour chaque salarié.
- Suivre le retour du LN-Management. En cas de refus ou de question, fournir la pièce corrigée ou les explications sur le dossier concerné. Sans Sakra désigné, vérifier le responsable dans l’équipe planifiée.

**Automatique :** L’application rapproche la période du LN des jours du même bloc et affiche sa couverture et son état de traitement.

**Résultat pour la suite :** Justificatif disponible pour l’examen en 25 ; le simple dépôt ne signifie pas LN accepté.

---

## LN, retours et véhicules

Le traitement des retours et des trajets n’attend pas la facture client.

### 25. Contrôler et accepter les LN

**Responsable :** LN-Management + Einsatzleitung pour les clarifications  
**Où :** Leistungsnachweise / Prüfung / Klärung  
**Prérequis :** Après 24 ; comparer aux faits de 23

- Vérifier le contenu de la pièce, la **période proposée, les personnes, fonctions, heures, signatures et références chantier**. Corriger la couverture de période si la proposition ne correspond pas au document.
- Accepter uniquement le justificatif conforme. Sinon, refuser avec motif ou adresser une **Klärung** précise à l’Einsatzleitung ; celle-ci répond dans Durchführung et corrige la source si nécessaire.
- Reprendre les réponses, contrôler la pièce corrigée et finaliser la décision. Traiter les alertes de jours travaillés non couverts ; ne pas considérer tout Ausfall comme automatiquement dispensé de LN.

**Automatique :** L’acceptation reporte la couverture du LN sur les jours concernés. Les demandes non résolues restent visibles pour le suivi et la clôture.

**Résultat pour la suite :** Prestations justifiées pour le rapprochement de facture en 32 et le contrôle mensuel en 36.

---

### 26. Fermer les mouvements de matériel réels

**Responsable :** Mitarbeiter détenteur + Materialwirtschaft  
**Où :** Material QR > Rückgabe / Rückgaben offen / Vorschläge  
**Prérequis :** Après utilisation du matériel remis en 21

- Le détenteur déclare le retour avec **article/unité QR, chantier d’origine, quantité, état et photo requise**. Pour un transfert, identifier la destination et le nouveau destinataire.
- Materialwirtschaft contrôle la réception physique, les quantités et l’état, puis valide ou refuse avec motif. Un retour annoncé sans réception vérifiée ne suffit pas à clore le mouvement.
- Traiter les pièces manquantes ou défectueuses et les propositions de retour échues. Vérifier ensuite le stock disponible, les quantités encore sur chantier et les personnes encore détentrices.

**Automatique :** Les mouvements validés actualisent stock, statuts et propositions. Les quantités non revenues, défauts ou pertes alimentent les coûts selon leurs données.

**Résultat pour la suite :** Stock et suivi cohérents ; base matérielle à jour pour Statistik en 33 et la prochaine disposition.

---

### 27. Constater les trajets et l’état des véhicules

**Responsable :** Fahrgemeinschaft + Fuhrpark + conducteurs  
**Où :** Fahrgemeinschaft / Fahrzeugprotokoll / Ereignisse / Fahrten je Fahrzeug  
**Prérequis :** Après le trajet ou la restitution du véhicule

- Fahrgemeinschaft : confirmer le trajet effectivement réalisé dans le suivi prévu ; signaler passager absent, changement de véhicule ou trajet non effectué. Corriger les trajets en Problem/Änderung erforderlich.
- Fuhrpark : enregistrer la restitution, **kilométrage, état et preuves**. Mettre à jour la fin d’affectation et la disponibilité réelle du véhicule.
- Pour un incident ou entretien, saisir **véhicule, type, date, description et coût connu**. Contrôler Fahrten je Fahrzeug : les trajets provenant du planning et des demandes carburant ne doivent pas être recopiés manuellement.

**Automatique :** Les trajets sont rapprochés de leurs sources. Les économies proposées et celles confirmées comme réalisées restent distinguées.

**Résultat pour la suite :** Disponibilités fiables pour la prochaine semaine ; faits de transport disponibles pour 29 et 33.

---

## Logements et dépenses réelles

28, 29 et 30 avancent avec les événements et justificatifs disponibles, sans attente artificielle entre services.

### 28. Actualiser les occupations et paiements Unterkunft

**Responsable :** Unterkunft  
**Où :** Unterkünfte / Baustellen / Verträge & Zahlungen  
**Prérequis :** À chaque changement d’occupation ou paiement

- Enregistrer les départs et prolongations réels, libérer le lit à la bonne date et corriger le nombre **tatsächlich untergebracht** sur la Zuordnung concernée.
- Pour un paiement, saisir **logement/contrat, mois ou échéance et montant effectivement payé**. Contrôler les écarts entre Soll et Ist, les paiements partiels et les impayés.
- Traiter les alertes de sous-occupation et de fin de contrat : confirmer une prolongation ou enregistrer la fin effective. Si le salarié change de logement, prévenir Fahrgemeinschaft avant son prochain trajet.

**Automatique :** Capacité et paiements sont recalculés ; une occupation terminée ne fournit plus le départ prioritaire de Fahrgemeinschaft. Les coûts sont répartis selon les rattachements disponibles.

**Résultat pour la suite :** Places libérées ou prolongées correctement, paiements suivis et coûts logement exploitables en 33.

---

### 29. Rapprocher les Tankbelege et les avances

**Responsable :** Conducteurs + Kraftstoff  
**Où :** Kraftstoff > Belege & Konten / Zuordnung / Rückzahlungen  
**Prérequis :** Après 19 et les trajets/dépenses réels

- Le conducteur dépose le **Tankbeleg lisible** en le reliant à la demande ou au compte concerné : date, montant, carburant/quantité et véhicule selon la pièce.
- Kraftstoff compare les valeurs proposées par la lecture du document à l’original. Vérifier doublon, bénéficiaire, véhicule, demande et montant avant validation.
- Traiter la Zuordnung aux chantiers/trajets, les écarts avec l’avance et les remboursements réellement effectués. Renseigner les motifs des corrections et faire clarifier toute somme contestée avant son traitement en paie.

**Automatique :** Le suivi rapproche montants accordés, justificatifs et soldes ; les coûts autorisés et affectés alimentent Statistik sans seconde saisie.

**Résultat pour la suite :** Belege et soldes traités pour 33, 34 et le contrôle de clôture en 36.

---

### 30. Enregistrer les autres dépenses à leur source

**Responsable :** Verwaltung + Fuhrpark + responsables concernés  
**Où :** Kosten / Schulungen / PSA & Kleidung / Kfz-Kosten  
**Prérequis :** Dès réception de la dépense ou de son justificatif

- Verwaltung : compléter les coûts administratifs avec **catégorie, libellé, montant, date et affectation**, puis Baustelle ou véhicule lorsqu’applicable.
- Actualiser les montants des formations et commandes PSA dans leurs propres dossiers. Fuhrpark complète ses assurances, entretiens et autres frais véhicules dans ses écrans.
- Avant une nouvelle ligne, vérifier si l’événement existe déjà dans un module producteur. Ne pas dupliquer une réparation dans Ereignisse, Kfz-Kosten et Kosten ni une dépense logement déjà issue du contrat.

**Automatique :** Le collecteur Statistik reprend les dépenses de leurs modules d’origine ; les règles d’imputation déterminent leur répartition.

**Résultat pour la suite :** Coûts documentés et non doublonnés pour la consolidation en 33.

---

## Projets, factures et rentabilité

31 et 32 suivent les prestations et factures disponibles. 33 consolide progressivement les sources.

### 31. Contrôler le Soll/Ist et traiter les Nachträge

**Responsable :** Projektmanager ; Geschäftsführung pour les décisions autorisées  
**Où :** Projekte & Nachträge > Soll/Ist / Nachträge  
**Prérequis :** Projet 14 ; exécution 23 et preuves 25 disponibles

- Comparer les heures et valeurs remontées du planning au **Soll par fonction, budget et période**. Faire corriger la source erronée ; utiliser une correction Ist manuelle uniquement si elle est réellement justifiée et identifiable.
- Examiner les candidats Nachtrag détectés. Pour un supplément réel, renseigner **objet, quantité, unité, montant, justification et pièces probantes**, puis l’enregistrer et le soumettre.
- Le décideur habilité accepte ou refuse avec les éléments requis. Le Projektmanager suit le statut et ne marque **abgerechnet** qu’après facturation effective du supplément.

**Automatique :** Les écarts et candidats sont calculés à partir du Soll et de l’Ist ; ils ne constituent ni une approbation client ni une facture.

**Résultat pour la suite :** Écarts expliqués et suppléments décidés pour la facturation en 32 et l’analyse en 33.

---

### 32. Rapprocher les factures avec les prestations

**Responsable :** Responsable Rechnungsausgang + LN-Management  
**Où :** Rechnungsausgang / Leistungsnachweise > Rechnung-Abgleich  
**Prérequis :** Après les prestations justifiées de 25 ; avec les factures réellement émises

- Le responsable habilité enregistre ou importe la facture dans **Rechnungsausgang** avec son numéro, client, montant, références et Leistungszeitraum disponibles.
- LN-Management examine les **rapprochements détectés automatiquement**, puis confirme ou corrige. Le numéro retenu doit provenir du registre de sortie.
- Pour les cas non résolus, choisir le mode adapté : **une Baustelle, A-Nummer ou période**. Vérifier toutes les semaines couvertes et traiter séparément les factures multi-chantiers, avoirs et annulations.

**Automatique :** La confirmation écrit le numéro de facture et l’état RE sur les jours concernés ; une proposition n’est pas encore un rapprochement validé.

**Résultat pour la suite :** Prestations facturées correctement identifiées. Facture émise, rapprochement et paiement restent des états distincts.

---

### 33. Contrôler les coûts remontés et leur affectation

**Responsable :** Statistiker  
**Où :** Kosten-Zuordnung / Kostenmodell / Rentabilität / Defizit-Analyse  
**Prérequis :** Dès les premières données ; consolidation après 23 et 26 à 32

- Lire les coûts déjà remontés : **personnel, carburant, matériel, logements, formations, frais administratifs et véhicules**. Vérifier période, source et chantier ; faire corriger les données erronées dans leur module.
- Traiter chaque proposition de **Kosten-Zuordnung** : confirmer, corriger ou refuser avec justification. Vérifier les frais communs, exceptions, récurrences et coûts sans affectation.
- Comparer les recettes disponibles, coûts et marges par Baustelle/projet. Transmettre un déficit ou une donnée manquante au responsable concerné avec le poste précis à traiter, plutôt que modifier un total pour obtenir du vert.

**Automatique :** Le collecteur et le modèle calculent les totaux et la rentabilité ; le Statistiker ne recopie pas l’ensemble des dépenses.

**Résultat pour la suite :** Imputations décidées pour 36 ; la paie définitive de 35 nécessite une dernière relecture des coûts de personnel.

---

## Clarifications et libération de paie

La réponse à une question, la libération de la clarification et la Freigabe de paie sont des décisions distinctes.

### 34. Résoudre les Lohn-Klärungen

**Responsable :** Lohnbuchhaltung + Einsatzleitung ; Verwaltung/Kraftstoff selon le cas  
**Où :** Lohn > Prüfung / Klärung ; réponse dans Durchführung  
**Prérequis :** Après les faits de 23 et les pièces/écarts disponibles

- Contrôler les heures retenues, confirmations, taux, absences, suppléments, AZK, VMA et retenues documentées. Examiner les anomalies, dont les Schichten sans taux et les heures incohérentes.
- Ouvrir une **Klärung** pour le salarié, la période et la Schicht concernés ; poser la question précise avec les pièces. L’Einsatzleitung répond depuis Durchführung et corrige le fait à la source si nécessaire.
- Faire traiter les documents par Verwaltung ou les écarts carburant par Kraftstoff. Après réponse et correction vérifiées, Lohnbuchhaltung décide et termine le cas par **für Lohn freigegeben**.

**Automatique :** Une question ayant reçu une réponse n’est pas encore une clarification libérée. Les cas encore ouverts peuvent bloquer la Freigabe du mois.

**Résultat pour la suite :** Calculs justifiés et clarifications effectivement terminées avant 35 et 36.

---

### 35. Contrôler et libérer la paie

**Responsable :** Lohnbuchhaltung  
**Où :** Lohn-Monat / Nachweis / Büro-Stunden / Freigabe  
**Prérequis :** Après 06/07, 23, 29 et 34 ; mois encore ouvert

- Vérifier par salarié les **heures, taux, suppléments, absences payées, AZK, VMA, retenues et montant résultant**. Comparer le détail Nachweis au calcul du mois ; vérifier séparément les heures Büro.
- Traiter les blocages documentaires, clarifications encore ouvertes et Schichten sans taux. Effectuer la **Lohn-Freigabe** uniquement lorsque les données contrôlées sont correctes.
- Préparer les exports nécessaires et vérifier le périmètre : salariés libérés, période et totaux. Maintenir distincts les exports chantier et Büro. Si une correction est nécessaire après libération, utiliser le retour prévu avec motif avant de libérer de nouveau.

**Automatique :** Le calcul réutilise les sources validées et la Freigabe détermine le périmètre des exports. Les documents de paie ne doivent pas être recomposés manuellement.

**Résultat pour la suite :** Paie libérée et contrôlée ; Statistiker relit les coûts de personnel définitifs avant la fermeture.

---

## Clôture et cycle suivant

La Freigabe précède la fermeture. Le nouveau planning n’attend pas l’encaissement de toutes les factures.

### 36. Clôturer le mois contrôlé

**Responsable :** Lohnbuchhaltung ; Geschäftsführung selon les droits  
**Où :** Lohn-Monat > Monatsabschluss ; clôture Büro séparée  
**Prérequis :** Après 25, 29, 33, 34 et 35

- Ouvrir le contrôle du mois et résoudre chaque point restant : **confirmations, Ist-Zeiten, Tankbelege, LN, propositions de coûts, anomalies graves de paie et Lohn-Klärungen**.
- Vérifier le mois et les montants avant **Monat schließen**. Traiter séparément la clôture chantier et la clôture Büro ainsi que leurs documents de paie ; ne pas fermer un circuit en supposant que l’autre l’est aussi.
- Après clôture, contrôler que les chiffres et exports correspondent à l’état figé. Pour une correction ultérieure, suivre la réouverture motivée prévue, refaire les contrôles et régénérer les documents concernés.

**Automatique :** La clôture garde un état chiffré du mois ; les écarts ultérieurs doivent être visibles et traités, pas masqués par une nouvelle exportation.

**Résultat pour la suite :** Période fermée avec ses preuves et ses chiffres concordants, sans utiliser une fermeture forcée pour contourner des points ouverts.

---

### 37. Maintenir les bases et relancer la disposition

**Responsable :** Chaque Abteilung ; suivi Teamleiter / Geschäftsführung  
**Où :** Module propriétaire / Meine Aufgaben / Überwachung / rapports  
**Prérequis :** En continu ; avant chaque nouvelle semaine

- Verwaltung actualise **adresses, personnes, documents, consignes PSA/sécurité par fonction, formations et absences** ; Fuhrpark les véhicules, permis et affectations ; Material le stock ; Unterkunft les contrats et occupations ; Lohn les conditions avec leur période applicable.
- Le Teamleiter vérifie les tâches et questions encore ouvertes, attribue les corrections et contrôle leur résultat dans le module concerné. La Geschäftsführung tranche les arbitrages et suit les rapports consolidés.
- L’Einsatzleitung reprend en **12 et 13** avec ces bases à jour. Après toute nouvelle disposition, les Abteilungen reprennent leurs traitements en **14 à 19** ; les détections sont relues, les décisions nécessaires sont renouvelées.

**Automatique :** Les changements des données sources alimentent les prochains calculs, registres et propositions ; une ancienne validation ne prouve pas la conformité d’une nouvelle situation.

**Résultat pour la suite :** Nouveau cycle fondé sur des données entretenues, sans recréer les bases ni ressaisir les informations déjà partagées.

---
