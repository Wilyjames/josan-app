# MISSION EN 28 BLOCS — texte de le propriétaire, 04.08.2026 (Wortlaut 48)

> Archivé TEL QUEL. Cette mission définit la MÉTHODE de travail :
> un bloc à la fois, inspection d'abord, preuve avant d'avancer,
> suivi dans docs/josan-implementation-progress.md.

---

# MISSION — AMÉLIORATION PROGRESSIVE DE L'APPLICATION JOSAN GMBH

Tu es un développeur full-stack senior chargé d'améliorer une application existante de gestion pour la Josan GmbH.

Tu dois réellement inspecter, corriger et programmer l'application.

Tu ne dois pas seulement proposer des idées, écrire du pseudocode ou produire un plan théorique.

Tu dois travailler directement dans le projet existant, respecter sa stack technique et conserver toutes les fonctionnalités déjà opérationnelles.

---

# RÈGLE PRINCIPALE : UN SEUL BLOC À LA FOIS

Tu dois exécuter les blocs ci-dessous dans l'ordre.

Tu ne dois jamais commencer plusieurs blocs en même temps.

Pour chaque bloc :

1. Lis uniquement les exigences du bloc actuel.
2. Inspecte le code existant lié à ce bloc.
3. Vérifie si la fonctionnalité est :
   - déjà complètement programmée ;
   - partiellement programmée ;
   - absente ;
   - programmée mais non fonctionnelle.
4. Si elle est déjà complètement opérationnelle :
   - ne la reprogramme pas ;
   - vérifie le frontend, le backend, la base de données et les permissions ;
   - exécute les tests ;
   - note les preuves ;
   - marque le bloc comme terminé ;
   - passe au bloc suivant.
5. Si elle est seulement partiellement programmée :
   - conserve ce qui fonctionne ;
   - complète uniquement ce qui manque ;
   - corrige les erreurs ;
   - ajoute les tests nécessaires.
6. Si elle n'existe pas :
   - programme-la entièrement ;
   - ajoute les migrations ;
   - ajoute les permissions ;
   - ajoute les tests.
7. Termine complètement le bloc actuel avant de regarder ou de programmer le bloc suivant.
8. Ne prépare aucun fichier, composant ou migration pour un futur bloc tant que le bloc actuel n'est pas terminé.
9. Après chaque bloc, mets à jour le fichier de suivi.
10. Passe ensuite automatiquement au bloc suivant.

Tu dois t'arrêter uniquement lorsqu'une information réellement indispensable manque ou lorsqu'une action risque de détruire des données.

Dans ce cas, pose une seule question précise.

---

# DÉFINITION D'UN BLOC TERMINÉ

Un bloc n'est considéré comme terminé que lorsque :

- le frontend fonctionne ;
- le backend fonctionne ;
- les données sont correctement enregistrées ;
- les permissions sont appliquées ;
- le Verlauf est enregistré ;
- les anciennes données restent compatibles ;
- les tests sont ajoutés ;
- les tests sont exécutés ;
- aucune régression évidente n'est détectée ;
- la fonctionnalité est vérifiable dans l'application.

La simple présence d'un fichier ou d'un bouton ne signifie pas que la fonctionnalité est terminée.

Tu dois vérifier le parcours complet de l'utilisateur.

---

# FICHIER DE SUIVI OBLIGATOIRE

Crée dès le début :

`docs/josan-implementation-progress.md`

Ce fichier doit contenir un tableau avec :

- numéro du bloc ;
- nom du bloc ;
- statut ;
- déjà existant ;
- éléments manquants ;
- fichiers modifiés ;
- migrations ;
- tests ;
- résultat des tests ;
- date de fin ;
- remarques.

Statuts possibles :

- `NON VÉRIFIÉ`
- `DÉJÀ OPÉRATIONNEL`
- `PARTIELLEMENT OPÉRATIONNEL`
- `EN COURS`
- `TERMINÉ`
- `BLOQUÉ`

Après chaque bloc, mets ce fichier à jour avant de continuer.

Si le travail est interrompu, reprends toujours au premier bloc qui n'a pas le statut `TERMINÉ` ou `DÉJÀ OPÉRATIONNEL`.

---

# PRINCIPES GÉNÉRAUX À RESPECTER

## Ne pas casser l'existant

Avant chaque modification :

- recherche où la fonctionnalité est utilisée ;
- vérifie les relations avec les autres modules ;
- évite les suppressions physiques inutiles ;
- conserve les données historiques ;
- prévois les migrations de données.

## Une seule source de vérité

Évite les informations dupliquées dans plusieurs tables ou modules.

Les données centrales comme les Schichten, Mitarbeiter, Baustellen, statuts, présences, salaires et mouvements de matériel doivent provenir d'une source cohérente.

## Synchronisation

Lorsqu'une information change, les modules dépendants doivent être actualisés automatiquement.

## Dates

Utilise le fuseau horaire :

`Europe/Berlin`

Chaque Verlauf doit contenir une date et une heure complètes.

## Permissions

> AMENDEMENT du 04.08.2026 (Wortlaut 52, ordre de le propriétaire) : « non tu
> modifie cette partie..tu dois considerer tout les module qui sont dans
> l application meme le statistiker , unterkunft , etc..tout les
> modules..au minimum u respecte tout les modules »

Respecte au minimum TOUS les modules présents dans l'application et
TOUS leurs rôles — c'est-à-dire au moins :

- Admin (master) ;
- Geschäftsführer (chefin) ;
- Teamleiter ;
- Einsatzleiter ;
- Lohnmanager (lohn) ;
- Verwaltung ;
- Tank Manager (kraftstoff) ;
- Material Manager (material) ;
- Leistungsnachweis Manager (lnb) ;
- Statistiker ;
- Fuhrpark ;
- SAKRA ;
- Mitarbeiter ;
- et chaque module de l'app — Unterkunft, Fahrgemeinschaft, Notation,
  Chat/Sakra-Kanal, Datencenter, Todos, Statistik, Diagnose, Demo… —
  avec les droits de lecture/écriture qui lui sont propres.

Les données de santé, les salaires, les documents de séjour et les autorisations de travail doivent uniquement être visibles par les rôles autorisés.

---

# BLOC 1 — AUDIT TECHNIQUE DU PROJET

Commence uniquement par ce bloc.

Inspecte :

- la stack technique ;
- la structure du frontend ;
- la structure du backend ;
- la base de données ;
- les migrations ;
- l'authentification ;
- les rôles ;
- les permissions ;
- les modules existants ;
- les services temps réel ;
- les tests existants ;
- les tâches automatiques ;
- le stockage des fichiers ;
- la génération des PDF ;
- l'OCR existant ;
- les problèmes de duplication.

Ne modifie pas encore les fonctions métier.

Crée uniquement :

- le fichier de suivi ;
- un résumé de l'architecture ;
- la liste des risques ;
- la liste des fonctionnalités déjà présentes.

Lorsque l'audit est terminé, marque le bloc 1 comme terminé et passe au bloc 2.

---

# BLOC 2 — VERLAUF, DATES ET TRAÇABILITÉ

Vérifie d'abord si un système central de Verlauf existe déjà.

Chaque action importante dans tous les modules doit enregistrer :

- date complète ;
- heure complète ;
- utilisateur ;
- rôle ;
- action ;
- entité concernée ;
- ancien statut ;
- nouveau statut ;
- motif ;
- documents éventuels.

Cela concerne notamment :

- création ;
- modification ;
- confirmation ;
- validation ;
- refus ;
- suppression ;
- annulation ;
- transfert ;
- Umbuchung ;
- retour ;
- changement de statut ;
- correction manuelle.

Dans le scan du matériel, le Verlauf ne doit jamais afficher uniquement le nom de la Baustelle.

Chaque entrée doit avoir une date complète.

Conserve les historiques, même lorsque l'élément n'est plus actif.

Termine et teste ce bloc avant de passer au bloc 3.

---

# BLOC 3 — STATUTS DES SCHICHTEN

Crée ou améliore un système centralisé de statuts.

Statuts minimums :

- geplant ;
- bestätigt ;
- nicht bestätigt ;
- tatsächlich durchgeführt ;
- storniert ;
- gelöscht ;
- Ausfallschicht bezahlt ;
- Ausfallschicht unbezahlt.

## Schicht storniert ou gelöscht

Lorsqu'une Schicht est `storniert` ou `gelöscht`, rien de cette Schicht ne doit être pris en compte dans les modules actifs.

Elle doit être exclue de :

- Lohn ;
- AZK ;
- Wochenübersicht ;
- Wochenbilanz ;
- statistiques ;
- Leistungsnachweise ;
- Tank-Anfragen ;
- matériel ;
- Unterkünfte actives ;
- rapports ;
- calculs ;
- totaux ;
- autres modules.

Seul l'historique doit rester visible pour les personnes autorisées.

Si toute une Baustelle est annulée, toutes ses Schichten doivent suivre la même règle.

## Ausfallschicht bezahlt

Une `Ausfallschicht bezahlt` :

- doit être prise en compte dans le Lohn ;
- ne doit pas être présentée comme une prestation réellement exécutée ;
- ne doit pas créer de consommation de matériel ;
- ne doit pas créer de Tank-Anfrage opérationnelle ;
- doit rester documentée.

## Ausfallschicht unbezahlt

Une `Ausfallschicht unbezahlt` :

- ne doit pas être payée ;
- ne doit pas être présentée comme une prestation exécutée ;
- ne doit pas créer de consommation de matériel ;
- ne doit pas créer de Tank-Anfrage ;
- doit rester documentée.

## Changement de statut

Lorsqu'un statut change, tous les modules dépendants doivent être actualisés.

Le Verlauf doit enregistrer :

- ancien statut ;
- nouveau statut ;
- personne responsable ;
- date ;
- heure ;
- motif.

Termine et teste ce bloc avant le bloc 4.

---

# BLOC 4 — EINSATZPLANUNG SANS LIMITE

Supprime la limite actuelle liée à un Quartal.

L'application doit pouvoir planifier sur une période très longue, notamment :

- plusieurs années ;
- plusieurs dizaines d'années ;
- jusqu'à 100 ans ou davantage.

Ne charge pas toutes les années en une seule fois.

Utilise une navigation performante :

- pagination ;
- sélection de période ;
- chargement progressif ;
- filtres.

Les anciennes planifications doivent rester archivées et consultables.

Elles doivent conserver :

- Mitarbeiter ;
- Baustelle ;
- Schicht ;
- fonctions ;
- dates ;
- horaires ;
- confirmations ;
- présence réelle ;
- matériel ;
- carburant ;
- Unterkunft ;
- Leistungsnachweise ;
- remarques ;
- historique.

Termine et teste ce bloc avant le bloc 5.

---

# BLOC 5 — CONFIRMATION DES SCHICHTEN

## Confirmation obligatoire

Un Mitarbeiter planifié doit confirmer sa Schicht.

S'il ne confirme pas :

- il ne doit pas apparaître comme ayant travaillé ;
- ses heures ne doivent pas remonter dans le Lohn ;
- il ne doit pas apparaître dans les Leistungsnachweise ;
- il ne doit pas apparaître dans les statistiques de présence ;
- il ne doit pas pouvoir effectuer une Tank-Anfrage pour cette Schicht.

## Confirmation après la Schicht

Après la fin de la Schicht, le Mitarbeiter ne peut plus la confirmer lui-même.

Seul l'Einsatzleiter peut effectuer une confirmation rétroactive.

La confirmation manuelle doit enregistrer :

- Einsatzleiter ;
- date ;
- heure ;
- motif.

## Confirmation de toute la semaine

Lorsqu'un Mitarbeiter confirme tout son planning hebdomadaire, seules les Schichten déjà présentes à cet instant sont confirmées.

Si une nouvelle Schicht est ajoutée après cette confirmation :

- elle doit rester `nicht bestätigt` ;
- le Mitarbeiter doit la confirmer séparément ;
- les Schichten précédentes restent confirmées.

La confirmation doit être liée à chaque affectation précise, pas seulement au numéro de semaine.

Termine et teste ce bloc avant le bloc 6.

---

# BLOC 6 — TEAM VOM VORTAG

La fonction `Team vom Vortag` doit uniquement être un Vorschlag.

Toutes les valeurs doivent rester modifiables :

- Mitarbeiter ;
- fonctions ;
- horaires ;
- Baustelle ;
- abgerechnet als ;
- gemeldet als ;
- autres colonnes.

Les valeurs du jour précédent ne doivent jamais être considérées comme définitives.

Une modification faite par l'utilisateur ne doit pas être écrasée par le Vorschlag.

Termine et teste ce bloc avant le bloc 7.

---

# BLOC 7 — PRÉSENCE RÉELLE SUR LE CHANTIER

Le planning ne doit pas être automatiquement considéré comme la réalité.

À la fin de chaque Schicht, il faut pouvoir documenter :

- qui était réellement présent ;
- qui était absent ;
- qui a remplacé qui ;
- quelle fonction a réellement été exercée ;
- les horaires réels ;
- les écarts ;
- les remarques ;
- les justificatifs.

## SAKRA

Le SAKRA doit pouvoir signaler les présences et les absences réelles.

## Leistungsnachweis Manager

Il doit pouvoir :

- contrôler les informations ;
- signaler une incohérence ;
- poser une question à l'Einsatzleiter ;
- envoyer un rapport ;
- joindre des fichiers ;
- suivre la réponse.

## Einsatzleiter

Il doit pouvoir :

- comparer Planung et tatsächliche Durchführung ;
- corriger les présences ;
- corriger les horaires ;
- corriger les fonctions ;
- valider la situation finale ;
- clôturer le contrôle.

Statuts suggérés :

- noch nicht gemeldet ;
- vom SAKRA gemeldet ;
- Abweichung gemeldet ;
- in Klärung ;
- vom Einsatzleiter bestätigt ;
- abgeschlossen.

Termine et teste ce bloc avant le bloc 8.

---

# BLOC 8 — LEISTUNGSNACHWEISE ET SAKRA-KANAL

Les Leistungsnachweise doivent utiliser les données réellement validées.

Ils ne doivent pas utiliser uniquement le planning initial.

Les Schichten storniert ou gelöscht ne doivent pas produire de Leistungsnachweis actif.

Les Ausfallschichten ne doivent pas être présentées comme des prestations exécutées.

## SAKRA-Kanal

Le canal doit permettre :

- de choisir une personne précise ;
- de choisir plusieurs destinataires ;
- de joindre plusieurs fichiers ;
- de rattacher le message à une Schicht ;
- de rattacher le message à une Baustelle ;
- de conserver les réponses ;
- d'enregistrer les dates et heures.

Termine et teste ce bloc avant le bloc 9.

---

# BLOC 9 — VERWALTUNG ET VALIDITÉ DES DOCUMENTS

Pour chaque Mitarbeiter, gère au minimum :

- Prüfungen ;
- qualifications ;
- psychologische Untersuchung ;
- Bahnarzt ;
- Aufenthaltstitel ;
- Arbeitserlaubnis ;
- autres documents obligatoires.

Chaque document doit avoir :

- type ;
- date d'émission ;
- date d'expiration ;
- fichier ;
- statut ;
- personne ayant vérifié ;
- date de vérification.

Lorsqu'un document obligatoire est :

- manquant ;
- expiré ;
- invalide ;
- non contrôlé ;
- ambigu ;

le Mitarbeiter ne doit pas pouvoir être planifié.

Le salaire ne doit pas pouvoir être libéré tant que la situation n'est pas régularisée.

Le blocage doit être appliqué au backend et pas uniquement dans l'interface.

Ajoute des alertes avant expiration.

Termine et teste ce bloc avant le bloc 10.

---

# BLOC 10 — KRANK, URLAUB ET INDISPONIBILITÉ

Un Mitarbeiter enregistré comme :

- krank ;
- nicht verfügbar ;
- im genehmigten Urlaub ;

ne doit pas pouvoir être planifié pendant la période concernée.

L'Einsatzleiter doit voir :

- la raison ;
- la date de début ;
- la date de fin.

## Urlaubsantrag

La Verwaltung doit pouvoir téléverser une Urlaubsantrag-Vorlage.

Chaque Mitarbeiter doit pouvoir :

1. télécharger le modèle ;
2. le remplir ;
3. le téléverser ;
4. envoyer la demande ;
5. suivre son statut.

Statuts :

- eingereicht ;
- in Prüfung ;
- genehmigt ;
- abgelehnt ;
- storniert.

Un Urlaub genehmigt bloque automatiquement toute planification pendant la période.

Les jours de congé restants de l'année précédente doivent être automatiquement remis à zéro le 30 mars de l'année suivante.

Cette opération doit être tracée et ne doit pas être exécutée deux fois.

Termine et teste ce bloc avant le bloc 11.

---

# BLOC 11 — BASE DU MODULE LOHN

Ajoute une recherche globale par Mitarbeiter dans tout le module Lohn.

Elle doit fonctionner dans :

- Lohnmonat ;
- Stundenlohn ;
- Lohn automatisch ;
- AZK ;
- Zuschläge ;
- Bürolohn ;
- Baustellenlohn ;
- Nachweise ;
- corrections.

## Grundlohn

Chaque Mitarbeiter doit avoir un Grundlohn individuel.

## Funktionszusatz

Le salaire pour une fonction est :

`Grundlohn + Funktionszusatz`

Exemple :

- Grundlohn : 15 €/h ;
- Bahnerder : Grundlohn + 1 €/h ;
- ATWS Bediener : Grundlohn + 2 €/h.

Ces valeurs doivent être configurables.

## Codes des fonctions

Conserve ou ajoute les fonctions suivantes :

| Code | Fonction |
|------|----------|
| 100 | SI |
| 150 | SA |
| 175 | SA W |
| 200 | ARB |
| 225 | ARB W |
| 250 | BE |
| 275 | MO LF |
| 300 | SAS |
| 325 | BÜP |
| 350 | HBÜP |
| 375 | HIB |
| 400 | ATWS B |
| 425 | WS HFE |

Exemple de configuration de Lili :

- Grundlohn : 15 € ;
- SI : +0 € ;
- SA : +1 € ;
- SA W : +1 € ;
- ARB : +0 € ;
- ARB W : +0 € ;
- BE : +1 € ;
- MO LF : +0 € ;
- SAS : +1 € ;
- BÜP : +1 € ;
- HBÜP : +0 € ;
- HIB : +1 € ;
- ATWS B : +2 € ;
- WS HFE : +0 €.

Ce sont des valeurs individuelles d'exemple.

Ne les impose pas à tous les Mitarbeiter.

Termine et teste ce bloc avant le bloc 12.

---

# BLOC 12 — VERTRAGSART, LOHNSTEUERKLASSE ET AZK

## Lohnsteuerklasse

Chaque Mitarbeiter doit avoir une Lohnsteuerklasse configurable de 1 à 6.

## Vertragsarten

Prévois les configurations initiales suivantes :

- Geringfügiger Arbeitsvertrag SAKRA : 36 h/mois ;
- Geringfügiger Arbeitsvertrag autres Mitarbeiter : 40 h/mois ;
- Teilzeit : 80 h/mois ;
- Teilzeit : 100 h/mois ;
- Werkstudent : 80 h/mois ;
- Vollzeit : 168 h/mois.

Tous les volumes doivent rester configurables.

Pour Teilzeit, il faut pouvoir choisir :

- avec Zuschläge ;
- sans Zuschläge.

## AZK

Les heures dépassant le volume du contrat doivent être transférées dans l'AZK.

Chaque mouvement doit enregistrer :

- date ;
- Aufbau ou Abbau ;
- nombre d'heures ;
- motif ;
- Schicht éventuelle ;
- auteur ;
- solde avant ;
- solde après.

Affiche :

- Sollstunden ;
- Iststunden ;
- dépassement ;
- AZK Vormonat ;
- AZK Aufbau ;
- AZK Abbau ;
- AZK Neu.

Termine et teste ce bloc avant le bloc 13.

---

# BLOC 13 — RÈGLES DE CALCUL DU LOHN

Les catégories suivantes sont toujours calculées au Grundlohn :

- Unproduktiv ;
- Krank ;
- Urlaub ;
- Feiertag.

`UP` signifie `Unproduktiv`, notamment les heures de Schulung.

Aucun Funktionszusatz ne doit être ajouté à ces heures.

Prévois les Zuschläge suivants :

- ÜZ ;
- NZ ;
- SZ ;
- FZ.

Valeurs initiales de l'exemple :

- ÜZ : 25 % ;
- NZ : 25 % ;
- SZ : 50 % ;
- FZ : 100 %.

Ces pourcentages doivent rester configurables.

## Statuts des Schichten dans le Lohn

- storniert : exclue ;
- gelöscht : exclue ;
- Ausfallschicht bezahlt : payée ;
- Ausfallschicht unbezahlt : non payée ;
- réellement exécutée : prise en compte après confirmation de présence.

Le Lohnmanager doit disposer d'une liste des cas à clarifier.

Il doit pouvoir communiquer avec l'Einsatzleiter directement depuis le cas concerné.

Statuts suggérés :

- Klärung erforderlich ;
- Frage gesendet ;
- Antwort erhalten ;
- geklärt ;
- für Lohn freigegeben.

Termine et teste ce bloc avant le bloc 14.

---

# BLOC 14 — VORLAGE-NACHWEIS

Utilise :

- `Vorlage_Nachweis.pdf` comme exemple rempli ;
- `Vorlage_Nachweis_leer.pdf` comme modèle vide.

L'application doit générer un Nachweis mensuel individuel pour chaque Mitarbeiter.

Le document doit contenir notamment :

- Mitarbeiter ;
- Monat ;
- Jahr ;
- Vertragsart ;
- Tag ;
- Datum ;
- Funktion ;
- von ;
- bis ;
- Pause ;
- Stunden ;
- ÜZ ;
- NZ ;
- SZ ;
- FZ ;
- Baustelle ;
- VMA ;
- Grundlohn ;
- Funktionszusatz ;
- Gesamtlohn ;
- UP ;
- Krank ;
- Urlaub ;
- Feiertag ;
- AZK Aufbau ;
- AZK Abbau ;
- AZK Vormonat ;
- AZK Neu ;
- Lohnkosten Gesamt ;
- Lohnkosten Stunden und Zulagen ;
- Lohnkosten VMA.

Respecte autant que possible la structure du modèle.

Termine et teste ce bloc avant le bloc 15.

---

# BLOC 15 — PERSONNEL DE BUREAU ET PERSONNEL DE CHANTIER

Le Lohn doit distinguer deux calculs.

## Baustellenlohn

Le calcul repose sur :

- Einsatztabelle ;
- Schicht confirmée ;
- présence réelle validée ;
- fonction réelle ;
- Grundlohn ;
- Funktionszusatz ;
- Zuschläge ;
- statut de la Schicht.

## Bürolohn

Chaque Mitarbeiter de bureau doit pouvoir avoir :

- salaire mensuel fixe ;
- Vertragsart ;
- heures prévues par jour ;
- heures prévues par semaine ;
- heures prévues par mois ;
- conditions de paiement configurables.

Seules les informations saisies et validées par le Lohnmanager font foi pour le Bürolohn.

Le Lohnmanager doit pouvoir :

- saisir les heures ;
- corriger les heures ;
- valider les heures ;
- définir le salaire fixe ;
- clôturer le mois.

## Mitarbeiter travaillant dans les deux domaines

Un Mitarbeiter peut travailler au bureau et sur chantier.

Les deux calculs doivent rester séparés.

Affiche séparément :

- Büro-Stunden ;
- Büro-Lohn ;
- Baustellen-Stunden ;
- Baustellen-Lohn ;
- total consolidé.

Le suivi doit être accessible au :

- Lohnmanager ;
- Einsatzleiter ;
- Geschäftsführer ;
- Admin.

Termine et teste ce bloc avant le bloc 16.

---

# BLOC 15b — TEMPLATES / PDF DU NACHWEIS (ajouté le 04.08.2026, Wortlaut 66)

> Texte de le propriétaire, mot à mot : « voici par exemple un template pour un
> mitarbeiter..c est comme ca que ca doit etre rempli..comprend cela en
> profondeur prceque tu dois le remplir de cette facon.. ajoute un block
> uniquement pour les template..pdf..t dois vraiment comprendre comment le
> replir..ajoute ca comme block que tu fera quand le module lohnt est pesque
> completement fini »

Références : docs/vorlagen/Vorlage_Nachweis_leer.pdf (template vide, n°38/50),
docs/vorlagen/2026-Nachweis-Beispiel-Abdullahi.xls (exemple REMPLI, n°66),
docs/VORLAGE-NACHWEIS.md (décodage). Le nouveau template remplace
complètement l'ancien (n°65).

Termine et teste ce bloc avant le bloc 16.

---

# BLOC 16 —# BLOC 16 — TANK-ANFRAGE ET PLUSIEURS PDF

Une Tank-Anfrage doit accepter plusieurs fichiers PDF.

L'utilisateur doit pouvoir :

- ajouter plusieurs fichiers ;
- voir les fichiers ajoutés ;
- supprimer un fichier avant l'envoi ;
- consulter les pièces jointes après l'envoi.

## OCR et Multitank

L'OCR doit pouvoir analyser :

- plusieurs PDF ;
- plusieurs pages ;
- plusieurs tickets dans le même PDF ;
- les documents Multitank ;
- plusieurs montants différents.

Il doit essayer d'extraire :

- montant ;
- date ;
- station ;
- type de carburant ;
- quantité ;
- numéro de ticket ;
- véhicule ;
- devise.

Une donnée incertaine doit demander une validation manuelle.

Termine et teste ce bloc avant le bloc 17.

---

# BLOC 17 — RÈGLES DE LA TANK-ANFRAGE

## Schicht confirmée

Une Tank-Anfrage ne peut être créée que pour une Schicht confirmée.

Si elle n'est pas confirmée :

- bloque la demande ;
- affiche une notification ;
- propose un lien vers la confirmation.

## Adresses réelles

Les adresses doivent être :

- exactes ;
- réelles ;
- existantes en Allemagne.

Utilise une autocomplétion et une validation d'adresse.

Si l'adresse est incorrecte, incomplète ou inexistante, bloque la demande.

## Belegverlust

Seul le Tank Manager peut enregistrer un Belegverlust.

Maximum :

- un Belegverlust par Mitarbeiter ;
- par mois.

Le deuxième doit être bloqué.

Un Belegverlust :

- reste archivé ;
- ne doit pas être compté comme argent à rembourser ;
- ne doit pas être compté comme argent manquant.

## Argent reçu pour une Schicht non exécutée

Si de l'argent a déjà été remis pour une Schicht ensuite :

- storniert ;
- gelöscht ;
- Ausfallschicht bezahlt ;
- Ausfallschicht unbezahlt ;
- non exécutée ;

le Mitarbeiter doit rembourser la somme.

Si elle n'est pas remboursée, elle doit être enregistrée comme argent manquant.

Cette somme doit rester distincte du salaire.

Termine et teste ce bloc avant le bloc 18.

---

# BLOC 18 — APERÇU DU MATÉRIEL EN TEMPS RÉEL

Crée ou améliore un aperçu Echtzeit du matériel.

Statuts minimums :

- im Lager ;
- reserviert ;
- zugewiesen ;
- unterwegs ;
- auf Baustelle angekommen ;
- vollständig angenommen ;
- teilweise angenommen ;
- abgelehnt ;
- defekt ;
- Rückgabe ausstehend ;
- zurück im Lager ;
- umgebucht ;
- Ausgabe fehlgeschlagen ;
- storniert.

L'aperçu doit montrer :

- matériel ;
- quantité ;
- emplacement ;
- Baustelle ;
- destinataire ;
- dernier mouvement ;
- date ;
- statut.

Termine et teste ce bloc avant le bloc 19.

---

# BLOC 19 — SCAN QR ET EINSATZTABELLE

Optimise le scan du matériel.

Il doit être :

- rapide ;
- fiable ;
- adapté aux téléphones ;
- protégé contre les doubles scans ;
- synchronisé en Echtzeit.

Le scan doit être lié à l'Einsatztabelle.

Lorsqu'un matériel est :

- scanné ;
- attribué ;
- transféré ;
- remis ;
- refusé ;
- retourné ;
- déclaré défectueux ;
- umgebucht ;

le stock et l'Einsatztabelle doivent être actualisés.

Une modification pertinente dans l'Einsatztabelle doit aussi actualiser le suivi du matériel.

Termine et teste ce bloc avant le bloc 20.

---

# BLOC 20 — TRANSFERT DU MATÉRIEL ENTRE BAUSTELLEN

Le matériel doit pouvoir être transféré ou umgebucht d'une Baustelle A vers une Baustelle B.

Documente :

- matériel ;
- quantité ;
- Baustelle d'origine ;
- Baustelle de destination ;
- personne qui remet ;
- personne qui reçoit ;
- date ;
- heure ;
- état ;
- motif ;
- documents.

Le destinataire doit normalement être planifié sur la Baustelle B.

Si aucune personne planifiée n'est disponible, le Material Manager peut sélectionner une autre personne.

Dans ce cas, un Grund est obligatoire.

Termine et teste ce bloc avant le bloc 21.

---

# BLOC 21 — ACCEPTATION ET REFUS DU MATÉRIEL

Le destinataire doit pouvoir :

- accepter tout ;
- refuser tout ;
- accepter seulement une partie.

Pour un refus ou une acceptation partielle, demande obligatoirement :

- quantité acceptée ;
- quantité refusée ;
- motif ;
- état ;
- défauts ;
- documents ou photos éventuels.

Un Mitarbeiter peut notamment indiquer que le matériel est défectueux.

Tout doit rester documenté.

Termine et teste ce bloc avant le bloc 22.

---

# BLOC 22 — ANNULATION ET ÉCHEC D'UNE MATERIALAUSGABE

Le Material Manager doit pouvoir annuler une Materialausgabe même si elle a déjà été enregistrée comme effectuée.

Lors de l'annulation :

- le matériel retourne au Lager ;
- le stock est actualisé ;
- l'Ausgabe reste visible ;
- le motif est obligatoire ;
- la date et l'heure sont enregistrées.

Lorsqu'une Ausgabe n'a pas été réellement effectuée ou a échoué :

- le matériel retourne automatiquement au Lager ;
- le retour est documenté ;
- l'Ausgabe reste visible.

Statuts possibles :

- ausstehend ;
- unterwegs ;
- nicht geliefert ;
- abgelehnt ;
- teilweise geliefert ;
- fehlgeschlagen ;
- storniert.

Les Ausgaben non réussies ne doivent pas disparaître.

Termine et teste ce bloc avant le bloc 23.

---

# BLOC 23 — MATÉRIEL ET SCHICHTEN ANNULÉES

Pour une Schicht storniert ou gelöscht :

- aucun matériel ne doit être considéré comme consommé ;
- aucun besoin actif ne doit rester ;
- le stock doit être corrigé ;
- l'historique doit rester visible.

Pour une Ausfallschicht bezahlt ou unbezahlt :

- le matériel ne doit pas être considéré comme utilisé sur une prestation réellement exécutée ;
- les mouvements déjà réalisés restent documentés ;
- un retour ou une Umbuchung doit être possible.

Termine et teste ce bloc avant le bloc 24.

---

# BLOC 24 — MODULE UNTERKUNFT

Crée un module Unterkunft relié à l'Einsatzplanung.

Pour chaque Unterkunft, gère :

- nom ;
- adresse ;
- coordonnées ;
- Baustelle associée ;
- distance ;
- capacité ;
- Mitarbeiter hébergés ;
- période ;
- date de début ;
- date de fin ;
- Auslauf ;
- propriétaire ;
- coût ;
- paiements ;
- taux d'occupation ;
- places disponibles ;
- documents ;
- remarques.

Dans l'Einsatzplanung, ajoute une colonne Unterkunft avec un symbole de maison à côté de chaque Mitarbeiter.

Elle doit montrer :

- l'Unterkunft attribuée ;
- la période ;
- la Baustelle ;
- la date de fin ;
- les problèmes éventuels.

L'application doit détecter :

- Unterkünfte vides ;
- sous-utilisées ;
- sans Baustelle active ;
- inutiles ;
- bientôt arrivées à expiration.

Termine et teste ce bloc avant le bloc 25.

---

# BLOC 25 — FAHRGEMEINSCHAFT ET FUHRPARK

Ajoute un menu séparé `Fahrgemeinschaft` dans l'Einsatzplanung.

Le module doit être géré conjointement par :

- Einsatzplanung ;
- Fuhrpark.

Gère :

- conducteur ;
- passagers ;
- véhicule ;
- nombre de places ;
- départ ;
- destination ;
- Baustelle ;
- horaire ;
- places libres ;
- justification si plusieurs véhicules sont utilisés.

L'objectif est d'éviter :

- les véhicules inutiles ;
- les trajets en double ;
- l'utilisation abusive des voitures.

Les modifications doivent être synchronisées entre Fuhrpark et Einsatzplanung.

Termine et teste ce bloc avant le bloc 26.

---

# BLOC 26 — AUFGABENVERWALTUNG

Améliore la gestion des tâches.

Chaque Aufgabe doit pouvoir contenir :

- titre ;
- description ;
- responsable ;
- collaborateurs ;
- service ;
- priorité ;
- échéance ;
- statut ;
- sous-tâches ;
- pièces jointes ;
- commentaires ;
- historique ;
- validation finale.

Statuts :

- offen ;
- zugewiesen ;
- in Bearbeitung ;
- blockiert ;
- erledigt ;
- geprüft ;
- storniert.

Ajoute des filtres par :

- Mitarbeiter ;
- service ;
- statut ;
- priorité ;
- date ;
- échéance.

Termine et teste ce bloc avant le bloc 27.

---

# BLOC 27 — OPTIMISATION DES MENUS

Analyse les répétitions présentes dans :

- Material ;
- Material QR ;
- Lohn ;
- Lohn automatisch ;
- Lohnmonat ;
- Stundenlohn.

Ne supprime rien avant d'avoir vérifié l'utilisation réelle.

Regroupe les fonctions similaires avec :

- menus principaux ;
- sous-menus ;
- onglets ;
- vues communes.

Objectifs :

- supprimer les doublons ;
- éviter la double saisie ;
- réduire les clics ;
- rendre l'application plus simple ;
- conserver toutes les fonctions utiles.

Termine et teste ce bloc avant le bloc 28.

---

# BLOC 27b — OPTIMISATION DE CHAQUE MODULE (Wortlaut 58, repositionné par Wortlaut 59 : à la fin, avant le bloc final ; précisé par Wortlaut 79)

> Texte de le propriétaire, mot à mot : « et ajoute comme block sivant  l optimisation
> de chaque module. en frontend comme backend »

> Précision de le propriétaire du 05.08.2026, mot à mot (Wortlaut 79) : « pour
> optimiser chaque menu tu connais le concept general de l app..tu connais
> tout les anforderung en detail de chaque module..tu dois optimiser et te
> rassurer que tout les modules fonctionnent normalement..s il ya pas de
> trous..ou si  tout les donnees remontent dans le module..pour finir un
> module..u vas incventer 50 scenario par module qui vont simuler tout le
> concept et voir si tout repond normalement..si letest echoue tu corrige
> jusqua ce que ca marche.. »

> Deuxième précision du 05.08.2026, mot à mot (Wortlaut 80) : « le but du
> test c est aussi de voir si l application peut tenir dans les conditions
> d utilisation reel..que l interconnection entre chaque profile et
> mitarbeiter fonctonne..que lesconcept de chaque profile marche tres bien
> et reponde..en front end comme back end..qu il yai pas de trous..etc »

Optimiser chaque module de l'application, en frontend comme en backend.
Pour FINIR un module : 50 scénarios simulant tout le concept du module
(selon ses Anforderungen en détail) — pas de trous, toutes les données
remontent ; si un test échoue, corriger jusqu'à ce que ça marche.
Les scénarios simulent les CONDITIONS RÉELLES (volumes réalistes,
enchaînements complets) et l'INTERCONNEXION entre profils et Mitarbeiter.

Termine et teste ce bloc avant le bloc 28 (le bloc final).

---

# BLOC 27c — GLOBALE DEMO : LE SITE ENTIER, SANS TRACE (ajouté le 04.08.2026, Wortlaut 68)

> Texte de le propriétaire, mot à mot : « ajouteun autre block dans le globale demo
> lesite doit fonctionner comme si cetait normal..mais les changement ne
> zahlen que innerhalb la demo. le globale demo doit servir a tester tout le
> site dansles conditions normales..juste que les changements ne seront pas
> berucksichtig..lorsque lon va enlever le mode demo..tout les donnes des
> test doivent ne pas etre cnsideres »

En mode GLOBALE DEMO :

- le site doit fonctionner comme si c'était normal — tout le site, toutes
  les conditions normales ;
- les changements ne comptent (zählen) qu'à l'intérieur de la démo ;
- les changements ne sont pas berücksichtigt en dehors ;
- quand on enlève le mode démo : toutes les données des tests ne doivent
  pas être considérées (aucune trace dans les vraies données).

Termine et teste ce bloc avant le bloc 28 (le bloc final).

---

# BLOC 28 — TESTS GLOBAUX ET RECETTE FINALE

Après avoir terminé tous les blocs précédents :

1. Vérifie que chaque bloc est marqué comme terminé.
2. Exécute tous les tests.
3. Vérifie les permissions.
4. Vérifie les migrations.
5. Vérifie les anciennes données.
6. Vérifie les performances.
7. Vérifie la sécurité.
8. Vérifie les calculs de Lohn.
9. Vérifie les changements de statut des Schichten.
10. Vérifie les synchronisations entre modules.
11. Vérifie les PDF.
12. Vérifie les scans QR.
13. Vérifie les fichiers téléversés.
14. Vérifie les historiques.

Crée un rapport final avec :

- fonctionnalités terminées ;
- fonctionnalités déjà existantes et vérifiées ;
- fichiers modifiés ;
- migrations ;
- tests exécutés ;
- tests réussis ;
- risques restants ;
- recommandations ;
- éléments nécessitant une validation humaine.

---

# RAPPORT À AFFICHER APRÈS CHAQUE BLOC

Après chaque bloc, affiche uniquement :

## Bloc terminé

Numéro et nom du bloc.

## État avant intervention

- déjà opérationnel ;
- partiel ;
- absent ;
- défectueux.

## Travail réalisé

Liste précise.

## Fichiers modifiés

Liste exacte.

## Migrations

Liste exacte.

## Tests exécutés

Commandes et résultats.

## Vérification fonctionnelle

Parcours réellement vérifié.

## Statut final

- DÉJÀ OPÉRATIONNEL ;
- TERMINÉ ;
- BLOQUÉ.

## Bloc suivant

Numéro et nom.

Ensuite, commence seulement le bloc suivant.

---

# INTERDICTIONS

Tu ne dois pas :

- programmer plusieurs blocs simultanément ;
- modifier un futur module par anticipation ;
- réécrire une fonctionnalité déjà opérationnelle sans raison ;
- déclarer une fonction terminée sans l'avoir testée ;
- supprimer les historiques ;
- hardcoder les valeurs configurables ;
- considérer le planning comme preuve de présence ;
- confirmer automatiquement une nouvelle Schicht ;
- inclure une Schicht storniert dans un calcul actif ;
- payer une Ausfallschicht unbezahlt ;
- exclure une Ausfallschicht bezahlt du Lohn ;
- autoriser la planification avec des documents obligatoires invalides ;
- mélanger Bürolohn et Baustellenlohn ;
- masquer une Materialausgabe échouée ;
- passer au bloc suivant avant d'avoir terminé le bloc actuel.

Commence maintenant par le BLOC 1 uniquement.

---

# BLOC 29 — PDF DU MITARBEITERVERLAUF (ajouté le 04.08.2026)

> Wortlaut de le propriétaire, mot à mot :

« dans mitarbeiterverlauf je t ai dit que tu devais changer le template..lorsque l on tellecharge le pdf du lohn d un mitarbeiter ca doit utiliser ce template ci..tu doit comprendre comment le remplir....ca doit correspondre a la planification »

Pièce jointe : `Vorlage_Nachweis_leer.pdf` (archivée dans `docs/vorlagen/`).

Règle de méthode ajoutée en même temps :

« quand tu commence un block u me liste dabord ce que j ai deander et ensuite ce que tu es entrain de faire...une dois pas reformuler mes demande..u dois le faire mots a mots »
